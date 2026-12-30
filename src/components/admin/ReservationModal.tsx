"use client";

import { useState } from "react";
import { AlertCircle, CalendarPlus, Save, XCircle } from "lucide-react";
import { toast } from "sonner";
import { Modal } from "@/components/ui/Modal";
import { Spinner } from "@/components/ui/Spinner";
import { mapBookingError } from "@/lib/booking-errors";
import {
  OCCASIONS,
  RESERVATION_SOURCE_LABELS,
  RESERVATION_STATUS_FLOW,
  RESERVATION_STATUS_LABELS,
  RESERVATION_STATUS_STYLES,
} from "@/lib/admin-labels";
import type { AdminTableOption } from "@/lib/admin-data";
import { createClient } from "@/lib/supabase/client";
import type {
  AdminReservation,
  ReservationSource,
  ReservationStatus,
  RestaurantSettings,
} from "@/lib/types";
import { formatDateLong, getTodayInTimeZone } from "@/lib/utils";

interface ReservationModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  mode: "create" | "edit";
  reservation: AdminReservation | null;
  tables: AdminTableOption[];
  settings: RestaurantSettings;
  onSaved: () => Promise<void> | void;
}

interface FormState {
  date: string;
  time: string;
  partySize: number;
  tableId: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  occasion: string;
  specialRequests: string;
  internalNotes: string;
  source: ReservationSource;
}

function statusActionLabel(current: ReservationStatus, next: ReservationStatus) {
  if (next === "seated") return "Sentar en mesa";
  if (next === "completed") return "Marcar completada";
  if (next === "no_show") return "No presentada";
  if (next === "confirmed") return current === "cancelled" ? "Reactivar reserva" : "Volver a confirmada";
  if (next === "cancelled") return "Cancelar reserva";
  return RESERVATION_STATUS_LABELS[next];
}

function buildInitialForm(
  mode: "create" | "edit",
  reservation: AdminReservation | null,
  today: string,
): FormState {
  if (mode === "edit" && reservation) {
    return {
      date: reservation.reservation_date,
      time: reservation.start_time.slice(0, 5),
      partySize: reservation.party_size,
      tableId: reservation.table_id,
      firstName: reservation.customer?.first_name ?? "",
      lastName: reservation.customer?.last_name ?? "",
      email: reservation.customer?.email ?? "",
      phone: reservation.customer?.phone ?? "",
      occasion: reservation.occasion || OCCASIONS[0],
      specialRequests: reservation.special_requests ?? "",
      internalNotes: reservation.internal_notes ?? "",
      source: reservation.source,
    };
  }
  return {
    date: today,
    time: "20:00",
    partySize: 2,
    tableId: "",
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    occasion: OCCASIONS[0],
    specialRequests: "",
    internalNotes: "",
    source: "admin",
  };
}

