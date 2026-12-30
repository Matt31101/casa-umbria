"use client";

import { useMemo } from "react";
import Link from "next/link";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Check,
  CheckCircle2,
  Clock,
  Download,
  Info,
  Mail,
  MapPin,
  Minus,
  Phone,
  Plus,
  RotateCcw,
  Table2,
  Users,
} from "lucide-react";
import { BookingCalendar } from "./BookingCalendar";
import { FloorPlan } from "@/components/floor/FloorPlan";
import type { PlanTable } from "@/components/floor/FloorPlanSvg";
import { SelectControl } from "@/components/ui/SelectControl";
import { FxAction, FxShine } from "@/components/ui/FxAction";
import {
  AMBIANCE_FILTERS,
  FEATURE_LABELS,
  OCCASIONS,
  SHAPE_LABELS,
} from "@/lib/constants";
import {
  cn,
  formatDateLong,
  formatDateMedium,
  formatDuration,
  formatTimeH,
  pluralize,
} from "@/lib/utils";
import type {
  BookingSlot,
  BookingSlotsResponse,
  FloorAvailabilityResponse,
  FloorTable,
  ReservationConfirmation,
  TableShape,
} from "@/lib/types";
import {
  STEPS,
  customerSchema,
  formatFullAddress,
  phoneDigits,
  type CustomerFormValues,
  type StepNumber,
  type TableFilters,
} from "./booking-shared";

/* -------------------------------------------------------------------------- */
/* Piezas compartidas                                                         */
/* -------------------------------------------------------------------------- */

