"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Check, Code2, Copy, ExternalLink, Mic } from "lucide-react";
import { useBusinessStore } from "@/store/business";
import { updateWidgetSettings } from "@/services/widgets";
import { widgetSchema } from "@/validations";
import { WIDGET_POSITIONS } from "@/constants";
import { Button } from "@/components/ui/Button";
import { Card, CardHeader, CardTitle } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { Select } from "@/components/ui/Select";
import { Toggle } from "@/components/ui/Toggle";
import { Skeleton } from "@/components/ui/Skeleton";
import { toast } from "@/components/ui/Toast";

interface FormState {
  widget_enabled: boolean;
  widget_color: string;
  widget_position: "bottom-right" | "bottom-left";
  greeting: string;
}

export default function WidgetPage() {
  const business = useBusinessStore((s) => s.business);
  const loaded = useBusinessStore((s) => s.loaded);
  const setBusiness = useBusinessStore((s) => s.setBusiness);
  const [form, setForm] = useState<FormState>({
    widget_enabled: true,
    widget_color: "#22c55e",
    widget_position: "bottom-right",
    greeting: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [copied, setCopied] = useState(false);
  const [appUrl, setAppUrl] = useState("");

  useEffect(() => {
    setAppUrl(window.location.origin);
  }, []);

  useEffect(() => {
    if (business) {
      setForm({
        widget_enabled: business.widget_enabled,
        widget_color: business.widget_color || "#22c55e",
        widget_position: business.widget_position || "bottom-right",
        greeting: business.greeting ?? "",
      });
    }
  }, [business]);

  const snippet = business
    ? `<script\n  src="${appUrl || "https://your-domain.com"}/widget.js"\n  data-business-id="${business.id}"\n  data-color="${form.widget_color}"\n  data-position="${form.widget_position}"\n  async\n></script>`
    : "";

  const handleSave = async () => {
    if (!business) return;
    const parsed = widgetSchema.safeParse(form);
    if (!parsed.success) {
      const fieldErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        fieldErrors[issue.path[0] as string] = issue.message;
      }
      setErrors(fieldErrors);
      return;
    }
    setErrors({});
    setSaving(true);
    try {
      const updated = await updateWidgetSettings(business.id, parsed.data);
      setBusiness(updated);
      toast.success("Widget settings saved");
    } catch (err) {
      toast.error("Save failed", err instanceof Error ? err.message : undefined);
    } finally {
      setSaving(false);
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(snippet);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      toast.success("Embed code copied");
    } catch {
      toast.error("Could not copy", "Select the code and copy manually.");
    }
  };

  if (!loaded) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-72" />
      </div>
    );
  }

  if (!business) {
    return (
      <Card>
        <p className="text-sm text-slate-300">
          Your business profile isn&apos;t available yet. Run{" "}
          <code>supabase/schema.sql</code> in your Supabase project&apos;s SQL
          Editor to create it, including for accounts created before the signup
          trigger was installed. Then reload the dashboard.
        </p>
        <Link href="/dashboard/settings" className="mt-3 inline-block">
          <Button variant="secondary">Go to settings</Button>
        </Link>
      </Card>
    );
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-semibold text-slate-100">Voice widget</h1>
        <p className="mt-1 text-xs text-slate-500">
          Embed a voice assistant on any website with one script tag.
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Appearance</CardTitle>
          </CardHeader>
          <div className="space-y-4">
            <Toggle
              checked={form.widget_enabled}
              onChange={(v) => setForm({ ...form, widget_enabled: v })}
              label="Widget enabled"
              description="Show the floating voice button on your site."
            />
            <div>
              <span className="label-text">Accent color</span>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={form.widget_color}
                  onChange={(e) =>
                    setForm({ ...form, widget_color: e.target.value })
                  }
                  className="h-9 w-12 cursor-pointer rounded-md border border-white/10 bg-transparent"
                />
                <Input
                  value={form.widget_color}
                  onChange={(e) =>
                    setForm({ ...form, widget_color: e.target.value })
                  }
                  error={errors.widget_color}
                  className="w-32"
                />
              </div>
            </div>
            <Select
              label="Position"
              options={WIDGET_POSITIONS}
              value={form.widget_position}
              onChange={(e) =>
                setForm({
                  ...form,
                  widget_position: e.target.value as
                    | "bottom-right"
                    | "bottom-left",
                })
              }
            />
            <Textarea
              label="Greeting message"
              value={form.greeting}
              onChange={(e) => setForm({ ...form, greeting: e.target.value })}
              error={errors.greeting}
              hint="Shown before the caller starts talking."
            />
            <Button onClick={handleSave} loading={saving}>
              Save settings
            </Button>
          </div>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Embed code</CardTitle>
            <p className="mt-0.5 text-xs text-slate-500">
              Paste this before the closing &lt;body&gt; tag on your website.
            </p>
          </CardHeader>
          <div className="relative">
            <pre className="dark max-h-56 overflow-auto rounded-lg border border-white/5 bg-black/60 p-3 text-[11px] leading-relaxed text-slate-300">
              <code>{snippet}</code>
            </pre>
            <div className="mt-3 flex items-center gap-2">
              <Button variant="secondary" onClick={handleCopy}>
                {copied ? (
                  <Check className="h-3.5 w-3.5" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
                {copied ? "Copied" : "Copy code"}
              </Button>
              <Link
                href={`/widget-demo?businessId=${business.id}`}
                target="_blank"
              >
                <Button variant="ghost">
                  <ExternalLink className="h-3.5 w-3.5" />
                  Live preview
                </Button>
              </Link>
            </div>
          </div>

          <div className="mt-5 border-t border-white/5 pt-4">
            <p className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-400">
              <Code2 className="h-3.5 w-3.5" />
              Business ID
            </p>
            <code className="mt-1 block break-all rounded-md bg-white/5 px-2 py-1.5 text-[11px] text-slate-400">
              {business.id}
            </code>
          </div>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Live preview</CardTitle>
        </CardHeader>
        <div className="flex flex-col items-center gap-3 rounded-lg border border-white/5 bg-white/[0.02] p-6">
          <div className="relative h-[420px] w-full max-w-[340px] overflow-hidden rounded-xl border border-white/10">
            <iframe
              src={`/widget-demo?businessId=${business.id}&embed=1`}
              className="h-full w-full border-0"
              title="Widget preview"
              allow="microphone"
            />
          </div>
          <p className="flex items-center gap-1.5 text-[11px] text-slate-500">
            <Mic className="h-3 w-3 text-brand-400" />
            Try a real voice call in the preview
          </p>
        </div>
      </Card>
    </div>
  );
}
