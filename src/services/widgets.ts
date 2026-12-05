import { createClient } from "@/lib/supabase/client";
import type { Business, WidgetConfig, WidgetPosition } from "@/types";
import type { WidgetInput } from "@/validations";

export async function getWidgetSettings(
  businessId: string
): Promise<WidgetConfig | null> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("businesses")
    .select("id, name, greeting, widget_enabled, widget_color, widget_position")
    .eq("id", businessId)
    .maybeSingle();

  if (error) throw new Error(error.message);
  return (data as WidgetConfig) ?? null;
}

export async function updateWidgetSettings(
  businessId: string,
  input: WidgetInput
): Promise<Business> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("businesses")
    .update({
      widget_enabled: input.widget_enabled,
      widget_color: input.widget_color,
      widget_position: input.widget_position as WidgetPosition,
      greeting: input.greeting,
      updated_at: new Date().toISOString(),
    })
    .eq("id", businessId)
    .select("*")
    .single();

  if (error) throw new Error(error.message);
  return data as Business;
}
