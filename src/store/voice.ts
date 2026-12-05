import { create } from "zustand";
import type { TranscriptMessage } from "@/types";

export type VoiceStatus = "idle" | "connecting" | "connected" | "error";

interface VoiceState {
  isOpen: boolean;
  status: VoiceStatus;
  error: string | null;
  transcript: TranscriptMessage[];
  isAssistantSpeaking: boolean;
  open: () => void;
  close: () => void;
  toggle: () => void;
  setStatus: (status: VoiceStatus) => void;
  setError: (error: string | null) => void;
  setTranscript: (transcript: TranscriptMessage[]) => void;
  addMessage: (message: TranscriptMessage) => void;
  updateLastAssistant: (text: string) => void;
  setAssistantSpeaking: (speaking: boolean) => void;
  reset: () => void;
}

export const useVoiceStore = create<VoiceState>((set) => ({
  isOpen: false,
  status: "idle",
  error: null,
  transcript: [],
  isAssistantSpeaking: false,

  open: () => set({ isOpen: true }),
  close: () => set({ isOpen: false }),
  toggle: () => set((state) => ({ isOpen: !state.isOpen })),
  setStatus: (status) => set({ status }),
  setError: (error) => set({ error }),
  setTranscript: (transcript) => set({ transcript }),
  addMessage: (message) =>
    set((state) => ({ transcript: [...state.transcript, message] })),
  updateLastAssistant: (text) =>
    set((state) => {
      const transcript = [...state.transcript];
      for (let i = transcript.length - 1; i >= 0; i--) {
        if (transcript[i].role === "assistant") {
          transcript[i] = { ...transcript[i], text };
          return { transcript };
        }
      }
      return { transcript: [...transcript, { role: "assistant", text }] };
    }),
  setAssistantSpeaking: (isAssistantSpeaking) => set({ isAssistantSpeaking }),
  reset: () =>
    set({
      status: "idle",
      error: null,
      transcript: [],
      isAssistantSpeaking: false,
    }),
}));
