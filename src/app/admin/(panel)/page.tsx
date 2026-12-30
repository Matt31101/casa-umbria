import Link from "next/link";
import {
  Activity,
  ArrowUpRight,
  CalendarDays,
  Clock,
  Plus,
  Users,
} from "lucide-react";
import { Armchair } from "lucide-react";
import {
  RESERVATION_SOURCE_LABELS,
  RESERVATION_STATUS_LABELS,
  RESERVATION_STATUS_STYLES,
} from "@/lib/admin-labels";
import { createClient } from "@/lib/supabase/server";
import {
  addDaysISO,
  formatDateLong,
  formatDateMedium,
  formatTimeH,
  formatDateShort,
  pluralize,
  getTodayInTimeZone,
} from "@/lib/utils";
import type { AdminReservation, ReservationStatus, RestaurantSettings } from "@/lib/types";

export const dynamic = "force-dynamic";

const ACTIVE_TODAY_STATUSES: ReservationStatus[] = ["confirmed", "seated", "completed"];

function getGreeting(timezone: string) {
  const hour = Number(
    new Intl.DateTimeFormat("en-GB", { timeZone: timezone, hour: "2-digit", hour12: false }).format(
      new Date(),
    ),
  );
  if (hour < 12) return "Buenos días";
  if (hour < 20) return "Buenas tardes";
  return "Buenas noches";
}

const RESERVATION_SELECT =
  "id,reference,table_id,customer_id,party_size,reservation_date,start_time,end_time,start_at,end_at,status,source,occasion,special_requests,internal_notes,created_at,updated_at,cancelled_at,cancellation_reason,customer:customers(id,first_name,last_name,email,phone,created_at),table:restaurant_tables(id,code,number,capacity,location_label,area_id,area:restaurant_areas(name))";

