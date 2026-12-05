"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  Bot,
  Building2,
  CalendarClock,
  Car,
  Check,
  CheckCircle2,
  Clock,
  Github,
  Globe,
  Headphones,
  HelpCircle,
  Linkedin,
  Lock,
  MessageSquare,
  Mic,
  PhoneCall,
  Play,
  ShieldCheck,
  Sparkles,
  Star,
  Stethoscope,
  TrendingUp,
  Twitter,
  Users,
  UtensilsCrossed,
  Wrench,
  Zap,
} from "lucide-react";
import { APP_NAME } from "@/constants";
import { cn } from "@/lib/utils";
import { VoiceWidget } from "@/components/voice/VoiceWidget";
import { VoiceOrb } from "@/components/voice/VoiceOrb";
import { Waveform } from "@/components/voice/Waveform";
import { ThemeToggle } from "@/components/ui/ThemeToggle";

const features = [
  {
    icon: PhoneCall,
    title: "AI call answering",
    description:
      "Pick up every call in a natural, human-like voice — during lunch rushes, after hours, and on weekends.",
    accent: "bg-brand-500/10 text-brand-600 dark:text-brand-400",
  },
  {
    icon: CalendarClock,
    title: "Smart scheduling",
    description:
      "Checks live availability, books, reschedules, and confirms appointments without a single back-and-forth.",
    accent: "bg-violet-500/10 text-violet-600 dark:text-violet-400",
  },
  {
    icon: HelpCircle,
    title: "Knowledge base & FAQs",
    description:
      "Trained on your services, pricing, hours, and policies so answers are always accurate and on-brand.",
    accent: "bg-sky-500/10 text-sky-600 dark:text-sky-400",
  },
  {
    icon: MessageSquare,
    title: "Real-time transcription",
    description:
      "Every conversation is captured, summarized, and searchable — your team stays in the loop effortlessly.",
    accent: "bg-brand-500/10 text-brand-600 dark:text-brand-400",
  },
  {
    icon: BarChart3,
    title: "Analytics & performance",
    description:
      "Track call volume, sentiment, outcomes, and agent performance from a single clean dashboard.",
    accent: "bg-violet-500/10 text-violet-600 dark:text-violet-400",
  },
  {
    icon: ShieldCheck,
    title: "Human handoff & escalation",
    description:
      "Warmly transfers to your team when a caller asks for a person or needs urgent attention.",
    accent: "bg-sky-500/10 text-sky-600 dark:text-sky-400",
  },
];

const industries = [
  {
    icon: Car,
    title: "Automotive",
    description:
      "Service advisors that book repairs, quote maintenance, and capture after-hours leads.",
    bullets: ["Book service & repairs", "Answer pricing questions", "After-hours intake"],
    accent: "bg-brand-500/10 text-brand-600 dark:text-brand-400",
  },
  {
    icon: UtensilsCrossed,
    title: "Restaurants",
    description:
      "Reservation lines that never miss a table, even on a Friday night rush.",
    bullets: ["Take reservations", "Menu, hours & parking", "Large party requests"],
    accent: "bg-violet-500/10 text-violet-600 dark:text-violet-400",
  },
  {
    icon: Stethoscope,
    title: "Healthcare",
    description:
      "Front-desk coverage that schedules visits, answers patient FAQs, and sends reminders.",
    bullets: ["Appointment scheduling", "Insurance & policy FAQs", "Patient reminders"],
    accent: "bg-sky-500/10 text-sky-600 dark:text-sky-400",
  },
  {
    icon: Wrench,
    title: "Home Services",
    description:
      "Dispatch and quoting agents that qualify jobs and route urgent requests fast.",
    bullets: ["Dispatch & quotes", "Service area checks", "Emergency triage"],
    accent: "bg-brand-500/10 text-brand-600 dark:text-brand-400",
  },
];

const DEMO_INDUSTRIES = [
  "Auto Repair",
  "Restaurants",
  "Healthcare",
  "Home Services",
] as const;
type DemoIndustry = (typeof DEMO_INDUSTRIES)[number];

const demoTranscripts: Record<
  DemoIndustry,
  { business: string; lines: { from: "agent" | "caller"; text: string }[]; outcome: string }
