import { cache } from "react";
import { createPublicClient } from "@/lib/supabase/public";
import type {
  MenuCategory,
  MenuItem,
  OpeningPeriod,
  RestaurantArea,
  RestaurantSettings,
} from "@/lib/types";

export interface SiteData {
  settings: RestaurantSettings;
  periods: OpeningPeriod[];
  areas: RestaurantArea[];
  categories: MenuCategory[];
  items: MenuItem[];
}

export const getSiteData = cache(async (): Promise<SiteData> => {
  const supabase = createPublicClient();

  const [settingsRes, periodsRes, areasRes, categoriesRes, itemsRes] = await Promise.all([
    supabase.from("restaurant_settings").select("*").eq("id", 1).single(),
    supabase
      .from("opening_periods")
      .select("id,day_of_week,label,open_time,close_time,sort_order,is_active")
      .eq("is_active", true)
      .order("day_of_week", { ascending: true })
      .order("sort_order", { ascending: true }),
    supabase
      .from("restaurant_areas")
      .select("id,code,name,description,features,x,y,width,height,sort_order,is_active")
      .eq("is_active", true)
      .order("sort_order", { ascending: true }),
    supabase
      .from("menu_categories")
      .select("id,slug,name,description,sort_order,is_active")
      .eq("is_active", true)
      .order("sort_order", { ascending: true }),
    supabase
      .from("menu_items")
      .select(
        "id,category_id,slug,name,description,ingredients,price_cents,image_url,tags,allergens,is_available,is_featured,sort_order",
      )
      .order("sort_order", { ascending: true })
      .order("name", { ascending: true }),
  ]);

  if (settingsRes.error || !settingsRes.data) {
    throw new Error(
      `No se pudo cargar la configuración del restaurante: ${settingsRes.error?.message ?? "sin datos"}`,
    );
  }

  return {
    settings: settingsRes.data as RestaurantSettings,
    periods: (periodsRes.data ?? []) as OpeningPeriod[],
    areas: (areasRes.data ?? []) as RestaurantArea[],
    categories: (categoriesRes.data ?? []) as MenuCategory[],
    items: (itemsRes.data ?? []) as MenuItem[],
  };
});

export function getPeriodsForDay(periods: OpeningPeriod[], dayOfWeek: number) {
  return periods
    .filter((p) => p.day_of_week === dayOfWeek && p.is_active)
    .sort((a, b) => a.open_time.localeCompare(b.open_time));
}

export function getTodayPeriods(periods: OpeningPeriod[], timezone: string) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: timezone,
    weekday: "short",
  }).format(new Date());
  const map: Record<string, number> = {
    Sun: 0,
    Mon: 1,
    Tue: 2,
    Wed: 3,
    Thu: 4,
    Fri: 5,
    Sat: 6,
  };
  const dow = map[parts] ?? new Date().getDay();
  return { dayOfWeek: dow, periods: getPeriodsForDay(periods, dow) };
}

export function getWeeklyHours(periods: OpeningPeriod[]) {
  const days = [1, 2, 3, 4, 5, 6, 0];
  return days.map((day) => ({
    day,
    periods: getPeriodsForDay(periods, day),
  }));
}
