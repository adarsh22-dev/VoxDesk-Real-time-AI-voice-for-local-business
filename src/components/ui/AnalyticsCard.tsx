import * as React from "react";
import { cn } from "@/lib/utils";

export interface AnalyticsCardProps {
  label: string;
  value: React.ReactNode;
  icon?: React.ReactNode;
  hint?: string;
  trend?: { value: string; positive?: boolean };
  className?: string;
}

export function AnalyticsCard({
  label,
  value,
  icon,
  hint,
  trend,
  className,
}: AnalyticsCardProps) {
  return (
    <div className={cn("card-surface p-4", className)}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            {label}
          </p>
          <p className="mt-1.5 text-2xl font-semibold text-slate-100">{value}</p>
        </div>
        {icon && (
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-500/10 text-brand-400">
            {icon}
          </div>
        )}
      </div>
      {(hint || trend) && (
        <div className="mt-2 flex items-center gap-2">
          {trend && (
            <span
              className={cn(
                "text-[11px] font-semibold",
                trend.positive ? "text-brand-400" : "text-red-500"
              )}
            >
              {trend.value}
            </span>
          )}
          {hint && <span className="text-[11px] text-slate-500">{hint}</span>}
        </div>
      )}
    </div>
  );
}
