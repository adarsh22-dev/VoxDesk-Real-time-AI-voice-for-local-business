export type Industry =
  | "auto_repair"
  | "restaurant"
  | "healthcare"
  | "salon"
  | "legal"
  | "real_estate"
  | "home_services"
  | "other";

export type AgentVoice =
  | "alloy"
  | "ash"
  | "ballad"
  | "coral"
  | "echo"
  | "sage"
  | "shimmer"
  | "verse";

export type AppointmentStatus =
  | "pending"
  | "confirmed"
  | "completed"
  | "cancelled";

export type ConversationSentiment = "positive" | "neutral" | "negative";

export type ConversationChannel = "widget" | "phone" | "web";

export type WidgetPosition = "bottom-right" | "bottom-left";

export interface Business {
  id: string;
  owner_id: string;
  name: string;
  industry: Industry;
  description: string | null;
  phone: string | null;
  email: string | null;
  website: string | null;
  address: string | null;
  timezone: string;
  greeting: string;
  escalation_phone: string | null;
  widget_enabled: boolean;
  widget_color: string;
  widget_position: WidgetPosition;
  created_at: string;
  updated_at: string;
}

export interface Agent {
  id: string;
  business_id: string;
  name: string;
  role: string;
  voice: AgentVoice;
  model: string;
  temperature: number;
  system_prompt: string | null;
  is_active: boolean;
  transfer_enabled: boolean;
  created_at: string;
  updated_at: string;
}

export interface Service {
  id: string;
  business_id: string;
  name: string;
  description: string | null;
  duration_minutes: number;
  price: number | null;
  is_active: boolean;
  created_at: string;
}

export interface Faq {
  id: string;
  business_id: string;
  question: string;
  answer: string;
  category: string | null;
  is_active: boolean;
  created_at: string;
}

export interface Appointment {
  id: string;
  business_id: string;
  customer_name: string;
  customer_phone: string | null;
  customer_email: string | null;
  service_id: string | null;
  scheduled_at: string;
  duration_minutes: number;
  status: AppointmentStatus;
  notes: string | null;
  created_at: string;
}

export interface TranscriptMessage {
  role: "user" | "assistant" | "system";
  text: string;
  at?: string;
}

export interface Conversation {
  id: string;
  business_id: string;
  caller_name: string | null;
  caller_phone: string | null;
  channel: ConversationChannel;
  duration_seconds: number;
  sentiment: ConversationSentiment;
  summary: string | null;
  transcript: TranscriptMessage[];
  outcome: string | null;
  created_at: string;
}

export interface WidgetConfig {
  id: string;
  name: string;
  greeting: string;
  widget_enabled: boolean;
  widget_color: string;
  widget_position: WidgetPosition;
}
