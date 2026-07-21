import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { checkAuth } from "@/lib/auth";

// GET: Fetch all settings
export async function GET() {
  const isAuthenticated = await checkAuth();
  if (!isAuthenticated) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Fetch Facebook settings
  const { data: fbSettings } = await supabase
    .from("settings")
    .select("key, value")
    .eq("category", "facebook");

  // Fetch app config
  const { data: appConfigs } = await supabase
    .from("app_config")
    .select("key, value");

  const settings: Record<string, string> = {};
  if (fbSettings) {
    for (const s of fbSettings) {
      settings[s.key] = s.value;
    }
  }

  const config: Record<string, unknown> = {};
  if (appConfigs) {
    for (const c of appConfigs) {
      config[c.key] = c.value;
    }
  }

  return NextResponse.json({ settings, config });
}

// PUT: Update settings
export async function PUT(request: NextRequest) {
  const isAuthenticated = await checkAuth();
  if (!isAuthenticated) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { settings, config } = await request.json();

    // Update Facebook settings
    if (settings && typeof settings === "object") {
      for (const [key, value] of Object.entries(settings)) {
        await supabase
          .from("settings")
          .update({ value: String(value), updated_at: new Date().toISOString() })
          .eq("key", key);
      }
    }

    // Update app config
    if (config && typeof config === "object") {
      for (const [key, value] of Object.entries(config)) {
        await supabase
          .from("app_config")
          .update({ value, updated_at: new Date().toISOString() })
          .eq("key", key);
      }
    }

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}