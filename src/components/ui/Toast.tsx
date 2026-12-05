"use client";

import * as React from "react";
import { create } from "zustand";
import { AlertCircle, CheckCircle2, Info, X } from "lucide-react";
import { cn } from "@/lib/utils";

type ToastVariant = "success" | "error" | "info";

interface ToastItem {
  id: string;
  title: string;
  description?: string;
  variant: ToastVariant;
}

interface ToastStore {
  toasts: ToastItem[];
  push: (toast: ToastItem) => void;
  dismiss: (id: string) => void;
}

const useToastStore = create<ToastStore>((set) => ({
  toasts: [],
  push: (toast) => set((state) => ({ toasts: [...state.toasts, toast] })),
  dismiss: (id) =>
    set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) })),
}));

function push(variant: ToastVariant, title: string, description?: string) {
  const id = Math.random().toString(36).slice(2);
  useToastStore.getState().push({ id, title, description, variant });
  setTimeout(() => useToastStore.getState().dismiss(id), 4500);
}

export const toast = {
  success: (title: string, description?: string) =>
    push("success", title, description),
  error: (title: string, description?: string) =>
    push("error", title, description),
  info: (title: string, description?: string) => push("info", title, description),
};

const icons: Record<ToastVariant, React.ReactNode> = {
  success: <CheckCircle2 className="h-4 w-4 text-brand-400" />,
  error: <AlertCircle className="h-4 w-4 text-red-500" />,
  info: <Info className="h-4 w-4 text-sky-500" />,
};

export function Toaster() {
  const toasts = useToastStore((state) => state.toasts);
  const dismiss = useToastStore((state) => state.dismiss);

  return (
    <div className="pointer-events-none fixed bottom-4 right-4 z-[100] flex w-full max-w-xs flex-col gap-2">
      {toasts.map((item) => (
        <div
          key={item.id}
          className={cn(
            "pointer-events-auto flex items-start gap-2.5 rounded-lg border bg-[var(--bg-raised)] px-3.5 py-3 shadow-xl animate-slide-up",
            item.variant === "success" && "border-brand-500/25",
            item.variant === "error" && "border-red-500/25",
            item.variant === "info" && "border-sky-500/25"
          )}
        >
          <div className="mt-0.5">{icons[item.variant]}</div>
          <div className="flex-1">
            <p className="text-[13px] font-medium text-slate-100">
              {item.title}
            </p>
            {item.description && (
              <p className="mt-0.5 text-[11px] text-slate-500">
                {item.description}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={() => dismiss(item.id)}
            className="text-slate-500 transition-colors hover:text-slate-300"
            aria-label="Dismiss"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
}
