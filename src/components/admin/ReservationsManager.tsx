"use client";

import { useCallback, useMemo, useState } from "react";
import {
  AlertCircle,
  CalendarDays,
  ChevronRight,
  Plus,
  RefreshCw,
  Search,
  X,
} from "lucide-react";
import { ReservationModal } from "./ReservationModal";
import { Spinner } from "@/components/ui/Spinner";
import {
  RESERVATION_SOURCE_LABELS,
  RESERVATION_STATUS_LABELS,
  RESERVATION_STATUS_STYLES,
} from "@/lib/admin-labels";
import { ADMIN_RESERVATION_SELECT, type AdminTableOption } from "@/lib/admin-data";
import { createClient } from "@/lib/supabase/client";
import {
  addDaysISO,
  cn,
  formatDateLong,
  formatDateShort,
  getTodayInTimeZone,
  pluralize,
} from "@/lib/utils";
import type { AdminReservation, ReservationStatus, RestaurantSettings } from "@/lib/types";

interface ReservationsManagerProps {
  initialReservations: AdminReservation[];
  tables: AdminTableOption[];
  settings: RestaurantSettings;
  autoOpenNew: boolean;
  initialSearch: string;
}

const STATUS_OPTIONS: ReservationStatus[] = [
  "confirmed",
  "seated",
  "completed",
  "cancelled",
  "no_show",
];

