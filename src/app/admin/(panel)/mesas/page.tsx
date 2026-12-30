import { TablesEditor } from "@/components/admin/TablesEditor";
import { createClient } from "@/lib/supabase/server";
import type {
  RestaurantArea,
  RestaurantSettings,
  RestaurantTable,
  TableBlock,
} from "@/lib/types";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Mesas y plano · Panel",
};

export default async function AdminTablesPage() {
  const supabase = await createClient();

  const [tablesRes, areasRes, blocksRes, settingsRes] = await Promise.all([
    supabase
      .from("restaurant_tables")
      .select(
        "id,code,number,shape,capacity,area_id,location_label,features,x,y,width,height,rotation,is_active,is_blocked,blocked_reason,sort_order,created_at,updated_at",
      )
      .order("sort_order", { ascending: true })
      .order("number", { ascending: true }),
    supabase
      .from("restaurant_areas")
      .select("id,code,name,description,features,x,y,width,height,sort_order,is_active")
      .order("sort_order", { ascending: true }),
    supabase
      .from("table_blocks")
      .select("id,table_id,block_date,start_time,end_time,reason,created_at")
      .order("block_date", { ascending: true })
      .order("start_time", { ascending: true }),
    supabase.from("restaurant_settings").select("*").eq("id", 1).single(),
  ]);

  if (tablesRes.error || areasRes.error || settingsRes.error || !settingsRes.data) {
    return (
      <div className="rounded-[4px] border border-[#e5bfb6] bg-[#fbefec] p-6 text-sm text-[#7c2f28]">
        No se pudo cargar el plano del restaurante. Recarga la página o vuelve a iniciar sesión.
      </div>
    );
  }

  return (
    <TablesEditor
      initialTables={(tablesRes.data ?? []) as unknown as RestaurantTable[]}
      areas={(areasRes.data ?? []) as unknown as RestaurantArea[]}
      initialBlocks={(blocksRes.data ?? []) as unknown as TableBlock[]}
      settings={settingsRes.data as RestaurantSettings}
    />
  );
}