export function ReservationModal({
  open,
  onOpenChange,
  mode,
  reservation,
  tables,
  settings,
  onSaved,
}: ReservationModalProps) {
  const today = getTodayInTimeZone(settings.timezone);
  const [form, setForm] = useState<FormState>(() => buildInitialForm(mode, reservation, today));
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [statusSaving, setStatusSaving] = useState(false);
  const [cancelMode, setCancelMode] = useState(false);
  const [cancelReason, setCancelReason] = useState("");

  const busy = saving || statusSaving;

  function updateField<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((previous) => {
      const next = { ...previous, [key]: value };
      if (key === "partySize") {
        const party = Number(value);
        const selected = tables.find((table) => table.id === previous.tableId);
        if (selected && selected.capacity < party) next.tableId = "";
      }
      return next;
    });
  }

  const currentTable = tables.find((table) => table.id === form.tableId) ?? null;
  const eligibleTables = tables
    .filter((table) => table.is_active || table.id === reservation?.table_id)
    .sort((a, b) => a.number - b.number);
  const occasionOptions = Array.from(new Set([...OCCASIONS, form.occasion].filter(Boolean)));

  function validate() {
    if (!form.date) return "Indica la fecha de la reserva.";
    if (!form.time) return "Indica la hora de la reserva.";
    if (!form.tableId) return "Selecciona una mesa.";
    if (!form.firstName.trim() || form.firstName.trim().length < 2) return "Indica el nombre del cliente.";
    if (!form.lastName.trim() || form.lastName.trim().length < 2) return "Indica los apellidos del cliente.";
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(form.email.trim())) return "El correo electrónico no es válido.";
    if (!/^[+0-9().\s-]{6,24}$/.test(form.phone.trim())) return "El teléfono no es válido.";
    if (!Number.isInteger(form.partySize) || form.partySize < 1 || form.partySize > settings.max_party_size) {
      return `El número de comensales debe estar entre 1 y ${settings.max_party_size}.`;
    }
    return null;
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    setSaving(true);
    const supabase = createClient();
    const timeParam = form.time.length === 5 ? `${form.time}:00` : form.time;
    const common = {
      p_date: form.date,
      p_time: timeParam,
      p_table_id: form.tableId,
      p_party_size: Number(form.partySize),
      p_first_name: form.firstName.trim(),
      p_last_name: form.lastName.trim(),
      p_email: form.email.trim().toLowerCase(),
      p_phone: form.phone.trim(),
      p_special_requests: form.specialRequests.trim() || null,
      p_occasion: form.occasion.trim() || null,
    };

    try {
      if (mode === "create") {
        const { data, error: rpcError } = await supabase.rpc("admin_create_reservation", {
          ...common,
          p_source: form.source,
          p_internal_notes: form.internalNotes.trim() || null,
        });
        if (rpcError) {
          setError(mapBookingError(rpcError.message).message);
          return;
        }
        const reference = (data as { reference?: string } | null)?.reference;
        toast.success(reference ? `Reserva ${reference} creada correctamente.` : "Reserva creada correctamente.");
      } else if (reservation) {
        const { error: rpcError } = await supabase.rpc("admin_update_reservation", {
          p_id: reservation.id,
          ...common,
          p_internal_notes: form.internalNotes.trim() || null,
        });
        if (rpcError) {
          setError(mapBookingError(rpcError.message).message);
          return;
        }
        toast.success("Reserva actualizada correctamente.");
      }
      await onSaved();
      onOpenChange(false);
    } catch (unexpected) {
      console.error("[admin/reservas] Error guardando reserva:", unexpected);
      setError("No se pudo guardar la reserva. Inténtalo de nuevo.");
    } finally {
      setSaving(false);
    }
  }

  async function changeStatus(next: ReservationStatus, reason?: string) {
    if (!reservation) return;
    setError(null);
    setStatusSaving(true);
    const supabase = createClient();
    try {
      const { error: rpcError } = await supabase.rpc("admin_set_reservation_status", {
        p_id: reservation.id,
        p_status: next,
        p_reason: next === "cancelled" ? reason?.trim() || null : null,
      });
      if (rpcError) {
        setError(mapBookingError(rpcError.message).message);
        return;
      }
      toast.success(`Reserva marcada como «${RESERVATION_STATUS_LABELS[next]}».`);
      await onSaved();
      onOpenChange(false);
    } catch (unexpected) {
      console.error("[admin/reservas] Error cambiando estado:", unexpected);
      setError("No se pudo cambiar el estado de la reserva.");
    } finally {
      setStatusSaving(false);
    }
  }

  const title = mode === "create" ? "Nueva reserva" : `Reserva ${reservation?.reference ?? ""}`;
  const description =
    mode === "create"
      ? "Crea una reserva manualmente. La disponibilidad, el aforo y los bloqueos se validan en el servidor."
      : "Modifica los datos de la reserva o cambia su estado. Los cambios quedan registrados al instante.";

  return (
    <Modal
      open={open}
      onOpenChange={(next) => {
        if (!busy) onOpenChange(next);
      }}
      title={title}
      description={description}
      size="lg"
      footer={
        <>
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            disabled={busy}
            className="btn btn-outline-forest btn-sm"
          >
            Cancelar
          </button>
          <button
            type="submit"
            form="reservation-form"
            disabled={busy}
            className="btn btn-forest btn-sm"
          >
            {saving ? <Spinner /> : mode === "create" ? <CalendarPlus className="h-4 w-4" aria-hidden /> : <Save className="h-4 w-4" aria-hidden />}
            {saving ? "Guardando…" : mode === "create" ? "Crear reserva" : "Guardar cambios"}
          </button>
        </>
      }
    >
      <form id="reservation-form" onSubmit={handleSubmit} className="space-y-7 px-5 py-6 md:px-7" noValidate>
        {error && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-[4px] border border-[#e5bfb6] bg-[#fbefec] px-4 py-3 text-sm leading-relaxed text-[#7c2f28]"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
            <p>{error}</p>
          </div>
        )}

        <section>
          <h3 className="font-sans text-[0.68rem] font-bold uppercase tracking-[0.16em] text-gold-deep">
            Mesa y horario
          </h3>
          <div className="mt-3.5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label htmlFor="res-date" className="field-label">
                Fecha
              </label>
              <input
                id="res-date"
                type="date"
                lang="es-ES"
                className="field-input"
                value={form.date}
                min={mode === "create" ? today : undefined}
                onChange={(event) => updateField("date", event.target.value)}
                required
              />
            </div>
            <div>
              <label htmlFor="res-time" className="field-label">
                Hora
              </label>
              <input
                id="res-time"
                type="time"
                className="field-input"
                value={form.time}
                step={900}
                onChange={(event) => updateField("time", event.target.value)}
                required
              />
            </div>
            <div>
              <label htmlFor="res-party" className="field-label">
                Comensales
              </label>
              <input
                id="res-party"
                type="number"
                className="field-input"
                min={1}
                max={settings.max_party_size}
                value={form.partySize}
                onChange={(event) => {
                  const value = Number(event.target.value);
                  updateField("partySize", Number.isFinite(value) ? value : 1);
                }}
                required
              />
            </div>
            <div className="sm:col-span-2 lg:col-span-1">
              <label htmlFor="res-table" className="field-label">
                Mesa
              </label>
              <select
                id="res-table"
                className="field-input"
                value={form.tableId}
                onChange={(event) => updateField("tableId", event.target.value)}
                required
              >
                <option value="">Elegir mesa…</option>
                {eligibleTables.map((table) => {
                  const tooSmall = table.capacity < form.partySize;
                  const disabled = tooSmall || (table.is_blocked && table.id !== reservation?.table_id);
                  return (
                    <option key={table.id} value={table.id} disabled={disabled}>
                      Mesa {table.number} · {table.capacity} plazas · {table.area_name}
                      {tooSmall ? " (insuficiente)" : ""}
                      {table.is_blocked && !tooSmall ? " (bloqueada)" : ""}
                      {!table.is_active ? " (inactiva)" : ""}
                    </option>
                  );
                })}
              </select>
              {currentTable && (
                <p className="field-hint">
                  {currentTable.code} · {currentTable.location_label || currentTable.area_name}
                </p>
              )}
            </div>
          </div>
          <p className="mt-3 text-xs leading-relaxed text-muted">
            {formatDateLong(form.date || today)} · Duración estimada{" "}
            {settings.reservation_duration_minutes} min · Aforo máximo por servicio{" "}
            {settings.room_capacity} personas.
          </p>
        </section>

        <section className="border-t border-line pt-6">
          <h3 className="font-sans text-[0.68rem] font-bold uppercase tracking-[0.16em] text-gold-deep">
            Datos del cliente
          </h3>
          <div className="mt-3.5 grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="res-first" className="field-label">
                Nombre
              </label>
              <input
                id="res-first"
                type="text"
                className="field-input"
                value={form.firstName}
                onChange={(event) => updateField("firstName", event.target.value)}
                autoComplete="off"
                required
              />
            </div>
            <div>
              <label htmlFor="res-last" className="field-label">
                Apellidos
              </label>
              <input
                id="res-last"
                type="text"
                className="field-input"
                value={form.lastName}
                onChange={(event) => updateField("lastName", event.target.value)}
                autoComplete="off"
                required
              />
            </div>
            <div>
              <label htmlFor="res-email" className="field-label">
                Correo electrónico
              </label>
              <input
                id="res-email"
                type="email"
                className="field-input"
                value={form.email}
                onChange={(event) => updateField("email", event.target.value)}
                autoComplete="off"
                required
              />
            </div>
            <div>
              <label htmlFor="res-phone" className="field-label">
                Teléfono
              </label>
              <input
                id="res-phone"
                type="tel"
                className="field-input"
                value={form.phone}
                onChange={(event) => updateField("phone", event.target.value)}
                autoComplete="off"
                required
              />
            </div>
          </div>
        </section>

        <section className="border-t border-line pt-6">
          <h3 className="font-sans text-[0.68rem] font-bold uppercase tracking-[0.16em] text-gold-deep">
            Detalles y notas
          </h3>
          <div className="mt-3.5 grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="res-occasion" className="field-label">
                Ocasión
              </label>
              <select
                id="res-occasion"
                className="field-input"
                value={form.occasion}
                onChange={(event) => updateField("occasion", event.target.value)}
              >
                {occasionOptions.map((occasion) => (
                  <option key={occasion} value={occasion}>
                    {occasion}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="res-source" className="field-label">
                Origen
              </label>
              {mode === "create" ? (
                <select
                  id="res-source"
                  className="field-input"
                  value={form.source}
                  onChange={(event) => updateField("source", event.target.value as ReservationSource)}
                >
                  <option value="admin">Recepción</option>
                  <option value="phone">Teléfono</option>
                </select>
              ) : (
                <div className="flex h-12 items-center rounded-[3px] border border-line bg-cream/50 px-3.5 text-sm text-muted">
                  {RESERVATION_SOURCE_LABELS[form.source] || form.source}
                </div>
              )}
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="res-requests" className="field-label">
                Observaciones del cliente
              </label>
              <textarea
                id="res-requests"
                rows={2}
                maxLength={600}
                className="field-input resize-y"
                value={form.specialRequests}
                onChange={(event) => updateField("specialRequests", event.target.value)}
                placeholder="Alergias, trona, celebración, accesibilidad…"
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="res-notes" className="field-label">
                Notas internas <span className="font-normal text-muted">(solo visibles en el panel)</span>
              </label>
              <textarea
                id="res-notes"
                rows={2}
                maxLength={1000}
                className="field-input resize-y"
                value={form.internalNotes}
                onChange={(event) => updateField("internalNotes", event.target.value)}
                placeholder="Anotaciones para el equipo de sala…"
              />
            </div>
          </div>
        </section>

        {mode === "edit" && reservation && (
          <section className="border-t border-line pt-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="font-sans text-[0.68rem] font-bold uppercase tracking-[0.16em] text-gold-deep">
                Estado de la reserva
              </h3>
              <span className={`pill ${RESERVATION_STATUS_STYLES[reservation.status]}`}>
                {RESERVATION_STATUS_LABELS[reservation.status]}
              </span>
            </div>

            {cancelMode ? (
              <div className="mt-4 rounded-[4px] border border-[#e5bfb6] bg-[#fbefec] p-4">
                <label htmlFor="cancel-reason" className="field-label text-[#7c2f28]">
                  Motivo de la cancelación <span className="font-normal">(opcional)</span>
                </label>
                <input
                  id="cancel-reason"
                  type="text"
                  className="field-input"
                  value={cancelReason}
                  onChange={(event) => setCancelReason(event.target.value)}
                  placeholder="Ej.: el cliente necesita cambiar de fecha"
                  maxLength={240}
                />
                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => changeStatus("cancelled", cancelReason)}
                    disabled={busy}
                    className="btn btn-danger btn-sm"
                  >
                    {statusSaving ? <Spinner /> : <XCircle className="h-4 w-4" aria-hidden />}
                    {statusSaving ? "Cancelando…" : "Confirmar cancelación"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setCancelMode(false)}
                    disabled={busy}
                    className="btn btn-outline-forest btn-sm"
                  >
                    Volver
                  </button>
                </div>
                <p className="mt-2.5 text-xs leading-relaxed text-[#7c2f28]/80">
                  La mesa quedará libre para ese horario inmediatamente. La reserva se conserva en el
                  histórico como cancelada.
                </p>
              </div>
            ) : (
              <div className="mt-4 flex flex-wrap gap-2">
                {RESERVATION_STATUS_FLOW[reservation.status].map((next) =>
                  next === "cancelled" ? (
                    <button
                      key={next}
                      type="button"
                      onClick={() => setCancelMode(true)}
                      disabled={busy}
                      className="btn btn-sm border border-[#d9a9a2] bg-transparent text-[#8d332c] hover:bg-[#fbefec]"
                    >
                      <XCircle className="h-4 w-4" aria-hidden />
                      Cancelar reserva
                    </button>
                  ) : (
                    <button
                      key={next}
                      type="button"
                      onClick={() => changeStatus(next)}
                      disabled={busy}
                      className="btn btn-outline-forest btn-sm"
                    >
                      {statusSaving ? <Spinner /> : null}
                      {statusActionLabel(reservation.status, next)}
                    </button>
                  ),
                )}
              </div>
            )}
            <p className="mt-3 text-xs leading-relaxed text-muted">
              Al reactivar una reserva cancelada se vuelven a comprobar la mesa, el aforo y los
              bloqueos. Los cambios de estado se guardan al instante.
            </p>
          </section>
        )}

        <p className="text-xs text-muted">
          Los campos marcados son obligatorios. La reserva se guarda con hora local del restaurante
          y duración de {settings.reservation_duration_minutes} minutos.
          {mode === "create" && form.occasion === OCCASIONS[0] ? "" : ""}
        </p>
      </form>
    </Modal>
  );
}
