import type { Metadata } from "next";
import Link from "next/link";
import { ArrowDown, ArrowUpRight, ChevronRight } from "lucide-react";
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

const HERO_PILLS = [
  { label: "Vinos", href: "#categoria-vinos" },
  { label: "Cócteles", href: "#categoria-cocteles" },
];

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
      <section className="grain relative overflow-hidden bg-[#0d1411] text-[#f2ecdf]">
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage:
              "radial-gradient(ellipse at 82% 8%, rgba(197,164,109,0.16), transparent 46%), radial-gradient(ellipse at 6% 92%, rgba(102,116,90,0.16), transparent 42%)",
          }}
          aria-hidden
        />
        <div
          className="pointer-events-none absolute -right-40 top-10 h-[560px] w-[560px] rounded-full border border-[#f2ecdf]/[0.06]"
          aria-hidden
        />
        <div
          className="pointer-events-none absolute -right-16 top-32 h-[360px] w-[360px] rounded-full border border-[#c9a66f]/[0.12]"
          aria-hidden
        />
        <div
          className="pointer-events-none absolute -left-24 bottom-[-120px] h-[380px] w-[380px] rounded-full bg-[#66745a]/10 blur-3xl"
          aria-hidden
        />

        <div className="container-x relative z-10 pb-9 pt-32 md:pb-12 md:pt-40">
          <nav
            aria-label="Migas de pan"
            className="flex items-center gap-1.5 text-[0.7rem] font-medium tracking-wide text-[#f2ecdf]/45"
          >
            <Link href="/" className="transition-colors hover:text-[#f2ecdf]">
              Inicio
            </Link>
            <ChevronRight className="h-3.5 w-3.5" aria-hidden />
            <span className="text-[#f2ecdf]/80" aria-current="page">
              Carta
            </span>
          </nav>

          <div className="mt-10 grid items-end gap-10 lg:grid-cols-12 lg:gap-8">
            <div className="lg:col-span-7">
              <p className="eyebrow text-[#c9a66f]">Casa Umbría · Cocina de temporada</p>
              <h1 className="mt-5 font-display text-[clamp(4.8rem,13.5vw,11.5rem)] font-normal leading-[0.8] tracking-[-0.055em] text-[#f2ecdf]">
                La <em className="font-normal italic text-[#e8dcc4]">carta</em>
              </h1>
            </div>

            <div className="lg:col-span-5 lg:pb-1.5">
              <p className="max-w-lg text-[1.01rem] leading-[1.78] text-[#f2ecdf]/72">
                {settings.tagline} Platos pensados para compartir sin prisa, con producto de
                temporada, brasa de encina y obrador propio. Toque cualquier plato para conocer
                sus ingredientes y detalles.
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-2">
                <a
                  href="#carta-explorar"
                  className="inline-flex items-center rounded-full border border-[#f2ecdf] bg-[#f2ecdf] px-4 py-2 text-[0.78rem] font-semibold tracking-[0.01em] text-[#0d1411] transition-colors hover:bg-white"
                >
                  La carta
                </a>
                {HERO_PILLS.map((pill) => (
                  <a
                    key={pill.href}
                    href={pill.href}
                    className="inline-flex items-center rounded-full border border-[#f2ecdf]/25 px-4 py-2 text-[0.78rem] font-medium tracking-[0.01em] text-[#f2ecdf]/82 transition-colors hover:border-[#f2ecdf]/60 hover:bg-white/[0.05] hover:text-[#f2ecdf]"
                  >
                    {pill.label}
                  </a>
                ))}
                <Link
                  href="/reservar"
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#c9a66f]/50 px-4 py-2 text-[0.78rem] font-semibold tracking-[0.01em] text-[#e2c391] transition-colors hover:border-[#e2c391] hover:bg-[#c9a66f]/10"
                >
                  Reservar mesa
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
                </Link>
              </div>

              <p className="mt-6 text-[0.74rem] tracking-[0.01em] text-[#f2ecdf]/45">
                <span className="text-[#dcc198]">
                  {visibleItems.length} {pluralize(visibleItems.length, "plato", "platos")} ·{" "}
                  {activeCategories.length} {pluralize(activeCategories.length, "apartado", "apartados")}
                </span>
                <span className="mx-2 opacity-40" aria-hidden>
                  /
                </span>
                Precios IVA incluido
              </p>
            </div>
          </div>

          <div className="mt-12 flex items-end justify-between gap-4 border-t border-[#f2ecdf]/10 pt-5 md:mt-16">
            <p className="text-[0.66rem] font-semibold uppercase tracking-[0.2em] text-[#f2ecdf]/35">
              Cocina de mercado · Brasa de encina · {settings.city || "Madrid"}
            </p>
            <a
              href="#carta-explorar"
              className="hidden items-center gap-2.5 text-[0.72rem] font-medium text-[#f2ecdf]/45 transition-colors hover:text-[#f2ecdf] sm:inline-flex"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-full border border-[#f2ecdf]/15">
                <ArrowDown className="h-3.5 w-3.5" aria-hidden />
              </span>
              Desliza para explorar la carta
            </a>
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
