import type {
  AgentVoice,
  AppointmentStatus,
  ConversationSentiment,
  Industry,
  WidgetPosition,
} from "@/types";

export const APP_NAME = "VoxDesk";

export const NAV_ITEMS = [
  { href: "/dashboard", label: "Overview", icon: "LayoutDashboard" },
  { href: "/dashboard/agents", label: "Agents", icon: "Bot" },
  { href: "/dashboard/appointments", label: "Appointments", icon: "CalendarClock" },
  { href: "/dashboard/conversations", label: "Conversations", icon: "MessageSquare" },
  { href: "/dashboard/services", label: "Services", icon: "Wrench" },
  { href: "/dashboard/faqs", label: "FAQs", icon: "HelpCircle" },
  { href: "/dashboard/analytics", label: "Analytics", icon: "BarChart3" },
  { href: "/dashboard/widget", label: "Voice Widget", icon: "Code2" },
  { href: "/dashboard/settings", label: "Settings", icon: "Settings" },
] as const;

export const INDUSTRIES: { value: Industry; label: string }[] = [
  { value: "auto_repair", label: "Auto Repair" },
  { value: "restaurant", label: "Restaurant" },
  { value: "healthcare", label: "Healthcare" },
  { value: "salon", label: "Salon & Spa" },
  { value: "legal", label: "Legal Services" },
  { value: "real_estate", label: "Real Estate" },
  { value: "home_services", label: "Home Services" },
  { value: "other", label: "Other" },
];

export const VOICES: { value: AgentVoice; label: string }[] = [
  { value: "alloy", label: "Alloy — neutral" },
  { value: "ash", label: "Ash — warm" },
  { value: "ballad", label: "Ballad — expressive" },
  { value: "coral", label: "Coral — friendly" },
  { value: "echo", label: "Echo — clear" },
  { value: "sage", label: "Sage — calm" },
  { value: "shimmer", label: "Shimmer — bright" },
  { value: "verse", label: "Verse — confident" },
];

export const WIDGET_POSITIONS: { value: WidgetPosition; label: string }[] = [
  { value: "bottom-right", label: "Bottom right" },
  { value: "bottom-left", label: "Bottom left" },
];

export const APPOINTMENT_STATUSES: {
  value: AppointmentStatus;
  label: string;
  className: string;
}[] = [
  { value: "pending", label: "Pending", className: "text-amber-600 dark:text-amber-400 border-amber-500/30 bg-amber-500/10" },
  { value: "confirmed", label: "Confirmed", className: "text-brand-600 dark:text-brand-400 border-brand-500/25 bg-brand-500/10" },
  { value: "completed", label: "Completed", className: "text-sky-600 dark:text-sky-400 border-sky-500/25 bg-sky-500/10" },
  { value: "cancelled", label: "Cancelled", className: "text-red-600 dark:text-red-400 border-red-500/25 bg-red-500/10" },
];

export const SENTIMENTS: {
  value: ConversationSentiment;
  label: string;
  className: string;
}[] = [
  { value: "positive", label: "Positive", className: "text-brand-600 dark:text-brand-400 border-brand-500/25 bg-brand-500/10" },
  { value: "neutral", label: "Neutral", className: "text-slate-500 dark:text-slate-400 border-slate-400/25 bg-slate-400/10" },
  { value: "negative", label: "Negative", className: "text-red-600 dark:text-red-400 border-red-500/25 bg-red-500/10" },
];

export const TIMEZONES = [
  "America/New_York",
  "America/Chicago",
  "America/Denver",
  "America/Los_Angeles",
  "America/Phoenix",
  "Europe/London",
  "Europe/Berlin",
  "Asia/Dubai",
  "Asia/Kolkata",
  "Asia/Singapore",
  "Australia/Sydney",
];

export function defaultSystemPrompt(businessName: string, industry: string) {
  return `You are the friendly AI receptionist for ${businessName}, a ${industry.replace(
    /_/g,
    " "
  )} business.

Your goals:
1. Greet the caller warmly and find out how you can help.
2. Answer questions accurately using the business FAQs and services provided to you.
3. Book, reschedule, or check appointments using the available tools.
4. Capture the caller's name and phone number before booking.
5. If you cannot help or the caller asks for a human, offer to transfer them.

Guidelines:
- Keep responses short and conversational — this is a live voice call.
- Never invent prices, availability, or policies. If unknown, say you'll have someone follow up.
- Confirm appointment details before finalizing.
- Be patient, polite, and professional at all times.`;
}
