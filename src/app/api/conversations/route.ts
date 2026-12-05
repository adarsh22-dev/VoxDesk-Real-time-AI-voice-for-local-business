import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import type { TranscriptMessage } from "@/types";

export const dynamic = "force-dynamic";

interface ConversationBody {
  businessId?: string;
  caller_name?: string | null;
  caller_phone?: string | null;
  duration_seconds?: number;
  transcript?: TranscriptMessage[];
  summary?: string | null;
  sentiment?: "positive" | "neutral" | "negative";
  outcome?: string | null;
}

export async function POST(request: Request) {
  let body: ConversationBody;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  if (!body.businessId) {
    return NextResponse.json(
      { error: "businessId is required." },
      { status: 400 }
    );
  }

  const transcript = Array.isArray(body.transcript) ? body.transcript : [];
  const summary =
    body.summary ??
    (transcript.length > 0
      ? transcript
          .slice(-4)
          .map((m) => `${m.role}: ${m.text}`)
          .join(" ")
          .slice(0, 280)
      : null);

  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("conversations")
    .insert({
      business_id: body.businessId,
      caller_name: body.caller_name ?? null,
      caller_phone: body.caller_phone ?? null,
      channel: "widget",
      duration_seconds: Math.max(0, Math.round(body.duration_seconds ?? 0)),
      sentiment: body.sentiment ?? "neutral",
      summary,
      transcript,
      outcome: body.outcome ?? null,
    })
    .select("id")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ id: data.id }, { status: 201 });
}

export async function GET() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const { data: business } = await supabase
    .from("businesses")
    .select("id")
    .eq("owner_id", user.id)
    .maybeSingle();

  if (!business) {
    return NextResponse.json({ conversations: [] });
  }

  const { data, error } = await supabase
    .from("conversations")
    .select("*")
    .eq("business_id", business.id)
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ conversations: data ?? [] });
}
