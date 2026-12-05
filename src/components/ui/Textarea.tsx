import * as React from "react";
import { cn } from "@/lib/utils";

export interface TextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  hint?: string;
}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  function Textarea({ className, label, error, hint, id, ...props }, ref) {
    const inputId = id ?? props.name;
    return (
      <div className="w-full">
        {label && (
          <label htmlFor={inputId} className="label-text">
            {label}
          </label>
        )}
        <textarea
          ref={ref}
          id={inputId}
          className={cn(
            "input-field min-h-[90px] resize-y",
            error && "border-red-500/50",
            className
          )}
          {...props}
        />
        {hint && !error && (
          <p className="mt-1 text-[11px] text-slate-500">{hint}</p>
        )}
        {error && <p className="error-text">{error}</p>}
      </div>
    );
  }
);
