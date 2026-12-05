"use client";

import { useEffect, useMemo, useState } from "react";
import { CalendarClock, Plus, Trash2 } from "lucide-react";
import { useBusinessStore } from "@/store/business";
import {
  createAppointment,
  deleteAppointment,
  listAppointments,
  updateAppointmentStatus,
} from "@/services/appointments";
import { listServices } from "@/services/services";
import { appointmentSchema } from "@/validations";
import { APPOINTMENT_STATUSES } from "@/constants";
import type {
  Appointment,
  AppointmentStatus,
  Service,
} from "@/types";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import { Modal } from "@/components/ui/Modal";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { Select } from "@/components/ui/Select";
import { Tabs } from "@/components/ui/Tabs";
import {
  Table,
  Tbody,
  Td,
  Th,
  Thead,
  Tr,
} from "@/components/ui/Table";
import { formatDateTime, toDatetimeLocal } from "@/lib/utils";
import { toast } from "@/components/ui/Toast";

interface FormState {
  customer_name: string;
  customer_phone: string;
  customer_email: string;
  service_id: string;
  scheduled_at: string;
  duration_minutes: string;
  status: AppointmentStatus;
  notes: string;
}

function emptyForm(): FormState {
  return {
    customer_name: "",
    customer_phone: "",
    customer_email: "",
    service_id: "",
    scheduled_at: toDatetimeLocal(new Date(Date.now() + 60 * 60 * 1000)),
    duration_minutes: "30",
    status: "pending",
    notes: "",
  };
}

