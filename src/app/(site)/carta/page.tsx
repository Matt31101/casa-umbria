import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { MenuExplorer } from "@/components/menu/MenuExplorer";
import { getSiteData } from "@/lib/data/public";
import { pluralize } from "@/lib/utils";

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
      <section className="relative overflow-hidden bg-forest pb-14 pt-32 text-cream md:pb-18 md:pt-40">
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              "radial-gradient(circle at 82% 18%, #C5A46D 0, transparent 34%), radial-gradient(circle at 10% 90%, #66745A 0, transparent 38%)",
          }}
          aria-hidden
        />
        <div
          className="pointer-events-none absolute -right-28 top-14 h-[420px] w-[420px] rounded-full border border-cream/[0.07]"
          aria-hidden
        />
        <div className="container-x relative z-10">
          <nav aria-label="Migas de pan" className="flex items-center gap-1.5 text-[0.7rem] font-medium tracking-wide text-cream/50">
            <Link href="/" className="transition-colors hover:text-cream">
              Inicio
            </Link>
            <ChevronRight className="h-3.5 w-3.5" aria-hidden />
            <span className="text-cream/85" aria-current="page">
              Carta
            </span>
          </nav>

          <div className="mt-10 grid items-end gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <p className="eyebrow text-gold">Nuestra cocina</p>
              <h1 className="mt-4 font-display text-[clamp(3.6rem,8vw,6.8rem)] leading-[0.9] tracking-[-0.035em] text-cream">
                La carta
              </h1>
            </div>
            <div className="lg:col-span-5">
              <p className="max-w-md text-[0.98rem] leading-relaxed text-cream/70">
                {settings.tagline} Platos pensados para compartir sin prisa, con producto
                de temporada, brasa de encina y obrador propio. Toca cualquier plato para
                conocer sus ingredientes y detalles.
              </p>
              <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-[0.7rem] font-semibold uppercase tracking-[0.15em] text-cream/50">
                <span>
                  <span className="text-gold-soft">{visibleItems.length}</span>{" "}
                  {pluralize(visibleItems.length, "plato", "platos")}
                </span>
                <span className="h-1 w-1 rounded-full bg-gold/60" aria-hidden />
                <span>
                  <span className="text-gold-soft">{activeCategories.length}</span>{" "}
                  {pluralize(activeCategories.length, "apartado", "apartados")}
                </span>
                <span className="h-1 w-1 rounded-full bg-gold/60" aria-hidden />
                <span>Precios IVA incluido</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <MenuExplorer
        categories={categories}
        items={items}
        currency={settings.currency || "EUR"}
        initialSlug={initialSlug ?? null}
      />
    </>
  );
}