export function StepHeader({
  step,
  title,
  subtitle,
}: {
  step: StepNumber;
  title: string;
  subtitle?: string;
}) {
  return (
    <div>
      <p className="eyebrow text-gold-deep">Paso {step} de 7</p>
      <h2 className="display-md mt-3 text-forest">{title}</h2>
      {subtitle && <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted">{subtitle}</p>}
    </div>
  );
}

export function ErrorBanner({
  title,
  children,
}: {
  title?: string;
  children: React.ReactNode;
}) {
  return (
    <div
      role="alert"
      className="flex items-start gap-3 rounded-[4px] border border-[#e5bfb6] bg-[#fbefec] px-4 py-3.5 text-sm leading-relaxed text-[#7c2f28]"
    >
      <AlertCircle className="mt-0.5 h-4.5 w-4.5 shrink-0" aria-hidden />
      <div className="min-w-0">
        {title && <p className="font-semibold">{title}</p>}
        <div className={title ? "mt-0.5" : undefined}>{children}</div>
      </div>
    </div>
  );
}

function SummaryChips({
  date,
  time,
  partySize,
  extra,
}: {
  date?: string | null;
  time?: string | null;
  partySize?: number | null;
  extra?: React.ReactNode;
}) {
  return (
    <div className="mt-6 flex flex-wrap items-center gap-2">
      {date && (
        <span className="inline-flex items-center gap-2 rounded-full border border-line bg-cream/60 px-3.5 py-1.5 text-xs font-medium text-forest">
          <CalendarDays className="h-3.5 w-3.5 text-gold-deep" aria-hidden />
          {formatDateMedium(date)}
        </span>
      )}
      {time && (
        <span className="inline-flex items-center gap-2 rounded-full border border-line bg-cream/60 px-3.5 py-1.5 text-xs font-medium text-forest">
          <Clock className="h-3.5 w-3.5 text-gold-deep" aria-hidden />
          {formatTimeH(time)}
        </span>
      )}
      {partySize ? (
        <span className="inline-flex items-center gap-2 rounded-full border border-line bg-cream/60 px-3.5 py-1.5 text-xs font-medium text-forest">
          <Users className="h-3.5 w-3.5 text-gold-deep" aria-hidden />
          {partySize} {pluralize(partySize, "persona", "personas")}
        </span>
      ) : null}
      {extra}
    </div>
  );
}

export function ProgressSidebar({
  step,
  phone,
  onStepClick,
}: {
  step: StepNumber;
  phone?: string | null;
  onStepClick: (step: StepNumber) => void;
}) {
  return (
    <aside className="lg:sticky lg:top-28 lg:self-start">
      <p className="eyebrow text-gold-deep">Tu reserva</p>
      <h2 className="mt-3 font-display text-[2.1rem] leading-[1.04] text-forest">
        Siete pasos,
        <br />
        un minuto.
      </h2>

      <ol className="relative mt-8 space-y-1">
        <span className="absolute bottom-5 left-[18px] top-5 w-px bg-line" aria-hidden />
        {STEPS.map((item) => {
          const done = item.n < step;
          const current = item.n === step;
          return (
            <li key={item.n} className="relative">
              <FxAction
                type="button"
                disabled={!done}
                onClick={() => onStepClick(item.n)}
                aria-current={current ? "step" : undefined}
                effect={item.n % 2 === 0 ? "twin" : "sheen"}
                fullWidth
                className={cn(
                  "flex w-full items-center gap-3.5 rounded-[3px] px-1 py-2 text-left transition-colors",
                  done && "hover:bg-cream/70",
                  !done && "cursor-default",
                )}
              >
                <span
                  className={cn(
                    "relative z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border text-[0.68rem] font-bold transition-colors",
                    current &&
                      "border-gold bg-gold text-forest-deep shadow-[0_0_0_5px_rgba(197,164,109,0.18)]",
                    done && "border-forest bg-forest text-cream",
                    !current && !done && "border-line bg-warmwhite text-muted/65",
                  )}
                >
                  {done ? <Check className="h-4 w-4" aria-hidden /> : String(item.n).padStart(2, "0")}
                </span>
                <span className="min-w-0">
                  <span
                    className={cn(
                      "block text-sm font-semibold leading-tight",
                      current || done ? "text-forest" : "text-muted/65",
                    )}
                  >
                    {item.label}
                  </span>
                  <span className="mt-0.5 block text-[0.68rem] text-muted/75">{item.hint}</span>
                </span>
              </FxAction>
            </li>
          );
        })}
      </ol>

      <div className="mt-8 rounded-[4px] border border-line bg-cream/60 p-5">
        <p className="text-xs leading-relaxed text-muted">
          Reservar online es inmediato y no requiere tarjeta. Si necesitas ayuda con un grupo
          o una ocasión especial, llámanos.
        </p>
        {phone && (
          <a
            href={`tel:${phoneDigits(phone)}`}
            className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-forest transition-colors hover:text-gold-deep"
          >
            <Phone className="h-3.5 w-3.5" aria-hidden />
            {phone}
          </a>
        )}
      </div>
    </aside>
  );
}

export function MobileProgress({ step }: { step: StepNumber }) {
  const current = STEPS.find((s) => s.n === step) ?? STEPS[0];
  const pct = (step / 7) * 100;
  return (
    <div className="mb-5 lg:hidden">
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-gold-deep">
          Paso {step} de 7
        </p>
        <p className="font-display text-xl leading-none text-forest">{current.label}</p>
      </div>
      <div className="mt-3 h-1 w-full overflow-hidden rounded-full bg-line/70">
        <div
          className="h-full rounded-full bg-forest transition-[width] duration-500 ease-out"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Paso 1 · Fecha                                                             */
/* -------------------------------------------------------------------------- */

export function StepDate({
  selectedDate,
  minDate,
  maxDate,
  openWeekdays,
  advanceDays,
  maxParty,
  durationMinutes,
  onSelect,
}: {
  selectedDate: string | null;
  minDate: string;
  maxDate: string;
  openWeekdays: Set<number>;
  advanceDays: number;
  maxParty: number;
  durationMinutes: number;
  onSelect: (iso: string) => void;
}) {
  return (
    <div>
      <StepHeader
        step={1}
        title="¿Cuándo le gustaría venir?"
        subtitle="Elija el día de su visita. Los días en que la cocina descansa aparecen desactivados."
      />
      <div className="mt-8 grid gap-7 xl:grid-cols-[minmax(0,1fr)_252px]">
        <BookingCalendar
          selectedDate={selectedDate}
          minDate={minDate}
          maxDate={maxDate}
          openWeekdays={openWeekdays}
          onSelect={onSelect}
        />
        <aside className="rounded-[4px] border border-line bg-cream/55 p-6">
          <p className="eyebrow text-gold-deep">Antes de elegir</p>
          <ul className="mt-5 space-y-4 text-sm">
            <li className="flex gap-3">
              <CalendarDays className="mt-0.5 h-4 w-4 shrink-0 text-gold-deep" aria-hidden />
              <div>
                <p className="font-semibold text-forest">Hasta {advanceDays} días vista</p>
                <p className="mt-0.5 text-xs leading-relaxed text-muted">
                  Puede reservar desde hoy y hasta dentro de {advanceDays} días.
                </p>
              </div>
            </li>
            <li className="flex gap-3">
              <Clock className="mt-0.5 h-4 w-4 shrink-0 text-gold-deep" aria-hidden />
              <div>
                <p className="font-semibold text-forest">Duración estimada</p>
                <p className="mt-0.5 text-xs leading-relaxed text-muted">
                  {formatDuration(durationMinutes)} por reserva, para tomarse su tiempo.
                </p>
              </div>
            </li>
            <li className="flex gap-3">
              <Users className="mt-0.5 h-4 w-4 shrink-0 text-gold-deep" aria-hidden />
              <div>
                <p className="font-semibold text-forest">Hasta {maxParty} comensales</p>
                <p className="mt-0.5 text-xs leading-relaxed text-muted">
                  Para grupos mayores, consúltenos y lo organizamos con usted.
                </p>
              </div>
            </li>
            <li className="flex gap-3">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-gold-deep" aria-hidden />
              <div>
                <p className="font-semibold text-forest">Confirmación inmediata</p>
                <p className="mt-0.5 text-xs leading-relaxed text-muted">
                  La disponibilidad se comprueba en tiempo real al confirmar.
                </p>
              </div>
            </li>
          </ul>
        </aside>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Paso 2 · Horario                                                           */
/* -------------------------------------------------------------------------- */

export function StepTime({
  date,
  slots,
  loading,
  error,
  onBack,
  onRetry,
  onSelect,
}: {
  date: string | null;
  slots: BookingSlotsResponse | null;
  loading: boolean;
  error: string | null;
  onBack: () => void;
  onRetry: () => void;
  onSelect: (time: string) => void;
}) {
  const current = slots && date && slots.date === date ? slots : null;
  const groups = useMemo(() => {
    if (!current) return [] as { period: string; slots: BookingSlot[] }[];
    const map = new Map<string, BookingSlot[]>();
    for (const slot of current.slots) {
      const key = slot.period || "Horarios";
      map.set(key, [...(map.get(key) ?? []), slot]);
    }
    return Array.from(map.entries()).map(([period, items]) => ({ period, slots: items }));
  }, [current]);

  const hasAnyAvailable = !!current?.slots.some((slot) => slot.is_available);

  return (
    <div>
      <StepHeader
        step={2}
        title="Elija su horario"
        subtitle="Estos son los pases disponibles para el día seleccionado. La duración de la mesa se calcula automáticamente."
      />
      <SummaryChips date={date} />

      {loading && (
        <div className="mt-8 space-y-8" role="status" aria-label="Consultando horarios disponibles">
          {[0, 1].map((group) => (
            <div key={group}>
              <div className="skeleton h-4 w-24" />
              <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="skeleton h-[74px] rounded-[4px]" />
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {!loading && error && (
        <div className="mt-8 space-y-4">
          <ErrorBanner title="No hemos podido cargar los horarios">{error}</ErrorBanner>
          <div className="flex flex-wrap gap-3">
            <FxAction type="button" onClick={onRetry} effect="glare" className="btn btn-forest btn-sm">
              <RotateCcw className="h-3.5 w-3.5" aria-hidden />
              Reintentar
            </FxAction>
            <FxAction
              type="button"
              onClick={onBack}
              effect="sheen"
              className="btn btn-outline-forest btn-sm"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden />
              Cambiar fecha
            </FxAction>
          </div>
        </div>
      )}

      {!loading && !error && current && (
        <>
          {!hasAnyAvailable && (
            <div className="mt-8 rounded-[4px] border border-line bg-cream/55 px-6 py-8 text-center">
              <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-line bg-warmwhite text-gold-deep">
                <CalendarDays className="h-5 w-5" aria-hidden />
              </span>
              <h3 className="mt-4 font-display text-[1.7rem] leading-tight text-forest">
                {current.slots.length === 0
                  ? "La cocina descansa ese día"
                  : "No quedan mesas para esa fecha"}
              </h3>
              <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted">
                {current.slots.length === 0
                  ? "El restaurante no abre sus puertas ese día. Elija otra fecha y le mostraremos los horarios disponibles."
                  : "Todas las mesas están ocupadas o el aforo está completo. Pruebe con otro día; seguro que encontramos un hueco."}
              </p>
              <FxAction
                type="button"
                onClick={onBack}
                effect="twin"
                wrapperClassName="mt-6"
                className="btn btn-forest"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden />
                Elegir otra fecha
              </FxAction>
            </div>
          )}

          {current.slots.length > 0 && (
            <div className="mt-8 space-y-8">
              {!hasAnyAvailable && (
                <ErrorBanner>
                  No quedan mesas disponibles para {current.party_size}{" "}
                  {pluralize(current.party_size ?? 0, "persona", "personas")} en este día. Puede
                  probar otra fecha.
                </ErrorBanner>
              )}

              {groups.map((group) => (
                <div key={group.period}>
                  <div className="flex items-center gap-3">
                    <h3 className="font-sans text-[0.7rem] font-bold uppercase tracking-[0.18em] text-forest">
                      {group.period}
                    </h3>
                    <span className="h-px flex-1 bg-line" aria-hidden />
                  </div>
                  <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4">
                    {group.slots.map((slot, index) => {
                      const available = slot.is_available;
                      const label = !available
                        ? "Completo"
                        : slot.available_tables === 1
                          ? "Última mesa"
                          : slot.available_tables === 2
                            ? "Últimas 2 mesas"
                            : "Disponible";
                      return (
                        <FxAction
                          key={slot.time}
                          type="button"
                          disabled={!available}
                          onClick={() => onSelect(slot.time)}
                          effect={index % 2 === 0 ? "twin" : "sheen"}
                          radius="none"
                          fullWidth
                          wrapperClassName="h-full"
                          aria-label={`${slot.time}, ${available ? `${label}, ${slot.available_tables} ${pluralize(slot.available_tables, "mesa disponible", "mesas disponibles")}` : "sin disponibilidad"}`}
                          className={cn(
                            "group flex h-full w-full flex-col items-center justify-center rounded-[4px] border px-3 py-3.5 text-center transition-all duration-200",
                            available
                              ? "border-line bg-warmwhite hover:border-forest hover:bg-cream hover:shadow-[0_14px_28px_-22px_rgba(20,40,32,0.55)]"
                              : "cursor-not-allowed border-line/60 bg-cream/35 text-muted/45",
                          )}
                        >
                          <span
                            className={cn(
                              "font-display text-[1.55rem] leading-none",
                              available ? "text-forest" : "text-muted/45",
                            )}
                          >
                            {slot.time}
                          </span>
                          <span
                            className={cn(
                              "mt-1.5 text-[0.65rem] font-semibold uppercase tracking-[0.08em]",
                              available
                                ? slot.available_tables <= 2
                                  ? "text-gold-deep"
                                  : "text-olive"
                                : "text-muted/40",
                            )}
                          >
                            {label}
                          </span>
                        </FxAction>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="mt-9 flex items-center justify-between border-t border-line pt-6">
            <FxAction
              type="button"
              onClick={onBack}
              effect="sheen"
              className="btn btn-outline-forest btn-sm"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden />
              Cambiar fecha
            </FxAction>
            <p className="hidden text-xs text-muted sm:block">
              Duración estimada de la mesa: {formatDuration(current.duration_minutes)}
            </p>
          </div>
        </>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Paso 3 · Comensales                                                        */
/* -------------------------------------------------------------------------- */

export function StepParty({
  date,
  time,
  partySize,
  maxParty,
  durationMinutes,
  loading,
  currentSlotUnavailable,
  error,
  phone,
  onPartyChange,
  onContinue,
  onBack,
  onGoTime,
}: {
  date: string | null;
  time: string | null;
  partySize: number;
  maxParty: number;
  durationMinutes: number;
  loading: boolean;
  currentSlotUnavailable: boolean;
  error: string | null;
  phone?: string | null;
  onPartyChange: (value: number) => void;
  onContinue: () => void;
  onBack: () => void;
  onGoTime: () => void;
}) {
  return (
    <div>
      <StepHeader
        step={3}
        title="¿Cuántos serán?"
        subtitle="Ajuste el número de comensales. Buscaremos mesas con capacidad suficiente para todos."
      />
      <SummaryChips date={date} time={time} />

      <div className="mx-auto mt-8 max-w-md rounded-[4px] border border-line bg-cream/40 px-6 py-8 text-center">
        <div className="flex items-center justify-center gap-6 sm:gap-8">
          <FxAction
            type="button"
            onClick={() => onPartyChange(partySize - 1)}
            disabled={partySize <= 1}
            effect="twin"
            radius="full"
            className="flex h-14 w-14 items-center justify-center rounded-full border border-line bg-warmwhite text-forest transition-all hover:border-forest hover:bg-cream disabled:opacity-35 disabled:hover:border-line disabled:hover:bg-warmwhite"
            aria-label="Quitar un comensal"
          >
            <Minus className="h-5 w-5" aria-hidden />
          </FxAction>
          <div className="min-w-[96px]" aria-live="polite">
            <p className="font-display text-[4.6rem] leading-none text-forest">{partySize}</p>
            <p className="mt-1 text-xs font-semibold uppercase tracking-[0.16em] text-muted">
              {pluralize(partySize, "persona", "personas")}
            </p>
          </div>
          <FxAction
            type="button"
            onClick={() => onPartyChange(partySize + 1)}
            disabled={partySize >= maxParty}
            effect="sheen"
            radius="full"
            className="flex h-14 w-14 items-center justify-center rounded-full border border-line bg-warmwhite text-forest transition-all hover:border-forest hover:bg-cream disabled:opacity-35 disabled:hover:border-line disabled:hover:bg-warmwhite"
            aria-label="Añadir un comensal"
          >
            <Plus className="h-5 w-5" aria-hidden />
          </FxAction>
        </div>

        <div className="mt-7 flex flex-wrap justify-center gap-2">
          {Array.from({ length: maxParty }, (_, index) => index + 1).map((value) => (
            <FxAction
              key={value}
              type="button"
              onClick={() => onPartyChange(value)}
              aria-pressed={partySize === value}
              effect={value % 2 === 0 ? "twin" : "glare"}
              radius="full"
              className={cn(
                "flex h-9 w-9 items-center justify-center rounded-full border text-xs font-semibold transition-colors",
                partySize === value
                  ? "border-forest bg-forest text-cream"
                  : "border-line bg-warmwhite text-forest hover:border-forest/50 hover:bg-cream",
              )}
              aria-label={`${value} ${pluralize(value, "persona", "personas")}`}
            >
              {value}
            </FxAction>
          ))}
        </div>

        <p className="mt-6 flex items-center justify-center gap-2 text-xs text-muted">
          <Clock className="h-3.5 w-3.5 text-gold-deep" aria-hidden />
          Mesa reservada durante {formatDuration(durationMinutes)}
        </p>
      </div>

      {currentSlotUnavailable && !loading && (
        <div className="mt-6 space-y-3">
          <ErrorBanner>
            Para {partySize} {pluralize(partySize, "persona", "personas")}, el horario de las{" "}
            {time} ya no tiene mesas disponibles. Puedes elegir otro horario.
          </ErrorBanner>
          <FxAction
            type="button"
            onClick={onGoTime}
            effect="sheen"
            className="btn btn-outline-forest btn-sm"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden />
            Elegir otro horario
          </FxAction>
        </div>
      )}

      {error && !currentSlotUnavailable && (
        <div className="mt-6">
          <ErrorBanner>{error}</ErrorBanner>
        </div>
      )}

      {partySize >= maxParty && (
        <p className="mt-6 text-center text-xs leading-relaxed text-muted">
          ¿Sois más de {maxParty}? Podemos organizar el salón reservado para vosotros.{" "}
          {phone && (
            <a
              href={`tel:${phoneDigits(phone)}`}
              className="font-semibold text-forest underline decoration-gold underline-offset-4"
            >
              Llámanos al {phone}
            </a>
          )}
        </p>
      )}

      <div className="mt-9 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-6">
        <FxAction
          type="button"
          onClick={onBack}
          effect="sheen"
          className="btn btn-outline-forest btn-sm"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden />
          Cambiar horario
        </FxAction>
        <FxAction
          type="button"
          onClick={onContinue}
          disabled={loading || currentSlotUnavailable}
          effect="magnet"
          className="btn btn-forest"
        >
          <FxShine color="#fff7ef">
            {loading ? "Comprobando disponibilidad…" : "Ver mesas disponibles"}
          </FxShine>
          <ArrowRight className="h-4 w-4" aria-hidden />
        </FxAction>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Paso 4 · Plano y selección de mesa                                         */
/* -------------------------------------------------------------------------- */

const SHAPE_OPTIONS: TableShape[] = ["round", "square", "rectangular", "large", "group"];

function LegendSwatch({
  label,
  className,
}: {
  label: string;
  className?: string;
}) {
  return (
    <span className="inline-flex items-center gap-2">
      <span className={cn("h-3.5 w-5 shrink-0 rounded-[4px] border-2", className)} aria-hidden />
      {label}
    </span>
  );
}

export function StepTable({
  date,
  time,
  partySize,
  maxParty,
  floor,
  loading,
  error,
  selectedTable,
  filteredOutIds,
  filters,
  planNotice,
  onFilterChange,
  onPartyChange,
  onSelectTable,
  onClearSelection,
  onClearFilters,
  onBack,
  onContinue,
  onRetry,
  onChangeTime,
}: {
  date: string | null;
  time: string | null;
  partySize: number;
  maxParty: number;
  floor: FloorAvailabilityResponse | null;
  loading: boolean;
  error: string | null;
  selectedTable: FloorTable | null;
  filteredOutIds: Set<string>;
  filters: TableFilters;
  planNotice: string | null;
  onFilterChange: (key: keyof TableFilters, value: string) => void;
  onPartyChange: (party: number) => void;
  onSelectTable: (table: FloorTable) => void;
  onClearSelection: () => void;
  onClearFilters: () => void;
  onBack: () => void;
  onContinue: () => void;
  onRetry: () => void;
  onChangeTime: () => void;
}) {
  const validFloor = floor && floor.valid ? floor : null;
  const areas = validFloor?.areas ?? [];
  const compatible = validFloor
    ? validFloor.tables.filter((table) => table.status === "available" && !filteredOutIds.has(table.id))
    : [];

  return (
    <div>
      <StepHeader
        step={4}
        title="Elija su mesa"
        subtitle="Este es el plano real del salón. Las mesas marcadas en bermellón están disponibles para su grupo y su horario; seleccione la que prefiera."
      />
      <SummaryChips
        date={date}
        time={time}
        partySize={partySize}
        extra={
          <FxAction
            type="button"
            onClick={onChangeTime}
            effect="glare"
            radius="full"
            className="text-xs font-semibold text-forest underline decoration-gold underline-offset-4 transition-colors hover:text-gold-deep"
          >
            Cambiar horario
          </FxAction>
        }
      />

      <div className="mt-7 grid grid-cols-2 gap-3 md:grid-cols-4">
        <label className="block">
          <span className="mb-1.5 block text-[0.64rem] font-semibold uppercase tracking-[0.14em] text-muted">
            Personas
          </span>
          <SelectControl
            className="field-compact w-full"
            value={partySize}
            onChange={(event) => onPartyChange(Number(event.target.value))}
            aria-label="Filtrar por número de comensales"
          >
            {Array.from({ length: maxParty }, (_, index) => index + 1).map((value) => (
              <option key={value} value={value}>
                {value} {pluralize(value, "persona", "personas")}
              </option>
            ))}
          </SelectControl>
        </label>

        <label className="block">
          <span className="mb-1.5 block text-[0.64rem] font-semibold uppercase tracking-[0.14em] text-muted">
            Ubicación
          </span>
          <SelectControl
            className="field-compact w-full"
            value={filters.areaId}
            onChange={(event) => onFilterChange("areaId", event.target.value)}
            aria-label="Filtrar por ubicación"
          >
            <option value="all">Todas las zonas</option>
            {areas.map((area) => (
              <option key={area.id} value={area.id}>
                {area.name}
              </option>
            ))}
          </SelectControl>
        </label>

        <label className="block">
          <span className="mb-1.5 block text-[0.64rem] font-semibold uppercase tracking-[0.14em] text-muted">
            Tipo de mesa
          </span>
          <SelectControl
            className="field-compact w-full"
            value={filters.shape}
            onChange={(event) => onFilterChange("shape", event.target.value)}
            aria-label="Filtrar por tipo de mesa"
          >
            <option value="all">Todos los tipos</option>
            {SHAPE_OPTIONS.map((shape) => (
              <option key={shape} value={shape}>
                {SHAPE_LABELS[shape]}
              </option>
            ))}
          </SelectControl>
        </label>

        <label className="block">
          <span className="mb-1.5 block text-[0.64rem] font-semibold uppercase tracking-[0.14em] text-muted">
            Ambiente
          </span>
          <SelectControl
            className="field-compact w-full"
            value={filters.ambiance}
            onChange={(event) => onFilterChange("ambiance", event.target.value)}
            aria-label="Filtrar por preferencia de ambiente"
          >
            <option value="all">Cualquier ambiente</option>
            {AMBIANCE_FILTERS.map((item) => (
              <option key={item.key} value={item.key}>
                {item.label}
              </option>
            ))}
          </SelectControl>
        </label>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2.5 rounded-[4px] border border-line bg-cream/45 px-4 py-3 text-[0.72rem] text-muted">
        <LegendSwatch label="Disponible" className="border-[#D9472B] bg-[#FFFAF3]" />
        <LegendSwatch label="Seleccionada" className="border-[#7F2412] bg-[#D9472B]" />
        <LegendSwatch label="Ocupada" className="border-[#A99B8B] bg-[#E3D9CD]" />
        <LegendSwatch label="No disponible" className="border-dashed border-[#B7A999] bg-[#EFE7DB]" />
      </div>

      {(planNotice || error) && (
        <div className="mt-5 space-y-3">
          <ErrorBanner>{planNotice || error}</ErrorBanner>
          <div className="flex flex-wrap gap-2.5">
            <FxAction
              type="button"
              onClick={onRetry}
              effect="glare"
              className="btn btn-outline-forest btn-sm"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden />
              Actualizar plano
            </FxAction>
            <FxAction
              type="button"
              onClick={onChangeTime}
              effect="sheen"
              className="btn btn-outline-forest btn-sm"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden />
              Elegir otro horario
            </FxAction>
          </div>
        </div>
      )}

      {loading && (
        <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1fr)_292px]" role="status" aria-label="Cargando plano del salón">
          <div className="skeleton aspect-[3/2] w-full rounded-[4px]" />
          <div className="space-y-3">
            <div className="skeleton h-6 w-32" />
            <div className="skeleton h-14 w-full" />
            <div className="skeleton h-4 w-full" />
            <div className="skeleton h-4 w-3/4" />
            <div className="skeleton h-11 w-full" />
          </div>
        </div>
      )}

      {!loading && !validFloor && !error && (
        <div className="mt-6 rounded-[4px] border border-line bg-cream/50 px-6 py-10 text-center">
          <h3 className="font-display text-[1.8rem] text-forest">No hemos podido mostrar el plano</h3>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted">
            {planNotice || "Actualiza el plano o elige otro horario para continuar con tu reserva."}
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <FxAction
              type="button"
              onClick={onRetry}
              effect="twin"
              className="btn btn-forest btn-sm"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden />
              Actualizar plano
            </FxAction>
            <FxAction
              type="button"
              onClick={onChangeTime}
              effect="sheen"
              className="btn btn-outline-forest btn-sm"
            >
              Elegir otro horario
            </FxAction>
          </div>
        </div>
      )}

      {!loading && validFloor && (
        <div className="mt-6 space-y-5">
          <div className="min-w-0">
            <FloorPlan
              tables={validFloor.tables as PlanTable[]}
              areas={areas}
              selectedId={selectedTable?.id ?? null}
              filteredOutIds={filteredOutIds}
              onSelect={(table) => onSelectTable(table as FloorTable)}
            />
            <p className="mt-3 text-xs leading-relaxed text-muted">
              Las mesas atenuadas no coinciden con los filtros seleccionados. Las mesas ocupadas,
              bloqueadas o demasiado pequeñas para tu grupo no se pueden seleccionar. Use los
              controles del plano para ampliar si necesita ver el detalle.
            </p>
          </div>

          <div>
            {selectedTable ? (
              <div className="overflow-hidden border border-line bg-warmwhite">
                <div className="h-1 w-full bg-gold" aria-hidden />
                <div className="grid gap-6 p-5 md:grid-cols-[minmax(0,1fr)_300px] md:items-start md:p-6">
                  <div>
                    <p className="eyebrow text-gold-deep">Tu selección</p>
                    <div className="mt-3 flex items-baseline justify-between gap-3">
                      <h3 className="font-display text-[2.35rem] leading-none text-forest">
                        Mesa {selectedTable.number}
                      </h3>
                      <span className="shrink-0 rounded-full border border-line px-2.5 py-1 text-[0.62rem] font-semibold uppercase tracking-[0.12em] text-muted">
                        {selectedTable.code}
                      </span>
                    </div>
                    <p className="mt-1.5 text-sm text-muted">{selectedTable.location_label}</p>

                    <dl className="mt-5 divide-y divide-line border-y border-line text-sm">
                      <div className="flex items-center justify-between gap-3 py-2.5">
                        <dt className="text-muted">Capacidad</dt>
                        <dd className="font-semibold text-forest">
                          {selectedTable.capacity}{" "}
                          {pluralize(selectedTable.capacity, "plaza", "plazas")}
                        </dd>
                      </div>
                      <div className="flex items-center justify-between gap-3 py-2.5">
                        <dt className="text-muted">Tipo de mesa</dt>
                        <dd className="font-semibold text-forest">
                          {SHAPE_LABELS[selectedTable.shape]}
                        </dd>
                      </div>
                      <div className="flex items-center justify-between gap-3 py-2.5">
                        <dt className="text-muted">Ubicación</dt>
                        <dd className="text-right font-semibold text-forest">
                          {selectedTable.area_name}
                        </dd>
                      </div>
                    </dl>

                    {selectedTable.features.length > 0 && (
                      <div className="mt-4 flex flex-wrap gap-1.5">
                        {selectedTable.features.map((feature) => (
                          <span
                            key={feature}
                            className="rounded-full border border-line bg-cream/60 px-2.5 py-1 text-[0.66rem] font-medium text-[#4d4c45]"
                          >
                            {FEATURE_LABELS[feature] || feature}
                          </span>
                        ))}
                      </div>
                    )}

                    <p className="mt-4 flex items-center gap-2 text-xs font-semibold text-[#2f6148]">
                      <span className="h-2 w-2 rounded-full bg-[#D9472B]" aria-hidden />
                      Disponible para tu reserva
                    </p>
                  </div>

                  <div className="flex flex-col gap-2.5 md:border-l md:border-line md:pl-6 md:pt-7">
                    <FxAction
                      type="button"
                      onClick={onContinue}
                      effect="magnet"
                      fullWidth
                      className="btn btn-forest w-full"
                    >
                      <FxShine color="#fff7ef">Continuar con esta mesa</FxShine>
                      <ArrowRight className="h-4 w-4" aria-hidden />
                    </FxAction>
                    <FxAction
                      type="button"
                      onClick={onClearSelection}
                      effect="sheen"
                      radius="full"
                      className="w-full rounded-full py-2 text-xs font-medium text-muted transition-colors hover:text-forest"
                    >
                      Quitar selección
                    </FxAction>
                  </div>
                </div>
              </div>
            ) : (
              <div className="border border-dashed border-line bg-cream/45 p-6">
                <div className="grid gap-6 md:grid-cols-[minmax(0,300px)_minmax(0,1fr)] md:gap-8">
                  <div>
                    <div className="flex items-center gap-3">
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-line bg-warmwhite text-gold-deep">
                        <Table2 className="h-4.5 w-4.5" aria-hidden />
                      </span>
                      <h3 className="font-display text-[1.8rem] leading-tight text-forest">
                        Elige tu mesa
                      </h3>
                    </div>
                    <p className="mt-3 text-sm leading-relaxed text-muted">
                      Toca una mesa disponible del plano para ver su ficha y seleccionarla. También
                      puedes elegirla desde aquí:
                    </p>
                  </div>

                  <div className="md:border-l md:border-line md:pl-8">
                    {compatible.length > 0 ? (
                      <>
                        <p className="text-[0.64rem] font-semibold uppercase tracking-[0.16em] text-muted">
                          Disponibles ahora · {compatible.length}
                        </p>
                        <div className="mt-3 flex flex-wrap gap-1.5">
                          {compatible.map((table, index) => (
                            <FxAction
                              key={table.id}
                              type="button"
                              onClick={() => onSelectTable(table)}
                              effect={index % 2 === 0 ? "twin" : "sheen"}
                              radius="full"
                              className="rounded-full border border-line bg-warmwhite px-3 py-1.5 text-[0.72rem] font-semibold text-forest transition-colors hover:border-forest hover:bg-cream"
                              aria-label={`Seleccionar mesa ${table.number}, ${table.capacity} plazas, ${table.area_name}`}
                            >
                              Mesa {table.number} · {table.capacity}p
                            </FxAction>
                          ))}
                        </div>
                      </>
                    ) : (
                      <div className="rounded-[3px] border border-line bg-warmwhite p-4 text-xs leading-relaxed text-muted">
                        Ninguna mesa disponible coincide con estos filtros.{" "}
                        <FxAction
                          type="button"
                          onClick={onClearFilters}
                          effect="glare"
                          radius="full"
                          className="font-semibold text-forest underline decoration-gold underline-offset-4"
                        >
                          Limpiar filtros
                        </FxAction>
                      </div>
                    )}

                    <p className="mt-4 flex items-start gap-2 text-[0.7rem] leading-relaxed text-muted">
                      <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold-deep" aria-hidden />
                      La disponibilidad se vuelve a comprobar en el servidor al confirmar la reserva.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-6">
        <FxAction
          type="button"
          onClick={onBack}
          effect="sheen"
          className="btn btn-outline-forest btn-sm"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden />
          Volver a comensales
        </FxAction>
        <div className="flex items-center gap-3">
          {selectedTable && (
            <span className="hidden text-xs text-muted sm:inline">
              Mesa {selectedTable.number} seleccionada
            </span>
          )}
          <FxAction
            type="button"
            onClick={onContinue}
            disabled={!selectedTable}
            effect="magnet"
            className="btn btn-forest"
          >
            <FxShine color="#fff7ef">Continuar</FxShine>
            <ArrowRight className="h-4 w-4" aria-hidden />
          </FxAction>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Paso 5 · Resumen                                                           */
/* -------------------------------------------------------------------------- */

export function StepSummary({
  date,
  time,
  endTime,
  durationMinutes,
  partySize,
  table,
  onBack,
  onContinue,
}: {
  date: string;
  time: string;
  endTime: string;
  durationMinutes: number;
  partySize: number;
  table: FloorTable;
  onBack: () => void;
  onContinue: () => void;
}) {
  return (
    <div>
      <StepHeader
        step={5}
        title="Revise su selección"
        subtitle="Compruebe que todo sea correcto antes de facilitarnos sus datos. Podrá volver atrás si desea cambiar algo."
      />

      <div className="mt-8 grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
        <div className="overflow-hidden rounded-[4px] border border-line bg-warmwhite">
          <div className="flex items-center justify-between gap-3 border-b border-line bg-cream/50 px-5 py-4">
            <p className="font-display text-[1.35rem] text-forest">Su mesa</p>
            <span className="rounded-full border border-[#b9d2c0] bg-[#e6f0e7] px-3 py-1 text-[0.62rem] font-bold uppercase tracking-[0.12em] text-[#2f6148]">
              Disponible
            </span>
          </div>
          <dl className="divide-y divide-line px-5 text-sm sm:px-6">
            <div className="flex items-start justify-between gap-5 py-4">
              <dt className="flex items-center gap-2.5 text-muted">
                <CalendarDays className="h-4 w-4 text-gold-deep" aria-hidden />
                Fecha
              </dt>
              <dd className="text-right font-semibold text-forest">{formatDateLong(date)}</dd>
            </div>
            <div className="flex items-start justify-between gap-5 py-4">
              <dt className="flex items-center gap-2.5 text-muted">
                <Clock className="h-4 w-4 text-gold-deep" aria-hidden />
                Horario
              </dt>
              <dd className="text-right font-semibold text-forest">
                {time} – {endTime} h
                <span className="block text-[0.68rem] font-normal text-muted">
                  {formatDuration(durationMinutes)} de mesa
                </span>
              </dd>
            </div>
            <div className="flex items-start justify-between gap-5 py-4">
              <dt className="flex items-center gap-2.5 text-muted">
                <Users className="h-4 w-4 text-gold-deep" aria-hidden />
                Comensales
              </dt>
              <dd className="text-right font-semibold text-forest">
                {partySize} {pluralize(partySize, "persona", "personas")}
              </dd>
            </div>
            <div className="flex items-start justify-between gap-5 py-4">
              <dt className="flex items-center gap-2.5 text-muted">
                <Table2 className="h-4 w-4 text-gold-deep" aria-hidden />
                Mesa
              </dt>
              <dd className="text-right font-semibold text-forest">
                Mesa {table.number} <span className="font-normal text-muted">({table.code})</span>
                <span className="block text-[0.68rem] font-normal text-muted">
                  {SHAPE_LABELS[table.shape]} · {table.capacity} plazas
                </span>
              </dd>
            </div>
            <div className="flex items-start justify-between gap-5 py-4">
              <dt className="flex items-center gap-2.5 text-muted">
                <MapPin className="h-4 w-4 text-gold-deep" aria-hidden />
                Ubicación
              </dt>
              <dd className="text-right font-semibold text-forest">
                {table.area_name}
                <span className="block text-[0.68rem] font-normal text-muted">{table.location_label}</span>
              </dd>
            </div>
          </dl>
        </div>

        <aside className="flex flex-col rounded-[4px] border border-line bg-cream/55 p-6">
          <p className="eyebrow text-gold-deep">A continuación</p>
          <h3 className="mt-3 font-display text-[1.8rem] leading-tight text-forest">
            Solo nos faltan sus datos.
          </h3>
          <ol className="mt-5 space-y-4 text-sm text-[#4d4c45]">
            <li className="flex gap-3">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-forest text-[0.62rem] font-bold text-cream">
                1
              </span>
              <span>Nos deja su nombre y un contacto para la reserva.</span>
            </li>
            <li className="flex gap-3">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-forest text-[0.62rem] font-bold text-cream">
                2
              </span>
              <span>Revisa y confirma. Comprobaremos la disponibilidad en tiempo real.</span>
            </li>
            <li className="flex gap-3">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-forest text-[0.62rem] font-bold text-cream">
                3
              </span>
              <span>Recibe su número de reserva al instante.</span>
            </li>
          </ol>
          <p className="mt-6 border-t border-line pt-4 text-xs leading-relaxed text-muted">
            Sin pagos ni tarjetas: su reserva queda confirmada en el momento.
          </p>
        </aside>
      </div>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-6">
        <FxAction
          type="button"
          onClick={onBack}
          effect="sheen"
          className="btn btn-outline-forest btn-sm"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden />
          Cambiar mesa
        </FxAction>
        <FxAction
          type="button"
          onClick={onContinue}
          effect="twin"
          className="btn btn-forest"
        >
          <FxShine color="#fff7ef">Continuar con mis datos</FxShine>
          <ArrowRight className="h-4 w-4" aria-hidden />
        </FxAction>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Paso 6 · Datos personales                                                  */
/* -------------------------------------------------------------------------- */

export function CustomerForm({
  defaultValues,
  onSubmit,
  onBack,
}: {
  defaultValues: CustomerFormValues;
  onSubmit: (values: CustomerFormValues) => void;
  onBack: () => void;
}) {
  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<CustomerFormValues>({
    resolver: zodResolver(customerSchema),
    defaultValues,
    mode: "onTouched",
  });

  const specialRequestsValue = useWatch({ control, name: "specialRequests" });
  const requestsLength = specialRequestsValue?.length ?? 0;

  return (
    <div>
      <StepHeader
        step={6}
        title="Sus datos de contacto"
        subtitle="Los usaremos únicamente para gestionar su reserva. Revise el correo y el teléfono: son nuestra vía de contacto."
      />

      <form className="mt-8 space-y-6" onSubmit={handleSubmit(onSubmit)} noValidate>
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="firstName" className="field-label">
              Nombre
            </label>
            <input
              id="firstName"
              type="text"
              autoComplete="given-name"
              placeholder="Ana"
              className="field-input"
              aria-invalid={errors.firstName ? "true" : "false"}
              aria-describedby={errors.firstName ? "firstName-error" : undefined}
              {...register("firstName")}
            />
            {errors.firstName && (
              <p id="firstName-error" className="field-error" role="alert">
                {errors.firstName.message}
              </p>
            )}
          </div>
          <div>
            <label htmlFor="lastName" className="field-label">
              Apellidos
            </label>
            <input
              id="lastName"
              type="text"
              autoComplete="family-name"
              placeholder="García"
              className="field-input"
              aria-invalid={errors.lastName ? "true" : "false"}
              aria-describedby={errors.lastName ? "lastName-error" : undefined}
              {...register("lastName")}
            />
            {errors.lastName && (
              <p id="lastName-error" className="field-error" role="alert">
                {errors.lastName.message}
              </p>
            )}
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="email" className="field-label">
              Correo electrónico
            </label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              inputMode="email"
              placeholder="ana@ejemplo.com"
              className="field-input"
              aria-invalid={errors.email ? "true" : "false"}
              aria-describedby={errors.email ? "email-error" : "email-hint"}
              {...register("email")}
            />
            {errors.email ? (
              <p id="email-error" className="field-error" role="alert">
                {errors.email.message}
              </p>
            ) : (
              <p id="email-hint" className="field-hint">
                Le enviaremos aquí la confirmación de la reserva.
              </p>
            )}
          </div>
          <div>
            <label htmlFor="phone" className="field-label">
              Teléfono
            </label>
            <input
              id="phone"
              type="tel"
              autoComplete="tel"
              inputMode="tel"
              placeholder="+34 600 000 000"
              className="field-input"
              aria-invalid={errors.phone ? "true" : "false"}
              aria-describedby={errors.phone ? "phone-error" : undefined}
              {...register("phone")}
            />
            {errors.phone && (
              <p id="phone-error" className="field-error" role="alert">
                {errors.phone.message}
              </p>
            )}
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="occasion" className="field-label">
              ¿Alguna ocasión especial? <span className="font-normal text-muted">(opcional)</span>
            </label>
            <SelectControl id="occasion" {...register("occasion")}>
              {OCCASIONS.map((occasion) => (
                <option key={occasion} value={occasion}>
                  {occasion}
                </option>
              ))}
            </SelectControl>
          </div>
          <div className="flex items-end">
            <p className="rounded-[3px] border border-line bg-cream/50 px-4 py-3 text-xs leading-relaxed text-muted">
              Si celebra algo, cuéntenoslo: nos gusta cuidar los detalles.
            </p>
          </div>
        </div>

        <div>
          <div className="flex items-baseline justify-between gap-3">
            <label htmlFor="specialRequests" className="field-label">
              Observaciones especiales <span className="font-normal text-muted">(opcional)</span>
            </label>
            <span className="mb-1.5 text-[0.68rem] tabular-nums text-muted">{requestsLength}/600</span>
          </div>
          <textarea
            id="specialRequests"
            rows={4}
            maxLength={600}
            placeholder="Alergias o intolerancias, trona para bebé, preferencia de ubicación, accesibilidad…"
            className="field-input resize-y"
            aria-invalid={errors.specialRequests ? "true" : "false"}
            aria-describedby={errors.specialRequests ? "specialRequests-error" : "specialRequests-hint"}
            {...register("specialRequests")}
          />
          {errors.specialRequests ? (
            <p id="specialRequests-error" className="field-error" role="alert">
              {errors.specialRequests.message}
            </p>
          ) : (
            <p id="specialRequests-hint" className="field-hint">
              Trataremos de atender sus preferencias; el equipo le confirmará los detalles
              especiales si fueran necesarios.
            </p>
          )}
        </div>

        <div>
          <label htmlFor="privacyAccepted" className="flex cursor-pointer items-start gap-3 text-sm leading-relaxed text-[#4d4c45]">
            <input
              id="privacyAccepted"
              type="checkbox"
              className="mt-1 h-4 w-4 shrink-0 cursor-pointer accent-[#142820]"
              aria-invalid={errors.privacyAccepted ? "true" : "false"}
              aria-describedby={errors.privacyAccepted ? "privacyAccepted-error" : undefined}
              {...register("privacyAccepted")}
            />
            <span>
              He leído y acepto la{" "}
              <Link
                href="/legal/privacidad"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-forest underline decoration-gold underline-offset-4"
              >
                política de privacidad
              </Link>{" "}
              y el tratamiento de mis datos para gestionar esta reserva.
            </span>
          </label>
          {errors.privacyAccepted && (
            <p id="privacyAccepted-error" className="field-error" role="alert">
              {errors.privacyAccepted.message}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-6">
          <FxAction
            type="button"
            onClick={onBack}
            effect="sheen"
            className="btn btn-outline-forest btn-sm"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden />
            Volver al resumen
          </FxAction>
          <FxAction type="submit" effect="twin" className="btn btn-forest">
            <FxShine color="#fff7ef">Revisar reserva</FxShine>
            <ArrowRight className="h-4 w-4" aria-hidden />
          </FxAction>
        </div>
      </form>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Paso 7 · Confirmación                                                      */
/* -------------------------------------------------------------------------- */

export function StepConfirm({
  date,
  time,
  endTime,
  durationMinutes,
  partySize,
  table,
  customer,
  cancellationPolicy,
  submitting,
  submitError,
  onBack,
  onConfirm,
  onChooseTable,
  onChangeTime,
  onEditData,
}: {
  date: string;
  time: string;
  endTime: string;
  durationMinutes: number;
  partySize: number;
  table: FloorTable;
  customer: CustomerFormValues;
  cancellationPolicy?: string | null;
  submitting: boolean;
  submitError: { code: string; message: string } | null;
  onBack: () => void;
  onConfirm: () => void;
  onChooseTable: () => void;
  onChangeTime: () => void;
  onEditData: () => void;
}) {
  const conflictTable = !!submitError && ["TABLE_UNAVAILABLE", "TABLE_BLOCKED"].includes(submitError.code);
  const conflictTime =
    !!submitError &&
    ["SLOT_TOO_SOON", "INVALID_SLOT", "CAPACITY_REACHED", "PAST_DATE", "TOO_FAR_IN_ADVANCE"].includes(
      submitError.code,
    );

  return (
    <div>
      <StepHeader
        step={7}
        title="Confirme su reserva"
        subtitle="Repase los datos y pulse «Confirmar reserva». Comprobaremos la disponibilidad una última vez y guardaremos su mesa al instante."
      />

      <div className="mt-8 grid gap-6 md:grid-cols-2">
        <div className="rounded-[4px] border border-line bg-warmwhite p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <p className="eyebrow text-gold-deep">Su reserva</p>
            <FxAction
              type="button"
              onClick={onBack}
              disabled={submitting}
              effect="sheen"
              radius="full"
              className="text-xs font-semibold text-forest underline decoration-gold underline-offset-4 hover:text-gold-deep disabled:opacity-50"
            >
              Editar
            </FxAction>
          </div>
          <p className="mt-3 font-display text-[2.2rem] leading-none text-forest">
            Mesa {table.number}
            <span className="ml-2 font-sans text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-muted">
              {table.code}
            </span>
          </p>
          <dl className="mt-5 space-y-3 text-sm">
            <div className="flex justify-between gap-4">
              <dt className="text-muted">Fecha</dt>
              <dd className="text-right font-semibold text-forest">{formatDateLong(date)}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted">Horario</dt>
              <dd className="text-right font-semibold text-forest">
                {time} – {endTime} h
              </dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted">Comensales</dt>
              <dd className="text-right font-semibold text-forest">
                {partySize} {pluralize(partySize, "persona", "personas")}
              </dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted">Ubicación</dt>
              <dd className="text-right font-semibold text-forest">
                {table.area_name}
                <span className="block text-[0.68rem] font-normal text-muted">{table.location_label}</span>
              </dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted">Duración</dt>
              <dd className="text-right font-semibold text-forest">{formatDuration(durationMinutes)}</dd>
            </div>
          </dl>
        </div>

        <div className="rounded-[4px] border border-line bg-warmwhite p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <p className="eyebrow text-gold-deep">Sus datos</p>
            <FxAction
              type="button"
              onClick={onEditData}
              disabled={submitting}
              effect="sheen"
              radius="full"
              className="text-xs font-semibold text-forest underline decoration-gold underline-offset-4 hover:text-gold-deep disabled:opacity-50"
            >
              Editar
            </FxAction>
          </div>
          <p className="mt-3 font-display text-[1.65rem] leading-tight text-forest">
            {customer.firstName} {customer.lastName}
          </p>
          <dl className="mt-4 space-y-3 text-sm">
            <div>
              <dt className="text-xs uppercase tracking-[0.12em] text-muted">Correo</dt>
              <dd className="mt-0.5 break-all font-medium text-forest">{customer.email}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-[0.12em] text-muted">Teléfono</dt>
              <dd className="mt-0.5 font-medium text-forest">{customer.phone}</dd>
            </div>
            {customer.occasion &&
              customer.occasion !== OCCASIONS[0] && (
                <div>
                  <dt className="text-xs uppercase tracking-[0.12em] text-muted">Ocasión</dt>
                  <dd className="mt-0.5 font-medium text-forest">{customer.occasion}</dd>
                </div>
              )}
            {customer.specialRequests && (
              <div>
                <dt className="text-xs uppercase tracking-[0.12em] text-muted">Observaciones</dt>
                <dd className="mt-0.5 text-[#4d4c45]">{customer.specialRequests}</dd>
              </div>
            )}
          </dl>
        </div>
      </div>

      {cancellationPolicy && (
        <p className="mt-6 rounded-[3px] border border-line bg-cream/50 px-4 py-3 text-xs leading-relaxed text-muted">
          <strong className="font-semibold text-forest">Política de reservas:</strong>{" "}
          {cancellationPolicy}
        </p>
      )}

      {submitError && (
        <div className="mt-6 space-y-3">
          <ErrorBanner title="No hemos podido confirmar tu reserva">{submitError.message}</ErrorBanner>
          <div className="flex flex-wrap gap-2.5">
            {conflictTable && (
              <FxAction
                type="button"
                onClick={onChooseTable}
                disabled={submitting}
                effect="twin"
                className="btn btn-forest btn-sm"
              >
                Elegir otra mesa
              </FxAction>
            )}
            {conflictTime && (
              <FxAction
                type="button"
                onClick={onChangeTime}
                disabled={submitting}
                effect="sheen"
                className="btn btn-forest btn-sm"
              >
                Elegir otro horario
              </FxAction>
            )}
            {!conflictTable && !conflictTime && (
              <FxAction
                type="button"
                onClick={onEditData}
                disabled={submitting}
                effect="glare"
                className="btn btn-forest btn-sm"
              >
                Revisar mis datos
              </FxAction>
            )}
          </div>
        </div>
      )}

      <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-6">
        <FxAction
          type="button"
          onClick={onBack}
          disabled={submitting}
          effect="sheen"
          className="btn btn-outline-forest btn-sm"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden />
          Volver
        </FxAction>
        <FxAction
          type="button"
          onClick={onConfirm}
          disabled={submitting}
          effect="magnet"
          className="btn btn-gold btn-lg min-w-[220px]"
        >
          {submitting ? (
            <>
              <span
                className="h-4 w-4 animate-spinner rounded-full border-2 border-forest/25 border-t-forest"
                aria-hidden
              />
              Confirmando…
            </>
          ) : (
            <>
              <FxShine color="#0e0c0a" shineColor="#d9472b">
                Confirmar reserva
              </FxShine>
              <CheckCircle2 className="h-4 w-4" aria-hidden />
            </>
          )}
        </FxAction>
      </div>
      <p className="mt-4 text-center text-[0.7rem] leading-relaxed text-muted">
        Al confirmar, la reserva se guarda en nuestro sistema y recibirá un número de reserva.
        No se realizará ningún cargo.
      </p>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Resultado · Reserva confirmada                                             */
/* -------------------------------------------------------------------------- */

function escapeIcs(value: string) {
  return value.replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/,/g, "\\,").replace(/;/g, "\\;");
}

function buildIcsFile(reservation: ReservationConfirmation) {
  const stamp = (iso: string) =>
    new Date(iso).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
  const address = formatFullAddress(reservation.restaurant);
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Casa Umbria//Reservas//ES",
    "CALSCALE:GREGORIAN",
    "BEGIN:VEVENT",
    `UID:${reservation.reference}@casaumbria`,
    `DTSTAMP:${stamp(reservation.created_at)}`,
    `DTSTART:${stamp(reservation.start_at)}`,
    `DTEND:${stamp(reservation.end_at)}`,
    `SUMMARY:${escapeIcs(`Reserva en ${reservation.restaurant.name} · Mesa ${reservation.table.number}`)}`,
    `LOCATION:${escapeIcs(address)}`,
    `DESCRIPTION:${escapeIcs(
      `Reserva ${reservation.reference} para ${reservation.party_size} personas. Mesa ${reservation.table.number} (${reservation.table.capacity} plazas), ${reservation.table.area_name}.`,
    )}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ];
  return lines.join("\r\n");
}

export function ConfirmationResult({
  confirmation,
  emailStatus,
  onReset,
  mode = "page",
}: {
  confirmation: ReservationConfirmation;
  emailStatus: string | null;
  onReset: () => void;
  mode?: "page" | "home";
}) {
  const { restaurant, table, customer } = confirmation;
  const address = formatFullAddress(restaurant);
  const emailSent = emailStatus === "sent";

  function downloadIcs() {
    const blob = new Blob([buildIcsFile(confirmation)], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `reserva-${confirmation.reference}.ics`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="mx-auto max-w-4xl">
      <div className="overflow-hidden rounded-[5px] border border-line bg-warmwhite shadow-soft">
        <div className="relative overflow-hidden bg-forest px-6 py-10 text-center text-cream md:px-12 md:py-12">
          <div
            className="pointer-events-none absolute inset-0 opacity-[0.1]"
            style={{
              backgroundImage:
                "radial-gradient(circle at 20% 20%, #FFF4EA 0, transparent 38%), radial-gradient(circle at 85% 80%, #7F1B0A 0, transparent 36%)",
            }}
            aria-hidden
          />
          <div className="relative z-10">
            <span className="mx-auto flex h-16 w-16 items-center justify-center border border-[#0e0c0a]/30 bg-[#0e0c0a]/10 text-[#0e0c0a]">
              <Check className="h-7 w-7" strokeWidth={1.8} aria-hidden />
            </span>
            <p className="mt-6 text-[0.66rem] font-semibold uppercase tracking-[0.22em] text-[#0e0c0a]/80">
              Reserva confirmada
            </p>
            <h2 className="mt-4 font-display text-[clamp(2.4rem,5vw,4.2rem)] leading-[0.95] tracking-[-0.04em] text-[#0e0c0a]">
              Su mesa está reservada.
            </h2>
            <p className="mx-auto mt-4 max-w-lg text-sm leading-relaxed text-[#0e0c0a]/75">
              Gracias, {customer.first_name}. Le esperamos el {formatDateLong(confirmation.date)} a
              las {confirmation.start_time} h.
            </p>
            <div className="mt-6 inline-flex items-center gap-3 border border-[#0e0c0a]/25 bg-[#0e0c0a]/10 px-5 py-2.5">
              <span className="text-[0.62rem] font-semibold uppercase tracking-[0.18em] text-[#0e0c0a]/65">
                Nº de reserva
              </span>
              <span
                className="font-sans text-base font-bold tracking-[0.12em] text-[#0e0c0a]"
                data-testid="reservation-reference"
              >
                {confirmation.reference}
              </span>
            </div>
          </div>
        </div>

        <div className="grid md:grid-cols-[1.1fr_0.9fr]">
          <div className="px-6 py-7 md:px-9 md:py-8">
            <p className="eyebrow text-gold-deep">Detalles de su reserva</p>
            <dl className="mt-5 divide-y divide-line text-sm">
              <div className="flex items-start justify-between gap-5 py-3.5">
                <dt className="flex items-center gap-2.5 text-muted">
                  <CalendarDays className="h-4 w-4 text-gold-deep" aria-hidden />
                  Fecha
                </dt>
                <dd className="text-right font-semibold text-forest" data-testid="confirmation-date">
                  {formatDateLong(confirmation.date)}
                </dd>
              </div>
              <div className="flex items-start justify-between gap-5 py-3.5">
                <dt className="flex items-center gap-2.5 text-muted">
                  <Clock className="h-4 w-4 text-gold-deep" aria-hidden />
                  Horario
                </dt>
                <dd className="text-right font-semibold text-forest" data-testid="confirmation-time">
                  {confirmation.start_time} – {confirmation.end_time} h
                </dd>
              </div>
              <div className="flex items-start justify-between gap-5 py-3.5">
                <dt className="flex items-center gap-2.5 text-muted">
                  <Users className="h-4 w-4 text-gold-deep" aria-hidden />
                  Comensales
                </dt>
                <dd className="text-right font-semibold text-forest">
                  {confirmation.party_size}{" "}
                  {pluralize(confirmation.party_size, "persona", "personas")}
                </dd>
              </div>
              <div className="flex items-start justify-between gap-5 py-3.5">
                <dt className="flex items-center gap-2.5 text-muted">
                  <Table2 className="h-4 w-4 text-gold-deep" aria-hidden />
                  Mesa
                </dt>
                <dd className="text-right font-semibold text-forest" data-testid="confirmation-table">
                  Mesa {table.number} <span className="font-normal text-muted">({table.code})</span>
                  <span className="block text-[0.68rem] font-normal text-muted">
                    {table.area_name} · {table.capacity} plazas
                  </span>
                </dd>
              </div>
              <div className="flex items-start justify-between gap-5 py-3.5">
                <dt className="flex items-center gap-2.5 text-muted">
                  <MapPin className="h-4 w-4 text-gold-deep" aria-hidden />
                  Ubicación
                </dt>
                <dd className="text-right font-semibold text-forest">
                  {table.location_label || table.area_name}
                </dd>
              </div>
            </dl>
          </div>

          <div className="border-t border-line bg-cream/55 px-6 py-7 md:border-l md:border-t-0 md:px-8 md:py-8">
            <p className="eyebrow text-gold-deep">El restaurante</p>
            <p className="mt-4 font-display text-[1.85rem] leading-none text-forest">
              {restaurant.name}
            </p>
            {address && <p className="mt-3 text-sm leading-relaxed text-[#4d4c45]">{address}</p>}
            <div className="mt-4 space-y-2 text-sm">
              {restaurant.phone && (
                <a
                  href={`tel:${phoneDigits(restaurant.phone)}`}
                  className="flex items-center gap-2.5 text-forest transition-colors hover:text-gold-deep"
                >
                  <Phone className="h-3.5 w-3.5 text-gold-deep" aria-hidden />
                  {restaurant.phone}
                </a>
              )}
              {restaurant.email && (
                <a
                  href={`mailto:${restaurant.email}`}
                  className="flex items-center gap-2.5 break-all text-forest transition-colors hover:text-gold-deep"
                >
                  <Mail className="h-3.5 w-3.5 text-gold-deep" aria-hidden />
                  {restaurant.email}
                </a>
              )}
            </div>

            <div className="mt-6 flex items-start gap-3 rounded-[3px] border border-line bg-warmwhite px-4 py-3.5 text-xs leading-relaxed text-muted">
              <Mail className="mt-0.5 h-4 w-4 shrink-0 text-gold-deep" aria-hidden />
              <p data-testid="confirmation-email-message">
                {emailSent
                  ? `Le hemos enviado la confirmación por correo a ${customer.email}.`
                  : `Su reserva ya está registrada. La confirmación por correo a ${customer.email} queda en cola de envío.`}
              </p>
            </div>

            {restaurant.cancellation_policy && (
              <p className="mt-4 text-xs leading-relaxed text-muted">{restaurant.cancellation_policy}</p>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 border-t border-line bg-warmwhite px-6 py-6">
          <FxAction
            type="button"
            onClick={downloadIcs}
            effect="twin"
            className="btn btn-forest btn-sm"
          >
            <Download className="h-4 w-4" aria-hidden />
            Añadir al calendario
          </FxAction>
          {mode === "home" ? (
            <>
              <FxAction
                href="#carta"
                effect="sheen"
                className="btn btn-outline-forest btn-sm"
              >
                Ver la carta
              </FxAction>
              <FxAction
                href="#historia"
                effect="glare"
                className="btn btn-outline-forest btn-sm"
              >
                Sobre la casa
              </FxAction>
            </>
          ) : (
            <>
              <FxAction
                href="/"
                effect="sheen"
                className="btn btn-outline-forest btn-sm"
              >
                Volver al inicio
              </FxAction>
              <FxAction
                href="/carta"
                effect="glare"
                className="btn btn-outline-forest btn-sm"
              >
                Ver la carta
              </FxAction>
            </>
          )}
          <FxAction
            type="button"
            onClick={onReset}
            effect="glare"
            radius="full"
            className="rounded-full px-3 py-2 text-xs font-semibold text-muted underline decoration-line underline-offset-4 transition-colors hover:text-forest"
          >
            Hacer otra reserva
          </FxAction>
        </div>
      </div>
    </div>
  );
}