> = {
  "Auto Repair": {
    business: "Smith Auto Repair",
    lines: [
      { from: "agent", text: "Hi, you’ve reached Smith Auto Repair. How can I help?" },
      { from: "caller", text: "I’d like to book an oil change this Friday." },
      { from: "agent", text: "Happy to help. I have Friday at 10:00 AM or 2:30 PM — which works better?" },
      { from: "caller", text: "2:30 works." },
      { from: "agent", text: "Booked for 2:30 PM with Mike. I’ll text you a confirmation." },
    ],
    outcome: "Appointment booked · Friday 2:30 PM",
  },
  Restaurants: {
    business: "Bella Cucina",
    lines: [
      { from: "agent", text: "Thanks for calling Bella Cucina! Are you calling for a reservation?" },
      { from: "caller", text: "Yes, a table for four on Saturday around 7." },
      { from: "agent", text: "We have 7:15 PM available on the patio or 7:45 PM inside. Which do you prefer?" },
      { from: "caller", text: "The patio at 7:15." },
      { from: "agent", text: "You’re set for four on the patio at 7:15 PM. See you Saturday!" },
    ],
    outcome: "Reservation confirmed · Sat 7:15 PM",
  },
  Healthcare: {
    business: "Northside Family Clinic",
    lines: [
      { from: "agent", text: "Northside Clinic, this is Ava. How can I help you today?" },
      { from: "caller", text: "I need a follow-up with Dr. Patel next week." },
      { from: "agent", text: "I can offer Tuesday at 9:40 AM or Thursday at 3:00 PM. Does either work?" },
      { from: "caller", text: "Thursday afternoon is perfect." },
      { from: "agent", text: "Booked with Dr. Patel on Thursday at 3:00 PM. A reminder will be sent." },
    ],
    outcome: "Visit scheduled · Thu 3:00 PM",
  },
  "Home Services": {
    business: "BrightHome Services",
    lines: [
      { from: "agent", text: "BrightHome Services — how can I help with your home today?" },
      { from: "caller", text: "My AC is blowing warm air. Can someone come out?" },
      { from: "agent", text: "I’m sorry to hear that. We have a tech available tomorrow between 8–10 AM. Shall I book it?" },
      { from: "caller", text: "Yes, please. It’s a rental unit." },
      { from: "agent", text: "Booked for tomorrow, 8–10 AM. I’ve noted it’s a rental property." },
    ],
    outcome: "Service call dispatched · Tomorrow 8–10 AM",
  },
};

const steps = [
  {
    title: "Create your agent",
    description:
      "Choose your business type and give your AI receptionist a name and personality.",
  },
  {
    title: "Teach it your business",
    description:
      "Add services, hours, and FAQs. Connect availability so it can book real appointments.",
  },
  {
    title: "Go live everywhere",
    description:
      "Attach a phone number or embed the voice widget on your site. Publishing takes one click.",
  },
];

const metrics = [
  { icon: Clock, value: "<1s", label: "Response time" },
  { icon: Headphones, value: "24/7", label: "Always answering" },
  { icon: TrendingUp, value: "80%", label: "Calls automated" },
  { icon: Users, value: "4.9/5", label: "Customer rating" },
];

const testimonials = [
  {
    quote:
      "We stopped losing after-hours calls completely. The AI books jobs while we sleep — it paid for itself in the first week.",
    name: "Marcus Reed",
    role: "Owner, Smith Auto Repair",
    initials: "MR",
  },
  {
    quote:
      "Our front desk used to be chaos at dinner service. Now reservations run themselves and the phone never rings off the hook.",
    name: "Elena Rossi",
    role: "General Manager, Bella Cucina",
    initials: "ER",
  },
  {
    quote:
      "Patients get answers instantly and our no-show rate dropped. It feels like we hired a full-time receptionist for a fraction of the cost.",
    name: "Dr. Priya Patel",
    role: "Northside Family Clinic",
    initials: "PP",
  },
];

const pricing = [
  {
    name: "Starter",
    price: 49,
    description: "For solo operators testing the waters.",
    features: [
      "1 AI voice agent",
      "300 call minutes / month",
      "Appointment booking",
      "Website widget",
      "Email support",
    ],
    highlighted: false,
  },
  {
    name: "Growth",
    price: 99,
    description: "For busy local businesses that live on the phone.",
    features: [
      "3 AI voice agents",
      "1,000 call minutes / month",
      "Advanced analytics & transcripts",
      "Human handoff & escalation",
      "Phone number integration",
      "Priority support",
    ],
    highlighted: true,
  },
  {
    name: "Scale",
    price: 199,
    description: "For multi-location teams and high call volumes.",
    features: [
      "Unlimited AI agents",
      "3,000 call minutes / month",
      "Custom integrations & webhooks",
      "Multi-location routing",
      "Dedicated success manager",
      "SLA & audit logs",
    ],
    highlighted: false,
  },
];

