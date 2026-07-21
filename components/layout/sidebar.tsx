"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  MessageSquare,
  BookOpen,
  Settings,
  ScrollText,
  Bot,
  X,
  Sparkles,
} from "lucide-react";

const navItems = [
  { label: "Overview", href: "/dashboard", icon: LayoutDashboard },
  { label: "Comments", href: "/dashboard/comments", icon: MessageSquare },
  { label: "Knowledge Base", href: "/dashboard/knowledge", icon: BookOpen },
  { label: "Settings", href: "/dashboard/settings", icon: Settings },
  { label: "Logs", href: "/dashboard/logs", icon: ScrollText },
];

interface SidebarProps {
  open: boolean;
  onClose: () => void;
}

export function Sidebar({ open, onClose }: SidebarProps) {
  const pathname = usePathname();

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={cn(
          "fixed top-0 left-0 z-50 h-full w-[260px] transition-all duration-300 ease-out lg:translate-x-0 lg:static lg:z-0",
          open ? "translate-x-0" : "-translate-x-full"
        )}
      >
        {/* Background */}
        <div className="absolute inset-0 bg-gradient-to-b from-[hsl(248,40%,8%)] to-[hsl(240,30%,5%)]" />

        {/* Subtle grid pattern */}
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: `radial-gradient(circle at 1px 1px, white 1px, transparent 0)`,
            backgroundSize: "24px 24px",
          }}
        />

        {/* Content */}
        <div className="relative z-10 flex flex-col h-full">
          {/* Logo */}
          <div className="flex h-16 items-center justify-between px-5 border-b border-white/[0.06]">
            <Link href="/dashboard" className="flex items-center gap-2.5 group">
              <div className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[hsl(243,75%,59%)] to-[hsl(280,80%,55%)] shadow-lg shadow-primary/30">
                <Bot className="h-5 w-5 text-white" />
                <div className="absolute -top-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-emerald-400 border-2 border-[hsl(240,30%,5%)]" />
              </div>
              <div>
                <span className="font-bold text-[15px] text-white tracking-tight">
                  FB AI Reply
                </span>
                <p className="text-[10px] text-white/30 -mt-0.5 font-medium tracking-wider uppercase">
                  Auto Reply
                </p>
              </div>
            </Link>
            <button
              className="lg:hidden rounded-lg p-1.5 text-white/40 hover:text-white/80 hover:bg-white/10 transition-colors"
              onClick={onClose}
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Navigation */}
          <nav className="flex-1 px-3 py-4 space-y-1">
            <p className="px-3 mb-2 text-[10px] font-semibold tracking-widest text-white/20 uppercase">
              Menu
            </p>
            {navItems.map((item) => {
              const isActive =
                item.href === "/dashboard"
                  ? pathname === "/dashboard"
                  : pathname.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onClose}
                  className={cn(
                    "group flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-medium transition-all duration-200",
                    isActive
                      ? "bg-gradient-to-r from-[hsl(243,75%,59%)]/20 to-[hsl(280,80%,55%)]/10 text-white shadow-lg shadow-primary/5"
                      : "text-white/40 hover:text-white/70 hover:bg-white/[0.04]"
                  )}
                >
                  <div
                    className={cn(
                      "flex h-8 w-8 items-center justify-center rounded-lg transition-all duration-200",
                      isActive
                        ? "bg-gradient-to-br from-[hsl(243,75%,59%)] to-[hsl(280,80%,55%)] shadow-md shadow-primary/30"
                        : "bg-white/[0.04] group-hover:bg-white/[0.08]"
                    )}
                  >
                    <item.icon
                      className={cn(
                        "h-4 w-4 transition-colors",
                        isActive ? "text-white" : "text-white/50 group-hover:text-white/70"
                      )}
                    />
                  </div>
                  <span>{item.label}</span>
                  {isActive && (
                    <div className="ml-auto h-1.5 w-1.5 rounded-full bg-gradient-to-r from-[hsl(243,75%,59%)] to-[hsl(280,80%,55%)]" />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Pro card at bottom */}
          <div className="px-3 pb-4">
            <div className="rounded-xl bg-gradient-to-br from-[hsl(243,75%,59%)]/10 to-[hsl(280,80%,55%)]/10 border border-white/[0.06] p-4">
              <div className="flex items-center gap-2 mb-2">
                <Sparkles className="h-4 w-4 text-amber-400" />
                <span className="text-xs font-semibold text-white/80">Powered by Gemini</span>
              </div>
              <p className="text-[11px] text-white/30 leading-relaxed">
                AI-powered auto replies with Bangla, Banglish & English support.
              </p>
            </div>
          </div>

          {/* Version */}
          <div className="px-5 pb-4 pt-2 border-t border-white/[0.06]">
            <p className="text-[10px] text-white/15 text-center font-medium">
              v1.0.0 · Built for Vercel Free
            </p>
          </div>
        </div>
      </aside>
    </>
  );
}
