export interface Comment {
  id: string;
  facebook_comment_id: string;
  facebook_post_id: string | null;
  sender_id: string | null;
  sender_name: string | null;
  comment_text: string;
  detected_language: string | null;
  ai_reply: string | null;
  reply_status: "pending" | "replied" | "failed" | "ignored";
  error_message: string | null;
  is_own_comment: boolean;
  is_spam: boolean;
  processed_at: string | null;
  created_at: string;
}

export interface KnowledgeEntry {
  id: string;
  question: string;
  answer: string;
  category: string;
  priority: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface WebhookLog {
  id: string;
  event_type: string;
  payload: Record<string, unknown> | null;
  ip_address: string | null;
  user_agent: string | null;
  status_code: number | null;
  response_text: string | null;
  created_at: string;
}

export interface AppConfig {
  id: string;
  key: string;
  value: unknown;
  updated_at: string;
  created_at: string;
}

export interface Setting {
  id: string;
  key: string;
  value: string;
  category: string;
  updated_at: string;
  created_at: string;
}

export interface DashboardStats {
  comments_today: number;
  replies_today: number;
  pending_comments: number;
  success_rate: number;
  connected_page: string | null;
  total_comments: number;
  total_replies: number;
  failed_replies: number;
}

export interface DailyStats {
  date: string;
  comments: number;
  replies: number;
  failed: number;
}