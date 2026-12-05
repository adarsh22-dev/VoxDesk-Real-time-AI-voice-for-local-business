import { createClient } from "@/lib/supabase/client";
import type { Service } from "@/types";
import type { ServiceInput } from "@/validations";

export async function listServices(businessId: string): Promise<Service[]> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("services")
    .select("*")
    .eq("business_id", businessId)
    .order("created_at", { ascending: true });

  if (error) throw new Error(error.message);
  return ((data as Service[]) ?? []).map((s) => ({
    ...s,
    price: s.price === null ? null : Number(s.price),
  }));
}

export async function createService(
  businessId: string,
  input: ServiceInput
): Promise<Service> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("services")
    .insert({ ...input, business_id: businessId })
    .select("*")
    .single();

  if (error) throw new Error(error.message);
  return data as Service;
}

export async function updateService(
  id: string,
  input: Partial<ServiceInput>
): Promise<Service> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("services")
    .update(input)
    .eq("id", id)
    .select("*")
    .single();

  if (error) throw new Error(error.message);
  return data as Service;
}

export async function deleteService(id: string): Promise<void> {
  const supabase = createClient();
  const { error } = await supabase.from("services").delete().eq("id", id);
  if (error) throw new Error(error.message);
}
