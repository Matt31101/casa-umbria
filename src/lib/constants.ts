import type { MenuTag, ReservationStatus, TableShape } from "@/lib/types";

export const PLAN_WIDTH = 1200;
export const PLAN_HEIGHT = 800;
export const PLAN_PADDING = 30;

export const SHAPE_LABELS: Record<TableShape, string> = {
  round: "Redonda",
  square: "Cuadrada",
  rectangular: "Rectangular",
  large: "Mesa grande",
  group: "Mesa para grupos",
};

export const SHAPE_DESCRIPTIONS: Record<TableShape, string> = {
  round: "Ideal para conversaciones de dos o cuatro personas.",
  square: "Versátil y recogida, perfecta para comidas en grupo pequeño.",
  rectangular: "Cómoda para compartir en grupos medianos.",
  large: "Nuestra mesa amplia para celebraciones de hasta ocho personas.",
  group: "Mesa principal para grupos grandes y ocasiones especiales.",
};

export const FEATURE_LABELS: Record<string, string> = {
  ventana: "Junto a la ventana",
  tranquila: "Zona tranquila",
  romantica: "Ambiente romántico",
  salon: "Salón principal",
  terraza: "Terraza",
  familiar: "Ideal para familias",
  grupos: "Para grupos",
  privado: "Salón reservado",
};

export const FEATURE_DESCRIPTIONS: Record<string, string> = {
  ventana: "Luz natural y vistas al jardín.",
  tranquila: "Un rincón apartado del bullicio.",
  romantica: "Iluminación cálida y discreción.",
  salon: "El corazón de la casa, cerca de la brasa.",
  terraza: "Al aire libre, bajo la pérgola.",
  familiar: "Espacio cómodo para compartir.",
  grupos: "Mesas amplias para celebrar.",
  privado: "Sala independiente para mayor intimidad.",
};

export const AMBIANCE_FILTERS = [
  { key: "ventana", label: "Junto a la ventana" },
  { key: "tranquila", label: "Zona tranquila" },
  { key: "terraza", label: "Terraza" },
  { key: "privado", label: "Salón reservado" },
  { key: "romantica", label: "Ambiente romántico" },
  { key: "grupos", label: "Para grupos" },
] as const;

export const ALL_TABLE_FEATURES = Object.keys(FEATURE_LABELS);

export const TAG_LABELS: Record<MenuTag, string> = {
  chef: "Recomendación del chef",
  vegetarian: "Vegetariano",
  vegan: "Vegano",
  gluten_free: "Sin gluten",
  house_special: "Especialidad de la casa",
};

export const TAG_SHORT_LABELS: Record<MenuTag, string> = {
  chef: "Del chef",
  vegetarian: "Vegetariano",
  vegan: "Vegano",
  gluten_free: "Sin gluten",
  house_special: "Especialidad",
};

export const MENU_TAGS: MenuTag[] = [
  "chef",
  "vegetarian",
  "vegan",
  "house_special",
  "gluten_free",
];

export const RESERVATION_STATUS_LABELS: Record<ReservationStatus, string> = {
  confirmed: "Confirmada",
  seated: "En sala",
  completed: "Completada",
  cancelled: "Cancelada",
  no_show: "No presentada",
};

export const RESERVATION_STATUS_STYLES: Record<ReservationStatus, string> = {
  confirmed: "bg-[#e4ece2] text-[#244a37]",
  seated: "bg-[#f1e6d1] text-[#6f5224]",
  completed: "bg-[#e9e7e1] text-[#4d4b45]",
  cancelled: "bg-[#f5e3e1] text-[#8d332c]",
  no_show: "bg-[#f2e7df] text-[#7d4b2c]",
};

export const SOURCE_LABELS: Record<string, string> = {
  online: "Web",
  admin: "Recepción",
  phone: "Teléfono",
};

export const DAY_NAMES = [
  "Domingo",
  "Lunes",
  "Martes",
  "Miércoles",
  "Jueves",
  "Viernes",
  "Sábado",
] as const;

export const DAY_NAMES_PLURAL = [
  "Domingos",
  "Lunes",
  "Martes",
  "Miércoles",
  "Jueves",
  "Viernes",
  "Sábados",
] as const;

/** Orden de presentación semanal: lunes a domingo (day_of_week 1..6, 0). */
export const WEEK_ORDER = [1, 2, 3, 4, 5, 6, 0] as const;

export const OCCASIONS = [
  "Ninguna en especial",
  "Aniversario",
  "Cumpleaños",
  "Cena romántica",
  "Comida de empresa",
  "Celebración familiar",
  "Otra ocasión",
] as const;

export const RESERVATION_STATUS_FLOW: Record<ReservationStatus, ReservationStatus[]> = {
  confirmed: ["seated", "completed", "no_show", "cancelled"],
  seated: ["completed", "cancelled"],
  completed: ["confirmed"],
  cancelled: ["confirmed"],
  no_show: ["confirmed", "cancelled"],
};

export function recommendedTableSize(shape: TableShape, capacity: number): { width: number; height: number } {
  const cap = Math.max(1, Math.min(20, capacity));
  switch (shape) {
    case "round": {
      const diameter = cap <= 2 ? 68 : cap <= 4 ? 88 : cap <= 6 ? 104 : cap <= 8 ? 118 : 132;
      return { width: diameter, height: diameter };
    }
    case "square": {
      const side = cap <= 2 ? 72 : cap <= 4 ? 90 : cap <= 6 ? 106 : 122;
      return { width: side, height: side };
    }
    case "rectangular": {
      const width = cap <= 4 ? 146 : cap <= 6 ? 164 : 182;
      return { width, height: 76 };
    }
    case "large":
      return { width: cap <= 8 ? 188 : 214, height: cap <= 8 ? 88 : 96 };
    case "group":
      return { width: cap <= 10 ? 196 : 222, height: 88 };
    default:
      return { width: 90, height: 90 };
  }
}

export const MENU_IMAGE_BUCKET = "menu-images";
