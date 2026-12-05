import * as React from "react";
import { cn } from "@/lib/utils";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  color?: "green" | "slate" | "amber" | "red" | "sky";
}

const colors: Record<NonNullable<BadgeProps["color"]>, string> = {
  green:
    "text-brand-600 dark:text-brand-400 border-brand-500/25 bg-brand-500/10",
  slate:
    "text-slate-500 dark:text-slate-400 border-slate-400/25 bg-slate-400/10",
  amber:
    "text-amber-600 dark:text-amber-400 border-amber-500/30 bg-amber-500/10",
  red: "text-red-600 dark:text-red-400 border-red-500/25 bg-red-500/10",
  sky: "text-sky-600 dark:text-sky-400 border-sky-500/25 bg-sky-500/10",
};

export function Badge({ className, color = "slate", ...props }: BadgeProps) {
  return <span className={cn("badge", colors[color], className)} {...props} />;
}
