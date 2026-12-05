"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { AlertCircle, Loader2, Mic } from "lucide-react";
import { VoiceWidget } from "@/components/voice/VoiceWidget";
import type { WidgetConfig } from "@/types";

function WidgetDemoInner() {
  const searchParams = useSearchParams();
  const businessId = searchParams.get("businessId");
  const embedded = searchParams.get("embed") === "1";

  const [config, setConfig] = useState<WidgetConfig | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!businessId) {
      setError("No business was specified.");
      setLoading(false);
      return;
    }

    let cancelled = false;
    fetch(`/api/widget/config?businessId=${encodeURIComponent(businessId)}`)
      .then(async (res) => {
        if (!res.ok) {
          const body = (await res.json().catch(() => ({}))) as {
            error?: string;
          };
          throw new Error(body.error ?? "Could not load the widget.");
        }
        return (await res.json()) as WidgetConfig;
      })
      .then((data) => {
        if (!cancelled) {
          setConfig(data);
          setLoading(false);
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Something went wrong.");
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [businessId]);

  if (loading) {
    return (
      <div className="dark flex h-screen items-center justify-center bg-[#0b1417]">
        <Loader2 className="h-6 w-6 animate-spin text-brand-400" />
      </div>
    );
  }

  if (error || !config || !businessId) {
    return (
      <div className="dark flex h-screen flex-col items-center justify-center bg-[#0b1417] px-6 text-center">
        <AlertCircle className="h-8 w-8 text-red-400" />
        <p className="mt-3 text-sm font-medium text-slate-200">
          Widget unavailable
        </p>
        <p className="mt-1 max-w-xs text-xs text-slate-500">{error}</p>
      </div>
    );
  }

  if (embedded) {
    return (
      <div className="h-screen w-screen overflow-hidden">
        <VoiceWidget
          embedded
          businessId={businessId}
          businessName={config.name}
          greeting={config.greeting}
          color={config.widget_color}
        />
      </div>
    );
  }

  return (
    <div className="gradient-mesh flex min-h-screen flex-col items-center justify-center px-5 py-10">
      <div className="mb-6 text-center">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl gradient-green text-[#ffffff] mx-auto">
          <Mic className="h-5 w-5" />
        </span>
        <h1 className="mt-3 text-lg font-semibold text-slate-100">
          {config.name} — Live Widget Preview
        </h1>
        <p className="mt-1 text-xs text-slate-500">
          This is what visitors see when they click the voice button on your site.
        </p>
      </div>
      <div className="h-[600px] w-[380px] overflow-hidden rounded-2xl border border-[var(--border)] shadow-2xl">
        <VoiceWidget
          embedded
          businessId={businessId}
          businessName={config.name}
          greeting={config.greeting}
          color={config.widget_color}
        />
      </div>
    </div>
  );
}

export default function WidgetDemoPage() {
  return (
    <Suspense
      fallback={
        <div className="dark flex h-screen items-center justify-center bg-[#0b1417]">
          <Loader2 className="h-6 w-6 animate-spin text-brand-400" />
        </div>
      }
    >
      <WidgetDemoInner />
    </Suspense>
  );
}
