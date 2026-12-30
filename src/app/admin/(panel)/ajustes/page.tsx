import { SettingsForm } from "@/components/admin/SettingsForm";
import { createClient } from "@/lib/supabase/server";
import type { OpeningPeriod, RestaurantSettings } from "@/lib/types";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Ajustes · Panel",
};

export default async function AdminSettingsPage() {
  const supabase = await createClient();

  const [settingsRes, periodsRes, tablesRes] = await Promise.all([
    supabase.from("restaurant_settings").select("*").eq("id", 1).single(),
    supabase
      .from("opening_periods")
      .select("id,day_of_week,label,open_time,close_time,sort_order,is_active")
      .order("day_of_week", { ascending: true })
      .order("sort_order", { ascending: true }),
    supabase
      .from("restaurant_tables")
      .select("id,capacity,is_active,is_blocked")
      .order("number", { ascending: true }),
  ]);

  if (settingsRes.error || periodsRes.error || tablesRes.error || !settingsRes.data) {
    return (
      <div className="rounded-[4px] border border-[#e5bfb6] bg-[#fbefec] p-6 text-sm text-[#7c2f28]">
        No se pudo cargar la configuración. Recarga la página o vuelve a iniciar sesión.
      </div>
    );
  }

  const tables = (tablesRes.data ?? []) as { id: string; capacity: number; is_active: boolean; is_blocked: boolean }[];
  const usable = tables.filter((table) => table.is_active && !table.is_blocked);

  return (
    <SettingsForm
      settings={settingsRes.data as RestaurantSettings}
      initialPeriods={(periodsRes.data ?? []) as unknown as OpeningPeriod[]}
      tablesSummary={{
        activeTables: usable.length,
        totalSeats: usable.reduce((sum, table) => sum + table.capacity, 0),
        totalTables: tables.length,
      }}
    />
  );
}
