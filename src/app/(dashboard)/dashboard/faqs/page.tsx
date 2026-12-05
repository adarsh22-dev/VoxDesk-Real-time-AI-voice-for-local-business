"use client";

import { useEffect, useState } from "react";
import { HelpCircle, Pencil, Plus, Trash2 } from "lucide-react";
import { useBusinessStore } from "@/store/business";
import {
  createFaq,
  deleteFaq,
  listFaqs,
  updateFaq,
} from "@/services/faqs";
import { faqSchema } from "@/validations";
import type { Faq } from "@/types";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import { Modal } from "@/components/ui/Modal";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { Toggle } from "@/components/ui/Toggle";
import { toast } from "@/components/ui/Toast";

interface FormState {
  question: string;
  answer: string;
  category: string;
  is_active: boolean;
}

const emptyForm: FormState = {
  question: "",
  answer: "",
  category: "",
  is_active: true,
};

export default function FaqsPage() {
  const business = useBusinessStore((s) => s.business);
  const businessId = business?.id;
  const [faqs, setFaqs] = useState<Faq[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Faq | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  const load = async () => {
    if (!businessId) {
      setLoading(false);
      return;
    }
    try {
      setFaqs(await listFaqs(businessId));
    } catch (err) {
      toast.error(
        "Could not load FAQs",
        err instanceof Error ? err.message : undefined
      );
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
    setForm(emptyForm);
    setErrors({});
    setModalOpen(true);
  };

  const openEdit = (faq: Faq) => {
    setEditing(faq);
    setForm({
      question: faq.question,
      answer: faq.answer,
      category: faq.category ?? "",
      is_active: faq.is_active,
    });
    setErrors({});
    setModalOpen(true);
  };

  const handleSave = async () => {
    if (!businessId) return;
    const parsed = faqSchema.safeParse({
      ...form,
      category: form.category || null,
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
        await updateFaq(editing.id, parsed.data);
        toast.success("FAQ updated");
      } else {
        await createFaq(businessId, parsed.data);
        toast.success("FAQ created");
      }
      setModalOpen(false);
      await load();
    } catch (err) {
      toast.error("Save failed", err instanceof Error ? err.message : undefined);
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (faq: Faq) => {
    try {
      await updateFaq(faq.id, { is_active: !faq.is_active });
      setFaqs((prev) =>
        prev.map((f) =>
          f.id === faq.id ? { ...f, is_active: !f.is_active } : f
        )
      );
    } catch (err) {
      toast.error("Update failed", err instanceof Error ? err.message : undefined);
    }
  };

  const handleDelete = async (faq: Faq) => {
    if (!window.confirm("Delete this FAQ?")) return;
    try {
      await deleteFaq(faq.id);
      setFaqs((prev) => prev.filter((f) => f.id !== faq.id));
      toast.success("FAQ deleted");
    } catch (err) {
      toast.error("Delete failed", err instanceof Error ? err.message : undefined);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-slate-100">
            Knowledge base
          </h1>
          <p className="mt-1 text-xs text-slate-500">
            Questions your agent can answer accurately, instantly.
          </p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="h-3.5 w-3.5" />
          New FAQ
        </Button>
      </div>

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-24" />
          ))}
        </div>
      ) : faqs.length === 0 ? (
        <EmptyState
          icon={<HelpCircle className="h-5 w-5" />}
          title="No FAQs yet"
          description="Add common questions so your agent can answer callers without guessing."
          action={
            <Button onClick={openCreate}>
              <Plus className="h-3.5 w-3.5" />
              Add FAQ
            </Button>
          }
        />
      ) : (
        <div className="space-y-3">
          {faqs.map((faq) => (
            <Card key={faq.id}>
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-semibold text-slate-100">
                      {faq.question}
                    </p>
                    {faq.category && (
                      <Badge color="sky">{faq.category}</Badge>
                    )}
                    {!faq.is_active && (
                      <Badge color="slate">Hidden</Badge>
                    )}
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                    {faq.answer}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  <Toggle
                    checked={faq.is_active}
                    onChange={() => handleToggle(faq)}
                  />
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => openEdit(faq)}
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleDelete(faq)}
                    className="text-slate-500 hover:text-red-500"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Edit FAQ" : "New FAQ"}
        description="Keep answers short, specific, and accurate."
        size="lg"
        footer={
          <>
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSave} loading={saving}>
              {editing ? "Save changes" : "Create FAQ"}
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <Input
            label="Question"
            value={form.question}
            onChange={(e) => setForm({ ...form, question: e.target.value })}
            error={errors.question}
          />
          <Textarea
            label="Answer"
            value={form.answer}
            onChange={(e) => setForm({ ...form, answer: e.target.value })}
            error={errors.answer}
            className="min-h-[120px]"
          />
          <Input
            label="Category (optional)"
            placeholder="Hours, Pricing, Location…"
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
            error={errors.category}
          />
          <Toggle
            checked={form.is_active}
            onChange={(v) => setForm({ ...form, is_active: v })}
            label="Active"
            description="Inactive FAQs won't be used by the agent."
          />
        </div>
      </Modal>
    </div>
  );
}
