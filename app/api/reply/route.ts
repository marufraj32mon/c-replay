import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { detectLanguage } from "@/lib/detect-language";
import { generateReply } from "@/lib/gemini";
import { replyToComment } from "@/lib/facebook";
import { checkAuth } from "@/lib/auth";

// POST: Manually trigger a reply for a specific comment
export async function POST(request: NextRequest) {
  const isAuthenticated = await checkAuth();
  if (!isAuthenticated) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { commentId } = await request.json();

    if (!commentId) {
      return NextResponse.json({ error: "Comment ID is required" }, { status: 400 });
    }

    // Fetch the comment
    const { data: comment, error } = await supabase
      .from("comments")
      .select("*")
      .eq("id", commentId)
      .single();

    if (error || !comment) {
      return NextResponse.json({ error: "Comment not found" }, { status: 404 });
    }

    // Load config
    const { data: configRows } = await supabase
      .from("app_config")
      .select("key, value");

    const config: Record<string, unknown> = {};
    if (configRows) {
      for (const row of configRows) {
        config[row.key] = row.value;
      }
    }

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

    const language = (comment.detected_language || "english") as
      | "bangla"
      | "banglish"
      | "english";

    const systemPrompt =
      (config.ai_system_prompt as string) ||
      "You are a helpful customer support representative.";
    const temperature = Number(config.ai_temperature) || 0.7;

    // Generate reply
    const aiReply = await generateReply({
      commentText: comment.comment_text,
      senderName: comment.sender_name || "Customer",
      language,
      knowledgeBase,
      systemPrompt,
      temperature,
    });

    // Reply on Facebook
    const result = await replyToComment(comment.facebook_comment_id, aiReply);

    // Update comment
    await supabase
      .from("comments")
      .update({
        ai_reply: aiReply,
        reply_status: result.success ? "replied" : "failed",
        error_message: result.error || null,
        processed_at: new Date().toISOString(),
      })
      .eq("id", commentId);

    return NextResponse.json({
      success: result.success,
      reply: aiReply,
      error: result.error,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}