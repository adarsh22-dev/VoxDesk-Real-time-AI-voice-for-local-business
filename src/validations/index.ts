import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email("Enter a valid email"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export const signupSchema = z.object({
  fullName: z.string().min(2, "Enter your name"),
  businessName: z.string().min(2, "Enter your business name"),
  email: z.string().email("Enter a valid email"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

export const businessSchema = z.object({
  name: z.string().min(2, "Business name is required"),
  industry: z.string().min(1),
  description: z.string().max(1000).optional().nullable(),
  phone: z.string().max(40).optional().nullable(),
  email: z.string().email("Enter a valid email").optional().nullable().or(z.literal("")),
  website: z.string().max(200).optional().nullable(),
  address: z.string().max(300).optional().nullable(),
  timezone: z.string().min(1),
  greeting: z.string().max(500).optional(),
  escalation_phone: z.string().max(40).optional().nullable(),
});

export const agentSchema = z.object({
  name: z.string().min(2, "Agent name is required"),
  role: z.string().min(2),
  voice: z.string().min(1),
  temperature: z.coerce.number().min(0).max(1),
  system_prompt: z.string().max(8000).optional().nullable(),
  transfer_enabled: z.boolean(),
  is_active: z.boolean(),
});

export const serviceSchema = z.object({
  name: z.string().min(2, "Service name is required"),
  description: z.string().max(1000).optional().nullable(),
  duration_minutes: z.coerce.number().int().min(5).max(480),
  price: z.coerce.number().min(0).optional().nullable(),
  is_active: z.boolean(),
});

export const faqSchema = z.object({
  question: z.string().min(3, "Question is required"),
  answer: z.string().min(3, "Answer is required"),
  category: z.string().max(60).optional().nullable(),
  is_active: z.boolean(),
});

export const appointmentSchema = z.object({
  customer_name: z.string().min(2, "Customer name is required"),
  customer_phone: z.string().max(40).optional().nullable(),
  customer_email: z.string().email("Enter a valid email").optional().nullable().or(z.literal("")),
  service_id: z.string().optional().nullable(),
  scheduled_at: z.string().min(1, "Pick a date and time"),
  duration_minutes: z.coerce.number().int().min(5).max(480),
  status: z.enum(["pending", "confirmed", "completed", "cancelled"]),
  notes: z.string().max(1000).optional().nullable(),
});

export const widgetSchema = z.object({
  widget_enabled: z.boolean(),
  widget_color: z.string().regex(/^#[0-9a-fA-F]{6}$/, "Use a hex color"),
  widget_position: z.enum(["bottom-right", "bottom-left"]),
  greeting: z.string().max(500),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type SignupInput = z.infer<typeof signupSchema>;
export type BusinessInput = z.infer<typeof businessSchema>;
export type AgentInput = z.infer<typeof agentSchema>;
export type ServiceInput = z.infer<typeof serviceSchema>;
export type FaqInput = z.infer<typeof faqSchema>;
export type AppointmentInput = z.infer<typeof appointmentSchema>;
export type WidgetInput = z.infer<typeof widgetSchema>;
