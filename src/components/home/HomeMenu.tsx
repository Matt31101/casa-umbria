"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { FxButton } from "@/components/ui/FxButton";
import { TAG_LABELS } from "@/lib/constants";
import { formatPrice, pluralize } from "@/lib/utils";
import type { MenuCategory, MenuItem } from "@/lib/types";

interface HomeMenuProps {
  categories: MenuCategory[];
  items: MenuItem[];
  currency: string;
}

const EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

export function HomeMenu({ categories, items, currency }: HomeMenuProps) {
  const reduce = useReducedMotion();
  const groups = useMemo(() => {
    const ordered = [...categories]
      .filter((category) => category.is_active !== false)
      .sort((a, b) => a.sort_order - b.sort_order);
    return ordered
      .map((category) => ({
        category,
        items: items
          .filter((item) => item.category_id === category.id)
          .sort((a, b) => a.sort_order - b.sort_order || a.name.localeCompare(b.name)),
      }))
      .filter((group) => group.items.length > 0);
  }, [categories, items]);

  const [activeSlug, setActiveSlug] = useState<string>(
    () =>
      groups.find((group) => group.category.slug === "pescados")?.category.slug ??
      groups[0]?.category.slug ??
      "",
  );
  const activeGroup = groups.find((group) => group.category.slug === activeSlug) ?? groups[0];

  if (!activeGroup) return null;

  const previewDish =
    activeGroup.items.find((item) => item.is_featured && item.image_url) ??
    activeGroup.items.find((item) => item.image_url);

  return (
    <section
      id="carta"
      className="relative scroll-mt-[72px] md:scroll-mt-[84px] overflow-hidden border-t border-[#efe7db]/10 bg-[#0e0c0a] py-20 text-[#efe7db] md:py-28"
    >
      <div className="container-x">
        <div className="flex items-center justify-between gap-4 border-b border-[#efe7db]/10 pb-4 text-[0.62rem] font-semibold uppercase tracking-[0.22em] text-[#efe7db]/45">
          <span className="whitespace-nowrap">02 — La carta</span>
          <span className="hidden text-right text-[#efe7db]/38 sm:block">
            Selección de temporada
          </span>
        </div>

        <div className="mt-12 grid items-end gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <h2 className="font-display text-[clamp(3.6rem,7.8vw,7.2rem)] font-normal leading-[0.86] tracking-[-0.05em] text-[#efe7db]">
              La carta<span className="text-[#d9472b]">.</span>
            </h2>
          </div>
          <div className="lg:col-span-4 lg:col-start-9">
            <p className="text-[0.95rem] leading-[1.75] text-[#efe7db]/60">
              Producto de temporada, brasa de encina y obrador propio. Abra cualquier plato para
              consultar sus ingredientes, alérgenos declarados y disponibilidad.
            </p>
            <div className="mt-5">
              <FxButton
                href="/carta"
                magnetPadding={14}
                magnetStrength={15}
                className="border border-[#efe7db]/30 px-5 py-3 text-[#efe7db] hover:border-[#d9472b] hover:bg-[#d9472b] hover:text-[#fff7ef]"
              >
                Ver la carta completa
                <ArrowUpRight
                  className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  aria-hidden
                />
              </FxButton>
            </div>
          </div>
        </div>

        <div
          className="no-scrollbar mt-12 flex gap-7 overflow-x-auto border-b border-[#efe7db]/10"
          role="tablist"
          aria-label="Categorías de la carta"
        >
          {groups.map((group) => {
            const active = group.category.slug === activeGroup.category.slug;
            return (
              <button
                key={group.category.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveSlug(group.category.slug)}
                className={`relative -mb-px shrink-0 pb-4 text-[0.95rem] font-medium transition-colors duration-300 ${
                  active ? "text-[#efe7db]" : "text-[#efe7db]/45 hover:text-[#efe7db]/85"
                }`}
              >
                {group.category.name}
                <span className="ml-1.5 align-super text-[0.58rem] font-semibold tabular-nums text-[#efe7db]/40">
                  {group.items.length}
                </span>
                {active && (
                  <motion.span
                    layoutId="home-menu-active-tab"
                    className="absolute inset-x-0 bottom-0 h-[2px] bg-[#d9472b]"
                    transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 420, damping: 36 }}
                  />
                )}
              </button>
            );
          })}
        </div>

        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={activeGroup.category.id}
            initial={reduce ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? undefined : { opacity: 0, y: -8 }}
            transition={{ duration: reduce ? 0 : 0.32, ease: EASE }}
            className="mt-10 grid gap-10 lg:grid-cols-12 lg:gap-12"
          >
            <div className="lg:col-span-4">
            <h3 className="font-display text-[clamp(2.7rem,4.2vw,3.8rem)] font-normal leading-[0.92] tracking-[-0.04em] text-[#efe7db]">
              {activeGroup.category.name}
            </h3>
            <p className="mt-3 text-[0.64rem] font-semibold uppercase tracking-[0.2em] text-[#e2684d]">
              {activeGroup.items.length}{" "}
              {pluralize(activeGroup.items.length, "plato", "platos")} · Precios IVA incluido
            </p>
            {activeGroup.category.description && (
              <p className="mt-4 max-w-sm text-[0.92rem] leading-[1.75] text-[#efe7db]/60">
                {activeGroup.category.description}
              </p>
            )}

            {previewDish?.image_url && (
              <Link
                href={`/carta?plato=${previewDish.slug}`}
                className="group mt-8 block"
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-[#17130f]">
                  <Image
                    src={previewDish.image_url}
                    alt={previewDish.name}
                    fill
                    sizes="(min-width: 1024px) 30vw, 100vw"
                    className="object-cover transition-transform duration-[1100ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0e0c0a]/55 via-transparent to-transparent" />
                </div>
                <div className="mt-3 flex items-baseline justify-between gap-4 text-[0.72rem] text-[#efe7db]/55">
                  <span>{previewDish.name}</span>
                  <span className="shrink-0 font-semibold text-[#efe7db]">
                    {formatPrice(previewDish.price_cents, currency)}
                  </span>
                </div>
              </Link>
            )}
          </div>

          <div className="lg:col-span-8">
            <div className="grid gap-x-10 md:grid-cols-2">
              {activeGroup.items.map((item) => (
                <Link
                  key={item.id}
                  href={`/carta?plato=${item.slug}`}
                  className="group border-b border-[#efe7db]/10 py-5 first:pt-0 md:[&:nth-child(2)]:pt-0"
                >
                  <div className="flex items-baseline gap-2">
                    <span className="text-[1.02rem] font-medium leading-snug text-[#efe7db] transition-colors group-hover:text-[#e2684d]">
                      {item.name}
                    </span>
                    {item.tags.includes("chef") && (
                      <span className="shrink-0 text-[0.55rem] font-semibold uppercase tracking-[0.16em] text-[#e2684d]">
                        Del chef
                      </span>
                    )}
                    {!item.is_available && (
                      <span className="shrink-0 text-[0.55rem] font-semibold uppercase tracking-[0.16em] text-[#efe7db]/40">
                        Agotado hoy
                      </span>
                    )}
                    <span
                      className="mx-1 hidden h-px flex-1 translate-y-[-2px] border-b border-dotted border-[#efe7db]/25 sm:block"
                      aria-hidden
                    />
                    <span className="ml-auto shrink-0 font-display text-[1.18rem] leading-none text-[#efe7db] sm:ml-0">
                      {formatPrice(item.price_cents, currency)}
                    </span>
                  </div>
                  <p className="mt-2 line-clamp-2 text-[0.82rem] leading-[1.65] text-[#a39a8d]">
                    {item.description}
                  </p>
                  {item.tags.length > 0 && (
                    <p className="mt-2 text-[0.56rem] font-semibold uppercase tracking-[0.16em] text-[#efe7db]/35">
                      {item.tags.map((tag) => TAG_LABELS[tag]).join(" · ")}
                    </p>
                  )}
                </Link>
              ))}
            </div>

            <div className="mt-8 flex flex-col gap-3 text-[0.7rem] text-[#efe7db]/40 sm:flex-row sm:items-center sm:justify-between">
              <span>Seleccione un plato para ver su ficha completa.</span>
              <Link
                href="/carta"
                className="group inline-flex items-center gap-2 font-semibold uppercase tracking-[0.18em] text-[#efe7db]/70 transition-colors hover:text-[#e2684d]"
              >
                Explorar la carta completa
                <ArrowUpRight
                  className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  aria-hidden
                />
              </Link>
            </div>
          </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}