export default function AppointmentsPage() {
  const business = useBusinessStore((s) => s.business);
  const businessId = business?.id;
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState<FormState>(emptyForm());
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  const load = async () => {
    if (!businessId) {
      setLoading(false);
      return;
    }
    try {
      const [apps, svcs] = await Promise.all([
        listAppointments(businessId),
        listServices(businessId),
      ]);
      setAppointments(apps);
      setServices(svcs);
    } catch (err) {
      toast.error(
        "Could not load appointments",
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

  const filtered = useMemo(
    () =>
      filter === "all"
        ? appointments
        : appointments.filter((a) => a.status === filter),
    [appointments, filter]
  );

  const counts = useMemo(() => {
    const map: Record<string, number> = { all: appointments.length };
    for (const status of APPOINTMENT_STATUSES) {
      map[status.value] = appointments.filter(
        (a) => a.status === status.value
      ).length;
    }
    return map;
  }, [appointments]);

  const serviceOptions = services.map((s) => ({
    value: s.id,
    label: `${s.name} (${s.duration_minutes} min)`,
  }));

  const handleSave = async () => {
    if (!businessId) return;
    const parsed = appointmentSchema.safeParse({
      ...form,
      customer_email: form.customer_email || null,
      customer_phone: form.customer_phone || null,
      service_id: form.service_id || null,
      notes: form.notes || null,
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
      const scheduledIso = new Date(form.scheduled_at).toISOString();
      const created = await createAppointment(businessId, {
        ...parsed.data,
        scheduled_at: scheduledIso,
      });
      setAppointments((prev) => [...prev, created]);
      setModalOpen(false);
      toast.success("Appointment created");
    } catch (err) {
      toast.error("Save failed", err instanceof Error ? err.message : undefined);
    } finally {
      setSaving(false);
    }
  };

  const handleStatusChange = async (
    appointment: Appointment,
    status: AppointmentStatus
  ) => {
    try {
      await updateAppointmentStatus(appointment.id, status);
      setAppointments((prev) =>
        prev.map((a) => (a.id === appointment.id ? { ...a, status } : a))
      );
    } catch (err) {
      toast.error("Update failed", err instanceof Error ? err.message : undefined);
    }
  };

  const handleDelete = async (appointment: Appointment) => {
    if (!window.confirm(`Delete appointment for ${appointment.customer_name}?`))
      return;
    try {
      await deleteAppointment(appointment.id);
      setAppointments((prev) => prev.filter((a) => a.id !== appointment.id));
      toast.success("Appointment deleted");
    } catch (err) {
      toast.error("Delete failed", err instanceof Error ? err.message : undefined);
    }
  };

  const serviceName = (id: string | null) =>
    services.find((s) => s.id === id)?.name ?? "—";

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-slate-100">Appointments</h1>
          <p className="mt-1 text-xs text-slate-500">
            Bookings captured by your AI receptionist and your team.
          </p>
        </div>
        <Button
          onClick={() => {
            setForm(emptyForm());
            setErrors({});
            setModalOpen(true);
          }}
        >
          <Plus className="h-3.5 w-3.5" />
          New appointment
        </Button>
      </div>

      <Tabs
        value={filter}
        onChange={setFilter}
        options={[
          { value: "all", label: "All", count: counts.all },
          ...APPOINTMENT_STATUSES.map((s) => ({
            value: s.value,
            label: s.label,
            count: counts[s.value],
          })),
        ]}
      />

      <Card className="p-0">
        {loading ? (
          <div className="space-y-2 p-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-11" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-4">
            <EmptyState
              icon={<CalendarClock className="h-5 w-5" />}
              title="No appointments"
              description="Appointments booked by your agent will appear here."
            />
          </div>
        ) : (
          <Table>
            <Thead>
              <Tr>
                <Th>Customer</Th>
                <Th>Service</Th>
                <Th>Scheduled</Th>
                <Th>Status</Th>
                <Th className="text-right">Actions</Th>
              </Tr>
            </Thead>
            <Tbody>
              {filtered.map((appointment) => (
                <Tr key={appointment.id}>
                  <Td>
                    <p className="font-medium text-slate-200">
                      {appointment.customer_name}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      {appointment.customer_phone ||
                        appointment.customer_email ||
                        "—"}
                    </p>
                  </Td>
                  <Td>
                    <p>{serviceName(appointment.service_id)}</p>
                    <p className="text-[11px] text-slate-500">
                      {appointment.duration_minutes} min
                    </p>
                  </Td>
                  <Td>{formatDateTime(appointment.scheduled_at)}</Td>
                  <Td>
                    <select
                      value={appointment.status}
                      onChange={(e) =>
                        handleStatusChange(
                          appointment,
                          e.target.value as AppointmentStatus
                        )
                      }
                      className="rounded-md border border-white/10 bg-white/5 px-2 py-1 text-[11px] text-slate-300 focus:outline-none"
                    >
                      {APPOINTMENT_STATUSES.map((s) => (
                        <option key={s.value} value={s.value}>
                          {s.label}
                        </option>
                      ))}
                    </select>
                  </Td>
                  <Td className="text-right">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDelete(appointment)}
                      className="text-slate-500 hover:text-red-500"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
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
        title="New appointment"
        description="Manually add a booking to the calendar."
        size="lg"
        footer={
          <>
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSave} loading={saving}>
              Create appointment
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Customer name"
              value={form.customer_name}
              onChange={(e) =>
                setForm({ ...form, customer_name: e.target.value })
              }
              error={errors.customer_name}
            />
            <Input
              label="Phone"
              value={form.customer_phone}
              onChange={(e) =>
                setForm({ ...form, customer_phone: e.target.value })
              }
              error={errors.customer_phone}
            />
          </div>
          <Input
            label="Email"
            type="email"
            value={form.customer_email}
            onChange={(e) =>
              setForm({ ...form, customer_email: e.target.value })
            }
            error={errors.customer_email}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <Select
              label="Service"
              placeholder="Select a service"
              options={serviceOptions}
              value={form.service_id}
              onChange={(e) =>
                setForm({ ...form, service_id: e.target.value })
              }
              error={errors.service_id}
            />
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
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Date & time"
              type="datetime-local"
              value={form.scheduled_at}
              onChange={(e) =>
                setForm({ ...form, scheduled_at: e.target.value })
              }
              error={errors.scheduled_at}
            />
            <Select
              label="Status"
              options={APPOINTMENT_STATUSES.map((s) => ({
                value: s.value,
                label: s.label,
              }))}
              value={form.status}
              onChange={(e) =>
                setForm({
                  ...form,
                  status: e.target.value as AppointmentStatus,
                })
              }
            />
          </div>
          <Textarea
            label="Notes"
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
            error={errors.notes}
          />
        </div>
      </Modal>
    </div>
  );
}
