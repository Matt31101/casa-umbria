import Link from "next/link";
import { ArrowDown, ArrowUpRight, ChevronRight } from "lucide-react";
import { FxButton } from "@/components/ui/FxButton";
import { FxAction } from "@/components/ui/FxAction";
import { pluralize } from "@/lib/utils";
import type { RestaurantSettings } from "@/lib/types";

const HERO_PILLS = [
  { label: "Vinos", href: "#categoria-vinos" },
  { label: "Cócteles", href: "#categoria-cocteles" },
];

interface CartaHeroProps {
  settings: Pick<RestaurantSettings, "tagline" | "city">;
  itemCount: number;
  categoryCount: number;
}

export function CartaHero({ settings, itemCount, categoryCount }: CartaHeroProps) {
  return (
    <section className="fx-swap grain relative overflow-hidden border-b border-[#efe7db]/10 bg-[#0e0c0a] text-[#efe7db]">
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            "radial-gradient(ellipse at 82% 8%, rgba(217,71,43,0.2), transparent 46%), radial-gradient(ellipse at 6% 92%, rgba(239,231,219,0.05), transparent 42%)",
        }}
        aria-hidden
      />
      <div
        className="pointer-events-none absolute -right-40 top-10 h-[560px] w-[560px] rounded-none border border-[#efe7db]/[0.06]"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute -right-16 top-32 h-[360px] w-[360px] rounded-none border border-[#e2684d]/[0.12]"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute -left-24 bottom-[-120px] h-[380px] w-[380px] rounded-none bg-[#d9472b]/10 blur-3xl"
        aria-hidden
      />

      <div className="container-x relative z-10 pb-9 pt-32 md:pb-12 md:pt-40">
        <nav
          aria-label="Migas de pan"
          className="flex items-center gap-1.5 text-[0.7rem] font-medium tracking-wide text-[#efe7db]/45"
        >
          <Link href="/" className="transition-colors hover:text-[#efe7db]">
            Inicio
          </Link>
          <ChevronRight className="h-3.5 w-3.5" aria-hidden />
          <span className="text-[#efe7db]/80" aria-current="page">
            Carta
          </span>
        </nav>

        <div className="mt-10 grid items-end gap-10 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-7">
            <p className="eyebrow text-[#e2684d]">Casa Umbría · Cocina de temporada</p>
            <h1 className="mt-5 font-display text-[clamp(4.8rem,13.5vw,11.5rem)] font-normal leading-[0.8] tracking-[-0.055em] text-[#efe7db]">
              La <em className="font-normal italic text-[#efe7db]">carta</em>
            </h1>
          </div>

          <div className="lg:col-span-5 lg:pb-1.5">
            <p className="max-w-lg text-[1.01rem] leading-[1.78] text-[#efe7db]/72">
              {settings.tagline} Platos pensados para compartir sin prisa, con producto de
              temporada, brasa de encina y obrador propio. Toque cualquier plato para conocer
              sus ingredientes y detalles.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-2">
              <FxButton
                href="#carta-explorar"
                effect="shine"
                shineBase="#0e0c0a"
                shineColor="#d9472b"
                className="border border-[#efe7db] bg-[#efe7db] px-4 py-2 text-[0.78rem] font-semibold normal-case tracking-[0.01em] text-[#0e0c0a] hover:bg-white"
              >
                La carta
              </FxButton>
              {HERO_PILLS.map((pill, index) => (
                <FxAction
                  key={pill.href}
                  as="a"
                  href={pill.href}
                  effect={index % 2 === 0 ? "glare" : "sheen"}
                  className="inline-flex items-center rounded-none border border-[#efe7db]/25 px-4 py-2 text-[0.78rem] font-medium tracking-[0.01em] text-[#efe7db]/82 transition-colors hover:border-[#efe7db]/60 hover:bg-white/[0.05] hover:text-[#efe7db]"
                >
                  {pill.label}
                </FxAction>
              ))}
              <FxButton
                href="/reservar"
                effect="twin"
                className="border border-[#e2684d]/50 px-4 py-2 text-[0.78rem] font-semibold normal-case tracking-[0.01em] text-[#e2684d] hover:border-[#e2684d] hover:bg-[#e2684d]/10"
              >
                Reservar mesa
                <ArrowUpRight
                  className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  aria-hidden
                />
              </FxButton>
            </div>

            <p className="mt-6 text-[0.74rem] tracking-[0.01em] text-[#efe7db]/45">
              <span className="text-[#e2684d]">
                {itemCount} {pluralize(itemCount, "plato", "platos")} ·{" "}
                {categoryCount} {pluralize(categoryCount, "apartado", "apartados")}
              </span>
              <span className="mx-2 opacity-40" aria-hidden>
                /
              </span>
              Precios IVA incluido
            </p>
          </div>
        </div>

        <div className="mt-12 flex items-end justify-between gap-4 border-t border-[#efe7db]/10 pt-5 md:mt-16">
          <p className="text-[0.66rem] font-semibold uppercase tracking-[0.2em] text-[#efe7db]/35">
            Cocina de mercado · Brasa de encina · {settings.city || "Madrid"}
          </p>
          <a
            href="#carta-explorar"
            className="hidden items-center gap-2.5 text-[0.72rem] font-medium text-[#efe7db]/45 transition-colors hover:text-[#efe7db] sm:inline-flex"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-none border border-[#efe7db]/15">
              <ArrowDown className="h-3.5 w-3.5" aria-hidden />
            </span>
            Desliza para explorar la carta
          </a>
        </div>
      </div>
    </section>
  );
}
