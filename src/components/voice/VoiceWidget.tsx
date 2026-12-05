"use client";

import { useCallback } from "react";
import { Mic, PhoneOff, X } from "lucide-react";
import { useRealtimeVoice } from "@/hooks/useRealtimeVoice";
import { useVoiceStore } from "@/store/voice";
import { saveConversation } from "@/services/conversations";
import { cn } from "@/lib/utils";
import { VoiceOrb } from "@/components/voice/VoiceOrb";
import { Waveform } from "@/components/voice/Waveform";
import { TranscriptPanel } from "@/components/voice/TranscriptPanel";
import type { TranscriptMessage } from "@/types";

export interface VoiceWidgetProps {
  businessId: string;
  agentId?: string;
  embedded?: boolean;
  businessName?: string;
  greeting?: string;
  color?: string;
  position?: "bottom-right" | "bottom-left";
}

const statusLabels: Record<string, string> = {
  idle: "Tap to talk",
  connecting: "Connecting…",
  connected: "Live — you can speak now",
  error: "Connection error",
};

export function VoiceWidget({
  businessId,
  agentId,
  embedded = false,
  businessName = "AI Receptionist",
  greeting,
  color = "#22c55e",
  position = "bottom-right",
}: VoiceWidgetProps) {
  const isOpen = useVoiceStore((s) => s.isOpen);
  const open = useVoiceStore((s) => s.open);
  const close = useVoiceStore((s) => s.close);
  const reset = useVoiceStore((s) => s.reset);

  const handleEnd = useCallback(
    (transcript: TranscriptMessage[], durationSeconds: number) => {
      if (transcript.length === 0) return;
      void saveConversation({
        businessId,
        duration_seconds: durationSeconds,
        transcript,
        sentiment: "neutral",
        outcome: "completed",
      }).catch(() => undefined);
    },
    [businessId]
  );

  const { status, error, transcript, isAssistantSpeaking, connect, disconnect } =
    useRealtimeVoice({ businessId, agentId, onEnd: handleEnd });

  const connected = status === "connected";

  const handleOrbClick = () => {
    if (connected) {
      disconnect();
    } else if (status !== "connecting") {
      void connect();
    }
  };

  const handleClose = () => {
    if (connected) disconnect();
    reset();
    close();
    if (embedded) {
      window.parent?.postMessage("voxdesk:close", "*");
    }
  };

  const panel = (
    <div className="dark flex h-full w-full flex-col bg-[#0b1417]">
      <div className="flex items-center justify-between border-b border-white/5 px-4 py-3">
        <div className="flex items-center gap-2.5">
          <span
            className="flex h-8 w-8 items-center justify-center rounded-lg text-[#ffffff]"
            style={{ backgroundColor: color }}
          >
            <Mic className="h-4 w-4" />
          </span>
          <div>
            <p className="text-[13px] font-semibold text-slate-100">
              {businessName}
            </p>
            <p className="flex items-center gap-1 text-[10px] text-slate-500">
              <span
                className={cn(
                  "status-dot",
                  connected ? "bg-brand-400" : "bg-slate-600"
                )}
              />
              {statusLabels[status]}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleClose}
          className="rounded-md p-1 text-slate-500 transition-colors hover:bg-white/5 hover:text-slate-300"
          aria-label="Close"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="flex flex-1 flex-col overflow-hidden">
        <div className="flex flex-col items-center gap-3 px-4 pb-2 pt-6">
          <VoiceOrb
            status={status}
            isSpeaking={isAssistantSpeaking}
            onClick={handleOrbClick}
          />
          <Waveform active={connected && isAssistantSpeaking} />
          {status === "idle" && greeting && transcript.length === 0 && (
            <p className="max-w-[260px] text-center text-[11px] text-slate-500">
              {greeting}
            </p>
          )}
          {status === "error" && error && (
            <p className="max-w-[260px] text-center text-[11px] text-red-400">
              {error}
            </p>
          )}
        </div>

        <div className="flex flex-1 flex-col overflow-hidden border-t border-white/5">
          <TranscriptPanel transcript={transcript} />
        </div>
      </div>

      <div className="border-t border-white/5 p-3">
        {connected ? (
          <button
            type="button"
            onClick={disconnect}
            className="btn-danger w-full"
          >
            <PhoneOff className="h-3.5 w-3.5" />
            End call
          </button>
        ) : (
          <button
            type="button"
            onClick={() => void connect()}
            disabled={status === "connecting"}
            className="btn-primary w-full"
          >
            <Mic className="h-3.5 w-3.5" />
            {status === "connecting" ? "Connecting…" : "Start voice call"}
          </button>
        )}
        <p className="mt-2 text-center text-[10px] text-slate-500">
          Powered by VoxDesk · Allow microphone access to talk
        </p>
      </div>
    </div>
  );

  if (embedded) {
    return <div className="h-full w-full">{panel}</div>;
  }

  return (
    <div
      className={cn(
        "fixed bottom-5 z-50 flex flex-col items-end gap-3",
        position === "bottom-left" ? "left-5 items-start" : "right-5"
      )}
    >
      {isOpen && (
        <div className="h-[560px] w-[360px] overflow-hidden rounded-2xl border border-[var(--border)] shadow-2xl animate-pop-in">
          {panel}
        </div>
      )}
      <button
        type="button"
        onClick={() => (isOpen ? handleClose() : open())}
        className="flex h-14 w-14 items-center justify-center rounded-full text-[#ffffff] shadow-lg transition-transform hover:scale-105 active:scale-95"
        style={{ backgroundColor: color }}
        aria-label={isOpen ? "Close assistant" : "Open assistant"}
      >
        {isOpen ? <X className="h-6 w-6" /> : <Mic className="h-6 w-6" />}
      </button>
    </div>
  );
}
