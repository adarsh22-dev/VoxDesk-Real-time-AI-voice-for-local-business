import { createClient } from "@/lib/supabase/client";
import type { Business } from "@/types";

export async function getMyBusiness(): Promise<Business | null> {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data, error } = await supabase
    .from("businesses")
    .select("*")
    .eq("owner_id", user.id)
    .maybeSingle();

  if (error) throw new Error(error.message);
  return (data as Business) ?? null;
}

export async function updateBusiness(
  id: string,
  patch: Partial<Business>
): Promise<Business> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("businesses")
    .update({ ...patch, updated_at: new Date().toISOString() })
    .eq("id", id)
    .select("*")
    .single();

  if (error) throw new Error(error.message);
  return data as Business;
}
