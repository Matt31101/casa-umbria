import { z } from "zod";
import { OCCASIONS } from "@/lib/constants";
import type { RestaurantTable } from "@/lib/types";

export type StepNumber = 1 | 2 | 3 | 4 | 5 | 6 | 7;

export const STEPS: { n: StepNumber; label: string; hint: string; short: string }[] = [
  { n: 1, label: "Fecha", hint: "Elige el día", short: "Fecha" },
  { n: 2, label: "Horario", hint: "Almuerzo o cena", short: "Horario" },
  { n: 3, label: "Comensales", hint: "Cuántos serán", short: "Personas" },
  { n: 4, label: "Mesa", hint: "Plano interactivo", short: "Mesa" },
  { n: 5, label: "Resumen", hint: "Revisa tu elección", short: "Resumen" },
  { n: 6, label: "Tus datos", hint: "Nombre y contacto", short: "Datos" },
  { n: 7, label: "Confirmar", hint: "Último paso", short: "Confirmar" },
];

export const customerSchema = z.object({
  firstName: z
    .string()
    .trim()
    .min(2, "Indica tu nombre (mínimo 2 caracteres).")
    .max(80, "Máximo 80 caracteres."),
  lastName: z
    .string()
    .trim()
    .min(2, "Indica tus apellidos (mínimo 2 caracteres).")
    .max(80, "Máximo 80 caracteres."),
  email: z
    .string()
    .trim()
    .max(254, "El correo es demasiado largo.")
    .regex(/^[^@\s]+@[^@\s]+\.[^@\s]+$/, "Introduce un correo electrónico válido."),
  phone: z
    .string()
    .trim()
    .regex(/^[+0-9().\s-]{6,24}$/, "Introduce un teléfono válido (entre 6 y 24 caracteres)."),
  occasion: z.string().trim().max(80),
  specialRequests: z.string().trim().max(600, "Máximo 600 caracteres."),
  privacyAccepted: z.boolean().refine((value) => value === true, {
    message: "Acepta la política de privacidad para continuar.",
  }),
});

export type CustomerFormValues = z.infer<typeof customerSchema>;

export const EMPTY_CUSTOMER: CustomerFormValues = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  occasion: OCCASIONS[0],
  specialRequests: "",
  privacyAccepted: false,
};

export interface TableFilters {
  areaId: string;
  shape: string;
  ambiance: string;
}

export const DEFAULT_FILTERS: TableFilters = {
  areaId: "all",
  shape: "all",
  ambiance: "all",
};

export function matchesTableFilters(
  table: Pick<RestaurantTable, "area_id" | "shape" | "features">,
  filters: TableFilters,
) {
  if (filters.areaId !== "all" && table.area_id !== filters.areaId) return false;
  if (filters.shape !== "all" && table.shape !== filters.shape) return false;
  if (filters.ambiance !== "all" && !table.features.includes(filters.ambiance)) return false;
  return true;
}

export function floorReasonMessage(reason?: string | null) {
  switch (reason) {
    case "capacity_reached":
      return "El aforo de ese horario se ha completado. Prueba con otra hora o fecha.";
    case "slot_too_soon":
      return "Ya no es posible reservar con tan poca antelación. Elige un horario más tarde.";
    case "invalid_slot":
      return "Ese horario ya no está disponible. Elige otro horario.";
    case "invalid_party":
      return "El número de comensales no es válido para este restaurante.";
    case "past_date":
      return "La fecha seleccionada ya ha pasado. Elige otro día.";
    case "too_far":
      return "La fecha está fuera del periodo de reserva disponible.";
    case "invalid_date":
      return "La fecha seleccionada no es válida.";
    default:
      return "Ese horario ya no está disponible. Elige otro horario o fecha.";
  }
}

export function phoneDigits(phone?: string | null) {
  return (phone || "").replace(/\s/g, "");
}

export function formatFullAddress(parts: {
  address_line?: string | null;
  postal_code?: string | null;
  city?: string | null;
  country?: string | null;
}) {
  return [
    parts.address_line,
    [parts.postal_code, parts.city].filter(Boolean).join(" "),
    parts.country,
  ]
    .filter(Boolean)
    .join(", ");
}
