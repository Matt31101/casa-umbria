import type { Metadata } from "next";
import { CartaHero } from "@/components/menu/CartaHero";
import { MenuExplorer } from "@/components/menu/MenuExplorer";
import { siteData } from "../../lib/static-data";

export const metadata: Metadata = {
  title: "La carta",
  description:
    "Descubre la carta de Casa Umbría: entradas, pescados, carnes a la brasa, pastas frescas, opciones vegetarianas, postres y una selección de vinos y cócteles de autor.",
};

export default function CartaPage() {
  const { settings, categories, items } = siteData;
  const activeCategoryIds = new Set(
    categories.filter((category) => category.is_active !== false).map((category) => category.id),
  );
  const visibleItems = items.filter((item) => activeCategoryIds.has(item.category_id));
  const activeCategories = categories.filter(
    (category) =>
      category.is_active !== false &&
      visibleItems.some((item) => item.category_id === category.id),
  );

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
        initialSlug={null}
      />
    </>
  );
}
