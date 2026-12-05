"use client";

import { useCallback, useEffect, useRef } from "react";
import { useVoiceStore } from "@/store/voice";
import type { TranscriptMessage } from "@/types";

interface UseRealtimeVoiceOptions {
  businessId: string;
  agentId?: string;
  onEnd?: (transcript: TranscriptMessage[], durationSeconds: number) => void;
}

interface SessionResponse {
  clientSecret: string;
  model: string;
  greeting?: string;
}

export function useRealtimeVoice({
  businessId,
  agentId,
  onEnd,
}: UseRealtimeVoiceOptions) {
  const status = useVoiceStore((s) => s.status);
  const error = useVoiceStore((s) => s.error);
  const transcript = useVoiceStore((s) => s.transcript);
  const isAssistantSpeaking = useVoiceStore((s) => s.isAssistantSpeaking);

  const pcRef = useRef<RTCPeerConnection | null>(null);
  const dcRef = useRef<RTCDataChannel | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const startedAtRef = useRef<number>(0);
  const assistantBufferRef = useRef<string>("");
  const onEndRef = useRef(onEnd);
  onEndRef.current = onEnd;

  const cleanup = useCallback(() => {
    try {
      dcRef.current?.close();
    } catch {
      /* noop */
    }
    dcRef.current = null;

    try {
      pcRef.current?.close();
    } catch {
      /* noop */
    }
    pcRef.current = null;

    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;

    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.srcObject = null;
      audioRef.current = null;
    }
  }, []);

  const disconnect = useCallback(() => {
    const store = useVoiceStore.getState();
    const finalTranscript = store.transcript;
    const duration = startedAtRef.current
      ? Math.round((Date.now() - startedAtRef.current) / 1000)
      : 0;

    cleanup();
    store.setAssistantSpeaking(false);
    store.setStatus("idle");
    startedAtRef.current = 0;
    assistantBufferRef.current = "";

    if (finalTranscript.length > 0 && onEndRef.current) {
      onEndRef.current(finalTranscript, duration);
    }
  }, [cleanup]);

  const handleToolCall = useCallback(
    async (name: string, args: string, callId: string) => {
      const dc = dcRef.current;
      if (!dc) return;
      let result: unknown;
      try {
        const res = await fetch("/api/realtime/tools", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ businessId, name, arguments: args }),
        });
        result = await res.json();
      } catch (err) {
        result = {
          error: err instanceof Error ? err.message : "Tool execution failed.",
        };
      }

      dc.send(
        JSON.stringify({
          type: "conversation.item.create",
          item: {
            type: "function_call_output",
            call_id: callId,
            output: JSON.stringify(result),
          },
        })
      );
      dc.send(JSON.stringify({ type: "response.create" }));
    },
    [businessId]
  );

  const handleServerEvent = useCallback(
    (event: Record<string, unknown>) => {
      const store = useVoiceStore.getState();
      const type = event.type as string;

      switch (type) {
        case "response.created":
          store.setAssistantSpeaking(true);
          break;

        case "response.audio_transcript.delta": {
          assistantBufferRef.current += (event.delta as string) ?? "";
          break;
        }

        case "response.audio_transcript.done": {
          const text =
            (event.transcript as string) || assistantBufferRef.current;
          if (text.trim()) {
            store.addMessage({ role: "assistant", text: text.trim() });
          }
          assistantBufferRef.current = "";
          break;
        }

        case "conversation.item.input_audio_transcription.completed": {
          const text = (event.transcript as string) ?? "";
          if (text.trim()) {
            store.addMessage({ role: "user", text: text.trim() });
          }
          break;
        }

        case "response.done": {
          store.setAssistantSpeaking(false);
          const response = event.response as
            | { output?: Array<Record<string, unknown>> }
            | undefined;
          const output = response?.output ?? [];
          for (const item of output) {
            if (item.type === "function_call") {
              void handleToolCall(
                item.name as string,
                (item.arguments as string) ?? "{}",
                item.call_id as string
              );
            }
          }
          break;
        }

        case "input_audio_buffer.speech_started":
          store.setAssistantSpeaking(false);
          break;

        case "error": {
          const err = event.error as { message?: string } | undefined;
          store.setError(err?.message ?? "Realtime error.");
          break;
        }

        default:
          break;
      }
    },
    [handleToolCall]
  );

  const connect = useCallback(async () => {
    const store = useVoiceStore.getState();
    if (store.status === "connected" || store.status === "connecting") return;

    store.reset();
    store.setStatus("connecting");

    try {
      const res = await fetch("/api/realtime/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ businessId, agentId }),
      });

      if (!res.ok) {
        const body = (await res.json().catch(() => ({}))) as {
          error?: string;
        };
        throw new Error(body.error ?? "Could not start the call.");
      }

      const session = (await res.json()) as SessionResponse;

      const pc = new RTCPeerConnection();
      pcRef.current = pc;

      const audio = new Audio();
      audio.autoplay = true;
      audioRef.current = audio;

      pc.ontrack = (event) => {
        audio.srcObject = event.streams[0];
        void audio.play().catch(() => undefined);
      };

      pc.onconnectionstatechange = () => {
        if (
          pc.connectionState === "failed" ||
          pc.connectionState === "disconnected"
        ) {
          useVoiceStore
            .getState()
            .setError("Connection dropped. Please start a new call.");
          useVoiceStore.getState().setStatus("error");
        }
      };

      const dc = pc.createDataChannel("oai-events");
      dcRef.current = dc;
      dc.onmessage = (message) => {
        try {
          handleServerEvent(JSON.parse(message.data) as Record<string, unknown>);
        } catch {
          /* ignore malformed events */
        }
      };
      dc.onopen = () => {
        dc.send(
          JSON.stringify({
            type: "response.create",
            response: {
              instructions: session.greeting
                ? `Greet the caller warmly with: "${session.greeting}" and then ask how you can help.`
                : "Greet the caller warmly and ask how you can help.",
            },
          })
        );
      };

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      stream.getAudioTracks().forEach((track) => pc.addTrack(track, stream));

      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);

      const sdpRes = await fetch(
        `https://api.openai.com/v1/realtime?model=${encodeURIComponent(
          session.model
        )}`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${session.clientSecret}`,
            "Content-Type": "application/sdp",
          },
          body: offer.sdp,
        }
      );

      if (!sdpRes.ok) {
        const detail = await sdpRes.text();
        throw new Error(detail || "Failed to negotiate realtime audio.");
      }

      const answerSdp = await sdpRes.text();
      await pc.setRemoteDescription({ type: "answer", sdp: answerSdp });

      startedAtRef.current = Date.now();
      useVoiceStore.getState().setStatus("connected");
    } catch (err) {
      cleanup();
      const message =
        err instanceof Error ? err.message : "Could not start the call.";
      useVoiceStore.getState().setError(message);
      useVoiceStore.getState().setStatus("error");
    }
  }, [businessId, agentId, cleanup, handleServerEvent]);

  useEffect(() => {
    return () => {
      cleanup();
    };
  }, [cleanup]);

  return {
    status,
    error,
    transcript,
    isAssistantSpeaking,
    connect,
    disconnect,
  };
}
