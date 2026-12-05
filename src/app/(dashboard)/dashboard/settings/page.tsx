"use client";

import { useEffect, useState } from "react";
import { Save } from "lucide-react";
import { useBusinessStore } from "@/store/business";
import { updateBusiness } from "@/services/business";
import { businessSchema } from "@/validations";
import { INDUSTRIES, TIMEZONES } from "@/constants";
import type { Industry } from "@/types";
import { Button } from "@/components/ui/Button";
import { Card, CardHeader, CardTitle } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { Select } from "@/components/ui/Select";
import { Skeleton } from "@/components/ui/Skeleton";
import { toast } from "@/components/ui/Toast";

interface FormState {
  name: string;
  industry: string;
  description: string;
  phone: string;
  email: string;
  website: string;
  address: string;
  timezone: string;
  greeting: string;
  escalation_phone: string;
}

const empty: FormState = {
  name: "",
  industry: "auto_repair",
  description: "",
  phone: "",
  email: "",
  website: "",
  address: "",
  timezone: "America/New_York",
  greeting: "",
  escalation_phone: "",
};

export default function SettingsPage() {
  const business = useBusinessStore((s) => s.business);
  const loaded = useBusinessStore((s) => s.loaded);
  const setBusiness = useBusinessStore((s) => s.setBusiness);
  const [form, setForm] = useState<FormState>(empty);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (business) {
      setForm({
        name: business.name,
        industry: business.industry,
        description: business.description ?? "",
        phone: business.phone ?? "",
        email: business.email ?? "",
        website: business.website ?? "",
        address: business.address ?? "",
        timezone: business.timezone,
        greeting: business.greeting ?? "",
        escalation_phone: business.escalation_phone ?? "",
      });
    }
  }, [business]);

  const handleSave = async () => {
    if (!business) return;
    const parsed = businessSchema.safeParse({
      ...form,
      description: form.description || null,
      phone: form.phone || null,
      email: form.email || null,
      website: form.website || null,
      address: form.address || null,
      escalation_phone: form.escalation_phone || null,
    });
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
      const updated = await updateBusiness(business.id, {
        ...parsed.data,
        industry: parsed.data.industry as Industry,
      });
      setBusiness(updated);
      toast.success("Business profile saved");
    } catch (err) {
      toast.error("Save failed", err instanceof Error ? err.message : undefined);
    } finally {
      setSaving(false);
    }
  };

  if (!loaded) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-96" />
      </div>
    );
  }

  if (!business) {
    return (
      <Card>
        <p className="text-sm text-slate-300">
          Your business profile hasn&apos;t been created yet. Run{" "}
          <code>supabase/schema.sql</code> in your Supabase project&apos;s SQL
          Editor. It also creates profiles for accounts that existed before the
          signup trigger was installed. Then reload this page.
        </p>
      </Card>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-slate-100">Settings</h1>
          <p className="mt-1 text-xs text-slate-500">
            Business details your AI receptionist uses when talking to callers.
          </p>
        </div>
        <Button onClick={handleSave} loading={saving}>
          <Save className="h-3.5 w-3.5" />
          Save changes
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Business profile</CardTitle>
        </CardHeader>
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Business name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              error={errors.name}
            />
            <Select
              label="Industry"
              options={INDUSTRIES}
              value={form.industry}
              onChange={(e) => setForm({ ...form, industry: e.target.value })}
              error={errors.industry}
            />
          </div>
          <Textarea
            label="Description"
            value={form.description}
            onChange={(e) =>
              setForm({ ...form, description: e.target.value })
            }
            error={errors.description}
            hint="A short summary of what your business does."
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Phone"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              error={errors.phone}
            />
            <Input
              label="Email"
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              error={errors.email}
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Website"
              placeholder="https://example.com"
              value={form.website}
              onChange={(e) => setForm({ ...form, website: e.target.value })}
              error={errors.website}
            />
            <Input
              label="Address"
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              error={errors.address}
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Select
              label="Timezone"
              options={TIMEZONES.map((tz) => ({ value: tz, label: tz }))}
              value={form.timezone}
              onChange={(e) => setForm({ ...form, timezone: e.target.value })}
              error={errors.timezone}
            />
            <Input
              label="Escalation phone"
              placeholder="Number for human handoff"
              value={form.escalation_phone}
              onChange={(e) =>
                setForm({ ...form, escalation_phone: e.target.value })
              }
              error={errors.escalation_phone}
            />
          </div>
          <Textarea
            label="Default greeting"
            value={form.greeting}
            onChange={(e) => setForm({ ...form, greeting: e.target.value })}
            error={errors.greeting}
            hint="What the agent says first. Used when the widget loads."
          />
          <div className="flex justify-end border-t border-white/5 pt-4">
            <Button onClick={handleSave} loading={saving}>
              <Save className="h-3.5 w-3.5" />
              Save changes
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}
