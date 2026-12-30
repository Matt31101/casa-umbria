import { MenuManager } from "@/components/admin/MenuManager";
import { createClient } from "@/lib/supabase/server";
import type { MenuCategory, MenuItem, RestaurantSettings } from "@/lib/types";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Carta · Panel",
};

export default async function AdminMenuPage() {
  const supabase = await createClient();

  const [categoriesRes, itemsRes, settingsRes] = await Promise.all([
    supabase
      .from("menu_categories")
      .select("id,slug,name,description,sort_order,is_active")
      .order("sort_order", { ascending: true }),
    supabase
      .from("menu_items")
      .select(
        "id,category_id,slug,name,description,ingredients,price_cents,image_url,tags,allergens,is_available,is_featured,sort_order",
      )
      .order("sort_order", { ascending: true })
      .order("name", { ascending: true }),
    supabase.from("restaurant_settings").select("*").eq("id", 1).single(),
  ]);

  if (categoriesRes.error || itemsRes.error || settingsRes.error || !settingsRes.data) {
    return (
      <div className="rounded-[4px] border border-[#e5bfb6] bg-[#fbefec] p-6 text-sm text-[#7c2f28]">
        No se pudo cargar la carta. Recarga la página o vuelve a iniciar sesión.
      </div>
    );
  }

  return (
    <MenuManager
      initialCategories={(categoriesRes.data ?? []) as unknown as MenuCategory[]}
      initialItems={(itemsRes.data ?? []) as unknown as MenuItem[]}
      settings={settingsRes.data as RestaurantSettings}
    />
  );
}
