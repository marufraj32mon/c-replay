import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { checkAuth } from "@/lib/auth";

export async function GET() {
  const isAuthenticated = await checkAuth();
  if (!isAuthenticated) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const todayISO = today.toISOString();

  // Comments today
  const { count: commentsToday } = await supabase
    .from("comments")
    .select("*", { count: "exact", head: true })
    .gte("created_at", todayISO);

  // Replies today
  const { count: repliesToday } = await supabase
    .from("comments")
    .select("*", { count: "exact", head: true })
    .eq("reply_status", "replied")
    .gte("processed_at", todayISO);

  // Pending comments
  const { count: pendingComments } = await supabase
    .from("comments")
    .select("*", { count: "exact", head: true })
    .eq("reply_status", "pending");

  // Total stats
  const { count: totalComments } = await supabase
    .from("comments")
    .select("*", { count: "exact", head: true });

  const { count: totalReplies } = await supabase
    .from("comments")
    .select("*", { count: "exact", head: true })
    .eq("reply_status", "replied");

  const { count: failedReplies } = await supabase
    .from("comments")
    .select("*", { count: "exact", head: true })
    .eq("reply_status", "failed");

  // Success rate
  const totalProcessed = (totalReplies || 0) + (failedReplies || 0);
  const successRate =
    totalProcessed > 0
      ? Math.round(((totalReplies || 0) / totalProcessed) * 100)
      : 0;

  // Connected page name
  const { data: pageSetting } = await supabase
    .from("settings")
    .select("value")
    .eq("key", "facebook_page_name")
    .single();

  // Last 7 days stats for chart
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);
  sevenDaysAgo.setHours(0, 0, 0, 0);

  const { data: dailyComments } = await supabase
    .from("comments")
    .select("created_at, reply_status")
    .gte("created_at", sevenDaysAgo.toISOString())
    .order("created_at", { ascending: true });

  // Build daily stats
  const dailyStats: { date: string; comments: number; replies: number; failed: number }[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().split("T")[0];
    const dayStart = new Date(d);
    dayStart.setHours(0, 0, 0, 0);
    const dayEnd = new Date(d);
    dayEnd.setHours(23, 59, 59, 999);

    const dayComments = (dailyComments || []).filter((c) => {
      const cd = new Date(c.created_at);
      return cd >= dayStart && cd <= dayEnd;
    });

    dailyStats.push({
      date: dateStr,
      comments: dayComments.length,
      replies: dayComments.filter((c) => c.reply_status === "replied").length,
      failed: dayComments.filter((c) => c.reply_status === "failed").length,
    });
  }

  return NextResponse.json({
    comments_today: commentsToday || 0,
    replies_today: repliesToday || 0,
    pending_comments: pendingComments || 0,
    success_rate: successRate,
    connected_page: pageSetting?.value || null,
    total_comments: totalComments || 0,
    total_replies: totalReplies || 0,
    failed_replies: failedReplies || 0,
    daily_stats: dailyStats,
  });
}