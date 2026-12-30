import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function slugify(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 70);
}

export function formatPrice(cents: number, currency = "EUR") {
  const amount = (cents ?? 0) / 100;
  try {
    return new Intl.NumberFormat("es-ES", {
      style: "currency",
      currency,
      minimumFractionDigits: Number.isInteger(amount) ? 0 : 2,
      maximumFractionDigits: 2,
    }).format(amount);
  } catch {
    return `${amount.toFixed(2)} €`;
  }
}

export function parsePriceToCents(value: string) {
  const normalized = value.replace(/\s/g, "").replace(",", ".");
  const num = Number.parseFloat(normalized);
  if (!Number.isFinite(num) || num < 0) return null;
  return Math.round(num * 100);
}

export function formatCentsForInput(cents: number) {
  return (cents / 100).toFixed(2).replace(".", ",");
}

export function splitList(value: string): string[] {
  return value
    .split(/[,\n]/)
    .map((part) => part.trim())
    .filter(Boolean);
}

export function pad2(n: number) {
  return String(n).padStart(2, "0");
}

export function toISODate(date: Date) {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

export function parseISODate(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, (m || 1) - 1, d || 1, 12, 0, 0, 0);
}

export function addDaysISO(iso: string, days: number) {
  const date = parseISODate(iso);
  date.setDate(date.getDate() + days);
  return toISODate(date);
}

export function getTodayInTimeZone(timezone = "Europe/Madrid") {
  try {
    const parts = new Intl.DateTimeFormat("en-GB", {
      timeZone: timezone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).formatToParts(new Date());
    const map = Object.fromEntries(parts.map((p) => [p.type, p.value]));
    return `${map.year}-${map.month}-${map.day}`;
  } catch {
    return toISODate(new Date());
  }
}

export function getDayOfWeek(iso: string) {
  return parseISODate(iso).getDay();
}

export function formatDateLong(iso: string) {
  if (!iso) return "";
  const text = new Intl.DateTimeFormat("es-ES", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(parseISODate(iso));
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export function formatDateMedium(iso: string) {
  if (!iso) return "";
  return new Intl.DateTimeFormat("es-ES", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  })
    .format(parseISODate(iso))
    .replace(".", "");
}

export function formatDateShort(iso: string) {
  if (!iso) return "";
  return new Intl.DateTimeFormat("es-ES", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  })
    .format(parseISODate(iso))
    .replace(".", "");
}

export function formatDateNumeric(iso: string) {
  if (!iso) return "";
  return new Intl.DateTimeFormat("es-ES", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(parseISODate(iso));
}

export function formatMonthYear(year: number, monthIndex: number, capitalized = true) {
  const text = new Intl.DateTimeFormat("es-ES", {
    month: "long",
    year: "numeric",
  }).format(new Date(year, monthIndex, 1, 12));
  return capitalized ? text.charAt(0).toUpperCase() + text.slice(1) : text;
}

export function formatTimeShort(time: string) {
  return time.slice(0, 5);
}

export function formatTimeH(time: string) {
  return `${time.slice(0, 5)} h`;
}

export function formatTimeRange(open: string, close: string) {
  return `${open.slice(0, 5)} – ${close.slice(0, 5)}`;
}

export interface CalendarCell {
  iso: string;
  day: number;
  inMonth: boolean;
}

/** Devuelve 42 celdas (6 semanas) con la semana empezando en lunes. */
export function buildMonthGrid(year: number, monthIndex: number): CalendarCell[] {
  const first = new Date(year, monthIndex, 1, 12);
  const jsDay = first.getDay(); // 0 domingo
  const mondayOffset = (jsDay + 6) % 7;
  const start = new Date(year, monthIndex, 1 - mondayOffset, 12);
  const cells: CalendarCell[] = [];
  for (let i = 0; i < 42; i++) {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    cells.push({
      iso: toISODate(d),
      day: d.getDate(),
      inMonth: d.getMonth() === monthIndex,
    });
  }
  return cells;
}

export function formatDuration(minutes: number) {
  if (minutes < 60) return `${minutes} min`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m === 0 ? `${h} h` : `${h} h ${m} min`;
}

export function pluralize(count: number, singular: string, plural: string) {
  return count === 1 ? singular : plural;
}

export function toE164(raw: string) {
  const trimmed = raw.trim();
  const digits = trimmed.replace(/[^\d+]/g, "");
  if (digits.startsWith("+")) return digits;
  if (digits.startsWith("00")) return `+${digits.slice(2)}`;
  const only = digits.replace(/\D/g, "");
  if (only.length === 9) return `+34${only}`;
  return only;
}

export function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

export function getInitials(first?: string | null, last?: string | null) {
  return `${(first || "").charAt(0)}${(last || "").charAt(0)}`.toUpperCase() || "CM";
}

export function truncate(value: string, max = 140) {
  if (value.length <= max) return value;
  return `${value.slice(0, max - 1).trimEnd()}…`;
}
