"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Bot, Eye, EyeOff, Loader2 } from "lucide-react";
import { toast } from "sonner";

export default function LoginPage() {
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    if (!password.trim()) {
      toast.error("Please enter the admin password");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });

      const data = await res.json();

      if (data.success) {
        toast.success("Welcome back!");
        router.push("/dashboard");
      } else {
        toast.error(data.error || "Login failed");
      }
    } catch {
      toast.error("Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden p-4">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-[hsl(248,40%,8%)] via-[hsl(245,35%,10%)] to-[hsl(260,40%,8%)]" />

      {/* Gradient orbs */}
      <div className="absolute top-[-20%] left-[-10%] h-[500px] w-[500px] rounded-full bg-[hsl(243,75%,59%)]/20 blur-[120px]" />
      <div className="absolute bottom-[-20%] right-[-10%] h-[500px] w-[500px] rounded-full bg-[hsl(280,80%,55%)]/20 blur-[120px]" />
      <div className="absolute top-[40%] right-[20%] h-[300px] w-[300px] rounded-full bg-[hsl(243,75%,59%)]/10 blur-[80px]" />

      {/* Grid pattern */}
      <div
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage: `radial-gradient(circle at 1px 1px, white 1px, transparent 0)`,
          backgroundSize: "32px 32px",
        }}
      />

      {/* Login Card */}
      <div className="relative z-10 w-full max-w-[400px]">
        <Card className="border-white/[0.08] bg-white/[0.04] backdrop-blur-2xl shadow-2xl shadow-black/20">
          <CardHeader className="text-center space-y-4 pb-2">
            <div className="mx-auto relative">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-[hsl(243,75%,59%)] to-[hsl(280,80%,55%)] shadow-xl shadow-primary/30 animate-pulse-glow">
                <Bot className="h-8 w-8 text-white" />
              </div>
              <div className="absolute -bottom-1 -right-1 h-4 w-4 rounded-full bg-emerald-400 border-3 border-[hsl(248,40%,8%)] animate-pulse" />
            </div>
            <div>
              <CardTitle className="text-2xl text-white tracking-tight">
                FB AI Reply
              </CardTitle>
              <CardDescription className="text-white/40 mt-1.5">
                Enter the admin password to continue
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent className="pt-4">
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="relative">
                <Input
                  type={showPassword ? "text" : "password"}
                  placeholder="Admin password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="h-12 bg-white/[0.05] border-white/[0.08] text-white placeholder:text-white/25 focus-visible:ring-primary/30 focus-visible:border-primary/30 pr-12 rounded-xl text-sm"
                  autoFocus
                />
                <button
                  type="button"
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-white/25 hover:text-white/50 transition-colors"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
              <Button
                type="submit"
                className="w-full h-12 rounded-xl text-sm font-semibold bg-gradient-to-r from-[hsl(243,75%,59%)] to-[hsl(280,80%,55%)] shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/35 hover:brightness-110 border-0"
                disabled={loading}
              >
                {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                Sign In
              </Button>
            </form>
            <p className="text-center text-[11px] text-white/15 mt-6">
              Powered by Gemini AI · Built for Vercel Free
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
