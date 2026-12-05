"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface TabOption {
  value: string;
  label: string;
  count?: number;
}

export interface TabsProps {
  value: string;
  onChange: (value: string) => void;
  options: TabOption[];
  className?: string;
}

export function Tabs({ value, onChange, options, className }: TabsProps) {
  return (
    <div
      className={cn(
        "inline-flex items-center gap-1 rounded-lg border border-white/5 bg-white/[0.02] p-1",
        className
      )}
    >
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          onClick={() => onChange(option.value)}
          className={cn(
            "flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors",
            value === option.value
              ? "bg-brand-500/15 text-brand-600 dark:text-brand-300"
              : "text-slate-500 hover:text-slate-300"
          )}
        >
          {option.label}
          {typeof option.count === "number" && (
            <span className="rounded bg-white/5 px-1 text-[10px] text-slate-500">
              {option.count}
            </span>
          )}
        </button>
      ))}
    </div>
  );
}
