import * as React from "react";
import { cn } from "@/lib/utils";

export interface ToggleProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: string;
  description?: string;
  disabled?: boolean;
  className?: string;
}

export function Toggle({
  checked,
  onChange,
  label,
  description,
  disabled,
  className,
}: ToggleProps) {
  return (
    <div className={cn("flex items-center gap-3", className)}>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label ?? "Toggle"}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={cn(
          "relative h-5 w-9 shrink-0 rounded-full border transition-colors duration-150 disabled:opacity-40",
          checked
            ? "border-brand-500/40 bg-brand-500/80"
            : "border-white/10 bg-white/5"
        )}
      >
        <span
          className={cn(
            "absolute top-0.5 h-3.5 w-3.5 rounded-full bg-[#ffffff] shadow transition-transform duration-150",
            checked ? "translate-x-[18px]" : "translate-x-0.5"
          )}
        />
      </button>
      {(label || description) && (
        <div>
          {label && (
            <p className="text-[13px] font-medium text-slate-200">{label}</p>
          )}
          {description && (
            <p className="text-[11px] text-slate-500">{description}</p>
          )}
        </div>
      )}
    </div>
  );
}
