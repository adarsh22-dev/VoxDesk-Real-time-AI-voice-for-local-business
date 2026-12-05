import { createClient } from "@/lib/supabase/client";
import type { Faq } from "@/types";
import type { FaqInput } from "@/validations";

export async function listFaqs(businessId: string): Promise<Faq[]> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("faqs")
    .select("*")
    .eq("business_id", businessId)
    .order("created_at", { ascending: true });

  if (error) throw new Error(error.message);
  return (data as Faq[]) ?? [];
}

export async function createFaq(
  businessId: string,
  input: FaqInput
): Promise<Faq> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("faqs")
    .insert({ ...input, business_id: businessId })
    .select("*")
    .single();

  if (error) throw new Error(error.message);
  return data as Faq;
}

export async function updateFaq(
  id: string,
  input: Partial<FaqInput>
): Promise<Faq> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("faqs")
    .update(input)
    .eq("id", id)
    .select("*")
    .single();

  if (error) throw new Error(error.message);
  return data as Faq;
}

export async function deleteFaq(id: string): Promise<void> {
  const supabase = createClient();
  const { error } = await supabase.from("faqs").delete().eq("id", id);
  if (error) throw new Error(error.message);
}