export default async function AdminDashboardPage() {
  const supabase = await createClient();

  const { data: settingsData, error: settingsError } = await supabase
    .from("restaurant_settings")
    .select("*")
    .eq("id", 1)
    .single();

  if (settingsError || !settingsData) {
    return (
      <div className="rounded-[4px] border border-[#e5bfb6] bg-[#fbefec] p-6 text-sm text-[#7c2f28]">
        No se pudo cargar la configuración del restaurante. Recarga la página o revisa la conexión
        con Supabase.
      </div>
    );
  }

  const settings = settingsData as RestaurantSettings;
  const today = getTodayInTimeZone(settings.timezone);
  const weekAhead = addDaysISO(today, 7);
  const monthAhead = addDaysISO(today, 30);

  const [todayRes, upcomingRes, tablesRes, monthRes, recentRes] = await Promise.all([
    supabase
      .from("reservations")
      .select(RESERVATION_SELECT)
      .eq("reservation_date", today)
      .order("start_time", { ascending: true }),
    supabase
      .from("reservations")
      .select(RESERVATION_SELECT)
      .gte("reservation_date", addDaysISO(today, 1))
      .lte("reservation_date", weekAhead)
      .in("status", ["confirmed", "seated"])
      .order("reservation_date", { ascending: true })
      .order("start_time", { ascending: true })
      .limit(7),
    supabase
      .from("restaurant_tables")
      .select("id,code,number,capacity,is_active,is_blocked,area_id")
      .eq("is_active", true),
    supabase
      .from("reservations")
      .select("id,party_size,status,table_id")
      .gte("reservation_date", today)
      .lte("reservation_date", monthAhead)
      .in("status", ["confirmed", "seated"]),
    supabase
      .from("reservations")
      .select(RESERVATION_SELECT)
      .order("created_at", { ascending: false })
      .limit(6),
  ]);

  const todayReservations = (todayRes.data ?? []) as unknown as AdminReservation[];
  const upcoming = (upcomingRes.data ?? []) as unknown as AdminReservation[];
  const tables = (tablesRes.data ?? []) as {
    id: string;
    code: string;
    number: number;
    capacity: number;
    is_active: boolean;
    is_blocked: boolean;
    area_id: string;
  }[];
  const monthReservations = (monthRes.data ?? []) as {
    id: string;
    party_size: number;
    status: string;
    table_id: string;
  }[];
  const recent = (recentRes.data ?? []) as unknown as AdminReservation[];

  const activeToday = todayReservations.filter((r) => ACTIVE_TODAY_STATUSES.includes(r.status));
  const todayGuests = activeToday.reduce((sum, r) => sum + r.party_size, 0);
  const reservedTableIds = new Set(activeToday.map((r) => r.table_id));
  const usableTables = tables.filter((t) => !t.is_blocked);
  const freeTables = usableTables.filter((t) => !reservedTableIds.has(t.id));
  const activeTables = tables.filter((t) => !t.is_blocked);
  const totalCapacity = activeTables.reduce((sum, t) => sum + t.capacity, 0);
  const channels = recent.reduce<Record<string, number>>((acc, r) => {
    acc[r.source] = (acc[r.source] ?? 0) + 1;
    return acc;
  }, {});

  const stats = [
    {
      label: "Reservas hoy",
      value: activeToday.length,
      hint: `${todayReservations.filter((r) => r.status === "cancelled").length} canceladas`,
      icon: CalendarDays,
    },
    {
      label: "Comensales hoy",
      value: todayGuests,
      hint: `Aforo configurado: ${settings.room_capacity}`,
      icon: Users,
    },
    {
      label: "Mesas con reserva hoy",
      value: reservedTableIds.size,
      hint: `de ${tables.length} mesas activas`,
      icon: Armchair,
    },
    {
      label: "Mesas libres hoy",
      value: freeTables.length,
      hint: `${tables.length - usableTables.length} bloqueadas`,
      icon: Clock,
    },
  ];

  return (
    <div className="space-y-8">
      <header className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="eyebrow text-gold-deep">{formatDateLong(today)}</p>
          <h1 className="mt-2 font-display text-[2.4rem] leading-none text-forest sm:text-[3rem]">
            {getGreeting(settings.timezone)}, equipo.
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted">
            Este es el pulso de {settings.name} hoy. Gestiona el servicio, revisa las próximas
            reservas o entra al plano para ajustar la sala.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Link href="/admin/reservas?nueva=1" className="btn btn-forest btn-sm">
            <Plus className="h-4 w-4" aria-hidden />
            Nueva reserva
          </Link>
          <Link href="/admin/mesas" className="btn btn-outline-forest btn-sm">
            <Armchair className="h-4 w-4" aria-hidden />
            Editar plano
          </Link>
        </div>
      </header>

      <section aria-label="Indicadores del día" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <article
              key={stat.label}
              className="rounded-[4px] border border-line bg-warmwhite p-5"
            >
              <div className="flex items-center justify-between gap-3">
                <p className="text-[0.66rem] font-semibold uppercase tracking-[0.16em] text-muted">
                  {stat.label}
                </p>
                <span className="flex h-9 w-9 items-center justify-center rounded-full border border-line bg-cream/60 text-gold-deep">
                  <Icon className="h-4 w-4" aria-hidden />
                </span>
              </div>
              <p className="mt-5 font-display text-[3rem] leading-none text-forest">
                {stat.value}
              </p>
              <p className="mt-2.5 text-xs text-muted">{stat.hint}</p>
            </article>
          );
        })}
      </section>

      <div className="grid gap-6 xl:grid-cols-12">
        {/* Servicio de hoy */}
        <section className="rounded-[4px] border border-line bg-warmwhite xl:col-span-7">
          <div className="flex items-center justify-between gap-4 border-b border-line px-5 py-4 sm:px-6">
            <div>
              <h2 className="font-display text-[1.6rem] leading-none text-forest">Servicio de hoy</h2>
              <p className="mt-1.5 text-xs text-muted">
                {activeToday.length} {pluralize(activeToday.length, "reserva activa", "reservas activas")} ·{" "}
                {todayGuests} {pluralize(todayGuests, "comensal", "comensales")}
              </p>
            </div>
            <Link
              href="/admin/reservas"
              className="link-line text-forest"
            >
              Ver todas
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
            </Link>
          </div>

          {todayReservations.length === 0 ? (
            <div className="px-6 py-14 text-center">
              <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-line bg-cream/60 text-gold-deep">
                <CalendarDays className="h-5 w-5" aria-hidden />
              </span>
              <h3 className="mt-4 font-display text-[1.7rem] leading-tight text-forest">
                Hoy aún no hay reservas
              </h3>
              <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-muted">
                La sala está tranquila. Puedes crear una reserva manual o compartir el enlace de
                reservas con tus clientes.
              </p>
              <Link href="/admin/reservas?nueva=1" className="btn btn-forest btn-sm mt-5">
                <Plus className="h-4 w-4" aria-hidden />
                Crear reserva
              </Link>
            </div>
          ) : (
            <ul className="divide-y divide-line">
              {todayReservations.map((reservation) => (
                <li key={reservation.id}>
                  <Link
                    href={`/admin/reservas?buscar=${encodeURIComponent(reservation.reference)}`}
                    className="flex flex-wrap items-center gap-x-5 gap-y-2 px-5 py-4 transition-colors hover:bg-cream/45 sm:px-6"
                  >
                    <div className="w-[72px] shrink-0">
                      <p className="font-display text-[1.65rem] leading-none text-forest">
                        {reservation.start_time.slice(0, 5)}
                      </p>
                      <p className="mt-1 text-[0.65rem] text-muted">
                        {formatTimeH(reservation.end_time)}
                      </p>
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-forest">
                        {reservation.customer
                          ? `${reservation.customer.first_name} ${reservation.customer.last_name}`
                          : "Cliente"}
                      </p>
                      <p className="mt-0.5 text-xs text-muted">
                        Mesa {reservation.table?.number ?? "—"} · {reservation.table?.area?.name || "Sala"} ·{" "}
                        {reservation.party_size} {pluralize(reservation.party_size, "persona", "personas")}
                      </p>
                    </div>
                    <span
                      className={`pill ${RESERVATION_STATUS_STYLES[reservation.status]}`}
                    >
                      {RESERVATION_STATUS_LABELS[reservation.status]}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Columna derecha */}
        <div className="space-y-6 xl:col-span-5">
          <section className="rounded-[4px] border border-line bg-warmwhite">
            <div className="flex items-center justify-between gap-4 border-b border-line px-5 py-4 sm:px-6">
              <div>
                <h2 className="font-display text-[1.6rem] leading-none text-forest">
                  Próximas reservas
                </h2>
                <p className="mt-1.5 text-xs text-muted">Siguientes 7 días</p>
              </div>
              <Link href="/admin/reservas" className="link-line text-forest">
                Gestionar
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
              </Link>
            </div>
            {upcoming.length === 0 ? (
              <p className="px-6 py-8 text-sm text-muted">
                No hay más reservas confirmadas en los próximos siete días.
              </p>
            ) : (
              <ul className="divide-y divide-line">
                {upcoming.map((reservation) => (
                  <li
                    key={reservation.id}
                    className="flex items-center gap-4 px-5 py-3.5 sm:px-6"
                  >
                    <div className="flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-[3px] border border-line bg-cream/50">
                      <span className="font-display text-lg leading-none text-forest">
                        {Number(reservation.reservation_date.slice(8, 10))}
                      </span>
                      <span className="mt-0.5 text-[0.56rem] font-semibold uppercase tracking-wider text-muted">
                        {formatDateShort(reservation.reservation_date).split(" ")[1]?.replace(".", "")}
                      </span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-forest">
                        {reservation.customer
                          ? `${reservation.customer.first_name} ${reservation.customer.last_name}`
                          : "Cliente"}
                      </p>
                      <p className="mt-0.5 text-xs text-muted">
                        {reservation.start_time.slice(0, 5)} h · Mesa {reservation.table?.number} ·{" "}
                        {reservation.party_size} {pluralize(reservation.party_size, "persona", "personas")}
                      </p>
                    </div>
                    <span className="text-[0.68rem] font-medium text-muted">
                      {formatDateMedium(reservation.reservation_date).split(" ").slice(0, 2).join(" ")}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="rounded-[4px] border border-line bg-forest p-5 text-cream sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-sans text-[0.68rem] font-bold uppercase tracking-[0.18em] text-gold">
                Estado de la sala
              </h2>
              <span className="text-[0.68rem] text-cream/50">
                {reservedTableIds.size} / {tables.length} mesas con reserva hoy
              </span>
            </div>
            <div className="mt-5 flex items-end justify-between gap-6">
              <div>
                <p className="font-display text-[2.6rem] leading-none text-cream">
                  {totalCapacity}
                </p>
                <p className="mt-1.5 text-xs text-cream/55">plazas activas en sala</p>
              </div>
              <div className="text-right">
                <p className="font-display text-[2.6rem] leading-none text-gold-soft">
                  {settings.room_capacity}
                </p>
                <p className="mt-1.5 text-xs text-cream/55">aforo máximo por servicio</p>
              </div>
            </div>
            <div className="mt-5 h-1.5 w-full overflow-hidden rounded-full bg-cream/12">
              <div
                className="h-full rounded-full bg-gold"
                style={{
                  width: `${Math.min(100, Math.round((reservedTableIds.size / Math.max(1, tables.length)) * 100))}%`,
                }}
              />
            </div>
            <div className="mt-5 grid grid-cols-3 gap-3 border-t border-cream/10 pt-4 text-xs">
              <div>
                <p className="text-cream/45">Disponibles</p>
                <p className="mt-1 font-semibold text-cream">{freeTables.length} mesas</p>
              </div>
              <div>
                <p className="text-cream/45">Ocupadas hoy</p>
                <p className="mt-1 font-semibold text-cream">{reservedTableIds.size} mesas</p>
              </div>
              <div>
                <p className="text-cream/45">Reservas 30 días</p>
                <p className="mt-1 font-semibold text-cream">{monthReservations.length}</p>
              </div>
            </div>
          </section>
        </div>
      </div>

      {/* Actividad reciente */}
      <section className="rounded-[4px] border border-line bg-warmwhite">
        <div className="flex items-center justify-between gap-4 border-b border-line px-5 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-full border border-line bg-cream/60 text-gold-deep">
              <Activity className="h-4 w-4" aria-hidden />
            </span>
            <div>
              <h2 className="font-display text-[1.6rem] leading-none text-forest">
                Actividad reciente
              </h2>
              <p className="mt-1.5 text-xs text-muted">Últimas reservas registradas</p>
            </div>
          </div>
          <div className="hidden items-center gap-2 text-[0.68rem] text-muted sm:flex">
            {Object.entries(channels).map(([source, count]) => (
              <span key={source} className="rounded-full border border-line px-2.5 py-1">
                {RESERVATION_SOURCE_LABELS[source] || source}: {count}
              </span>
            ))}
          </div>
        </div>
        {recent.length === 0 ? (
          <p className="px-6 py-8 text-sm text-muted">Todavía no hay actividad registrada.</p>
        ) : (
          <ul className="divide-y divide-line">
            {recent.map((reservation) => (
              <li
                key={reservation.id}
                className="flex flex-wrap items-center gap-x-5 gap-y-1.5 px-5 py-3.5 text-sm sm:px-6"
              >
                <span className="w-[130px] shrink-0 font-mono text-[0.72rem] font-semibold text-gold-deep">
                  {reservation.reference}
                </span>
                <span className="min-w-0 flex-1 truncate font-medium text-forest">
                  {reservation.customer
                    ? `${reservation.customer.first_name} ${reservation.customer.last_name}`
                    : "Cliente"}
                  <span className="font-normal text-muted">
                    {" "}
                    · {RESERVATION_SOURCE_LABELS[reservation.source] || reservation.source}
                  </span>
                </span>
                <span className="text-xs text-muted">
                  {formatDateShort(reservation.reservation_date)} · {reservation.start_time.slice(0, 5)} h
                </span>
                <span className={`pill ${RESERVATION_STATUS_STYLES[reservation.status]}`}>
                  {RESERVATION_STATUS_LABELS[reservation.status]}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
