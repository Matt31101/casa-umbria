// Genera la instantanea publica de ajustes, horarios, zonas y carta para la
// exportacion estatica de GitHub Pages. Uso: npm run pages:data
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";
import { createClient } from "@supabase/supabase-js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
dotenv.config({ path: path.join(root, ".env.local"), quiet: true });

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!url || !key) {
  console.error("Faltan NEXT_PUBLIC_SUPABASE_URL o NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY en .env.local");
  process.exit(1);
}

const supabase = createClient(url, key, { auth: { persistSession: false } });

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

for (const [name, result] of [
  ["restaurant_settings", settingsRes],
  ["opening_periods", periodsRes],
  ["restaurant_areas", areasRes],
  ["menu_categories", categoriesRes],
  ["menu_items", itemsRes],
]) {
  if (result.error) {
    console.error(`Error al leer ${name}: ${result.error.message}`);
    process.exit(1);
  }
}

const snapshot = {
  generated_at: new Date().toISOString(),
  settings: settingsRes.data,
  periods: periodsRes.data ?? [],
  areas: areasRes.data ?? [],
  categories: categoriesRes.data ?? [],
  items: itemsRes.data ?? [],
};

const outDir = path.join(root, "site-pages", "data");
fs.mkdirSync(outDir, { recursive: true });
const outFile = path.join(outDir, "site-data.json");
fs.writeFileSync(outFile, `${JSON.stringify(snapshot, null, 2)}\n`, "utf8");

console.log(
  `Datos publicos actualizados: ${snapshot.items.length} platos, ${snapshot.categories.length} categorias, ${snapshot.periods.length} servicios, ${snapshot.areas.length} zonas.`,
);
