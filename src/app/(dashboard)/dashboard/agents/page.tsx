"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Bot, Pencil, Plus, Sparkles } from "lucide-react";
import { useBusinessStore } from "@/store/business";
import {
  createAgent,
  deleteAgent,
  listAgents,
  updateAgent,
} from "@/services/agents";
import { agentSchema } from "@/validations";
import { VOICES, defaultSystemPrompt } from "@/constants";
import type { Agent } from "@/types";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import { Modal } from "@/components/ui/Modal";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { Select } from "@/components/ui/Select";
import { Toggle } from "@/components/ui/Toggle";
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

const emptyForm: FormState = {
  name: "AI Receptionist",
  role: "Front desk receptionist",
  voice: "alloy",
  temperature: "0.7",
  system_prompt: "",
  transfer_enabled: false,
  is_active: true,
};

export default function AgentsPage() {
  const business = useBusinessStore((s) => s.business);
  const [agents, setAgents] = useState<Agent[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Agent | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  const businessId = business?.id;

  const load = async () => {
    if (!businessId) {
      setLoading(false);
      return;
    }
    try {
      setAgents(await listAgents(businessId));
    } catch (err) {
      toast.error("Could not load agents", err instanceof Error ? err.message : undefined);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [businessId]);

  const openCreate = () => {
    setEditing(null);
    setForm({
      ...emptyForm,
      system_prompt: business
        ? defaultSystemPrompt(business.name, business.industry)
        : "",
    });
    setErrors({});
    setModalOpen(true);
  };

  const handleSave = async () => {
    if (!businessId) return;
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
      if (editing) {
        await updateAgent(editing.id, parsed.data);
        toast.success("Agent updated");
      } else {
        await createAgent(businessId, parsed.data);
        toast.success("Agent created");
      }
      setModalOpen(false);
      await load();
    } catch (err) {
      toast.error("Save failed", err instanceof Error ? err.message : undefined);
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (agent: Agent) => {
    try {
      await updateAgent(agent.id, { is_active: !agent.is_active });
      setAgents((prev) =>
        prev.map((a) =>
          a.id === agent.id ? { ...a, is_active: !a.is_active } : a
        )
      );
    } catch (err) {
      toast.error("Update failed", err instanceof Error ? err.message : undefined);
    }
  };

  const handleDelete = async (agent: Agent) => {
    if (!window.confirm(`Delete agent "${agent.name}"?`)) return;
    try {
      await deleteAgent(agent.id);
      setAgents((prev) => prev.filter((a) => a.id !== agent.id));
      toast.success("Agent deleted");
    } catch (err) {
      toast.error("Delete failed", err instanceof Error ? err.message : undefined);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-slate-100">Agents</h1>
          <p className="mt-1 text-xs text-slate-500">
            Configure the AI receptionists that answer your calls.
          </p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="h-3.5 w-3.5" />
          New agent
        </Button>
      </div>

      {loading ? (
        <div className="grid gap-3 md:grid-cols-2">
          {Array.from({ length: 2 }).map((_, i) => (
            <Skeleton key={i} className="h-40" />
          ))}
        </div>
      ) : agents.length === 0 ? (
        <EmptyState
          icon={<Bot className="h-5 w-5" />}
          title="No agents yet"
          description="Create your first AI receptionist to start answering calls."
          action={
            <Button onClick={openCreate}>
              <Plus className="h-3.5 w-3.5" />
              Create agent
            </Button>
          }
        />
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {agents.map((agent) => (
            <Card key={agent.id} className="flex flex-col">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-500/10 text-brand-400">
                    <Bot className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-100">
                      {agent.name}
                    </p>
                    <p className="text-[11px] text-slate-500">{agent.role}</p>
                  </div>
                </div>
                <Badge color={agent.is_active ? "green" : "slate"}>
                  {agent.is_active ? "Active" : "Paused"}
                </Badge>
              </div>

              <div className="mt-4 flex flex-wrap gap-1.5">
                <Badge color="slate">Voice: {agent.voice}</Badge>
                <Badge color="slate">
                  Temp: {Number(agent.temperature).toFixed(1)}
                </Badge>
                {agent.transfer_enabled && (
                  <Badge color="sky">Human handoff</Badge>
                )}
              </div>

              <p className="mt-3 line-clamp-2 flex-1 text-[11px] leading-relaxed text-slate-500">
                {agent.system_prompt || "No custom instructions set."}
              </p>

              <div className="mt-4 flex items-center justify-between border-t border-white/5 pt-3">
                <div className="flex items-center gap-2">
                  <Link href={`/dashboard/agents/${agent.id}`}>
                    <Button variant="ghost" size="sm">
                      <Pencil className="h-3.5 w-3.5" />
                      Configure
                    </Button>
                  </Link>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleDelete(agent)}
                    className="text-slate-500 hover:text-red-500"
                  >
                    Delete
                  </Button>
                </div>
                <Toggle
                  checked={agent.is_active}
                  onChange={() => handleToggleActive(agent)}
                />
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Edit agent" : "New agent"}
        description="Voice, tone, and behavior for your AI receptionist."
        size="lg"
        footer={
          <>
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSave} loading={saving}>
              {editing ? "Save changes" : "Create agent"}
            </Button>
          </>
        }
      >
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
              label="Temperature (0–1)"
              type="number"
              step="0.1"
              min="0"
              max="1"
              value={form.temperature}
              onChange={(e) =>
                setForm({ ...form, temperature: e.target.value })
              }
              error={errors.temperature}
              hint="Lower is more focused, higher is more creative."
            />
          </div>
          <Textarea
            label="System prompt"
            value={form.system_prompt}
            onChange={(e) =>
              setForm({ ...form, system_prompt: e.target.value })
            }
            error={errors.system_prompt}
            className="min-h-[150px] font-mono text-[12px]"
            hint="Leave blank to use the default receptionist prompt."
          />
          <div className="flex flex-col gap-3 rounded-lg border border-white/5 bg-white/[0.02] p-3">
            <Toggle
              checked={form.is_active}
              onChange={(v) => setForm({ ...form, is_active: v })}
              label="Agent is active"
              description="Paused agents won't answer calls."
            />
            <Toggle
              checked={form.transfer_enabled}
              onChange={(v) => setForm({ ...form, transfer_enabled: v })}
              label="Allow human handoff"
              description="Let callers request a real team member."
            />
          </div>
        </div>
      </Modal>

      {agents.length === 0 && !loading && (
        <div className="flex items-center justify-center gap-2 text-[11px] text-slate-500">
          <Sparkles className="h-3.5 w-3.5" />
          Tip: you can create multiple agents for different departments.
        </div>
      )}
    </div>
  );
}