function SectionHeading({
  eyebrow,
  title,
  description,
  dark,
}: {
  eyebrow: string;
  title: string;
  description: string;
  dark?: boolean;
}) {
  return (
    <div className="mx-auto max-w-2xl text-center">
      <p
        className={cn(
          "text-[11px] font-semibold uppercase tracking-[0.22em]",
          dark ? "text-brand-300" : "text-brand-600 dark:text-brand-400"
        )}
      >
        {eyebrow}
      </p>
      <h2 className="mt-3 font-display text-2xl font-bold tracking-tight text-slate-100 md:text-[34px]">
        {title}
      </h2>
      <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-slate-400">
        {description}
      </p>
    </div>
  );
}

export default function LandingPage() {
  const demoBusinessId = process.env.NEXT_PUBLIC_DEMO_BUSINESS_ID;
  const [industry, setIndustry] = useState<DemoIndustry>("Auto Repair");
  const transcript = demoTranscripts[industry];

  return (
    <div className="min-h-screen bg-[var(--bg-page)]">
      <header className="glass-bar sticky top-0 z-40 border-b border-[var(--border)]">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
          <Link href="/" className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg gradient-green text-[#ffffff] shadow-glow-green">
              <Mic className="h-4 w-4" />
            </span>
            <span className="font-display text-[15px] font-bold tracking-tight text-slate-100">
              {APP_NAME}
            </span>
          </Link>
          <nav className="hidden items-center gap-7 text-[13px] text-slate-500 md:flex">
            <a href="#features" className="transition-colors hover:text-slate-100">
              Product
            </a>
            <a href="#industries" className="transition-colors hover:text-slate-100">
              Industries
            </a>
            <a href="#how" className="transition-colors hover:text-slate-100">
              How it works
            </a>
            <a href="#pricing" className="transition-colors hover:text-slate-100">
              Pricing
            </a>
          </nav>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Link href="/login" className="btn-secondary hidden sm:inline-flex">
              Sign in
            </Link>
            <Link href="/signup" className="btn-primary">
              Get started
            </Link>
          </div>
        </div>
        <div className="flex gap-5 overflow-x-auto border-t border-[var(--border)] px-5 py-2 text-[12px] text-slate-500 md:hidden">
          <a href="#features" className="whitespace-nowrap">
            Product
          </a>
          <a href="#industries" className="whitespace-nowrap">
            Industries
          </a>
          <a href="#how" className="whitespace-nowrap">
            How it works
          </a>
          <a href="#pricing" className="whitespace-nowrap">
            Pricing
          </a>
        </div>
      </header>

      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0 gradient-mesh" />
        <div className="pointer-events-none absolute -left-32 top-8 h-80 w-80 rounded-full bg-violet-500/20 blur-3xl" />
        <div className="pointer-events-none absolute -right-24 bottom-0 h-72 w-72 rounded-full bg-brand-500/15 blur-3xl" />
        <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-5 py-14 md:grid-cols-[0.95fr_1.05fr] md:gap-12 md:py-14">
          <div className="animate-fade-up">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-brand-500/20 bg-brand-500/10 px-3 py-1 text-[11px] font-semibold text-brand-600 dark:text-brand-400">
              <Zap className="h-3 w-3" />
              Real-time AI voice for local business
            </span>
            <h1 className="mt-5 font-display text-4xl font-bold leading-[1.06] tracking-tight text-slate-100 sm:text-[44px] lg:text-[48px]">
              Your AI receptionist.
              <br />
              <span className="text-gradient-hero">Always on. Always ready.</span>
            </h1>
            <p className="mt-5 max-w-lg text-[15px] leading-relaxed text-slate-400">
              Never miss another customer call. {APP_NAME} answers instantly,
              books appointments, qualifies leads, and supports customers 24/7 —
              in a voice that sounds completely human.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link href="/signup" className="btn-primary h-12 px-6 text-sm">
                Start free
                <ArrowRight className="h-4 w-4" />
              </Link>
              <a href="#demo" className="btn-secondary h-12 px-6 text-sm">
                <Play className="h-4 w-4" />
                Watch live demo
              </a>
            </div>
            <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-[11px] text-slate-500">
              {["No credit card required", "Live in 5 minutes", "Cancel anytime"].map(
                (item) => (
                  <span key={item} className="flex items-center gap-1.5">
                    <Check className="h-3.5 w-3.5 text-brand-500" />
                    {item}
                  </span>
                )
              )}
            </div>
            <div className="mt-9 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-[var(--border)] pt-5 text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">
              <span className="text-slate-400">Trusted by</span>
              <span>Smith Auto</span>
              <span>Bella Cucina</span>
              <span>Northside Clinic</span>
              <span>BrightHome</span>
            </div>
          </div>

          <div className="relative animate-fade-up">
            <div className="dark relative overflow-hidden rounded-2xl border border-white/10 bg-[#0b1220]/90 shadow-[0_30px_80px_-30px_rgba(37,99,235,0.55)] backdrop-blur-xl">
              <div className="pointer-events-none absolute inset-0 grid-lines opacity-40" />
              <div className="pointer-events-none absolute -top-24 right-0 h-64 w-64 rounded-full bg-violet-500/25 blur-3xl" />
              <div className="relative p-5 sm:p-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <span className="relative flex h-9 w-9 items-center justify-center rounded-xl gradient-green text-[#ffffff]">
                      <Mic className="h-4 w-4" />
                    </span>
                    <div>
                      <p className="text-[13px] font-semibold text-slate-100">
                        Ava · AI Receptionist
                      </p>
                      <p className="text-[10px] text-slate-500">Smith Auto Repair</p>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-2 py-1 text-[10px] font-semibold text-emerald-300">
                    <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
                    Live
                  </span>
                </div>

                <div className="mt-5 flex flex-col items-center gap-2">
                  <VoiceOrb status="connected" isSpeaking size="md" />
                  <Waveform active bars={13} className="h-6" />
                  <p className="text-[10px] uppercase tracking-[0.2em] text-slate-500">
                    Listening · 00:42
                  </p>
                </div>

                <div className="mt-5 space-y-2">
                  <div className="flex gap-2">
                    <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-500/15 text-brand-300">
                      <Bot className="h-3 w-3" />
                    </div>
                    <p className="rounded-lg rounded-tl-sm bg-white/[0.04] px-3 py-2 text-[12px] text-slate-200">
                      Hi! You’ve reached Smith Auto. How can I help today?
                    </p>
                  </div>
                  <div className="flex flex-row-reverse gap-2">
                    <div className="h-6 w-6 shrink-0 rounded-full bg-violet-500/20" />
                    <p className="rounded-lg rounded-tr-sm bg-brand-500/15 px-3 py-2 text-[12px] text-slate-100">
                      I’d like to book an oil change this Friday.
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-500/15 text-brand-300">
                      <Bot className="h-3 w-3" />
                    </div>
                    <p className="rounded-lg rounded-tl-sm bg-white/[0.04] px-3 py-2 text-[12px] text-slate-200">
                      Of course! I have 10:00 AM and 2:30 PM open. Which works?
                    </p>
                  </div>
                </div>

                <div className="mt-4 flex items-center gap-2 text-[10px] text-slate-400">
                  <span className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1">
                    Appointment booking
                  </span>
                  <span className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1">
                    FAQ
                  </span>
                  <span className="ml-auto inline-flex items-center gap-1 text-slate-500">
                    <PhoneCall className="h-3 w-3" />
                    Handsfree
                  </span>
                </div>
              </div>
            </div>

            <div className="glass absolute -bottom-5 -left-4 hidden animate-float items-center gap-2 rounded-xl px-3 py-2 sm:flex">
              <CheckCircle2 className="h-4 w-4 text-emerald-500" />
              <div>
                <p className="text-[11px] font-semibold text-slate-100">
                  Appointment booked
                </p>
                <p className="text-[10px] text-slate-500">Fri · 2:30 PM · Mike</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="dark section-navy relative overflow-hidden border-y border-white/5">
        <div className="pointer-events-none absolute inset-0 grid-lines opacity-30" />
        <div className="relative mx-auto grid max-w-6xl grid-cols-2 gap-3 px-5 py-8 md:grid-cols-4">
          {metrics.map((metric) => (
            <div key={metric.label} className="glass flex items-center gap-3 rounded-xl px-4 py-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-500/15 text-brand-300">
                <metric.icon className="h-4 w-4" />
              </span>
              <div>
                <p className="text-lg font-bold leading-none text-slate-100">
                  {metric.value}
                </p>
                <p className="mt-1 text-[11px] text-slate-400">{metric.label}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section id="features" className="mx-auto max-w-6xl px-5 py-20">
        <SectionHeading
          eyebrow="Product"
          title="Everything a great receptionist does"
          description="Powered by real-time voice AI that sounds natural, understands context, and actually gets things done."
        />
        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature) => (
            <div
              key={feature.title}
              className="glass group p-5 transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_18px_40px_-24px_rgba(37,99,235,0.42)]"
            >
              <div
                className={cn(
                  "flex h-10 w-10 items-center justify-center rounded-xl",
                  feature.accent
                )}
              >
                <feature.icon className="h-[18px] w-[18px]" />
              </div>
              <h3 className="mt-4 text-sm font-semibold text-slate-100">
                {feature.title}
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section id="demo" className="dark section-navy relative overflow-hidden border-y border-white/5">
        <div className="pointer-events-none absolute inset-0 grid-lines opacity-30" />
        <div className="pointer-events-none absolute -right-16 top-10 h-72 w-72 rounded-full bg-violet-500/20 blur-3xl" />
        <div className="relative mx-auto max-w-6xl px-5 py-20">
          <SectionHeading
            eyebrow="Live demo"
            title="Hear it handle a real conversation"
            description="Pick an industry to preview how your AI receptionist greets callers, answers questions, and books the job."
            dark
          />

          <div className="mt-8 flex flex-wrap justify-center gap-2">
            {DEMO_INDUSTRIES.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setIndustry(item)}
                className={cn(
                  "rounded-lg border px-3.5 py-2 text-[12px] font-medium transition-colors",
                  industry === item
                    ? "border-brand-500/30 bg-brand-500/10 text-brand-600 dark:text-brand-300"
                    : "border-[var(--border)] bg-[var(--bg-surface)] text-slate-500 hover:text-slate-100"
                )}
              >
                {item}
              </button>
            ))}
          </div>

          <div className="mt-10 grid items-center gap-8 lg:grid-cols-[1.1fr_0.9fr]">
            <div className="glass relative overflow-hidden rounded-2xl">
              <div className="pointer-events-none absolute inset-0 grid-lines opacity-30" />
              <div className="relative p-5">
                <div className="flex items-center justify-between border-b border-white/5 pb-3">
                  <div className="flex items-center gap-2">
                    <span className="flex h-7 w-7 items-center justify-center rounded-lg gradient-green text-[#ffffff]">
                      <Mic className="h-3.5 w-3.5" />
                    </span>
                    <div>
                      <p className="text-[12px] font-semibold text-slate-100">
                        {transcript.business}
                      </p>
                      <p className="text-[10px] text-slate-500">Sample call · 01:12</p>
                    </div>
                  </div>
                  <Waveform active bars={7} />
                </div>

                <div className="mt-4 space-y-3">
                  {transcript.lines.map((line, index) => (
                    <div
                      key={index}
                      className={cn(
                        "flex gap-2",
                        line.from === "caller" && "flex-row-reverse"
                      )}
                    >
                      <div
                        className={cn(
                          "flex h-6 w-6 shrink-0 items-center justify-center rounded-full",
                          line.from === "agent"
                            ? "bg-brand-500/15 text-brand-300"
                            : "bg-violet-500/20 text-violet-300"
                        )}
                      >
                        {line.from === "agent" ? (
                          <Bot className="h-3 w-3" />
                        ) : (
                          <Users className="h-3 w-3" />
                        )}
                      </div>
                      <p
                        className={cn(
                          "max-w-[80%] rounded-lg px-3 py-2 text-[12px] leading-relaxed",
                          line.from === "agent"
                            ? "rounded-tl-sm bg-white/[0.04] text-slate-200"
                            : "rounded-tr-sm bg-brand-500/15 text-slate-100"
                        )}
                      >
                        {line.text}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="mt-4 flex items-center gap-2 rounded-lg border border-emerald-400/20 bg-emerald-400/10 px-3 py-2 text-[11px] font-medium text-emerald-300">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  {transcript.outcome}
                </div>
              </div>
            </div>

            <div>
              <h3 className="font-display text-xl font-bold text-slate-100">
                One agent. Every customer touchpoint.
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">
                Your agent isn’t a scripted bot. It understands intent, follows
                your business rules, and takes real actions inside your workflow.
              </p>
              <ul className="mt-5 space-y-3">
                {[
                  {
                    icon: PhoneCall,
                    title: "Answers instantly",
                    text: "Picks up in under a second, 24 hours a day.",
                  },
                  {
                    icon: CalendarClock,
                    title: "Books and confirms",
                    text: "Checks live availability and updates your calendar.",
                  },
                  {
                    icon: ShieldCheck,
                    title: "Escalates to humans",
                    text: "Warm handoff when a caller needs a real person.",
                  },
                  {
                    icon: MessageSquare,
                    title: "Logs every detail",
                    text: "Transcripts, summaries, and notes saved automatically.",
                  },
                ].map((item) => (
                  <li key={item.title} className="flex gap-3">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-500/10 text-brand-600 dark:text-brand-400">
                      <item.icon className="h-4 w-4" />
                    </span>
                    <div>
                      <p className="text-[13px] font-semibold text-slate-100">
                        {item.title}
                      </p>
                      <p className="text-xs text-slate-500">{item.text}</p>
                    </div>
                  </li>
                ))}
              </ul>
              <div className="mt-7 flex flex-wrap gap-3">
                {demoBusinessId ? (
                  <Link
                    href={`/widget-demo?businessId=${encodeURIComponent(demoBusinessId)}`}
                    className="btn-primary h-11 px-5 text-sm"
                  >
                    <Headphones className="h-4 w-4" />
                    Talk to the live agent
                  </Link>
                ) : (
                  <Link href="/signup" className="btn-primary h-11 px-5 text-sm">
                    Build your agent
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                )}
                <a href="#pricing" className="btn-secondary h-11 px-5 text-sm">
                  See pricing
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="industries" className="mx-auto max-w-6xl px-5 py-20">
        <SectionHeading
          eyebrow="Solutions"
          title="Built for the way your business runs"
          description="Pre-tuned for the questions and workflows local businesses deal with every single day."
        />
        <div className="mt-12 grid gap-4 sm:grid-cols-2">
          {industries.map((item) => (
            <div key={item.title} className="glass group p-6">
              <div className="flex items-start justify-between">
                <div
                  className={cn(
                    "flex h-11 w-11 items-center justify-center rounded-xl",
                    item.accent
                  )}
                >
                  <item.icon className="h-5 w-5" />
                </div>
                <ArrowRight className="h-4 w-4 text-slate-600 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-brand-500" />
              </div>
              <h3 className="mt-4 font-display text-lg font-bold text-slate-100">
                {item.title}
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
                {item.description}
              </p>
              <ul className="mt-4 flex flex-wrap gap-1.5">
                {item.bullets.map((bullet) => (
                  <li
                    key={bullet}
                    className="rounded-full border border-[var(--border)] bg-[var(--bg-overlay)] px-2.5 py-1 text-[10px] font-medium text-slate-500"
                  >
                    {bullet}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section
        id="how"
        className="dark section-navy relative overflow-hidden border-y border-white/5"
      >
        <div className="pointer-events-none absolute inset-0 grid-lines opacity-40" />
        <div className="pointer-events-none absolute -left-20 top-10 h-72 w-72 rounded-full bg-brand-500/20 blur-3xl" />
        <div className="pointer-events-none absolute -right-16 bottom-0 h-72 w-72 rounded-full bg-violet-500/20 blur-3xl" />
        <div className="relative mx-auto max-w-6xl px-5 py-20">
          <SectionHeading
            eyebrow="How it works"
            title="Live in three simple steps"
            description="No engineers, no phone hardware, no long setup. Most businesses publish their agent the same day."
            dark
          />

          <div className="mt-12 grid items-center gap-10 lg:grid-cols-2">
            <div className="space-y-3">
              {steps.map((step, index) => (
                <div
                  key={step.title}
                  className="glass flex gap-4 rounded-xl p-4"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full gradient-green text-sm font-bold text-[#ffffff]">
                    {index + 1}
                  </span>
                  <div>
                    <h3 className="text-sm font-semibold text-slate-100">
                      {step.title}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-slate-400">
                      {step.description}
                    </p>
                  </div>
                </div>
              ))}
              <div className="flex items-center gap-2 rounded-xl border border-brand-500/20 bg-brand-500/10 px-4 py-3 text-[11px] text-slate-300">
                <Sparkles className="h-4 w-4 text-brand-300" />
                Average setup time from signup to first call: 6 minutes.
              </div>
            </div>

            <div className="glass relative overflow-hidden rounded-2xl shadow-2xl">
              <div className="flex items-center justify-between border-b border-white/5 px-4 py-3">
                <div className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-red-400/70" />
                  <span className="h-2 w-2 rounded-full bg-amber-400/70" />
                  <span className="h-2 w-2 rounded-full bg-emerald-400/70" />
                </div>
                <span className="text-[10px] text-slate-500">Agent builder</span>
              </div>
              <div className="space-y-3 p-4">
                <div className="rounded-lg border border-white/5 bg-white/[0.03] p-3">
                  <p className="text-[10px] uppercase tracking-wider text-slate-500">
                    Agent name
                  </p>
                  <p className="mt-1 text-[13px] font-semibold text-slate-100">
                    Ava — Front Desk
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-lg border border-white/5 bg-white/[0.03] p-3">
                    <p className="text-[10px] uppercase tracking-wider text-slate-500">
                      Voice
                    </p>
                    <p className="mt-1 text-[12px] font-medium text-slate-200">
                      Coral · friendly
                    </p>
                  </div>
                  <div className="rounded-lg border border-white/5 bg-white/[0.03] p-3">
                    <p className="text-[10px] uppercase tracking-wider text-slate-500">
                      Personality
                    </p>
                    <p className="mt-1 text-[12px] font-medium text-slate-200">
                      Warm & concise
                    </p>
                  </div>
                </div>
                <div className="rounded-lg border border-white/5 bg-white/[0.03] p-3">
                  <div className="flex items-center justify-between">
                    <p className="text-[12px] font-medium text-slate-200">
                      Appointment booking
                    </p>
                    <span className="flex h-5 w-9 items-center rounded-full border border-brand-500/40 bg-brand-500/80 px-0.5">
                      <span className="ml-auto h-3.5 w-3.5 rounded-full bg-[#ffffff]" />
                    </span>
                  </div>
                  <div className="mt-2.5 flex items-center justify-between">
                    <p className="text-[12px] font-medium text-slate-200">
                      Human handoff
                    </p>
                    <span className="flex h-5 w-9 items-center rounded-full border border-brand-500/40 bg-brand-500/80 px-0.5">
                      <span className="ml-auto h-3.5 w-3.5 rounded-full bg-[#ffffff]" />
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  className="btn-primary w-full"
                  disabled
                  aria-disabled="true"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  Publish agent
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-20">
        <SectionHeading
          eyebrow="Customers"
          title="Businesses that stopped missing calls"
          description="From auto shops to clinics, teams use VoxDesk to answer faster and book more — without adding headcount."
        />
        <div className="mt-12 grid gap-4 md:grid-cols-3">
          {testimonials.map((item) => (
            <figure key={item.name} className="glass flex flex-col p-5">
              <div className="flex gap-0.5 text-amber-500">
                {Array.from({ length: 5 }).map((_, index) => (
                  <Star key={index} className="h-3.5 w-3.5 fill-current" />
                ))}
              </div>
              <blockquote className="mt-3 flex-1 text-[13px] leading-relaxed text-slate-300">
                “{item.quote}”
              </blockquote>
              <figcaption className="mt-4 flex items-center gap-2.5 border-t border-[var(--border)] pt-4">
                <span className="flex h-9 w-9 items-center justify-center rounded-full gradient-green text-[11px] font-bold text-[#ffffff]">
                  {item.initials}
                </span>
                <div>
                  <p className="text-[12px] font-semibold text-slate-100">
                    {item.name}
                  </p>
                  <p className="text-[11px] text-slate-500">{item.role}</p>
                </div>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      <section
        id="pricing"
        className="dark section-navy relative overflow-hidden border-y border-white/5"
      >
        <div className="pointer-events-none absolute inset-0 grid-lines opacity-30" />
        <div className="pointer-events-none absolute -left-16 top-20 h-72 w-72 rounded-full bg-brand-500/20 blur-3xl" />
        <div className="relative mx-auto max-w-6xl px-5 py-20">
          <SectionHeading
            eyebrow="Pricing"
            title="Simple plans that scale with you"
            description="Start free for 14 days. Upgrade when you’re ready — every plan includes real-time voice, booking, and transcripts."
            dark
          />
          <div className="mt-12 grid gap-4 lg:grid-cols-3">
            {pricing.map((plan) => (
              <div
                key={plan.name}
                className={cn(
                  "glass relative flex flex-col rounded-2xl p-6",
                  plan.highlighted
                    ? "glow-violet outline outline-1 outline-brand-500/50 lg:-mt-3 lg:mb-[-0.75rem]"
                    : ""
                )}
              >
                {plan.highlighted && (
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full gradient-green px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#ffffff]">
                    Most popular
                  </span>
                )}
                <p className="text-[13px] font-semibold text-slate-100">
                  {plan.name}
                </p>
                <div className="mt-3 flex items-end gap-1">
                  <span className="font-display text-4xl font-bold text-slate-100">
                    ${plan.price}
                  </span>
                  <span className="mb-1 text-[12px] text-slate-500">/month</span>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-slate-500">
                  {plan.description}
                </p>
                <ul className="mt-5 space-y-2.5 text-[12px]">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-2 text-slate-400">
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-500" />
                      {feature}
                    </li>
                  ))}
                </ul>
                <Link
                  href="/signup"
                  className={cn(
                    "mt-6 w-full",
                    plan.highlighted ? "btn-primary" : "btn-secondary"
                  )}
                >
                  Start free
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            ))}
          </div>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-[11px] text-slate-500">
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-brand-500" />
              14-day free trial
            </span>
            <span className="flex items-center gap-1.5">
              <Lock className="h-3.5 w-3.5 text-brand-500" />
              No credit card required
            </span>
            <span className="flex items-center gap-1.5">
              <Globe className="h-3.5 w-3.5 text-brand-500" />
              Cancel anytime
            </span>
          </div>
        </div>
      </section>

      <section className="relative overflow-hidden border-y border-[var(--border)]">
        <div className="pointer-events-none absolute inset-0 gradient-mesh" />
        <div className="relative mx-auto max-w-4xl px-5 py-20">
          <div className="glass relative overflow-hidden rounded-3xl px-6 py-14 text-center md:px-14">
            <div className="pointer-events-none absolute -top-24 left-1/2 h-64 w-[32rem] -translate-x-1/2 rounded-full bg-violet-500/25 blur-3xl" />
            <div className="relative">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-brand-500/20 bg-brand-500/10 px-3 py-1 text-[11px] font-semibold text-brand-600 dark:text-brand-400">
                <Zap className="h-3 w-3" />
                Your next call could be handled for you
              </span>
              <h2 className="mt-5 font-display text-3xl font-bold tracking-tight text-slate-100 md:text-4xl">
                Ready to stop missing calls?
              </h2>
              <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-slate-400">
                Launch an AI receptionist that answers, books, and supports
                customers around the clock. Set up in minutes, free for 14 days.
              </p>
              <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                <Link href="/signup" className="btn-primary h-12 px-6 text-sm">
                  Start free
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <a href="#demo" className="btn-secondary h-12 px-6 text-sm">
                  <Play className="h-4 w-4" />
                  See it in action
                </a>
              </div>
              <p className="mt-5 text-[11px] text-slate-500">
                No credit card · 14-day trial · Cancel anytime
              </p>
            </div>
          </div>
        </div>
      </section>

      <footer className="dark section-navy border-t border-white/5">
        <div className="mx-auto max-w-6xl px-5 py-14">
          <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
            <div>
              <div className="flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg gradient-green text-[#ffffff]">
                  <Mic className="h-4 w-4" />
                </span>
                <span className="font-display text-[15px] font-bold text-slate-100">
                  {APP_NAME}
                </span>
              </div>
              <p className="mt-3 max-w-xs text-[12px] leading-relaxed text-slate-500">
                AI voice agents for local business. Answer every call, book every
                appointment, and never lose a customer again.
              </p>
              <div className="mt-4 flex items-center gap-2">
                {[
                  { icon: Twitter, label: "Twitter" },
                  { icon: Linkedin, label: "LinkedIn" },
                  { icon: Github, label: "GitHub" },
                ].map((social) => (
                  <a
                    key={social.label}
                    href="#"
                    aria-label={social.label}
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/[0.03] text-slate-400 transition-colors hover:text-slate-100"
                  >
                    <social.icon className="h-3.5 w-3.5" />
                  </a>
                ))}
              </div>
            </div>

            {[
              {
                title: "Product",
                links: [
                  { label: "Features", href: "#features" },
                  { label: "Live demo", href: "#demo" },
                  { label: "Pricing", href: "#pricing" },
                  { label: "Dashboard", href: "/dashboard" },
                ],
              },
              {
                title: "Industries",
                links: [
                  { label: "Automotive", href: "#industries" },
                  { label: "Restaurants", href: "#industries" },
                  { label: "Healthcare", href: "#industries" },
                  { label: "Home services", href: "#industries" },
                ],
              },
              {
                title: "Company",
                links: [
                  { label: "Sign in", href: "/login" },
                  { label: "Get started", href: "/signup" },
                  { label: "Contact", href: "#" },
                  { label: "Privacy", href: "#" },
                ],
              },
            ].map((column) => (
              <div key={column.title}>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  {column.title}
                </p>
                <ul className="mt-3 space-y-2">
                  {column.links.map((link) => (
                    <li key={link.label}>
                      <Link
                        href={link.href}
                        className="text-[12px] text-slate-500 transition-colors hover:text-slate-200"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-white/5 pt-6 text-[11px] text-slate-500 sm:flex-row">
            <p>
              © {new Date().getFullYear()} {APP_NAME}. All rights reserved.
            </p>
            <div className="flex items-center gap-4">
              <span className="flex items-center gap-1.5">
                <Building2 className="h-3.5 w-3.5" />
                Made for local business
              </span>
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5" />
                SOC 2 friendly
              </span>
            </div>
          </div>
        </div>
      </footer>

      {demoBusinessId && (
        <VoiceWidget
          businessId={demoBusinessId}
          businessName="Live demo agent"
          greeting="Hi! I'm a live AI demo. Try asking me about services or booking an appointment."
        />
      )}
    </div>
  );
}
