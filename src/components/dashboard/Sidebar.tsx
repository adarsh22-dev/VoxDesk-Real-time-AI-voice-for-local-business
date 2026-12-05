"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  Bot,
  CalendarClock,
  Code2,
  HelpCircle,
  LayoutDashboard,
  MessageSquare,
  Mic,
  Settings,
  Sparkles,
  Wrench,
  X,
  type LucideIcon,
} from "lucide-react";
import { APP_NAME, NAV_ITEMS } from "@/constants";
import { cn } from "@/lib/utils";

const iconMap: Record<string, LucideIcon> = {
  LayoutDashboard,
  Bot,
  CalendarClock,
  MessageSquare,
  Wrench,
  HelpCircle,
  BarChart3,
  Code2,
  Settings,
};

export interface SidebarProps {
  open: boolean;
  onClose: () => void;
}

export function Sidebar({ open, onClose }: SidebarProps) {
  const pathname = usePathname();

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
          onClick={onClose}
        />
      )}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-60 flex-col border-r border-[var(--border)] bg-[var(--bg-surface)] transition-transform duration-200 lg:translate-x-0",
          open ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="flex h-16 items-center justify-between px-4">
          <Link href="/dashboard" className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg gradient-green text-[#ffffff]">
              <Mic className="h-4 w-4" />
            </span>
            <span className="font-display text-[15px] font-bold tracking-tight text-slate-100">
              {APP_NAME}
            </span>
          </Link>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1 text-slate-500 hover:bg-white/5 hover:text-slate-300 lg:hidden"
            aria-label="Close menu"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-2">
          {NAV_ITEMS.map((item) => {
            const Icon = iconMap[item.icon] ?? LayoutDashboard;
            const active =
              item.href === "/dashboard"
                ? pathname === "/dashboard"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
                className={cn(
                  active ? "sidebar-link-active" : "sidebar-link"
                )}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="p-3">
          <div className="rounded-lg border border-brand-500/20 bg-gradient-to-br from-brand-500/10 to-violet-500/10 p-3">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-brand-600 dark:text-brand-400">
              <Sparkles className="h-3.5 w-3.5" />
              Voice AI is live
            </div>
            <p className="mt-1 text-[11px] leading-relaxed text-slate-500">
              Your agents are answering calls around the clock.
            </p>
          </div>
        </div>
      </aside>
    </>
  );
}
