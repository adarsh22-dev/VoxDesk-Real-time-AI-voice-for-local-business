import { createClient } from "@/lib/supabase/client";
import type { Conversation, TranscriptMessage } from "@/types";

export async function listConversations(
  businessId: string
): Promise<Conversation[]> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("conversations")
    .select("*")
    .eq("business_id", businessId)
    .order("created_at", { ascending: false });

  if (error) throw new Error(error.message);
  return ((data as Conversation[]) ?? []).map(normalize);
}

export async function getConversation(id: string): Promise<Conversation | null> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("conversations")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error) throw new Error(error.message);
  return data ? normalize(data as Conversation) : null;
}

export async function saveConversation(input: {
  businessId: string;
  caller_name?: string | null;
  caller_phone?: string | null;
  duration_seconds: number;
  transcript: TranscriptMessage[];
  summary?: string | null;
  sentiment?: "positive" | "neutral" | "negative";
  outcome?: string | null;
}): Promise<void> {
  const res = await fetch("/api/conversations", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error ?? "Failed to save conversation");
  }
}

function normalize(row: Conversation): Conversation {
  return {
    ...row,
    transcript: Array.isArray(row.transcript) ? row.transcript : [],
    duration_seconds: Number(row.duration_seconds) || 0,
  };
}
