import { createClient } from "@/lib/supabase/client";
import type { Agent } from "@/types";
import type { AgentInput } from "@/validations";

export async function listAgents(businessId: string): Promise<Agent[]> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("agents")
    .select("*")
    .eq("business_id", businessId)
    .order("created_at", { ascending: true });

  if (error) throw new Error(error.message);
  return (data as Agent[]) ?? [];
}

export async function getAgent(id: string): Promise<Agent | null> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("agents")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error) throw new Error(error.message);
  return (data as Agent) ?? null;
}

export async function createAgent(
  businessId: string,
  input: AgentInput
): Promise<Agent> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("agents")
    .insert({ ...input, business_id: businessId })
    .select("*")
    .single();

  if (error) throw new Error(error.message);
  return data as Agent;
}

export async function updateAgent(
  id: string,
  input: Partial<AgentInput>
): Promise<Agent> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("agents")
    .update({ ...input, updated_at: new Date().toISOString() })
    .eq("id", id)
    .select("*")
    .single();

  if (error) throw new Error(error.message);
  return data as Agent;
}

export async function deleteAgent(id: string): Promise<void> {
  const supabase = createClient();
  const { error } = await supabase.from("agents").delete().eq("id", id);
  if (error) throw new Error(error.message);
}
