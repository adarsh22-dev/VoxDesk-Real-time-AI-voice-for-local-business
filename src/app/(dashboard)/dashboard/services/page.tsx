"use client";

import { useEffect, useState } from "react";
import { Pencil, Plus, Trash2, Wrench } from "lucide-react";
import { useBusinessStore } from "@/store/business";
import {
  createService,
  deleteService,
  listServices,
  updateService,
} from "@/services/services";
import { serviceSchema } from "@/validations";
import type { Service } from "@/types";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import { Modal } from "@/components/ui/Modal";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { Toggle } from "@/components/ui/Toggle";
import {
  Table,
  Tbody,
  Td,
  Th,
  Thead,
  Tr,
} from "@/components/ui/Table";
import { formatCurrency } from "@/lib/utils";
import { toast } from "@/components/ui/Toast";

interface FormState {
  name: string;
  description: string;
  duration_minutes: string;
  price: string;
  is_active: boolean;
}

const emptyForm: FormState = {
  name: "",
  description: "",
  duration_minutes: "30",
  price: "",
  is_active: true,
};

export default function ServicesPage() {
  const business = useBusinessStore((s) => s.business);
  const businessId = business?.id;
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Service | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  const load = async () => {
    if (!businessId) {
      setLoading(false);
      return;
    }
    try {
      setServices(await listServices(businessId));
    } catch (err) {
      toast.error(
        "Could not load services",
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

  const openEdit = (service: Service) => {
    setEditing(service);
    setForm({
      name: service.name,
      description: service.description ?? "",
      duration_minutes: String(service.duration_minutes),
      price: service.price === null ? "" : String(service.price),
      is_active: service.is_active,
    });
    setErrors({});
    setModalOpen(true);
  };

  const handleSave = async () => {
    if (!businessId) return;
    const parsed = serviceSchema.safeParse({
      ...form,
      price: form.price === "" ? null : form.price,
      description: form.description || null,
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
        await updateService(editing.id, parsed.data);
        toast.success("Service updated");
      } else {
        await createService(businessId, parsed.data);
        toast.success("Service created");
      }
      setModalOpen(false);
      await load();
    } catch (err) {
      toast.error("Save failed", err instanceof Error ? err.message : undefined);
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (service: Service) => {
    try {
      await updateService(service.id, { is_active: !service.is_active });
      setServices((prev) =>
        prev.map((s) =>
          s.id === service.id ? { ...s, is_active: !s.is_active } : s
        )
      );
    } catch (err) {
      toast.error("Update failed", err instanceof Error ? err.message : undefined);
    }
  };

  const handleDelete = async (service: Service) => {
    if (!window.confirm(`Delete service "${service.name}"?`)) return;
    try {
      await deleteService(service.id);
      setServices((prev) => prev.filter((s) => s.id !== service.id));
      toast.success("Service deleted");
    } catch (err) {
      toast.error("Delete failed", err instanceof Error ? err.message : undefined);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-slate-100">Services</h1>
          <p className="mt-1 text-xs text-slate-500">
            What your agent can book and answer questions about.
          </p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="h-3.5 w-3.5" />
          New service
        </Button>
      </div>

      <Card className="p-0">
        {loading ? (
          <div className="space-y-2 p-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-11" />
            ))}
          </div>
        ) : services.length === 0 ? (
          <div className="p-4">
            <EmptyState
              icon={<Wrench className="h-5 w-5" />}
              title="No services yet"
              description="Add the services you offer so your agent can book them."
              action={
                <Button onClick={openCreate}>
                  <Plus className="h-3.5 w-3.5" />
                  Add service
                </Button>
              }
            />
          </div>
        ) : (
          <Table>
            <Thead>
              <Tr>
                <Th>Service</Th>
                <Th>Duration</Th>
                <Th>Price</Th>
                <Th>Status</Th>
                <Th className="text-right">Actions</Th>
              </Tr>
            </Thead>
            <Tbody>
              {services.map((service) => (
                <Tr key={service.id}>
                  <Td>
                    <p className="font-medium text-slate-200">{service.name}</p>
                    <p className="max-w-[320px] truncate text-[11px] text-slate-500">
                      {service.description || "—"}
                    </p>
                  </Td>
                  <Td>{service.duration_minutes} min</Td>
                  <Td>{formatCurrency(service.price)}</Td>
                  <Td>
                    <Badge color={service.is_active ? "green" : "slate"}>
                      {service.is_active ? "Active" : "Hidden"}
                    </Badge>
                  </Td>
                  <Td>
                    <div className="flex items-center justify-end gap-1">
                      <Toggle
                        checked={service.is_active}
                        onChange={() => handleToggle(service)}
                      />
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => openEdit(service)}
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDelete(service)}
                        className="text-slate-500 hover:text-red-500"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </Td>
                </Tr>
              ))}
            </Tbody>
          </Table>
        )}
      </Card>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Edit service" : "New service"}
        description="Your agent uses this to book and quote work."
        footer={
          <>
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSave} loading={saving}>
              {editing ? "Save changes" : "Create service"}
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <Input
            label="Service name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            error={errors.name}
          />
          <Textarea
            label="Description"
            value={form.description}
            onChange={(e) =>
              setForm({ ...form, description: e.target.value })
            }
            error={errors.description}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Duration (minutes)"
              type="number"
              min="5"
              value={form.duration_minutes}
              onChange={(e) =>
                setForm({ ...form, duration_minutes: e.target.value })
              }
              error={errors.duration_minutes}
            />
            <Input
              label="Price (USD)"
              type="number"
              min="0"
              step="0.01"
              placeholder="Optional"
              value={form.price}
              onChange={(e) => setForm({ ...form, price: e.target.value })}
              error={errors.price}
            />
          </div>
          <Toggle
            checked={form.is_active}
            onChange={(v) => setForm({ ...form, is_active: v })}
            label="Available for booking"
            description="Inactive services are hidden from the agent."
          />
        </div>
      </Modal>
    </div>
  );
}
