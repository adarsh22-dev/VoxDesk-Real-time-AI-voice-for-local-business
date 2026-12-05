"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { format, isSameDay, subDays } from "date-fns";
import { BarChart3, Clock, MessageSquare, TrendingUp } from "lucide-react";
import { useBusinessStore } from "@/store/business";
import { listConversations } from "@/services/conversations";
import { listAppointments } from "@/services/appointments";
import { APPOINTMENT_STATUSES } from "@/constants";
import type { Appointment, Conversation } from "@/types";
import { AnalyticsCard } from "@/components/ui/AnalyticsCard";
import { Card, CardHeader, CardTitle } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import { formatDuration } from "@/lib/utils";
import { toast } from "@/components/ui/Toast";

const sentimentColors: Record<string, string> = {
  positive: "#2563eb",
  neutral: "#64748b",
  negative: "#ef4444",
};

const statusColors: Record<string, string> = {
  pending: "#f59e0b",
  confirmed: "#2563eb",
  completed: "#0891b2",
  cancelled: "#ef4444",
};

const tooltipStyle = {
  background: "var(--bg-raised)",
  border: "1px solid var(--border)",
  borderRadius: 8,
  fontSize: 12,
  color: "var(--text-1)",
};

export default function AnalyticsPage() {
  const business = useBusinessStore((s) => s.business);
  const businessId = business?.id;
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!businessId) {
      setLoading(false);
      return;
    }
    let cancelled = false;
    setLoading(true);
    Promise.all([
      listConversations(businessId),
      listAppointments(businessId),
    ])
      .then(([c, a]) => {
        if (cancelled) return;
        setConversations(c);
        setAppointments(a);
      })
      .catch((err: unknown) =>
        toast.error(
          "Could not load analytics",
          err instanceof Error ? err.message : undefined
        )
      )
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [businessId]);

  const series = useMemo(
    () =>
      Array.from({ length: 14 }).map((_, index) => {
        const day = subDays(new Date(), 13 - index);
        return {
          date: format(day, "MMM d"),
          calls: conversations.filter((c) =>
            isSameDay(new Date(c.created_at), day)
          ).length,
        };
      }),
    [conversations]
  );

  const sentimentData = useMemo(() => {
    const counts: Record<string, number> = {
      positive: 0,
      neutral: 0,
      negative: 0,
    };
    for (const c of conversations) {
      counts[c.sentiment] = (counts[c.sentiment] ?? 0) + 1;
    }
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [conversations]);

  const statusData = useMemo(() => {
    return APPOINTMENT_STATUSES.map((status) => ({
      name: status.label,
      value: appointments.filter((a) => a.status === status.value).length,
      color: statusColors[status.value],
    }));
  }, [appointments]);

  const totalSeconds = conversations.reduce(
    (sum, c) => sum + c.duration_seconds,
    0
  );
  const avgDuration =
    conversations.length > 0 ? Math.round(totalSeconds / conversations.length) : 0;

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-48" />
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-24" />
          ))}
        </div>
        <Skeleton className="h-72" />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-semibold text-slate-100">Analytics</h1>
        <p className="mt-1 text-xs text-slate-500">
          Understand call volume, sentiment, and booking performance.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <AnalyticsCard
          label="Total calls"
          value={conversations.length}
          icon={<MessageSquare className="h-4 w-4" />}
        />
        <AnalyticsCard
          label="Avg. duration"
          value={formatDuration(avgDuration)}
          icon={<Clock className="h-4 w-4" />}
        />
        <AnalyticsCard
          label="Appointments"
          value={appointments.length}
          icon={<TrendingUp className="h-4 w-4" />}
        />
        <AnalyticsCard
          label="Confirmed"
          value={
            appointments.filter((a) => a.status === "confirmed").length
          }
          icon={<BarChart3 className="h-4 w-4" />}
        />
      </div>

      {conversations.length === 0 && appointments.length === 0 ? (
        <EmptyState
          icon={<BarChart3 className="h-5 w-5" />}
          title="No data yet"
          description="Analytics will populate once your agent starts handling calls and bookings."
        />
      ) : (
        <>
          <Card>
            <CardHeader>
              <CardTitle>Call volume</CardTitle>
              <p className="mt-0.5 text-xs text-slate-500">
                Conversations per day over the last 14 days
              </p>
            </CardHeader>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={series} margin={{ left: -20, right: 8, top: 4 }}>
                  <defs>
                    <linearGradient id="analyticsCalls" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#2563eb" stopOpacity={0.35} />
                      <stop offset="100%" stopColor="#2563eb" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="var(--border)"
                  />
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
                  <Tooltip contentStyle={tooltipStyle} />
                  <Area
                    type="monotone"
                    dataKey="calls"
                    stroke="#2563eb"
                    strokeWidth={2}
                    fill="url(#analyticsCalls)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </Card>

          <div className="grid gap-4 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Caller sentiment</CardTitle>
                <p className="mt-0.5 text-xs text-slate-500">
                  Distribution of caller mood
                </p>
              </CardHeader>
              <div className="h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={sentimentData}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={48}
                      outerRadius={76}
                      paddingAngle={3}
                      stroke="none"
                    >
                      {sentimentData.map((entry) => (
                        <Cell
                          key={entry.name}
                          fill={sentimentColors[entry.name]}
                        />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={tooltipStyle} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="flex justify-center gap-4">
                {sentimentData.map((entry) => (
                  <span
                    key={entry.name}
                    className="flex items-center gap-1.5 text-[11px] capitalize text-slate-400"
                  >
                    <span
                      className="status-dot"
                      style={{ backgroundColor: sentimentColors[entry.name] }}
                    />
                    {entry.name} ({entry.value})
                  </span>
                ))}
              </div>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Appointment status</CardTitle>
                <p className="mt-0.5 text-xs text-slate-500">
                  Booking pipeline breakdown
                </p>
              </CardHeader>
              <div className="h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={statusData} margin={{ left: -20, right: 8 }}>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="var(--border)"
                      vertical={false}
                    />
                    <XAxis
                      dataKey="name"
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
                    <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "rgba(37,99,235,0.06)" }} />
                    <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                      {statusData.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>
          </div>
        </>
      )}
    </div>
  );
}
