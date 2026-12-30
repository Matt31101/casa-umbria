"use client";

import { useDeferredValue, useMemo, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, Search, SearchX, X } from "lucide-react";
import { DishModal } from "@/components/menu/DishModal";
import { TagIcon } from "@/components/ui/TagIcon";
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

  function openItem(item: MenuItem) {
    setSelectedItem(item);
    if (typeof window !== "undefined") {
      window.history.replaceState(null, "", `/carta?plato=${item.slug}`);
    }
  }

  function closeItem() {
    setSelectedItem(null);
    if (typeof window !== "undefined") {
      window.history.replaceState(null, "", "/carta");
    }
  }

  return (
    <>
      <div className="sticky top-[76px] z-30 border-y border-line bg-warmwhite/95 backdrop-blur-md md:top-[84px]">
        <div className="container-x py-3.5">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between lg:gap-6">
            <div
              className="no-scrollbar -mx-1 flex flex-1 items-center gap-2 overflow-x-auto px-1 py-0.5"
              role="group"
              aria-label="Filtrar por categoría"
            >
              <button
                type="button"
                onClick={() => setActiveCategory("all")}
                aria-pressed={activeCategory === "all"}
                className={cn(
                  "shrink-0 rounded-full border px-4 py-2 text-xs font-semibold tracking-[0.04em] transition-all duration-200",
                  activeCategory === "all"
                    ? "border-forest bg-forest text-cream"
                    : "border-line bg-transparent text-forest hover:border-forest/40 hover:bg-cream",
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
                      "shrink-0 rounded-full border px-4 py-2 text-xs font-semibold tracking-[0.04em] transition-all duration-200",
                      activeCategory === category.slug
                        ? "border-forest bg-forest text-cream"
                        : "border-line bg-transparent text-forest hover:border-forest/40 hover:bg-cream",
                    )}
                  >
                    {category.name}
                  </button>
                );
              })}
            </div>

            <div className="relative w-full lg:w-[290px] lg:shrink-0">
              <label htmlFor="menu-search" className="sr-only">
                Buscar platos o ingredientes
              </label>
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
                aria-hidden
              />
              <input
                id="menu-search"
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Buscar un plato o ingrediente…"
                className="field-input field-search"
                autoComplete="off"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  className="absolute right-2.5 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-muted transition-colors hover:bg-cream hover:text-forest"
                  aria-label="Borrar búsqueda"
                >
                  <X className="h-3.5 w-3.5" aria-hidden />
                </button>
              )}
            </div>
          </div>

          <div className="mt-2.5 flex items-center gap-2 overflow-x-auto pb-0.5 no-scrollbar" role="group" aria-label="Filtrar por etiqueta gastronómica">
            <span className="shrink-0 pr-1 text-[0.64rem] font-semibold uppercase tracking-[0.16em] text-muted">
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
                    "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-[0.7rem] font-semibold transition-all duration-200",
                    active
                      ? "border-gold-deep bg-[#f4ead8] text-[#5f4722]"
                      : "border-line bg-transparent text-muted hover:border-forest/30 hover:text-forest",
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
                className="inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[0.7rem] font-semibold text-forest underline decoration-gold underline-offset-4 transition-colors hover:text-gold-deep"
              >
                Limpiar filtros
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="container-x pb-24 pt-12 md:pb-32 md:pt-16">
        <div className="mb-9 flex flex-wrap items-center justify-between gap-3" aria-live="polite">
          <p className="text-sm text-muted">
            {groupedView ? (
              <>
                <span className="font-semibold text-forest">{items.length}</span>{" "}
                {pluralize(items.length, "plato", "platos")} en{" "}
                <span className="font-semibold text-forest">{grouped.length}</span>{" "}
                {pluralize(grouped.length, "apartado", "apartados")}
              </>
            ) : (
              <>
                <span className="font-semibold text-forest">{filteredItems.length}</span>{" "}
                {pluralize(filteredItems.length, "plato encontrado", "platos encontrados")}
                {activeCategory !== "all" && (
                  <>
                    {" "}
                    en{" "}
                    <span className="font-semibold text-forest">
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
              className="text-xs font-semibold text-forest underline decoration-gold underline-offset-4 hover:text-gold-deep"
            >
              Ver toda la carta
            </button>
          )}
        </div>

        {groupedView ? (
          <div className="space-y-20 md:space-y-24">
            {grouped.map((group, groupIndex) => (
              <section
                key={group.category.id}
                id={`categoria-${group.category.slug}`}
                className="scroll-mt-52"
                aria-labelledby={`cat-title-${group.category.slug}`}
              >
                <div className="mb-9 flex flex-col gap-4 border-b border-line pb-6 md:flex-row md:items-end md:justify-between">
                  <div className="flex items-start gap-5">
                    <span className="mt-2 font-display text-lg text-gold-deep">
                      {String(groupIndex + 1).padStart(2, "0")}
                    </span>
                    <div>
                      <h2
                        id={`cat-title-${group.category.slug}`}
                        className="display-md text-forest"
                      >
                        {group.category.name}
                      </h2>
                      {group.category.description && (
                        <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-muted">
                          {group.category.description}
                        </p>
                      )}
                    </div>
                  </div>
                  <p className="shrink-0 pl-10 text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-muted md:pl-0">
                    {group.items.length} {pluralize(group.items.length, "plato", "platos")}
                  </p>
                </div>

                <div className="grid gap-x-7 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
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
                    />
                  ))}
                </div>
              </section>
            ))}
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="mx-auto max-w-xl rounded-[4px] border border-dashed border-line bg-cream/50 px-6 py-16 text-center">
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-line bg-warmwhite text-gold-deep">
              <SearchX className="h-5 w-5" aria-hidden />
            </span>
            <h2 className="mt-5 font-display text-3xl text-forest">
              No hay platos con esos filtros
            </h2>
            <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-muted">
              Prueba con otra categoría, busca un ingrediente diferente o elimina alguna
              preferencia para ver más opciones.
            </p>
            <button type="button" onClick={clearFilters} className="btn btn-forest mt-7">
              Limpiar filtros
            </button>
          </div>
        ) : (
          <motion.div layout className="grid gap-x-7 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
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

      <DishModal
        item={selectedItem}
        category={selectedItem ? categoryMap.get(selectedItem.category_id) : undefined}
        currency={currency}
        onClose={closeItem}
      />
    </>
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
}: {
  item: MenuItem;
  category?: MenuCategory;
  currency: string;
  onOpen: () => void;
  index: number;
  reduce: boolean;
  animateIn?: boolean;
  eager?: boolean;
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
    <Wrapper {...wrapperProps} className="group">
      <button
        type="button"
        onClick={onOpen}
        className="block w-full text-left focus-visible:outline-offset-4"
        aria-label={`Ver detalle de ${item.name}${!item.is_available ? " (agotado hoy)" : ""}`}
      >
        <div className="relative aspect-[4/3] overflow-hidden rounded-[2px] bg-cream-dark">
          {item.image_url ? (
            <Image
              src={item.image_url}
              alt={item.name}
              fill
              sizes="(min-width: 1024px) 31vw, (min-width: 640px) 46vw, 100vw"
              loading={eager ? "eager" : "lazy"}
              className={cn(
                "object-cover transition-transform duration-[1100ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.045]",
                !item.is_available && "grayscale-[0.55]",
              )}
            />
          ) : (
            <div className="flex h-full items-center justify-center font-display text-4xl text-forest/20">
              {item.name.charAt(0)}
            </div>
          )}

          <div className="absolute inset-0 bg-gradient-to-t from-forest-deep/45 via-transparent to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />

          {!item.is_available && (
            <span className="absolute left-4 top-4 rounded-full bg-forest-deep/85 px-3 py-1 text-[0.62rem] font-semibold uppercase tracking-[0.16em] text-cream backdrop-blur-sm">
              Agotado hoy
            </span>
          )}

          {item.tags.includes("chef") && item.is_available && (
            <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-cream/92 px-3 py-1 text-[0.62rem] font-semibold uppercase tracking-[0.13em] text-forest backdrop-blur-sm">
              <TagIcon tag="chef" className="h-3 w-3 text-gold-deep" />
              Del chef
            </span>
          )}

          <span className="absolute bottom-4 right-4 flex h-10 w-10 translate-y-2 items-center justify-center rounded-full bg-cream text-forest opacity-0 shadow-soft transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
            <ArrowUpRight className="h-4.5 w-4.5" aria-hidden />
          </span>
        </div>

        <div className="mt-5 flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="text-[0.64rem] font-semibold uppercase tracking-[0.17em] text-gold-deep">
              {category?.name || "Carta"}
            </p>
            <h3 className="mt-2 font-display text-[1.6rem] leading-[1.1] text-forest transition-colors group-hover:text-forest-soft">
              {item.name}
            </h3>
          </div>
          <p className="shrink-0 pt-5 font-display text-[1.35rem] leading-none text-forest">
            {formatPrice(item.price_cents, currency)}
          </p>
        </div>

        <p className="mt-2.5 line-clamp-2 text-[0.9rem] leading-relaxed text-muted">
          {item.description}
        </p>

        {item.tags.length > 0 && (
          <div className="mt-3.5 flex flex-wrap gap-x-3 gap-y-1.5">
            {item.tags.slice(0, 2).map((tag) => (
              <span
                key={tag}
                className="inline-flex items-center gap-1.5 text-[0.66rem] font-semibold uppercase tracking-[0.1em] text-olive"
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
