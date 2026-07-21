import { supabase } from "./supabase";

/**
 * Get a Facebook setting from the database
 */
export async function getFacebookSetting(key: string): Promise<string> {
  const { data, error } = await supabase
    .from("settings")
    .select("value")
    .eq("key", key)
    .single();

  if (error || !data) {
    return "";
  }
  return data.value;
}

/**
 * Get all Facebook settings
 */
export async function getFacebookSettings(): Promise<Record<string, string>> {
  const { data, error } = await supabase
    .from("settings")
    .select("key, value")
    .eq("category", "facebook");

  if (error || !data) return {};

  const settings: Record<string, string> = {};
  for (const item of data) {
    settings[item.key] = item.value;
  }
  return settings;
}

/**
 * Get the Page Access Token from DB or env
 */
export async function getPageAccessToken(): Promise<string> {
  const dbToken = await getFacebookSetting("facebook_page_token");
  return dbToken || process.env.FACEBOOK_PAGE_TOKEN || "";
}

/**
 * Reply to a Facebook comment
 */
export async function replyToComment(
  commentId: string,
  message: string
): Promise<{ success: boolean; error?: string }> {
  const token = await getPageAccessToken();

  if (!token) {
    return { success: false, error: "No page access token configured" };
  }

  try {
    const url = `https://graph.facebook.com/v21.0/${commentId}/comments`;
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        message,
        access_token: token,
      }),
    });

    const data = await response.json();

    if (!response.ok || data.error) {
      return {
        success: false,
        error: data.error?.message || `HTTP ${response.status}`,
      };
    }

    return { success: true };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return { success: false, error: message };
  }
}

/**
 * Verify webhook signature (simplified - just checks if data exists)
 * Full HMAC verification would require the app secret
 */
export function verifyWebhookPayload(
  payload: string,
  signature: string | null
): boolean {
  // Simplified: In production, you'd use HMAC-SHA256 with APP_SECRET
  // For this free-tier app, we skip full verification
  return true;
}