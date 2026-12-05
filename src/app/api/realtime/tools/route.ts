import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import type { Appointment, Faq, Service } from "@/types";

export const dynamic = "force-dynamic";

interface ToolBody {
  businessId?: string;
  name?: string;
  arguments?: string | Record<string, unknown>;
}

function parseArgs(input: ToolBody["arguments"]): Record<string, unknown> {
  if (!input) return {};
  if (typeof input === "string") {
    try {
      return JSON.parse(input) as Record<string, unknown>;
    } catch {
      return {};
    }
  }
  return input;
}

export async function POST(request: Request) {
  let body: ToolBody;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const { businessId, name } = body;
  if (!businessId || !name) {
    return NextResponse.json(
      { error: "businessId and name are required." },
      { status: 400 }
    );
  }

  const args = parseArgs(body.arguments);
  const supabase = createAdminClient();

  try {
    switch (name) {
      case "lookup_faq": {
        const query = String(args.query ?? "").trim();
        if (!query) return json({ error: "No query provided." });
        const { data } = await supabase
          .from("faqs")
          .select("question, answer")
          .eq("business_id", businessId)
          .eq("is_active", true)
          .or(`question.ilike.%${query}%,answer.ilike.%${query}%`)
          .limit(3);
        const faqs = (data as Faq[]) ?? [];
        return json({
          found: faqs.length > 0,
          results: faqs,
          message:
            faqs.length > 0
              ? "Use these answers to respond to the caller."
              : "No matching FAQ found. Offer to have the team follow up.",
        });
      }

      case "list_services": {
        const { data } = await supabase
          .from("services")
          .select("id, name, description, duration_minutes, price")
          .eq("business_id", businessId)
          .eq("is_active", true);
        return json({ services: (data as Service[]) ?? [] });
      }

      case "check_availability": {
        const date = String(args.date ?? "").slice(0, 10);
        if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
          return json({ error: "date must be YYYY-MM-DD." });
        }
        const start = new Date(`${date}T00:00:00`);
        const end = new Date(start.getTime() + 24 * 60 * 60 * 1000);
        const { data } = await supabase
          .from("appointments")
          .select("scheduled_at, duration_minutes")
          .eq("business_id", businessId)
          .gte("scheduled_at", start.toISOString())
          .lt("scheduled_at", end.toISOString())
          .neq("status", "cancelled");
        const booked = (data as Appointment[]) ?? [];

        const slots: string[] = [];
        for (let hour = 9; hour < 17; hour++) {
          for (const minute of [0, 30]) {
            const slot = new Date(start);
            slot.setHours(hour, minute, 0, 0);
            if (slot.getTime() < Date.now()) continue;
            const taken = booked.some((b) => {
              const bStart = new Date(b.scheduled_at).getTime();
              const bEnd = bStart + (b.duration_minutes || 30) * 60 * 1000;
              return slot.getTime() >= bStart && slot.getTime() < bEnd;
            });
            if (!taken) slots.push(slot.toISOString());
          }
        }
        return json({
          date,
          available_slots: slots,
          booked_count: booked.length,
        });
      }

      case "book_appointment": {
        const customerName = String(args.customer_name ?? "").trim();
        const customerPhone = String(args.customer_phone ?? "").trim();
        const scheduledAt = String(args.scheduled_at ?? "").trim();
        if (!customerName || !customerPhone || !scheduledAt) {
          return json({
            error:
              "customer_name, customer_phone, and scheduled_at are required.",
          });
        }
        const scheduled = new Date(scheduledAt);
        if (Number.isNaN(scheduled.getTime())) {
          return json({ error: "scheduled_at is not a valid date." });
        }

        const serviceId =
          typeof args.service_id === "string" && args.service_id
            ? args.service_id
            : null;

        let duration = 30;
        if (serviceId) {
          const { data: service } = await supabase
            .from("services")
            .select("duration_minutes")
            .eq("id", serviceId)
            .eq("business_id", businessId)
            .maybeSingle();
          if (service) duration = Number(service.duration_minutes) || 30;
        }

        const { data, error } = await supabase
          .from("appointments")
          .insert({
            business_id: businessId,
            customer_name: customerName,
            customer_phone: customerPhone,
            service_id: serviceId,
            scheduled_at: scheduled.toISOString(),
            duration_minutes: duration,
            status: "confirmed",
            notes: typeof args.notes === "string" ? args.notes : null,
          })
          .select("*")
          .single();

        if (error) {
          return json({ error: error.message });
        }
        return json({
          success: true,
          appointment: data,
          message: `Appointment confirmed for ${customerName} on ${scheduled.toLocaleString()}.`,
        });
      }

      case "transfer_to_human": {
        return json({
          success: true,
          action: "transfer",
          reason: String(args.reason ?? "Caller requested a human."),
          message:
            "Let the caller know you are transferring them to a team member now.",
        });
      }

      default:
        return json({ error: `Unknown tool: ${name}` }, 400);
    }
  } catch (error) {
    return json(
      { error: error instanceof Error ? error.message : "Tool failed." },
      500
    );
  }
}

function json(payload: unknown, status = 200) {
  return NextResponse.json(payload, { status });
}
