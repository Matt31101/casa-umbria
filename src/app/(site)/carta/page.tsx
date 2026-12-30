import type { Metadata } from "next";
import { CartaHero } from "@/components/menu/CartaHero";
import { MenuExplorer } from "@/components/menu/MenuExplorer";
import { getSiteData } from "@/lib/data/public";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "La carta",
  description:
    "Descubre la carta de Casa Umbría: entradas, pescados, carnes a la brasa, pastas frescas, opciones vegetarianas, postres y una selección de vinos y cócteles de autor.",
  alternates: { canonical: "/carta" },
  openGraph: {
    title: "La carta · Casa Umbría",
    description:
      "Cocina mediterránea de temporada, brasa de encina y obrador propio. Explora todos nuestros platos.",
    url: "/carta",
    images: ["/images/menu/pichon-bresse.jpg"],
  },
};

export default async function CartaPage({
  searchParams,
}: {
  searchParams: Promise<{ plato?: string | string[] }>;
}) {
  const [{ plato }, { settings, categories, items }] = await Promise.all([
    searchParams,
    getSiteData(),
  ]);

  const activeCategoryIds = new Set(categories.filter((c) => c.is_active !== false).map((c) => c.id));
  const visibleItems = items.filter((item) => activeCategoryIds.has(item.category_id));
  const activeCategories = categories.filter(
    (c) => c.is_active !== false && visibleItems.some((item) => item.category_id === c.id),
  );
  const initialSlug = Array.isArray(plato) ? plato[0] : plato;

  return (
    <>
      <CartaHero
        settings={settings}
        itemCount={visibleItems.length}
        categoryCount={activeCategories.length}
      />
      <MenuExplorer
        categories={categories}
        items={items}
        currency={settings.currency || "EUR"}
        initialSlug={initialSlug ?? null}
      />
    </>
  );
}
