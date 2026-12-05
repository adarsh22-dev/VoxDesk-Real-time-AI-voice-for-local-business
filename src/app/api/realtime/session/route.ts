import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { TOOL_DEFINITIONS } from "@/ai/tools";
import { defaultSystemPrompt } from "@/constants";
import type { Agent, Business, Faq, Service } from "@/types";

export const dynamic = "force-dynamic";

interface SessionBody {
  businessId?: string;
  agentId?: string;
}

export async function POST(request: Request) {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "OPENAI_API_KEY is not configured on the server." },
      { status: 500 }
    );
  }

  let body: SessionBody;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const { businessId, agentId } = body;
  if (!businessId) {
    return NextResponse.json(
      { error: "businessId is required." },
      { status: 400 }
    );
  }

  const supabase = createAdminClient();

  const { data: businessData, error: businessError } = await supabase
    .from("businesses")
    .select("*")
    .eq("id", businessId)
    .maybeSingle();

  if (businessError || !businessData) {
    return NextResponse.json({ error: "Business not found." }, { status: 404 });
  }
  const business = businessData as Business;

  let agentQuery = supabase.from("agents").select("*").eq("business_id", businessId);
  if (agentId) {
    agentQuery = agentQuery.eq("id", agentId);
  } else {
    agentQuery = agentQuery.eq("is_active", true);
  }
  const { data: agentData } = await agentQuery
    .order("created_at", { ascending: true })
    .limit(1)
    .maybeSingle();
  const agent = (agentData as Agent | null) ?? null;

  const { data: services } = await supabase
    .from("services")
    .select("name, description, duration_minutes, price")
    .eq("business_id", businessId)
    .eq("is_active", true);
  const { data: faqs } = await supabase
    .from("faqs")
    .select("question, answer")
    .eq("business_id", businessId)
    .eq("is_active", true);

  const servicesText = ((services as Service[]) ?? [])
    .map(
      (s) =>
        `- ${s.name}${s.description ? `: ${s.description}` : ""} (${
          s.duration_minutes
        } min${s.price !== null && s.price !== undefined ? `, $${s.price}` : ""})`
    )
    .join("\n");

  const faqsText = ((faqs as Faq[]) ?? [])
    .map((f) => `Q: ${f.question}\nA: ${f.answer}`)
    .join("\n\n");

  const basePrompt =
    agent?.system_prompt?.trim() ||
    defaultSystemPrompt(business.name, business.industry);

  const instructions = [
    basePrompt,
    "",
    `Business: ${business.name}`,
    business.description ? `About: ${business.description}` : "",
    business.phone ? `Phone: ${business.phone}` : "",
    business.address ? `Address: ${business.address}` : "",
    business.website ? `Website: ${business.website}` : "",
    business.timezone ? `Timezone: ${business.timezone}` : "",
    servicesText ? `\nServices offered:\n${servicesText}` : "",
    faqsText ? `\nKnowledge base:\n${faqsText}` : "",
    business.escalation_phone
      ? `\nWhen transferring, the team can be reached at ${business.escalation_phone}.`
      : "",
    `\nBusiness id for tool calls: ${business.id}. Always include this id.`,
  ]
    .filter(Boolean)
    .join("\n");

  const model = process.env.OPENAI_REALTIME_MODEL || "gpt-4o-realtime-preview";
  const voice = agent?.voice || "alloy";
  const temperature = Number(agent?.temperature ?? 0.7);

  const openaiRes = await fetch("https://api.openai.com/v1/realtime/sessions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model,
      voice,
      instructions,
      temperature,
      input_audio_transcription: { model: "whisper-1" },
      turn_detection: { type: "server_vad", silence_duration_ms: 600 },
      tools: TOOL_DEFINITIONS,
      tool_choice: "auto",
    }),
  });

  if (!openaiRes.ok) {
    const detail = await openaiRes.text();
    return NextResponse.json(
      { error: "Failed to create realtime session.", detail },
      { status: 502 }
    );
  }

  const session = (await openaiRes.json()) as {
    client_secret?: { value?: string };
    id?: string;
  };
  const clientSecret = session.client_secret?.value;
  if (!clientSecret) {
    return NextResponse.json(
      { error: "OpenAI did not return a client secret." },
      { status: 502 }
    );
  }

  return NextResponse.json({
    clientSecret,
    model,
    voice,
    businessId: business.id,
    businessName: business.name,
    greeting: business.greeting,
    agentName: agent?.name ?? "AI Receptionist",
  });
}
