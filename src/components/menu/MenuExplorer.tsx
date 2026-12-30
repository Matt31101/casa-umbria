"use client";

import { useDeferredValue, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowLeftRight, ArrowUpRight, Search, SearchX, X } from "lucide-react";
import { DishModal } from "@/components/menu/DishModal";
import { TagIcon } from "@/components/ui/TagIcon";
import { FxButton } from "@/components/ui/FxButton";
import { MENU_TAGS, TAG_LABELS, TAG_SHORT_LABELS } from "@/lib/constants";
import { cn, formatPrice, pluralize } from "@/lib/utils";
import type { MenuCategory, MenuItem, MenuTag } from "@/lib/types";

interface MenuExplorerProps {
  categories: MenuCategory[];
  items: MenuItem[];
  currency: string;
  initialSlug?: string | null;
}

const EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];
const DRINK_CATEGORIES = new Set(["bebidas", "vinos", "cocteles"]);

function isDrinkCategory(category?: MenuCategory) {
  return !!category && DRINK_CATEGORIES.has(category.slug);
}

function toRoman(value: number) {
  const map: [number, string][] = [
    [1000, "M"],
    [900, "CM"],
    [500, "D"],
    [400, "CD"],
    [100, "C"],
    [90, "XC"],
    [50, "L"],
    [40, "XL"],
    [10, "X"],
    [9, "IX"],
    [5, "V"],
    [4, "IV"],
    [1, "I"],
  ];
  let n = Math.max(1, Math.floor(value));
  let out = "";
  for (const [num, symbol] of map) {
    while (n >= num) {
      out += symbol;
      n -= num;
    }
  }
  return out;
}

