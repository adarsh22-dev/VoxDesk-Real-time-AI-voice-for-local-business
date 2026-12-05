import { createClient } from "@/lib/supabase/client";
import type { Appointment, AppointmentStatus } from "@/types";
import type { AppointmentInput } from "@/validations";

export async function listAppointments(
  businessId: string
): Promise<Appointment[]> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("appointments")
    .select("*")
    .eq("business_id", businessId)
    .order("scheduled_at", { ascending: true });

  if (error) throw new Error(error.message);
  return (data as Appointment[]) ?? [];
}

export async function createAppointment(
  businessId: string,
  input: AppointmentInput
): Promise<Appointment> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("appointments")
    .insert({ ...input, business_id: businessId })
    .select("*")
    .single();

  if (error) throw new Error(error.message);
  return data as Appointment;
}

export async function updateAppointmentStatus(
  id: string,
  status: AppointmentStatus
): Promise<Appointment> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("appointments")
    .update({ status })
    .eq("id", id)
    .select("*")
    .single();

  if (error) throw new Error(error.message);
  return data as Appointment;
}

export async function deleteAppointment(id: string): Promise<void> {
  const supabase = createClient();
  const { error } = await supabase.from("appointments").delete().eq("id", id);
  if (error) throw new Error(error.message);
}
