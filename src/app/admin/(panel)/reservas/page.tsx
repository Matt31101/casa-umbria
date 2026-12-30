import { ReservationsManager } from "@/components/admin/ReservationsManager";
import {
  ADMIN_RESERVATION_SELECT,
  ADMIN_TABLES_SELECT,
  normalizeTableOptions,
  type AdminTableQueryRow,
} from "@/lib/admin-data";
import { createClient } from "@/lib/supabase/server";
import type { AdminReservation, RestaurantSettings } from "@/lib/types";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Reservas · Panel",
};

export default async function AdminReservationsPage({
  searchParams,
}: {
  searchParams: Promise<{ nueva?: string; buscar?: string }>;
}) {
  const params = await searchParams;
  const supabase = await createClient();

  const [reservationsRes, tablesRes, settingsRes] = await Promise.all([
    supabase
      .from("reservations")
      .select(ADMIN_RESERVATION_SELECT)
      .order("reservation_date", { ascending: false })
      .order("start_time", { ascending: true })
      .limit(500),
    supabase.from("restaurant_tables").select(ADMIN_TABLES_SELECT),
    supabase.from("restaurant_settings").select("*").eq("id", 1).single(),
  ]);

  if (reservationsRes.error || settingsRes.error || !settingsRes.data) {
    return (
      <div className="rounded-[4px] border border-[#e5bfb6] bg-[#fbefec] p-6 text-sm text-[#7c2f28]">
        No se pudieron cargar las reservas. Recarga la página o vuelve a iniciar sesión.
      </div>
    );
  }

  const reservations = (reservationsRes.data ?? []) as unknown as AdminReservation[];
  const tables = normalizeTableOptions((tablesRes.data ?? []) as unknown as AdminTableQueryRow[]);
  const settings = settingsRes.data as RestaurantSettings;

  return (
    <ReservationsManager
      initialReservations={reservations}
      tables={tables}
      settings={settings}
      autoOpenNew={params.nueva === "1"}
      initialSearch={typeof params.buscar === "string" ? params.buscar : ""}
    />
  );
}
