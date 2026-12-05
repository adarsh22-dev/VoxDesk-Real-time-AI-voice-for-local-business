import { cn } from "@/lib/utils";

export interface WaveformProps {
  active?: boolean;
  bars?: number;
  className?: string;
}

export function Waveform({ active = false, bars = 9, className }: WaveformProps) {
  return (
    <div
      className={cn("flex h-8 items-center justify-center gap-1", className)}
      aria-hidden="true"
    >
      {Array.from({ length: bars }).map((_, index) => (
        <span
          key={index}
          className={cn(
            "waveform-bar h-full transition-opacity",
            active ? "opacity-100" : "opacity-20"
          )}
          style={{
            animationPlayState: active ? "running" : "paused",
            height: `${8 + ((index * 5) % 20)}px`,
          }}
        />
      ))}
    </div>
  );
}
