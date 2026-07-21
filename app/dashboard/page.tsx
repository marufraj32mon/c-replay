"use client";

import React, { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  MessageSquare,
  Reply,
  Clock,
  TrendingUp,
  AlertCircle,
  Link as LinkIcon,
  Zap,
  BarChart3,
  ArrowUpRight,
  ArrowDownRight,
  Bot,
  Activity,
  Send,
  CheckCircle2,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  AreaChart,
  Area,
} from "recharts";
import type { DashboardStats, DailyStats, Comment } from "@/types";

function StatusBadge({ status }: { status: string }) {
  switch (status) {
    case "replied":
      return (
        <Badge variant="success" className="gap-1">
          <CheckCircle2 className="h-3 w-3" /> Replied
        </Badge>
      );
    case "failed":
      return <Badge variant="destructive">Failed</Badge>;
    case "ignored":
      return <Badge variant="secondary">Ignored</Badge>;
    default:
      return <Badge variant="warning">Pending</Badge>;
  }
}

function StatCard({
  label,
  value,
  icon: Icon,
  gradient,
  iconBg,
  trend,
}: {
  label: string;
  value: string | number;
  icon: React.ElementType;
  gradient: string;
  iconBg: string;
  trend?: { value: number; up: boolean };
}) {
  return (
    <Card className="group hover:shadow-md hover:shadow-black/[0.04] transition-all duration-300">
      <CardContent className="p-5">
        <div className="flex items-start justify-between">
          <div className="space-y-3">
            <p className="text-[13px] font-medium text-muted-foreground">
              {label}
            </p>
            <p className="text-3xl font-bold tracking-tight animate-count-up">
              {value}
            </p>
            {trend && (
              <div className="flex items-center gap-1.5">
                {trend.up ? (
                  <ArrowUpRight className="h-3.5 w-3.5 text-emerald-500" />
                ) : (
                  <ArrowDownRight className="h-3.5 w-3.5 text-red-500" />
                )}
                <span
                  className={`text-xs font-semibold ${
                    trend.up ? "text-emerald-600" : "text-red-600"
                  }`}
                >
                  {trend.value}%
                </span>
                <span className="text-xs text-muted-foreground">vs yesterday</span>
              </div>
            )}
          </div>
          <div
            className={`flex h-12 w-12 items-center justify-center rounded-2xl ${iconBg} transition-transform duration-300 group-hover:scale-110`}
          >
            <Icon className={`h-6 w-6 ${gradient}`} />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [recentComments, setRecentComments] = useState<Comment[]>([]);
  const [dailyStats, setDailyStats] = useState<DailyStats[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        const res = await fetch("/api/stats");
        const data = await res.json();
        setStats(data);

        const commentsRes = await fetch("/api/comments?limit=5");
        const commentsData = await commentsRes.json();
        setRecentComments(commentsData.comments || []);
        setDailyStats(data.daily_stats || []);
      } catch (err) {
        console.error("Failed to fetch dashboard data:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  const chartData = dailyStats.map((d) => ({
    date: new Date(d.date).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    }),
    Comments: d.comments,
    Replies: d.replies,
    Failed: d.failed,
  }));

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <div className="h-7 w-48 shimmer rounded-lg" />
            <div className="h-4 w-72 shimmer rounded" />
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <Card key={i}>
              <CardContent className="p-5">
                <div className="space-y-3">
                  <div className="h-4 w-24 shimmer rounded" />
                  <div className="h-9 w-16 shimmer rounded-lg" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="lg:col-span-2">
            <CardContent className="p-6">
              <div className="h-[300px] shimmer rounded-xl" />
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="space-y-4">
                {[...Array(5)].map((_, i) => (
                  <div key={i} className="flex justify-between">
                    <div className="h-4 w-28 shimmer rounded" />
                    <div className="h-4 w-12 shimmer rounded" />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-2xl font-bold tracking-tight">
            Dashboard{" "}
            <span className="text-gradient">Overview</span>
          </h2>
          <p className="text-sm text-muted-foreground flex items-center gap-2">
            {stats?.connected_page ? (
              <>
                <span className="inline-flex h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                Connected to{" "}
                <span className="font-medium text-foreground">
                  {stats.connected_page}
                </span>
              </>
            ) : (
              <>
                <AlertCircle className="h-3.5 w-3.5 text-amber-500" />
                <span className="text-amber-600 font-medium">
                  No page connected
                </span>{" "}
                — go to Settings
              </>
            )}
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs text-muted-foreground bg-muted/50 px-3 py-1.5 rounded-lg border border-border/40">
          <Activity className="h-3.5 w-3.5" />
          Last updated: {new Date().toLocaleTimeString()}
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Comments Today"
          value={stats?.comments_today || 0}
          icon={MessageSquare}
          gradient="text-blue-600"
          iconBg="bg-blue-50"
          trend={{ value: 12, up: true }}
        />
        <StatCard
          label="AI Replies Today"
          value={stats?.replies_today || 0}
          icon={Send}
          gradient="text-emerald-600"
          iconBg="bg-emerald-50"
          trend={{ value: 8, up: true }}
        />
        <StatCard
          label="Pending"
          value={stats?.pending_comments || 0}
          icon={Clock}
          gradient="text-amber-600"
          iconBg="bg-amber-50"
        />
        <StatCard
          label="Success Rate"
          value={`${stats?.success_rate || 0}%`}
          icon={TrendingUp}
          gradient="text-purple-600"
          iconBg="bg-purple-50"
          trend={{ value: 3, up: true }}
        />
      </div>

      {/* Chart + Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Chart */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <BarChart3 className="h-4.5 w-4.5 text-primary" />
                <CardTitle>Last 7 Days</CardTitle>
              </div>
              <div className="flex items-center gap-4 text-xs">
                <div className="flex items-center gap-1.5">
                  <div className="h-2.5 w-2.5 rounded-full bg-blue-500" />
                  <span className="text-muted-foreground">Comments</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <div className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                  <span className="text-muted-foreground">Replies</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <div className="h-2.5 w-2.5 rounded-full bg-red-400" />
                  <span className="text-muted-foreground">Failed</span>
                </div>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {chartData.length > 0 ? (
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={chartData}
                    barGap={4}
                    barCategoryGap="20%"
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="hsl(var(--border))"
                      vertical={false}
                    />
                    <XAxis
                      dataKey="date"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }}
                    />
                    <YAxis
                      axisLine={false}
                      tickLine={false}
                      tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }}
                      allowDecimals={false}
                    />
                    <Tooltip
                      contentStyle={{
                        borderRadius: "12px",
                        border: "1px solid hsl(var(--border))",
                        background: "hsl(var(--card))",
                        boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
                        padding: "10px 14px",
                        fontSize: "13px",
                      }}
                      cursor={{ fill: "hsl(var(--muted) / 0.5)", radius: 6 }}
                    />
                    <Bar
                      dataKey="Comments"
                      fill="#3b82f6"
                      radius={[6, 6, 0, 0]}
                      maxBarSize={32}
                    />
                    <Bar
                      dataKey="Replies"
                      fill="#22c55e"
                      radius={[6, 6, 0, 0]}
                      maxBarSize={32}
                    />
                    <Bar
                      dataKey="Failed"
                      fill="#f87171"
                      radius={[6, 6, 0, 0]}
                      maxBarSize={32}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="h-[300px] flex flex-col items-center justify-center text-muted-foreground">
                <BarChart3 className="h-12 w-12 mb-3 opacity-20" />
                <p className="text-sm">No data yet</p>
                <p className="text-xs mt-1">
                  Data will appear after receiving comments
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Summary Card */}
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Zap className="h-4 w-4 text-amber-500" />
                Performance
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">
                  Total Comments
                </span>
                <span className="font-bold text-lg">
                  {stats?.total_comments || 0}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">
                  Total Replies
                </span>
                <span className="font-bold text-lg text-emerald-600">
                  {stats?.total_replies || 0}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">
                  Failed Replies
                </span>
                <span className="font-bold text-lg text-red-500">
                  {stats?.failed_replies || 0}
                </span>
              </div>
              <div className="border-t border-border/50 pt-4">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm font-medium">Success Rate</span>
                  <span className="text-2xl font-bold text-gradient">
                    {stats?.success_rate || 0}%
                  </span>
                </div>
                <div className="w-full h-3 bg-muted rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[hsl(243,75%,59%)] to-[hsl(280,80%,55%)] transition-all duration-1000 ease-out"
                    style={{ width: `${stats?.success_rate || 0}%` }}
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Quick Status Card */}
          <Card className="bg-gradient-to-br from-[hsl(248,40%,8%)] to-[hsl(240,30%,5%)] border-0 text-white overflow-hidden relative">
            <div
              className="absolute inset-0 opacity-[0.03]"
              style={{
                backgroundImage: `radial-gradient(circle at 1px 1px, white 1px, transparent 0)`,
                backgroundSize: "20px 20px",
              }}
            />
            <div className="relative z-10 p-5">
              <div className="flex items-center gap-2.5 mb-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-[hsl(243,75%,59%)] to-[hsl(280,80%,55%)]">
                  <Bot className="h-4 w-4 text-white" />
                </div>
                <span className="text-sm font-semibold text-white/80">
                  AI Engine
                </span>
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-white/40">Model</span>
                  <span className="text-xs font-medium text-white/70">
                    Gemini 2.5 Flash
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-white/40">Languages</span>
                  <span className="text-xs font-medium text-white/70">
                    BN · Bnlish · EN
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-white/40">Status</span>
                  <div className="flex items-center gap-1.5">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    <span className="text-xs font-medium text-emerald-400">
                      Active
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </Card>
        </div>
      </div>

      {/* Recent Comments */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <MessageSquare className="h-4.5 w-4.5 text-primary" />
              <CardTitle>Recent Comments</CardTitle>
            </div>
            {recentComments.length > 0 && (
              <Badge variant="outline" className="text-xs">
                {recentComments.length} latest
              </Badge>
            )}
          </div>
        </CardHeader>
        <CardContent>
          {recentComments.length === 0 ? (
            <div className="text-center py-12">
              <div className="inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-muted/50 mb-4">
                <MessageSquare className="h-8 w-8 text-muted-foreground/40" />
              </div>
              <p className="text-sm font-medium text-muted-foreground">
                No comments yet
              </p>
              <p className="text-xs text-muted-foreground/60 mt-1 max-w-sm mx-auto">
                Connect your Facebook page and webhook to start receiving and
                auto-replying to comments.
              </p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead className="text-xs font-semibold uppercase tracking-wider text-muted-foreground/70">
                    Customer
                  </TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wider text-muted-foreground/70 hidden md:table-cell">
                    Comment
                  </TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wider text-muted-foreground/70">
                    Status
                  </TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wider text-muted-foreground/70 hidden sm:table-cell">
                    Time
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {recentComments.map((comment) => (
                  <TableRow key={comment.id} className="group">
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-primary/20 to-primary/5 text-primary text-xs font-bold shrink-0">
                          {(comment.sender_name || "U").charAt(0).toUpperCase()}
                        </div>
                        <span className="font-medium text-sm">
                          {comment.sender_name || "Unknown"}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="hidden md:table-cell max-w-xs">
                      <p className="text-sm text-muted-foreground truncate">
                        {comment.comment_text}
                      </p>
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={comment.reply_status} />
                    </TableCell>
                    <TableCell className="hidden sm:table-cell">
                      <span className="text-xs text-muted-foreground">
                        {new Date(comment.created_at).toLocaleString()}
                      </span>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
