import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import type { Business } from "@/types";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const businessId = searchParams.get("businessId");

  if (!businessId) {
    return NextResponse.json(
      { error: "businessId is required." },
      { status: 400 }
    );
  }

  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("businesses")
    .select(
      "id, name, greeting, widget_enabled, widget_color, widget_position"
    )
    .eq("id", businessId)
    .maybeSingle();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  if (!data) {
    return NextResponse.json({ error: "Business not found." }, { status: 404 });
  }

  const business = data as Pick<
    Business,
    | "id"
    | "name"
    | "greeting"
    | "widget_enabled"
    | "widget_color"
    | "widget_position"
  >;

  if (!business.widget_enabled) {
    return NextResponse.json(
      { error: "Widget is disabled for this business." },
      { status: 404 }
    );
  }

  return NextResponse.json(business);
}
