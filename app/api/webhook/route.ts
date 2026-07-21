import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { detectLanguage } from "@/lib/detect-language";
import { generateReply } from "@/lib/gemini";
import { replyToComment, getFacebookSetting } from "@/lib/facebook";

// GET: Webhook verification
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const mode = searchParams.get("hub.mode");
  const token = searchParams.get("hub.verify_token");
  const challenge = searchParams.get("hub.challenge");

  // Log verification attempt
  await supabase.from("webhook_logs").insert({
    event_type: "verification",
    payload: { mode, token },
    status_code: mode === "subscribe" && token ? 200 : 403,
  });

  if (mode === "subscribe" && token) {
    const verifyToken = await getFacebookSetting("facebook_verify_token");
    const envToken = process.env.FACEBOOK_VERIFY_TOKEN;
    const expectedToken = verifyToken || envToken;

    if (token === expectedToken) {
      return new NextResponse(challenge, {
        headers: { "Content-Type": "text/plain" },
      });
    }
  }

  return NextResponse.json({ error: "Verification failed" }, { status: 403 });
}

// POST: Receive webhook events
export async function POST(request: NextRequest) {
  const clientIp = request.headers.get("x-forwarded-for") || "unknown";
  const userAgent = request.headers.get("user-agent") || "unknown";

  try {
    const body = await request.json();

    // Log the raw webhook payload
    await supabase.from("webhook_logs").insert({
      event_type: "comment_added",
      payload: body,
      ip_address: clientIp,
      user_agent: userAgent,
      status_code: 200,
    });

    // Process each entry
    for (const entry of body.entry || []) {
      for (const change of entry.changes || []) {
        if (change.field === "feed" && change.value.item === "comment" && change.value.verb === "add") {
          await processComment(change.value);
        }
      }
    }

    return NextResponse.json({ success: true });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Unknown error";

    await supabase.from("webhook_logs").insert({
      event_type: "error",
      payload: { error: message },
      ip_address: clientIp,
      user_agent: userAgent,
      status_code: 500,
    });

    return NextResponse.json({ error: message }, { status: 500 });
  }
}

async function processComment(value: Record<string, unknown>) {
  const commentId = value.comment_id as string;
  const postId = value.post_id as string;
  const senderId = value.sender_id as string;
  const senderName = value.sender_name as string;
  const message = value.message as string;
  const parentId = value.parent_id as string;

  if (!commentId || !message) return;

  // Check for duplicate
  const { data: existing } = await supabase
    .from("comments")
    .select("id")
    .eq("facebook_comment_id", commentId)
    .single();

  if (existing) return;

  // Get auto-reply config
  const { data: configRows } = await supabase
    .from("app_config")
    .select("key, value");

  const config: Record<string, unknown> = {};
  if (configRows) {
    for (const row of configRows) {
      config[row.key] = row.value;
    }
  }

  const autoReplyEnabled = config.auto_reply_enabled === true || config.auto_reply_enabled === "true";
  const ignoreOwnComments = config.ignore_own_comments === true || config.ignore_own_comments === "true";
  const ignoreSpam = config.ignore_spam === true || config.ignore_spam === "true";
  const blacklistWords: string[] = Array.isArray(config.blacklist_words) ? config.blacklist_words : [];

  // Get page ID to check if it's own comment
  const pageId = await getFacebookSetting("facebook_page_id") || "";
  const isOwnComment = senderId === pageId;

  // Check blacklist
  const lowerMessage = message.toLowerCase();
  const isSpam = blacklistWords.some((word: string) =>
    lowerMessage.includes(word.toLowerCase())
  );

  // Determine initial status
  let status: "pending" | "ignored" = "pending";
  if (isOwnComment && ignoreOwnComments) status = "ignored";
  if (isSpam && ignoreSpam) status = "ignored";
  if (!autoReplyEnabled) status = "ignored";

  // Detect language
  const language = detectLanguage(message);

  // Insert comment into database
  const { data: comment, error: insertError } = await supabase
    .from("comments")
    .insert({
      facebook_comment_id: commentId,
      facebook_post_id: postId || parentId || null,
      sender_id: senderId,
      sender_name: senderName,
      comment_text: message,
      detected_language: language,
      reply_status: status,
      is_own_comment: isOwnComment,
      is_spam: isSpam,
      processed_at: status === "ignored" ? new Date().toISOString() : null,
    })
    .select()
    .single();

  if (insertError || !comment) {
    console.error("Failed to insert comment:", insertError);
    return;
  }

  // If ignored, don't process further
  if (status === "ignored") return;

  // Get reply delay
  const delaySeconds = Number(config.reply_delay_seconds) || 0;

  // Process reply (with optional delay)
  if (delaySeconds > 0) {
    // For Vercel serverless, we can't really delay.
    // We'll process immediately but the delay concept is stored.
    // In a real app, you'd use a queue. For free tier, we just reply.
  }

  await generateAndReply(comment.id, commentId, message, senderName, language, config);
}

async function generateAndReply(
  commentDbId: string,
  commentId: string,
  commentText: string,
  senderName: string,
  language: "bangla" | "banglish" | "english",
  config: Record<string, unknown>
) {
  try {
    // Load knowledge base
    const { data: knowledgeEntries } = await supabase
      .from("knowledge_base")
      .select("question, answer, category")
      .eq("is_active", true)
      .order("priority", { ascending: false })
      .limit(20);

    const knowledgeBase = (knowledgeEntries || []).map((kb) => ({
      question: kb.question,
      answer: kb.answer,
      category: kb.category,
    }));

    // Get AI settings
    const systemPrompt =
      (config.ai_system_prompt as string) ||
      "You are a helpful customer support representative.";
    const temperature = Number(config.ai_temperature) || 0.7;

    // Generate reply
    const aiReply = await generateReply({
      commentText,
      senderName: senderName || "Customer",
      language,
      knowledgeBase,
      systemPrompt,
      temperature,
    });

    // Reply on Facebook
    const result = await replyToComment(commentId, aiReply);

    // Update comment record
    await supabase
      .from("comments")
      .update({
        ai_reply: aiReply,
        reply_status: result.success ? "replied" : "failed",
        error_message: result.error || null,
        processed_at: new Date().toISOString(),
      })
      .eq("id", commentDbId);

    // Log the reply
    await supabase.from("webhook_logs").insert({
      event_type: result.success ? "reply_sent" : "reply_failed",
      payload: {
        comment_id: commentId,
        reply: aiReply,
        error: result.error,
      },
      status_code: result.success ? 200 : 500,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Unknown error";

    await supabase
      .from("comments")
      .update({
        reply_status: "failed",
        error_message: message,
        processed_at: new Date().toISOString(),
      })
      .eq("id", commentDbId);

    await supabase.from("webhook_logs").insert({
      event_type: "reply_failed",
      payload: { comment_id: commentId, error: message },
      status_code: 500,
    });
  }
}