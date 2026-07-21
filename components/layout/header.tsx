"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { Menu, LogOut, Bell } from "lucide-react";
import { Button } from "@/components/ui/button";

interface HeaderProps {
  onMenuClick: () => void;
}

export function Header({ onMenuClick }: HeaderProps) {
  const router = useRouter();

  async function handleLogout() {
    await fetch("/api/auth", { method: "DELETE" });
    router.push("/login");
  }

  return (
    <header className="sticky top-0 z-30 h-16 border-b border-border/40 bg-background/80 backdrop-blur-xl">
      <div className="flex h-full items-center justify-between px-6">
        <div className="flex items-center gap-4">
          <button
            className="lg:hidden rounded-xl p-2 hover:bg-muted/50 transition-colors"
            onClick={onMenuClick}
          >
            <Menu className="h-5 w-5 text-muted-foreground" />
          </button>
          <div>
            <h1 className="text-[15px] font-semibold text-foreground">
              Facebook AI Auto Reply
            </h1>
            <p className="text-[11px] text-muted-foreground -mt-0.5 hidden sm:block">
              Manage your automated comment replies
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button className="relative rounded-xl p-2.5 hover:bg-muted/50 transition-colors">
            <Bell className="h-[18px] w-[18px] text-muted-foreground" />
            <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-primary ring-2 ring-background" />
          </button>

          <div className="hidden sm:block h-6 w-px bg-border/60 mx-1" />

          <div className="hidden sm:flex items-center gap-3 mr-2">
            <div className="h-8 w-8 rounded-full bg-gradient-to-br from-[hsl(243,75%,59%)] to-[hsl(280,80%,55%)] flex items-center justify-center text-white text-xs font-bold shadow-md shadow-primary/20">
              A
            </div>
            <div>
              <p className="text-xs font-medium text-foreground">Admin</p>
              <p className="text-[10px] text-muted-foreground -mt-0.5">Owner</p>
            </div>
          </div>

          <Button
            variant="ghost"
            size="sm"
            onClick={handleLogout}
            className="text-muted-foreground hover:text-destructive"
          >
            <LogOut className="h-4 w-4" />
            <span className="hidden sm:inline text-xs">Logout</span>
          </Button>
        </div>
      </div>
    </header>
  );
}
