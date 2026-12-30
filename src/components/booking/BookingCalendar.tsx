"use client";

import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { FxAction } from "@/components/ui/FxAction";
import {
  buildMonthGrid,
  cn,
  formatMonthYear,
  getDayOfWeek,
  getTodayInTimeZone,
  parseISODate,
} from "@/lib/utils";

interface BookingCalendarProps {
  selectedDate: string | null;
  minDate: string;
  maxDate: string;
  openWeekdays: Set<number>;
  onSelect: (iso: string) => void;
}

const WEEKDAY_HEADERS = [
  { short: "L", long: "Lunes" },
  { short: "M", long: "Martes" },
  { short: "X", long: "Miércoles" },
  { short: "J", long: "Jueves" },
  { short: "V", long: "Viernes" },
  { short: "S", long: "Sábado" },
  { short: "D", long: "Domingo" },
];

export function BookingCalendar({
  selectedDate,
  minDate,
  maxDate,
  openWeekdays,
  onSelect,
}: BookingCalendarProps) {
  const initial = parseISODate(selectedDate || minDate);
  const [view, setView] = useState({ year: initial.getFullYear(), month: initial.getMonth() });
  const today = useMemo(() => getTodayInTimeZone(), []);

  const min = parseISODate(minDate);
  const max = parseISODate(maxDate);
  const minMonthIndex = min.getFullYear() * 12 + min.getMonth();
  const maxMonthIndex = max.getFullYear() * 12 + max.getMonth();
  const viewIndex = view.year * 12 + view.month;

  const canPrev = viewIndex > minMonthIndex;
  const canNext = viewIndex < maxMonthIndex;

  const cells = useMemo(() => buildMonthGrid(view.year, view.month), [view]);

  function moveMonth(delta: number) {
    const nextIndex = viewIndex + delta;
    if (nextIndex < minMonthIndex || nextIndex > maxMonthIndex) return;
    setView({ year: Math.floor(nextIndex / 12), month: nextIndex % 12 });
  }

  return (
    <div className="rounded-[4px] border border-line bg-warmwhite p-4 sm:p-6">
      <div className="flex items-center justify-between gap-4">
        <FxAction
          type="button"
          onClick={() => moveMonth(-1)}
          disabled={!canPrev}
          effect="sheen"
          radius="full"
          className="flex h-10 w-10 items-center justify-center rounded-full border border-line text-forest transition-colors hover:border-forest/40 hover:bg-cream disabled:opacity-30 disabled:hover:border-line disabled:hover:bg-transparent"
          aria-label="Mes anterior"
        >
          <ChevronLeft className="h-4.5 w-4.5" aria-hidden />
        </FxAction>
        <p className="font-display text-[1.55rem] leading-none text-forest" aria-live="polite">
          {formatMonthYear(view.year, view.month)}
        </p>
        <FxAction
          type="button"
          onClick={() => moveMonth(1)}
          disabled={!canNext}
          effect="twin"
          radius="full"
          className="flex h-10 w-10 items-center justify-center rounded-full border border-line text-forest transition-colors hover:border-forest/40 hover:bg-cream disabled:opacity-30 disabled:hover:border-line disabled:hover:bg-transparent"
          aria-label="Mes siguiente"
        >
          <ChevronRight className="h-4.5 w-4.5" aria-hidden />
        </FxAction>
      </div>

      <div className="mt-6 grid grid-cols-7 gap-1">
        {WEEKDAY_HEADERS.map((day) => (
          <div
            key={day.long}
            className="pb-2 text-center text-[0.66rem] font-semibold uppercase tracking-[0.14em] text-muted"
            title={day.long}
          >
            {day.short}
          </div>
        ))}

        {cells.map((cell) => {
          if (!cell.inMonth) {
            return <div key={cell.iso} aria-hidden="true" />;
          }

          const dow = getDayOfWeek(cell.iso);
          const isClosed = !openWeekdays.has(dow);
          const outOfRange = cell.iso < minDate || cell.iso > maxDate;
          const disabled = isClosed || outOfRange;
          const isSelected = selectedDate === cell.iso;
          const isToday = cell.iso === today;

          return (
            <FxAction
              key={cell.iso}
              type="button"
              disabled={disabled}
              onClick={() => onSelect(cell.iso)}
              aria-label={`${cell.day}${isClosed ? ", cerrado" : ""}${isToday ? ", hoy" : ""}`}
              aria-pressed={isSelected}
              title={isClosed ? "Cerrado" : outOfRange ? "Fuera del periodo de reserva" : undefined}
              effect={isSelected ? "twin" : cell.day % 2 === 0 ? "glare" : "sheen"}
              radius="full"
              fullWidth
              className={cn(
                "relative flex aspect-square min-h-[42px] w-full items-center justify-center rounded-full text-sm font-medium tabular-nums transition-all duration-200 sm:min-h-[48px] sm:text-[0.95rem]",
                disabled && "cursor-not-allowed text-muted/35",
                !disabled && !isSelected && "text-forest hover:bg-cream",
                isSelected && "bg-forest font-semibold text-cream shadow-[0_10px_24px_-14px_rgba(20,40,32,0.8)]",
                isToday && !isSelected && "ring-1 ring-inset ring-gold",
              )}
            >
              {cell.day}
              {isClosed && (
                <span
                  className="absolute bottom-[19%] left-1/2 h-px w-3 -translate-x-1/2 bg-muted/30"
                  aria-hidden
                />
              )}
            </FxAction>
          );
        })}
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-line pt-4 text-[0.7rem] text-muted">
        <span className="inline-flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-forest" aria-hidden />
          Disponible
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="h-2 w-2 rounded-full ring-1 ring-gold" aria-hidden />
          Hoy
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="h-px w-3 bg-muted/50" aria-hidden />
          Cerrado
        </span>
      </div>
    </div>
  );
}