export function ReservationsManager({
  initialReservations,
  tables,
  settings,
  autoOpenNew,
  initialSearch,
}: ReservationsManagerProps) {
  const today = useMemo(() => getTodayInTimeZone(settings.timezone), [settings.timezone]);
  const tomorrow = useMemo(() => addDaysISO(today, 1), [today]);

  const [reservations, setReservations] = useState<AdminReservation[]>(initialReservations);
  const [search, setSearch] = useState(initialSearch);
  const [dateFilter, setDateFilter] = useState("");
  const [upcomingOnly, setUpcomingOnly] = useState(false);
  const [statusFilter, setStatusFilter] = useState<"all" | ReservationStatus>("all");
  const [refreshing, setRefreshing] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [modalOpen, setModalOpen] = useState(autoOpenNew);
  const [modalMode, setModalMode] = useState<"create" | "edit">(autoOpenNew ? "create" : "edit");
  const [editing, setEditing] = useState<AdminReservation | null>(null);

  const refresh = useCallback(async () => {
    setRefreshing(true);
    setLoadError(null);
    try {
      const supabase = createClient();
      const { data, error } = await supabase
        .from("reservations")
        .select(ADMIN_RESERVATION_SELECT)
        .order("reservation_date", { ascending: false })
        .order("start_time", { ascending: true })
        .limit(500);
      if (error) {
        setLoadError("No se pudieron actualizar las reservas. Inténtalo de nuevo.");
        return;
      }
      setReservations((data ?? []) as unknown as AdminReservation[]);
    } catch {
      setLoadError("No se pudieron actualizar las reservas. Revisa tu conexión.");
    } finally {
      setRefreshing(false);
    }
  }, []);

  const todayActive = useMemo(
    () =>
      reservations.filter(
        (r) =>
          r.reservation_date === today && ["confirmed", "seated", "completed"].includes(r.status),
      ),
    [reservations, today],
  );
  const todayGuests = todayActive.reduce((sum, r) => sum + r.party_size, 0);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return reservations
      .filter((reservation) => {
        if (dateFilter && reservation.reservation_date !== dateFilter) return false;
        if (
          upcomingOnly &&
          !(
            reservation.reservation_date > today &&
            ["confirmed", "seated"].includes(reservation.status)
          )
        ) {
          return false;
        }
        if (statusFilter !== "all" && reservation.status !== statusFilter) return false;
        if (query) {
          const haystack = [
            reservation.reference,
            reservation.customer?.first_name,
            reservation.customer?.last_name,
            `${reservation.customer?.first_name ?? ""} ${reservation.customer?.last_name ?? ""}`,
            reservation.customer?.email,
            reservation.customer?.phone,
            reservation.table?.code,
            reservation.table ? String(reservation.table.number) : "",
            reservation.occasion,
          ]
            .filter(Boolean)
            .join(" ")
            .toLowerCase();
          if (!haystack.includes(query)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (a.reservation_date !== b.reservation_date) {
          return b.reservation_date.localeCompare(a.reservation_date);
        }
        return a.start_time.localeCompare(b.start_time);
      });
  }, [reservations, search, dateFilter, upcomingOnly, statusFilter, today]);

  const hasFilters = !!search.trim() || !!dateFilter || upcomingOnly || statusFilter !== "all";

  function clearFilters() {
    setSearch("");
    setDateFilter("");
    setUpcomingOnly(false);
    setStatusFilter("all");
  }

  function openCreate() {
    setEditing(null);
    setModalMode("create");
    setModalOpen(true);
  }

  function openEdit(reservation: AdminReservation) {
    setEditing(reservation);
    setModalMode("edit");
    setModalOpen(true);
  }

  const quickChips = [
    { key: "all", label: "Todas", active: !dateFilter && !upcomingOnly },
    { key: "today", label: "Hoy", active: dateFilter === today && !upcomingOnly },
    { key: "tomorrow", label: "Mañana", active: dateFilter === tomorrow && !upcomingOnly },
    { key: "upcoming", label: "Próximas", active: upcomingOnly },
  ];

  function selectQuick(key: string) {
    if (key === "all") {
      setDateFilter("");
      setUpcomingOnly(false);
    } else if (key === "today") {
      setDateFilter(today);
      setUpcomingOnly(false);
    } else if (key === "tomorrow") {
      setDateFilter(tomorrow);
      setUpcomingOnly(false);
    } else if (key === "upcoming") {
      setDateFilter("");
      setUpcomingOnly(true);
    }
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="eyebrow text-gold-deep">Sala y clientes</p>
          <h1 className="mt-2 font-display text-[2.4rem] leading-none text-forest sm:text-[3rem]">
            Reservas
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted">
            Consulta, crea, modifica y cancela reservas. Cada cambio se valida en el servidor y se
            refleja al instante en la disponibilidad pública.
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-muted">
            <span className="inline-flex items-center gap-2">
              <CalendarDays className="h-3.5 w-3.5 text-gold-deep" aria-hidden />
              Hoy: <strong className="font-semibold text-forest">{todayActive.length}</strong>{" "}
              {pluralize(todayActive.length, "reserva activa", "reservas activas")}
            </span>
            <span className="inline-flex items-center gap-2">
              Comensales: <strong className="font-semibold text-forest">{todayGuests}</strong>
            </span>
            <span className="hidden text-muted/70 sm:inline">{formatDateLong(today)}</span>
          </div>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={() => {
              void refresh();
            }}
            disabled={refreshing}
            className="btn btn-outline-forest btn-sm"
          >
            {refreshing ? <Spinner /> : <RefreshCw className="h-3.5 w-3.5" aria-hidden />}
            Actualizar
          </button>
          <button type="button" onClick={openCreate} className="btn btn-forest btn-sm">
            <Plus className="h-4 w-4" aria-hidden />
            Nueva reserva
          </button>
        </div>
      </header>

      {loadError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-[4px] border border-[#e5bfb6] bg-[#fbefec] px-4 py-3 text-sm text-[#7c2f28]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          <p>{loadError}</p>
        </div>
      )}

      <section className="rounded-[4px] border border-line bg-warmwhite p-4">
        <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filtros rápidos por fecha">
            {quickChips.map((chip) => (
              <button
                key={chip.key}
                type="button"
                onClick={() => selectQuick(chip.key)}
                aria-pressed={chip.active}
                className={cn(
                  "rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors",
                  chip.active
                    ? "border-forest bg-forest text-cream"
                    : "border-line bg-transparent text-forest hover:border-forest/40 hover:bg-cream",
                )}
              >
                {chip.label}
              </button>
            ))}
            {hasFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-xs font-semibold text-muted underline decoration-line underline-offset-4 hover:text-forest"
              >
                Limpiar
                <X className="h-3 w-3" aria-hidden />
              </button>
            )}
          </div>

          <div className="grid gap-2.5 sm:grid-cols-[minmax(0,1fr)_150px_160px] xl:w-[650px]">
            <div className="relative">
              <label htmlFor="reservations-search" className="sr-only">
                Buscar reservas por nombre, referencia, email o teléfono
              </label>
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
                aria-hidden
              />
              <input
                id="reservations-search"
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Buscar nombre, referencia, email…"
                className="field-input field-search"
                autoComplete="off"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  className="absolute right-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-muted hover:bg-cream hover:text-forest"
                  aria-label="Borrar búsqueda"
                >
                  <X className="h-3.5 w-3.5" aria-hidden />
                </button>
              )}
            </div>

            <div>
              <label htmlFor="reservations-date" className="sr-only">
                Filtrar por fecha exacta
              </label>
              <input
                id="reservations-date"
                type="date"
                lang="es-ES"
                value={dateFilter}
                onChange={(event) => {
                  setDateFilter(event.target.value);
                  setUpcomingOnly(false);
                }}
                className="field-input"
                style={{ minHeight: "2.75rem", height: "2.75rem", paddingTop: 0, paddingBottom: 0, fontSize: "0.82rem" }}
              />
            </div>

            <div>
              <label htmlFor="reservations-status" className="sr-only">
                Filtrar por estado
              </label>
              <select
                id="reservations-status"
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value as "all" | ReservationStatus)}
                className="field-input"
                style={{ minHeight: "2.75rem", height: "2.75rem", paddingTop: 0, paddingBottom: 0, fontSize: "0.82rem" }}
              >
                <option value="all">Todos los estados</option>
                {STATUS_OPTIONS.map((status) => (
                  <option key={status} value={status}>
                    {RESERVATION_STATUS_LABELS[status]}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </section>

      <div className="flex items-center justify-between gap-3 px-1" aria-live="polite">
        <p className="text-xs text-muted">
          Mostrando <strong className="font-semibold text-forest">{filtered.length}</strong> de{" "}
          {reservations.length} {pluralize(reservations.length, "reserva", "reservas")}
        </p>
        {upcomingOnly && (
          <p className="text-xs text-muted">Solo reservas confirmadas o en sala a partir de mañana</p>
        )}
      </div>

      <section className="overflow-hidden rounded-[4px] border border-line bg-warmwhite">
        {filtered.length === 0 ? (
          <div className="px-6 py-14 text-center">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-line bg-cream/60 text-gold-deep">
              <CalendarDays className="h-5 w-5" aria-hidden />
            </span>
            <h2 className="mt-4 font-display text-[1.75rem] leading-tight text-forest">
              {reservations.length === 0 ? "Todavía no hay reservas" : "Sin resultados para estos filtros"}
            </h2>
            <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-muted">
              {reservations.length === 0
                ? "Cuando llegue la primera reserva aparecerá aquí. También puedes crear una manualmente."
                : "Prueba con otro término de búsqueda, cambia la fecha o limpia los filtros."}
            </p>
            {reservations.length === 0 ? (
              <button type="button" onClick={openCreate} className="btn btn-forest btn-sm mt-5">
                <Plus className="h-4 w-4" aria-hidden />
                Crear reserva
              </button>
            ) : (
              <button type="button" onClick={clearFilters} className="btn btn-outline-forest btn-sm mt-5">
                Limpiar filtros
              </button>
            )}
          </div>
        ) : (
          <>
            {/* Vista escritorio */}
            <div className="hidden md:block">
              <div className="grid grid-cols-[124px_minmax(0,1.5fr)_minmax(0,1fr)_48px_112px_82px_24px] items-center gap-3 border-b border-line bg-cream/40 px-5 py-3 text-[0.62rem] font-bold uppercase tracking-[0.14em] text-muted">
                <span>Fecha y hora</span>
                <span>Cliente</span>
                <span>Mesa</span>
                <span>Pax</span>
                <span>Estado</span>
                <span>Origen</span>
                <span className="sr-only">Abrir</span>
              </div>
              <ul className="divide-y divide-line">
                {filtered.map((reservation) => {
                  const name = reservation.customer
                    ? `${reservation.customer.first_name} ${reservation.customer.last_name}`
                    : "Cliente";
                  return (
                    <li key={reservation.id}>
                      <button
                        type="button"
                        onClick={() => openEdit(reservation)}
                        className="grid w-full grid-cols-[124px_minmax(0,1.5fr)_minmax(0,1fr)_48px_112px_82px_24px] items-center gap-3 px-5 py-3.5 text-left transition-colors hover:bg-cream/45"
                        aria-label={`Gestionar reserva ${reservation.reference} de ${name}`}
                      >
                        <span className="block">
                          <span className="block text-sm font-semibold text-forest">
                            {formatDateShort(reservation.reservation_date)}
                          </span>
                          <span className="mt-0.5 block text-xs text-muted">
                            {reservation.start_time.slice(0, 5)} – {reservation.end_time.slice(0, 5)} h
                          </span>
                          <span className="mt-0.5 block font-mono text-[0.62rem] text-muted/70">
                            {reservation.reference}
                          </span>
                        </span>

                        <span className="min-w-0">
                          <span className="block truncate text-sm font-semibold text-forest">{name}</span>
                          <span className="mt-0.5 block truncate text-xs text-muted">
                            {reservation.customer?.email || "Sin correo"}
                          </span>
                        </span>

                        <span className="min-w-0">
                          <span className="block truncate text-sm font-medium text-forest">
                            Mesa {reservation.table?.number ?? "—"}
                            {reservation.table?.code ? (
                              <span className="ml-1.5 font-normal text-muted">({reservation.table.code})</span>
                            ) : null}
                          </span>
                          <span className="mt-0.5 block truncate text-xs text-muted">
                            {reservation.table?.area?.name || "Sala"}
                          </span>
                        </span>

                        <span className="text-sm font-semibold tabular-nums text-forest">
                          {reservation.party_size}
                        </span>

                        <span>
                          <span className={`pill ${RESERVATION_STATUS_STYLES[reservation.status]}`}>
                            {RESERVATION_STATUS_LABELS[reservation.status]}
                          </span>
                        </span>

                        <span className="text-xs text-muted">
                          {RESERVATION_SOURCE_LABELS[reservation.source] || reservation.source}
                        </span>

                        <ChevronRight className="h-4 w-4 text-muted/60" aria-hidden />
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>

            {/* Vista móvil */}
            <ul className="divide-y divide-line md:hidden">
              {filtered.map((reservation) => {
                const name = reservation.customer
                  ? `${reservation.customer.first_name} ${reservation.customer.last_name}`
                  : "Cliente";
                return (
                  <li key={reservation.id}>
                    <button
                      type="button"
                      onClick={() => openEdit(reservation)}
                      className="block w-full px-4 py-4 text-left transition-colors hover:bg-cream/45"
                      aria-label={`Gestionar reserva ${reservation.reference} de ${name}`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-[0.68rem] font-semibold uppercase tracking-[0.12em] text-gold-deep">
                            {formatDateShort(reservation.reservation_date)} ·{" "}
                            {reservation.start_time.slice(0, 5)} h
                          </p>
                          <p className="mt-1.5 truncate font-display text-[1.35rem] leading-tight text-forest">
                            {name}
                          </p>
                        </div>
                        <span className={`pill shrink-0 ${RESERVATION_STATUS_STYLES[reservation.status]}`}>
                          {RESERVATION_STATUS_LABELS[reservation.status]}
                        </span>
                      </div>
                      <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
                        <span>
                          Mesa {reservation.table?.number ?? "—"} · {reservation.table?.area?.name || "Sala"}
                        </span>
                        <span>
                          {reservation.party_size} {pluralize(reservation.party_size, "persona", "personas")}
                        </span>
                        <span>{RESERVATION_SOURCE_LABELS[reservation.source] || reservation.source}</span>
                        <span className="font-mono text-[0.65rem] text-muted/70">
                          {reservation.reference}
                        </span>
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          </>
        )}
      </section>

      {modalOpen && (
        <ReservationModal
          open={modalOpen}
          onOpenChange={(open) => {
            setModalOpen(open);
          }}
          mode={modalMode}
          reservation={modalMode === "edit" ? editing : null}
          tables={tables}
          settings={settings}
          onSaved={refresh}
        />
      )}
    </div>
  );
}
