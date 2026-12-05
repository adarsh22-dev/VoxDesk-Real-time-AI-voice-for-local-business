"use client";

import { Mic, MicOff, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import type { VoiceStatus } from "@/store/voice";

export interface VoiceOrbProps {
  status: VoiceStatus;
  isSpeaking?: boolean;
  onClick?: () => void;
  size?: "sm" | "md" | "lg";
}

const sizes = {
  sm: "h-14 w-14",
  md: "h-24 w-24",
  lg: "h-32 w-32",
};

const iconSizes = {
  sm: "h-5 w-5",
  md: "h-9 w-9",
  lg: "h-12 w-12",
};

export function VoiceOrb({
  status,
  isSpeaking,
  onClick,
  size = "md",
}: VoiceOrbProps) {
  const connected = status === "connected";
  const connecting = status === "connecting";

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={connecting}
      aria-label={connected ? "End call" : "Start call"}
      className={cn(
        "relative flex items-center justify-center rounded-full text-[#ffffff] transition-all duration-300 disabled:cursor-wait",
        sizes[size],
        connected
          ? "gradient-green shadow-glow-green-lg"
          : "bg-white/5 border border-white/10 hover:border-brand-500/40"
      )}
    >
      {connected && (
        <>
          <span className="pulse-ring absolute inset-0 rounded-full border border-brand-400/40" />
          <span
            className={cn(
              "pulse-ring absolute inset-0 rounded-full border border-brand-400/20",
              isSpeaking && "border-brand-400/50"
            )}
            style={{ animationDelay: "0.6s" }}
          />
        </>
      )}
      {connecting ? (
        <Loader2 className={cn(iconSizes[size], "animate-spin text-brand-400")} />
      ) : connected ? (
        <Mic className={cn(iconSizes[size], "text-[#ffffff]")} />
      ) : (
        <MicOff
          className={cn(iconSizes[size], "text-slate-500")}
        />
      )}
    </button>
  );
}
