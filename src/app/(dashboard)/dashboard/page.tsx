"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { subDays, format, isSameDay } from "date-fns";
import {
  ArrowRight,
  Bot,
  CalendarClock,
  MessageSquare,
  PhoneCall,
  Plus,
  Sparkles,
} from "lucide-react";
import { useBusinessStore } from "@/store/business";
import { listAgents } from "@/services/agents";
import { listAppointments } from "@/services/appointments";
import { listConversations } from "@/services/conversations";
import type { Agent, Appointment, Conversation } from "@/types";
import { AnalyticsCard } from "@/components/ui/AnalyticsCard";
import { Card, CardHeader, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import {
  APPOINTMENT_STATUSES,
  SENTIMENTS,
} from "@/constants";
import { formatDateTime, formatDuration, timeAgo } from "@/lib/utils";

export default function OverviewPage() {
  const business = useBusinessStore((s) => s.business);
  const loaded = useBusinessStore((s) => s.loaded);
  const [agents, setAgents] = useState<Agent[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!business?.id) {
      if (loaded) setLoading(false);
      return;
    }
    let cancelled = false;
    setLoading(true);
    Promise.all([
      listAgents(business.id),
      listAppointments(business.id),
      listConversations(business.id),
    ])
      .then(([a, ap, c]) => {
        if (cancelled) return;
        setAgents(a);
        setAppointments(ap);
        setConversations(c);
      })
      .catch(() => undefined)
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [business?.id, loaded]);

  const now = useMemo(() => new Date(), []);

  const upcoming = useMemo(
    () =>
      appointments
        .filter(
          (a) =>
            new Date(a.scheduled_at) >= now && a.status !== "cancelled"
        )
        .sort(
          (a, b) =>
            new Date(a.scheduled_at).getTime() -
            new Date(b.scheduled_at).getTime()
        ),
    [appointments, now]
  );

  const series = useMemo(() => {
    return Array.from({ length: 7 }).map((_, index) => {
      const day = subDays(new Date(), 6 - index);
      return {
        date: format(day, "MMM d"),
        calls: conversations.filter((c) =>
          isSameDay(new Date(c.created_at), day)
        ).length,
      };
    });
  }, [conversations]);

  const avgDuration =
    conversations.length > 0
      ? Math.round(
          conversations.reduce((sum, c) => sum + c.duration_seconds, 0) /
            conversations.length
        )
      : 0;

  const activeAgents = agents.filter((a) => a.is_active).length;

  if (loaded && !business) {
    return (
      <EmptyState
        icon={<Sparkles className="h-5 w-5" />}
        title="Workspace not set up yet"
        description="We couldn't find a business linked to your account. Make sure the Supabase schema and new-user trigger are installed, then refresh."
        action={
          <Link href="/dashboard/settings">
            <Button variant="secondary">Open settings</Button>
          </Link>
        }
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-slate-100">
            Welcome back<span className="text-gradient">{business ? `, ${business.name}` : ""}</span>
          </h1>
          <p className="mt-1 text-xs text-slate-500">
            Here&apos;s how your AI receptionist performed this week.
          </p>
        </div>
        <div className="flex gap-2">
          <Link href="/dashboard/agents">
            <Button variant="secondary">
              <Bot className="h-3.5 w-3.5" />
              Agents
            </Button>
          </Link>
          <Link href="/dashboard/widget">
            <Button>
              <Plus className="h-3.5 w-3.5" />
              Embed widget
            </Button>
          </Link>
        </div>
      </div>

      {loading ? (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-24" />
          ))}
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <AnalyticsCard
            label="Conversations"
            value={conversations.length}
            icon={<MessageSquare className="h-4 w-4" />}
            hint="all time"
          />
          <AnalyticsCard
            label="Upcoming"
            value={upcoming.length}
            icon={<CalendarClock className="h-4 w-4" />}
            hint="appointments"
          />
          <AnalyticsCard
            label="Active agents"
            value={activeAgents}
            icon={<Bot className="h-4 w-4" />}
            hint={`${agents.length} total`}
          />
          <AnalyticsCard
            label="Avg. call"
            value={formatDuration(avgDuration)}
            icon={<PhoneCall className="h-4 w-4" />}
            hint="duration"
          />
        </div>
      )}

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Call volume</CardTitle>
              <p className="mt-0.5 text-xs text-slate-500">
                Conversations over the last 7 days
              </p>
            </div>
          </CardHeader>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={series} margin={{ left: -20, right: 8, top: 4 }}>
                <defs>
                  <linearGradient id="calls" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#2563eb" stopOpacity={0.35} />
                    <stop offset="55%" stopColor="#8b5cf6" stopOpacity={0.16} />
                    <stop offset="100%" stopColor="#8b5cf6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis
                  dataKey="date"
                  tick={{ fill: "var(--text-3)", fontSize: 10 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fill: "var(--text-3)", fontSize: 10 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    background: "var(--bg-raised)",
                    border: "1px solid var(--border)",
                    borderRadius: 8,
                    fontSize: 12,
                  }}
                  labelStyle={{ color: "var(--text-2)" }}
                />
                <Area
                  type="monotone"
                  dataKey="calls"
                  stroke="#2563eb"
                  strokeWidth={2}
                  fill="url(#calls)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Upcoming appointments</CardTitle>
            <Link
              href="/dashboard/appointments"
              className="text-[11px] text-brand-400 hover:text-brand-500"
            >
              View all
            </Link>
          </CardHeader>
          {upcoming.length === 0 ? (
            <div className="flex h-48 flex-col items-center justify-center text-center">
              <CalendarClock className="h-6 w-6 text-slate-500" />
              <p className="mt-2 text-xs text-slate-500">No upcoming bookings</p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {upcoming.slice(0, 4).map((appointment) => {
                const status = APPOINTMENT_STATUSES.find(
                  (s) => s.value === appointment.status
                );
                return (
                  <div
                    key={appointment.id}
                    className="flex items-center justify-between rounded-lg border border-white/5 bg-white/[0.02] px-3 py-2.5"
                  >
                    <div>
                      <p className="text-[12px] font-medium text-slate-200">
                        {appointment.customer_name}
                      </p>
                      <p className="text-[10px] text-slate-500">
                        {formatDateTime(appointment.scheduled_at)}
                      </p>
                    </div>
                    {status && (
                      <span className={`badge ${status.className}`}>
                        {status.label}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </Card>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Recent conversations</CardTitle>
          <Link
            href="/dashboard/conversations"
            className="flex items-center gap-1 text-[11px] text-brand-400 hover:text-brand-500"
          >
            View all <ArrowRight className="h-3 w-3" />
          </Link>
        </CardHeader>
        {conversations.length === 0 ? (
          <EmptyState
            icon={<MessageSquare className="h-5 w-5" />}
            title="No conversations yet"
            description="Once your agent handles a call, transcripts and summaries will show up here."
          />
        ) : (
          <div className="space-y-2">
            {conversations.slice(0, 5).map((conversation) => {
              const sentiment = SENTIMENTS.find(
                (s) => s.value === conversation.sentiment
              );
              return (
                <div
                  key={conversation.id}
                  className="flex items-center justify-between gap-3 rounded-lg border border-white/5 bg-white/[0.02] px-3 py-2.5"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand-500/10 text-brand-400">
                      <PhoneCall className="h-3.5 w-3.5" />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-[12px] font-medium text-slate-200">
                        {conversation.caller_name ||
                          conversation.caller_phone ||
                          "Web visitor"}
                      </p>
                      <p className="truncate text-[10px] text-slate-500">
                        {conversation.summary || "No summary available"}
                      </p>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    {sentiment && (
                      <span className={`badge ${sentiment.className}`}>
                        {sentiment.label}
                      </span>
                    )}
                    <span className="text-[10px] text-slate-500">
                      {timeAgo(conversation.created_at)}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Card>
    </div>
  );
}
