"use client";

import { useEffect, useRef } from "react";
import { Bot, User } from "lucide-react";
import { cn } from "@/lib/utils";
import type { TranscriptMessage } from "@/types";

export interface TranscriptPanelProps {
  transcript: TranscriptMessage[];
  className?: string;
  emptyLabel?: string;
}

export function TranscriptPanel({
  transcript,
  className,
  emptyLabel = "The conversation transcript will appear here.",
}: TranscriptPanelProps) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [transcript]);

  if (transcript.length === 0) {
    return (
      <div
        className={cn(
          "flex flex-1 items-center justify-center px-6 text-center text-xs text-slate-500",
          className
        )}
      >
        {emptyLabel}
      </div>
    );
  }

  return (
    <div className={cn("flex-1 space-y-3 overflow-y-auto px-1 py-2", className)}>
      {transcript.map((message, index) => {
        const isUser = message.role === "user";
        return (
          <div
            key={index}
            className={cn(
              "flex items-start gap-2",
              isUser ? "flex-row-reverse" : "flex-row"
            )}
          >
            <div
              className={cn(
                "flex h-6 w-6 shrink-0 items-center justify-center rounded-full",
                isUser
                  ? "bg-sky-500/15 text-sky-400"
                  : "bg-brand-500/15 text-brand-400"
              )}
            >
              {isUser ? (
                <User className="h-3 w-3" />
              ) : (
                <Bot className="h-3 w-3" />
              )}
            </div>
            <div
              className={cn(
                "max-w-[80%] rounded-lg px-3 py-2 text-[12px] leading-relaxed",
                isUser
                  ? "bg-sky-500/10 text-sky-100"
                  : "bg-white/5 text-slate-200"
              )}
            >
              {message.text}
            </div>
          </div>
        );
      })}
      <div ref={bottomRef} />
    </div>
  );
}
