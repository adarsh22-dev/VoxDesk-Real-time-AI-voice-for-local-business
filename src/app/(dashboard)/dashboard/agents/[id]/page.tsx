"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Bot, ExternalLink, Trash2 } from "lucide-react";
import { deleteAgent, getAgent, updateAgent } from "@/services/agents";
import { agentSchema } from "@/validations";
import { VOICES, defaultSystemPrompt } from "@/constants";
import type { Agent } from "@/types";
import { useBusinessStore } from "@/store/business";
import { Button } from "@/components/ui/Button";
import { Card, CardHeader, CardTitle } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { Select } from "@/components/ui/Select";
import { Toggle } from "@/components/ui/Toggle";
import { Badge } from "@/components/ui/Badge";
import { Skeleton } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import { toast } from "@/components/ui/Toast";

interface FormState {
  name: string;
  role: string;
  voice: string;
  temperature: string;
  system_prompt: string;
  transfer_enabled: boolean;
  is_active: boolean;
}

export default function AgentDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const router = useRouter();
  const business = useBusinessStore((s) => s.business);
  const [agent, setAgent] = useState<Agent | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [form, setForm] = useState<FormState | null>(null);

  useEffect(() => {
    let cancelled = false;
    getAgent(params.id)
      .then((data) => {
        if (cancelled) return;
        setAgent(data);
        if (data) {
          setForm({
            name: data.name,
            role: data.role,
            voice: data.voice,
            temperature: String(data.temperature),
            system_prompt: data.system_prompt ?? "",
            transfer_enabled: data.transfer_enabled,
            is_active: data.is_active,
          });
        }
      })
      .catch((err: unknown) =>
        toast.error(
          "Could not load agent",
          err instanceof Error ? err.message : undefined
        )
      )
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [params.id]);

  const handleSave = async () => {
    if (!form || !agent) return;
    const parsed = agentSchema.safeParse({
      ...form,
      system_prompt: form.system_prompt || null,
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
      const updated = await updateAgent(agent.id, parsed.data);
      setAgent(updated);
      toast.success("Agent saved");
    } catch (err) {
      toast.error("Save failed", err instanceof Error ? err.message : undefined);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!agent) return;
    if (!window.confirm(`Delete agent "${agent.name}"?`)) return;
    try {
      await deleteAgent(agent.id);
      toast.success("Agent deleted");
      router.push("/dashboard/agents");
    } catch (err) {
      toast.error("Delete failed", err instanceof Error ? err.message : undefined);
    }
  };

  const useDefaultPrompt = () => {
    if (!form || !business) return;
    setForm({
      ...form,
      system_prompt: defaultSystemPrompt(business.name, business.industry),
    });
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-96" />
      </div>
    );
  }

  if (!agent || !form) {
    return (
      <EmptyState
        icon={<Bot className="h-5 w-5" />}
        title="Agent not found"
        description="This agent may have been deleted."
        action={
          <Link href="/dashboard/agents">
            <Button variant="secondary">Back to agents</Button>
          </Link>
        }
      />
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link
            href="/dashboard/agents"
            className="rounded-md p-1.5 text-slate-500 hover:bg-white/5 hover:text-slate-300"
            aria-label="Back"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-semibold text-slate-100">
                {agent.name}
              </h1>
              <Badge color={agent.is_active ? "green" : "slate"}>
                {agent.is_active ? "Active" : "Paused"}
              </Badge>
            </div>
            <p className="text-xs text-slate-500">{agent.role}</p>
          </div>
        </div>
        {business && (
          <Link href={`/widget-demo?businessId=${business.id}`} target="_blank">
            <Button variant="secondary">
              <ExternalLink className="h-3.5 w-3.5" />
              Test agent
            </Button>
          </Link>
        )}
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Configuration</CardTitle>
          </CardHeader>
          <div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Agent name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                error={errors.name}
              />
              <Input
                label="Role"
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value })}
                error={errors.role}
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Select
                label="Voice"
                options={VOICES}
                value={form.voice}
                onChange={(e) => setForm({ ...form, voice: e.target.value })}
                error={errors.voice}
              />
              <Input
                label="Temperature"
                type="number"
                step="0.1"
                min="0"
                max="1"
                value={form.temperature}
                onChange={(e) =>
                  setForm({ ...form, temperature: e.target.value })
                }
                error={errors.temperature}
              />
            </div>
            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <span className="label-text mb-0">System prompt</span>
                <button
                  type="button"
                  onClick={useDefaultPrompt}
                  className="text-[11px] text-brand-400 hover:text-brand-500"
                >
                  Use default prompt
                </button>
              </div>
              <Textarea
                value={form.system_prompt}
                onChange={(e) =>
                  setForm({ ...form, system_prompt: e.target.value })
                }
                error={errors.system_prompt}
                className="min-h-[220px] font-mono text-[12px]"
              />
            </div>
            <div className="flex items-center justify-between border-t border-white/5 pt-4">
              <div className="flex items-center gap-2">
                <Button onClick={handleSave} loading={saving}>
                  Save changes
                </Button>
                <Button variant="ghost" onClick={handleDelete}>
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete
                </Button>
              </div>
            </div>
          </div>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Behavior</CardTitle>
          </CardHeader>
          <div className="space-y-4">
            <Toggle
              checked={form.is_active}
              onChange={(v) => setForm({ ...form, is_active: v })}
              label="Agent is active"
              description="Paused agents won't take calls."
            />
            <Toggle
              checked={form.transfer_enabled}
              onChange={(v) => setForm({ ...form, transfer_enabled: v })}
              label="Human handoff"
              description="Allow callers to reach a person."
            />
            <div className="rounded-lg border border-white/5 bg-white/[0.02] p-3 text-[11px] text-slate-500">
              <p className="font-semibold text-slate-300">Model</p>
              <p className="mt-0.5">{agent.model}</p>
              <p className="mt-2 font-semibold text-slate-300">Voice</p>
              <p className="mt-0.5 capitalize">{agent.voice}</p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
