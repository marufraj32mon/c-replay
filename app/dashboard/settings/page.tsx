"use client";

import React, { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import {
  Facebook,
  Bot,
  Zap,
  Save,
  Loader2,
  Eye,
  EyeOff,
  CheckCircle2,
} from "lucide-react";
import { toast } from "sonner";

export default function SettingsPage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Facebook settings
  const [fbAppId, setFbAppId] = useState("");
  const [fbAppSecret, setFbAppSecret] = useState("");
  const [fbPageToken, setFbPageToken] = useState("");
  const [fbVerifyToken, setFbVerifyToken] = useState("");
  const [fbPageId, setFbPageId] = useState("");
  const [fbPageName, setFbPageName] = useState("");

  // AI settings
  const [aiPrompt, setAiPrompt] = useState("");
  const [aiTemperature, setAiTemperature] = useState("0.7");

  // Auto-reply settings
  const [autoReplyEnabled, setAutoReplyEnabled] = useState(true);
  const [replyDelay, setReplyDelay] = useState("0");
  const [ignoreSpam, setIgnoreSpam] = useState(true);
  const [ignoreOwn, setIgnoreOwn] = useState(true);
  const [blacklistWords, setBlacklistWords] = useState("");

  // Show secrets
  const [showSecret, setShowSecret] = useState(false);

  useEffect(() => {
    async function fetchSettings() {
      try {
        const res = await fetch("/api/settings");
        const data = await res.json();

        const s = data.settings || {};
        setFbAppId(s.facebook_app_id || "");
        setFbAppSecret(s.facebook_app_secret || "");
        setFbPageToken(s.facebook_page_token || "");
        setFbVerifyToken(s.facebook_verify_token || "");
        setFbPageId(s.facebook_page_id || "");
        setFbPageName(s.facebook_page_name || "");

        const c = data.config || {};
        setAiPrompt((c.ai_system_prompt as string) || "");
        setAiTemperature(String(c.ai_temperature || "0.7"));
        setAutoReplyEnabled(
          c.auto_reply_enabled === true || c.auto_reply_enabled === "true"
        );
        setReplyDelay(String(c.reply_delay_seconds || "0"));
        setIgnoreSpam(c.ignore_spam === true || c.ignore_spam === "true");
        setIgnoreOwn(c.ignore_own_comments === true || c.ignore_own_comments === "true");
        setBlacklistWords(
          Array.isArray(c.blacklist_words)
            ? (c.blacklist_words as string[]).join(", ")
            : ""
        );
      } catch {
        toast.error("Failed to load settings");
      } finally {
        setLoading(false);
      }
    }
    fetchSettings();
  }, []);

  async function handleSave() {
    setSaving(true);
    try {
      const settings = {
        facebook_app_id: fbAppId,
        facebook_app_secret: fbAppSecret,
        facebook_page_token: fbPageToken,
        facebook_verify_token: fbVerifyToken,
        facebook_page_id: fbPageId,
        facebook_page_name: fbPageName,
      };

      const wordsArray = blacklistWords
        .split(",")
        .map((w) => w.trim())
        .filter(Boolean);

      const config = {
        ai_system_prompt: aiPrompt,
        ai_temperature: parseFloat(aiTemperature) || 0.7,
        auto_reply_enabled: autoReplyEnabled,
        reply_delay_seconds: parseInt(replyDelay) || 0,
        ignore_spam: ignoreSpam,
        ignore_own_comments: ignoreOwn,
        blacklist_words: wordsArray,
      };

      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ settings, config }),
      });

      const data = await res.json();
      if (data.success) {
        toast.success("Settings saved successfully");
      } else {
        toast.error(data.error || "Failed to save");
      }
    } catch {
      toast.error("Failed to save settings");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <h2 className="text-2xl font-bold">Settings</h2>
        <div className="space-y-6">
          {[...Array(3)].map((_, i) => (
            <Card key={i}>
              <CardContent className="p-6">
                <div className="h-40 animate-pulse bg-muted rounded" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Settings</h2>
          <p className="text-muted-foreground text-sm mt-1">
            Configure your Facebook page, AI, and auto-reply settings
          </p>
        </div>
        <Button onClick={handleSave} disabled={saving}>
          {saving ? (
            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
          ) : (
            <Save className="h-4 w-4 mr-2" />
          )}
          Save All
        </Button>
      </div>

      {/* Facebook Settings */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-blue-50 dark:bg-blue-950/30">
              <Facebook className="h-5 w-5 text-blue-600" />
            </div>
            <div>
              <CardTitle className="text-lg">Facebook Page Setup</CardTitle>
              <CardDescription>
                Enter your Facebook App and Page credentials
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium mb-1.5 block">App ID</label>
              <Input
                placeholder="123456789012345"
                value={fbAppId}
                onChange={(e) => setFbAppId(e.target.value)}
              />
            </div>
            <div>
              <label className="text-sm font-medium mb-1.5 block">App Secret</label>
              <div className="relative">
                <Input
                  type={showSecret ? "text" : "password"}
                  placeholder="abc123def456..."
                  value={fbAppSecret}
                  onChange={(e) => setFbAppSecret(e.target.value)}
                  className="pr-10"
                />
                <button
                  type="button"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  onClick={() => setShowSecret(!showSecret)}
                >
                  {showSecret ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>
            <div>
              <label className="text-sm font-medium mb-1.5 block">
                Page Access Token
              </label>
              <Input
                type="password"
                placeholder="EAAxxxxxx..."
                value={fbPageToken}
                onChange={(e) => setFbPageToken(e.target.value)}
              />
            </div>
            <div>
              <label className="text-sm font-medium mb-1.5 block">
                Verify Token
              </label>
              <Input
                placeholder="my_custom_verify_token"
                value={fbVerifyToken}
                onChange={(e) => setFbVerifyToken(e.target.value)}
              />
            </div>
            <div>
              <label className="text-sm font-medium mb-1.5 block">Page ID</label>
              <Input
                placeholder="123456789012345"
                value={fbPageId}
                onChange={(e) => setFbPageId(e.target.value)}
              />
            </div>
            <div>
              <label className="text-sm font-medium mb-1.5 block">
                Page Name
              </label>
              <Input
                placeholder="My Business Page"
                value={fbPageName}
                onChange={(e) => setFbPageName(e.target.value)}
              />
            </div>
          </div>
          <div className="bg-muted/50 rounded-lg p-3 text-sm text-muted-foreground">
            <strong>Webhook URL:</strong>{" "}
            <code className="bg-muted px-1.5 py-0.5 rounded text-xs">
              {typeof window !== "undefined"
                ? `${window.location.origin}/api/webhook`
                : "/api/webhook"}
            </code>
            <br />
            <span className="text-xs">
              Add this URL in your Facebook App → Webhooks → Subscribe to
              &quot;feed&quot; fields: comments
            </span>
          </div>
        </CardContent>
      </Card>

      {/* AI Settings */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-purple-50 dark:bg-purple-950/30">
              <Bot className="h-5 w-5 text-purple-600" />
            </div>
            <div>
              <CardTitle className="text-lg">AI Settings</CardTitle>
              <CardDescription>
                Configure how the AI generates replies
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="text-sm font-medium mb-1.5 block">
              System Prompt
            </label>
            <Textarea
              placeholder="You are a helpful customer support representative..."
              value={aiPrompt}
              onChange={(e) => setAiPrompt(e.target.value)}
              rows={4}
            />
            <p className="text-xs text-muted-foreground mt-1">
              This sets the AI&apos;s personality. Language detection and knowledge
              base instructions are added automatically.
            </p>
          </div>
          <div className="max-w-xs">
            <label className="text-sm font-medium mb-1.5 block">
              Temperature: {aiTemperature}
            </label>
            <Input
              type="range"
              min="0"
              max="1"
              step="0.1"
              value={aiTemperature}
              onChange={(e) => setAiTemperature(e.target.value)}
              className="h-2"
            />
            <div className="flex justify-between text-xs text-muted-foreground mt-1">
              <span>Precise</span>
              <span>Creative</span>
            </div>
          </div>
        </CardContent>
      </Card>

            {/* Auto-Reply Settings */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-orange-50 dark:bg-orange-950/30">
              <Zap className="h-5 w-5 text-orange-600" />
            </div>
            <div>
              <CardTitle className="text-lg">Auto Reply Rules</CardTitle>
              <CardDescription>
                Control when and how the AI replies
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-5">
          {/* Enable / Disable */}
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">Enable Auto Reply</p>
              <p className="text-xs text-muted-foreground">
                Turn off to stop all automatic replies
              </p>
            </div>
            <Switch
              checked={autoReplyEnabled}
              onCheckedChange={setAutoReplyEnabled}
            />
          </div>

          {/* Reply Delay */}
          <div className="max-w-xs">
            <label className="text-sm font-medium mb-1.5 block">
              Reply Delay (seconds)
            </label>
            <Input
              type="number"
              min="0"
              max="300"
              placeholder="0"
              value={replyDelay}
              onChange={(e) => setReplyDelay(e.target.value)}
            />
            <p className="text-xs text-muted-foreground mt-1">
              Note: On Vercel free tier, actual delay may not work due to
              serverless timeouts. Set to 0 for instant replies.
            </p>
          </div>

          {/* Ignore Own Comments */}
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">Ignore Own Comments</p>
              <p className="text-xs text-muted-foreground">
                Don&apos;t reply to comments made by the page itself
              </p>
            </div>
            <Switch checked={ignoreOwn} onCheckedChange={setIgnoreOwn} />
          </div>

          {/* Ignore Spam */}
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">Ignore Spam</p>
              <p className="text-xs text-muted-foreground">
                Don&apos;t reply to comments containing blacklisted words
              </p>
            </div>
            <Switch checked={ignoreSpam} onCheckedChange={setIgnoreSpam} />
          </div>

          {/* Blacklist Words */}
          <div>
            <label className="text-sm font-medium mb-1.5 block">
              Blacklist Words
            </label>
            <Textarea
              placeholder="spam, scam, fake, fraud, free money"
              value={blacklistWords}
              onChange={(e) => setBlacklistWords(e.target.value)}
              rows={3}
            />
            <p className="text-xs text-muted-foreground mt-1">
              Comma-separated. Comments containing any of these words will be
              ignored.
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Save Button (bottom) */}
      <div className="flex justify-end">
        <Button onClick={handleSave} disabled={saving} size="lg">
          {saving ? (
            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
          ) : (
            <CheckCircle2 className="h-4 w-4 mr-2" />
          )}
          Save All Settings
        </Button>
      </div>
    </div>
  );
}