export function MenuExplorer({ categories, items, currency, initialSlug }: MenuExplorerProps) {
  const reduce = useReducedMotion();
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [query, setQuery] = useState("");
  const deferredQuery = useDeferredValue(query);
  const [activeTags, setActiveTags] = useState<MenuTag[]>([]);
  const [selectedItem, setSelectedItem] = useState<MenuItem | null>(
    () => items.find((item) => item.slug === initialSlug) ?? null,
  );

  const orderedCategories = useMemo(
    () =>
      [...categories]
        .filter((category) => category.is_active !== false)
        .sort((a, b) => a.sort_order - b.sort_order),
    [categories],
  );
  const categoryMap = useMemo(
    () => new Map(orderedCategories.map((category) => [category.id, category])),
    [orderedCategories],
  );
  const categoryOrder = useMemo(
    () => new Map(orderedCategories.map((category, index) => [category.id, index])),
    [orderedCategories],
  );

  const normalizedQuery = deferredQuery.trim().toLowerCase();
  const hasFilters = activeCategory !== "all" || normalizedQuery.length > 0 || activeTags.length > 0;
  const groupedView = activeCategory === "all" && !normalizedQuery && activeTags.length === 0;

  const filteredItems = useMemo(() => {
    const result = items.filter((item) => {
      if (activeCategory !== "all") {
        const category = orderedCategories.find((c) => c.slug === activeCategory);
        if (!category || item.category_id !== category.id) return false;
      }
      if (activeTags.some((tag) => !item.tags.includes(tag))) return false;
      if (normalizedQuery) {
        const haystack = [item.name, item.description, ...item.ingredients, ...item.tags]
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(normalizedQuery)) return false;
      }
      return true;
    });

    return result.sort((a, b) => {
      const orderDiff = (categoryOrder.get(a.category_id) ?? 99) - (categoryOrder.get(b.category_id) ?? 99);
      if (orderDiff !== 0) return orderDiff;
      return a.sort_order - b.sort_order;
    });
  }, [activeCategory, activeTags, items, normalizedQuery, orderedCategories, categoryOrder]);

  const grouped = useMemo(() => {
    return orderedCategories
      .map((category) => ({
        category,
        items: items
          .filter((item) => item.category_id === category.id)
          .sort((a, b) => a.sort_order - b.sort_order),
      }))
      .filter((group) => group.items.length > 0);
  }, [items, orderedCategories]);

  const allFilteredDrinks =
    filteredItems.length > 0 &&
    filteredItems.every((item) => isDrinkCategory(categoryMap.get(item.category_id)));

  function toggleTag(tag: MenuTag) {
    setActiveTags((current) =>
      current.includes(tag) ? current.filter((t) => t !== tag) : [...current, tag],
    );
  }

  function clearFilters() {
    setActiveCategory("all");
    setQuery("");
    setActiveTags([]);
  }

  // En la exportación estática (GitHub Pages) el plato inicial llega por la URL
  // después de hidratar; en la app con servidor ya viene en `initialSlug`.
  useEffect(() => {
    if (initialSlug || process.env.NEXT_PUBLIC_STATIC_BOOKING !== "1") return;
    if (typeof window === "undefined") return;
    const slug = new URLSearchParams(window.location.search).get("plato");
    if (!slug) return;
    const found = items.find((item) => item.slug === slug);
    if (!found) return;
    const timer = window.setTimeout(() => setSelectedItem(found), 0);
    return () => window.clearTimeout(timer);
  }, [initialSlug, items]);

  function syncUrl(slug: string | null) {
    if (typeof window === "undefined") return;
    const url = new URL(window.location.href);
    if (slug) url.searchParams.set("plato", slug);
    else url.searchParams.delete("plato");
    window.history.replaceState(null, "", url);
  }

  function openItem(item: MenuItem) {
    setSelectedItem(item);
    syncUrl(item.slug);
  }

  function closeItem() {
    setSelectedItem(null);
    syncUrl(null);
  }

  return (
    <>
      <div
        id="carta-explorar"
        className="relative scroll-mt-[72px] bg-[#0e0c0a] text-[#efe7db] md:scroll-mt-[84px]"
      >
        {/* Barra de filtros sticky */}
        <div className="sticky top-[72px] z-30 border-y border-[#efe7db]/10 bg-[#0e0c0a]/92 backdrop-blur-xl md:top-[84px]">
          <div className="container-x py-3.5">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between lg:gap-6">
              <div
                className="no-scrollbar -mx-1 flex flex-1 items-center gap-2 overflow-x-auto px-1 py-0.5 lg:mx-0 lg:flex-wrap lg:overflow-visible lg:px-0"
                role="group"
                aria-label="Filtrar por categoría"
              >
                <button
                  type="button"
                  onClick={() => setActiveCategory("all")}
                  aria-pressed={activeCategory === "all"}
                  className={cn(
                    "shrink-0 rounded-none border px-4 py-2 text-[0.78rem] font-medium tracking-[0.01em] transition-all duration-300",
                    activeCategory === "all"
                      ? "border-[#efe7db] bg-[#efe7db] text-[#0e0c0a] shadow-[0_10px_30px_-16px_rgba(242,236,223,0.55)]"
                      : "border-[#efe7db]/22 bg-transparent text-[#efe7db]/75 hover:border-[#efe7db]/55 hover:bg-white/[0.04] hover:text-[#efe7db]",
                  )}
                >
                  Toda la carta
                </button>
                {orderedCategories.map((category) => {
                  const count = items.filter((item) => item.category_id === category.id).length;
                  if (count === 0) return null;
                  return (
                    <button
                      key={category.id}
                      type="button"
                      onClick={() => setActiveCategory(category.slug)}
                      aria-pressed={activeCategory === category.slug}
                      className={cn(
                        "shrink-0 rounded-none border px-4 py-2 text-[0.78rem] font-medium tracking-[0.01em] transition-all duration-300",
                        activeCategory === category.slug
                          ? "border-[#efe7db] bg-[#efe7db] text-[#0e0c0a] shadow-[0_10px_30px_-16px_rgba(242,236,223,0.55)]"
                          : "border-[#efe7db]/22 bg-transparent text-[#efe7db]/75 hover:border-[#efe7db]/55 hover:bg-white/[0.04] hover:text-[#efe7db]",
                      )}
                    >
                      {category.name}
                    </button>
                  );
                })}
              </div>

              <div className="relative w-full lg:w-[300px] lg:shrink-0">
                <label htmlFor="menu-search" className="sr-only">
                  Buscar platos o ingredientes
                </label>
                <Search
                  className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#efe7db]/45"
                  aria-hidden
                />
                <input
                  id="menu-search"
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Buscar un plato o ingrediente…"
                  className="menu-search"
                  autoComplete="off"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery("")}
                    className="absolute right-2.5 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-none text-[#efe7db]/55 transition-colors hover:bg-white/10 hover:text-[#efe7db]"
                    aria-label="Borrar búsqueda"
                  >
                    <X className="h-3.5 w-3.5" aria-hidden />
                  </button>
                )}
              </div>
            </div>

            <div
              className="no-scrollbar mt-2.5 flex items-center gap-2 overflow-x-auto pb-0.5"
              role="group"
              aria-label="Filtrar por etiqueta gastronómica"
            >
              <span className="shrink-0 pr-1 text-[0.62rem] font-semibold uppercase tracking-[0.18em] text-[#efe7db]/35">
                Preferencias
              </span>
              {MENU_TAGS.filter((tag) => tag !== "gluten_free").map((tag) => {
                const active = activeTags.includes(tag);
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => toggleTag(tag)}
                    aria-pressed={active}
                    className={cn(
                      "inline-flex shrink-0 items-center gap-1.5 rounded-none border px-3 py-1.5 text-[0.7rem] font-medium transition-all duration-300",
                      active
                        ? "border-[#e2684d]/60 bg-[#e2684d]/18 text-[#efe7db]"
                        : "border-[#efe7db]/18 bg-transparent text-[#efe7db]/58 hover:border-[#efe7db]/40 hover:text-[#efe7db]",
                    )}
                  >
                    <TagIcon tag={tag} className="h-3 w-3" />
                    {TAG_SHORT_LABELS[tag]}
                  </button>
                );
              })}
              {hasFilters && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-none px-2.5 py-1.5 text-[0.7rem] font-semibold text-[#e2684d] underline decoration-[#e2684d]/50 underline-offset-4 transition-colors hover:text-[#efe7db]"
                >
                  Limpiar filtros
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="container-x pb-20 pt-11 md:pb-28 md:pt-14">
          <div className="mb-10 flex flex-wrap items-center justify-between gap-3 md:mb-12" aria-live="polite">
            <p className="text-sm text-[#efe7db]/48">
              {groupedView ? (
                <>
                  <span className="font-medium text-[#efe7db]">{items.length}</span>{" "}
                  {pluralize(items.length, "plato", "platos")} en{" "}
                  <span className="font-medium text-[#efe7db]">{grouped.length}</span>{" "}
                  {pluralize(grouped.length, "apartado", "apartados")}
                </>
              ) : (
                <>
                  <span className="font-medium text-[#efe7db]">{filteredItems.length}</span>{" "}
                  {pluralize(filteredItems.length, "plato encontrado", "platos encontrados")}
                  {activeCategory !== "all" && (
                    <>
                      {" "}
                      en{" "}
                      <span className="font-medium text-[#efe7db]">
                        {orderedCategories.find((c) => c.slug === activeCategory)?.name}
                      </span>
                    </>
                  )}
                </>
              )}
            </p>
            {!groupedView && hasFilters && (
              <button
                type="button"
                onClick={() => setActiveCategory("all")}
                className="text-xs font-semibold text-[#e2684d] underline decoration-[#e2684d]/50 underline-offset-4 transition-colors hover:text-[#efe7db]"
              >
                Ver toda la carta
              </button>
            )}
          </div>

          {groupedView ? (
            <div className="space-y-24 md:space-y-32">
              {grouped.map((group, groupIndex) => {
                const drinkGroup = isDrinkCategory(group.category);
                return (
                  <section
                    key={group.category.id}
                    id={`categoria-${group.category.slug}`}
                    className="scroll-mt-[250px] md:scroll-mt-[296px]"
                    aria-labelledby={`cat-title-${group.category.slug}`}
                  >
                    <div className="mb-9 grid gap-5 border-b border-[#efe7db]/12 pb-7 md:mb-11 md:grid-cols-12 md:items-end md:gap-6">
                      <div className="flex items-start gap-5 md:col-span-8 md:gap-7">
                        <span className="mt-2.5 shrink-0 font-display text-[1.4rem] italic leading-none text-[#e2684d] md:text-[1.7rem]">
                          {toRoman(groupIndex + 1)}.
                        </span>
                        <div>
                          <h2
                            id={`cat-title-${group.category.slug}`}
                            className="font-display text-[clamp(2.6rem,4.8vw,4.6rem)] font-normal leading-[0.92] tracking-[-0.04em] text-[#efe7db]"
                          >
                            {group.category.name}
                          </h2>
                          {group.category.description && (
                            <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#efe7db]/55">
                              {group.category.description}
                            </p>
                          )}
                        </div>
                      </div>
                      <p className="pl-10 text-[0.65rem] font-semibold uppercase tracking-[0.2em] text-[#efe7db]/38 md:col-span-4 md:pl-0 md:text-right">
                        {String(group.items.length).padStart(2, "0")}{" "}
                        {pluralize(group.items.length, "plato", "platos")}
                      </p>
                    </div>

                    {drinkGroup ? (
                      <div>
                        {group.items.map((item) => (
                          <DrinkRow
                            key={item.id}
                            item={item}
                            category={group.category}
                            currency={currency}
                            onOpen={() => openItem(item)}
                          />
                        ))}
                      </div>
                    ) : (
                      <>
                        <div
                          className={cn(
                            "no-scrollbar -mx-5 flex snap-x snap-mandatory scroll-pl-5 gap-5 overflow-x-auto px-5 pb-3 sm:mx-0 sm:grid sm:scroll-pl-0 sm:grid-cols-2 sm:gap-x-7 sm:gap-y-14 sm:overflow-visible sm:px-0 sm:pb-0",
                            group.items.length === 2 ? "lg:grid-cols-2" : "lg:grid-cols-3",
                          )}
                        >
                          {group.items.map((item, index) => (
                            <DishCard
                              key={item.id}
                              item={item}
                              category={group.category}
                              currency={currency}
                              onOpen={() => openItem(item)}
                              index={index}
                              reduce={!!reduce}
                              eager={groupIndex === 0 && index === 0}
                              className="w-[78vw] max-w-[330px] shrink-0 snap-start sm:w-auto sm:max-w-none"
                            />
                          ))}
                        </div>
                        {group.items.length > 1 && (
                          <p className="mt-5 inline-flex items-center gap-2 rounded-none border border-[#efe7db]/16 px-3.5 py-1.5 text-[0.68rem] font-medium text-[#efe7db]/50 sm:hidden">
                            <ArrowLeftRight className="h-3.5 w-3.5 text-[#e2684d]" aria-hidden />
                            Desliza para ver todos los platos
                          </p>
                        )}
                      </>
                    )}
                  </section>
                );
              })}

              <MenuReserveBanner />
            </div>
          ) : filteredItems.length === 0 ? (
            <div className="mx-auto max-w-xl rounded-none border border-[#efe7db]/12 bg-white/[0.025] px-6 py-16 text-center">
              <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-none border border-[#efe7db]/15 bg-white/[0.03] text-[#e2684d]">
                <SearchX className="h-5 w-5" aria-hidden />
              </span>
              <h2 className="mt-5 font-display text-[2rem] leading-tight tracking-[-0.02em] text-[#efe7db]">
                No hay platos con esos filtros
              </h2>
              <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-[#efe7db]/52">
                Prueba con otra categoría, busca un ingrediente diferente o elimina alguna
                preferencia para ver más opciones.
              </p>
              <button
                type="button"
                onClick={clearFilters}
                className="mt-7 inline-flex min-h-[3rem] items-center justify-center rounded-none bg-[#efe7db] px-6 text-[0.8rem] font-semibold text-[#0e0c0a] transition-colors hover:bg-white"
              >
                Limpiar filtros
              </button>
            </div>
          ) : allFilteredDrinks ? (
            <div>
              {filteredItems.map((item) => (
                <DrinkRow
                  key={item.id}
                  item={item}
                  category={categoryMap.get(item.category_id)}
                  currency={currency}
                  onOpen={() => openItem(item)}
                />
              ))}
            </div>
          ) : (
            <motion.div layout className="grid gap-x-7 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
              <AnimatePresence mode="popLayout">
                {filteredItems.map((item, index) => (
                  <DishCard
                    key={item.id}
                    item={item}
                    category={categoryMap.get(item.category_id)}
                    currency={currency}
                    onOpen={() => openItem(item)}
                    index={index}
                    reduce={!!reduce}
                    animateIn
                    eager={index === 0}
                  />
                ))}
              </AnimatePresence>
            </motion.div>
          )}
        </div>
      </div>

      <DishModal
        item={selectedItem}
        category={selectedItem ? categoryMap.get(selectedItem.category_id) : undefined}
        currency={currency}
        onClose={closeItem}
      />
    </>
  );
}

function MenuReserveBanner() {
  return (
    <div className="relative overflow-hidden bg-[#d9472b] px-6 py-9 text-[#0e0c0a] sm:px-9 sm:py-11 md:px-12 md:py-14">
      <div
        className="pointer-events-none absolute -right-20 -top-28 h-[320px] w-[320px] rounded-none border border-[#0e0c0a]/10"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute -right-6 -top-14 h-[220px] w-[220px] rounded-none border border-[#0e0c0a]/10"
        aria-hidden
      />
      <div className="relative grid gap-8 md:grid-cols-12 md:items-end">
        <div className="md:col-span-8">
          <p className="text-[0.66rem] font-semibold uppercase tracking-[0.2em] text-[#0e0c0a]/70">
            Su mesa
          </p>
          <p className="mt-4 max-w-[17ch] font-display text-[clamp(2.5rem,5vw,4.7rem)] leading-[0.94] tracking-[-0.04em] text-[#0e0c0a]">
            La mesa está puesta.{" "}
            <em className="italic text-[#0e0c0a]/60">Solo falta usted.</em>
          </p>
          <p className="mt-5 max-w-xl text-sm leading-relaxed text-[#0e0c0a]/75">
            Elija día, hora y la mesa exacta en nuestro plano interactivo. Confirmación
            inmediata, sin pagos online y sin tarjeta.
          </p>
        </div>
        <div className="md:col-span-4 md:flex md:justify-end">
          <div className="flex w-full flex-col gap-3 sm:w-auto">
            <FxButton
              href="/#reserva"
              fullWidth
              magnetPadding={18}
              magnetStrength={18}
              className="min-h-[3.25rem] bg-[#0e0c0a] px-7 text-[#efe7db] hover:bg-[#1c1713]"
            >
              Reservar una mesa
              <ArrowUpRight
                className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                aria-hidden
              />
            </FxButton>
            <span className="text-center text-[0.7rem] text-[#0e0c0a]/65 md:text-right">
              Confirmación inmediata · Sin tarjeta
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

function DishCard({
  item,
  category,
  currency,
  onOpen,
  index,
  reduce,
  animateIn = false,
  eager = false,
  className,
}: {
  item: MenuItem;
  category?: MenuCategory;
  currency: string;
  onOpen: () => void;
  index: number;
  reduce: boolean;
  animateIn?: boolean;
  eager?: boolean;
  className?: string;
}) {
  const Wrapper = animateIn ? motion.article : "article";
  const wrapperProps = animateIn
    ? {
        layout: true,
        initial: reduce ? false : { opacity: 0, y: 14 },
        animate: { opacity: 1, y: 0 },
        exit: reduce ? undefined : { opacity: 0, transition: { duration: 0.15 } },
        transition: { duration: 0.45, ease: EASE, delay: Math.min(index, 5) * 0.035 },
      }
    : {};

  return (
    <Wrapper {...wrapperProps} className={cn("group", className)}>
      <button
        type="button"
        onClick={onOpen}
        className="block w-full text-left focus-visible:outline-offset-4"
        aria-label={`Ver detalle de ${item.name}${!item.is_available ? " (agotado hoy)" : ""}`}
      >
        <div className="relative aspect-[4/3] overflow-hidden rounded-none bg-[#17130f] ring-1 ring-inset ring-white/[0.06]">
          {item.image_url ? (
            <Image
              src={item.image_url}
              alt={item.name}
              fill
              sizes="(min-width: 1024px) 31vw, (min-width: 640px) 46vw, 78vw"
              loading={eager ? "eager" : "lazy"}
              className={cn(
                "object-cover transition-transform duration-[1200ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.045]",
                !item.is_available && "grayscale-[0.6]",
              )}
            />
          ) : (
            <div className="flex h-full items-center justify-center font-display text-4xl text-[#efe7db]/20">
              {item.name.charAt(0)}
            </div>
          )}

          <div className="absolute inset-0 bg-gradient-to-t from-[#0e0c0a]/75 via-[#0e0c0a]/5 to-transparent opacity-75 transition-opacity duration-700 group-hover:opacity-95" />

          {!item.is_available && (
            <span className="absolute left-4 top-4 rounded-none border border-[#efe7db]/15 bg-[#0e0c0a]/80 px-3 py-1 text-[0.6rem] font-semibold uppercase tracking-[0.16em] text-[#efe7db] backdrop-blur-md">
              Agotado hoy
            </span>
          )}

          {item.tags.includes("chef") && item.is_available && (
            <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-none bg-[#efe7db] px-3 py-1.5 text-[0.6rem] font-semibold uppercase tracking-[0.14em] text-[#0e0c0a] shadow-[0_10px_30px_-12px_rgba(0,0,0,0.6)]">
              <TagIcon tag="chef" className="h-3 w-3 text-[#8c6a3c]" />
              Del chef
            </span>
          )}

          <span className="absolute bottom-4 right-4 flex h-10 w-10 translate-y-2 items-center justify-center rounded-none bg-[#efe7db] text-[#0e0c0a] opacity-0 transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100">
            <ArrowUpRight className="h-4.5 w-4.5" aria-hidden />
          </span>
        </div>

        <div className="mt-5 flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="text-[0.6rem] font-semibold uppercase tracking-[0.2em] text-[#e2684d]">
              {category?.name || "Carta"}
            </p>
            <h3 className="mt-2 font-display text-[1.7rem] leading-[1.08] tracking-[-0.015em] text-[#efe7db] transition-colors duration-300 group-hover:text-[#efe7db]">
              {item.name}
            </h3>
          </div>
          <p className="shrink-0 pt-5 font-display text-[1.45rem] leading-none tracking-[-0.01em] text-[#efe7db]">
            {formatPrice(item.price_cents, currency)}
          </p>
        </div>

        <p className="mt-2.5 line-clamp-2 text-[0.9rem] leading-[1.7] text-[#efe7db]/55">
          {item.description}
        </p>

        {item.tags.length > 0 && (
          <div className="mt-3.5 flex flex-wrap gap-x-3 gap-y-1.5">
            {item.tags.slice(0, 2).map((tag) => (
              <span
                key={tag}
                className="inline-flex items-center gap-1.5 text-[0.64rem] font-medium uppercase tracking-[0.12em] text-[#e2684d]/85"
              >
                <TagIcon tag={tag} className="h-3 w-3" />
                {TAG_LABELS[tag]}
              </span>
            ))}
          </div>
        )}
      </button>
    </Wrapper>
  );
}

function DrinkRow({
  item,
  category,
  currency,
  onOpen,
}: {
  item: MenuItem;
  category?: MenuCategory;
  currency: string;
  onOpen: () => void;
}) {
  return (
    <article className="group border-b border-[#efe7db]/12 first:border-t first:border-[#efe7db]/12">
      <button
        type="button"
        onClick={onOpen}
        className="grid w-full grid-cols-[56px_minmax(0,1fr)_auto] items-center gap-4 py-5 text-left focus-visible:outline-offset-4 sm:grid-cols-[72px_minmax(0,1fr)_auto] sm:gap-6 md:py-6"
        aria-label={`Ver detalle de ${item.name}${!item.is_available ? " (agotado hoy)" : ""}`}
      >
        <span className="relative block h-14 w-14 overflow-hidden rounded-none bg-[#17130f] ring-1 ring-inset ring-white/10 sm:h-[72px] sm:w-[72px]">
          {item.image_url ? (
            <Image
              src={item.image_url}
              alt={item.name}
              fill
              sizes="72px"
              loading="lazy"
              className={cn(
                "object-cover transition-transform duration-[1200ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105",
                !item.is_available && "grayscale-[0.6]",
              )}
            />
          ) : (
            <span className="flex h-full w-full items-center justify-center font-display text-2xl text-[#efe7db]/25">
              {item.name.charAt(0)}
            </span>
          )}
        </span>

        <span className="min-w-0">
          <span className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[0.6rem] font-semibold uppercase tracking-[0.18em] text-[#e2684d]">
            <span>{category?.name || "Carta"}</span>
            {item.tags.slice(0, 1).map((tag) => (
              <span key={tag} className="text-[#efe7db]/38">
                · {TAG_SHORT_LABELS[tag]}
              </span>
            ))}
            {!item.is_available && <span className="text-[#e0a69a]">· Agotado hoy</span>}
          </span>
          <span className="mt-1.5 block font-display text-[1.35rem] leading-[1.1] tracking-[-0.012em] text-[#efe7db] transition-colors duration-300 group-hover:text-[#efe7db] sm:text-[1.65rem]">
            {item.name}
          </span>
          <span className="mt-1.5 line-clamp-1 text-[0.82rem] leading-relaxed text-[#efe7db]/45">
            {item.description}
          </span>
        </span>

        <span className="flex items-center gap-3 sm:gap-5">
          <span className="font-display text-[1.3rem] leading-none tracking-[-0.01em] text-[#efe7db] sm:text-[1.55rem]">
            {formatPrice(item.price_cents, currency)}
          </span>
          <span className="hidden h-9 w-9 shrink-0 items-center justify-center rounded-none border border-[#efe7db]/16 text-[#efe7db]/55 transition-all duration-300 group-hover:border-[#e2684d] group-hover:bg-[#efe7db] group-hover:text-[#0e0c0a] sm:flex">
            <ArrowUpRight className="h-4 w-4" aria-hidden />
          </span>
        </span>
      </button>
    </article>
  );
}
