"use client";

import { useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  BookOpen,
  FolderPlus,
  ImagePlus,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { Modal } from "@/components/ui/Modal";
import { Spinner } from "@/components/ui/Spinner";
import { Switch } from "@/components/ui/Switch";
import { TagIcon, tagChipClass } from "@/components/ui/TagIcon";
import { MENU_IMAGE_BUCKET, MENU_TAGS, TAG_LABELS } from "@/lib/constants";
import { createClient } from "@/lib/supabase/client";
import type { MenuCategory, MenuItem, MenuTag, RestaurantSettings } from "@/lib/types";
import {
  cn,
  formatCentsForInput,
  formatPrice,
  parsePriceToCents,
  pluralize,
  slugify,
  splitList,
} from "@/lib/utils";

interface MenuManagerProps {
  initialCategories: MenuCategory[];
  initialItems: MenuItem[];
  settings: RestaurantSettings;
}

interface DishFormState {
  name: string;
  slug: string;
  categoryId: string;
  description: string;
  ingredients: string;
  price: string;
  tags: MenuTag[];
  allergens: string;
  imageUrl: string;
  available: boolean;
  featured: boolean;
  sortOrder: number;
}

interface CategoryFormState {
  name: string;
  slug: string;
  description: string;
  sortOrder: number;
  active: boolean;
}

const CATEGORY_SELECT = "id,slug,name,description,sort_order,is_active";
const ITEM_SELECT =
  "id,category_id,slug,name,description,ingredients,price_cents,image_url,tags,allergens,is_available,is_featured,sort_order";

export function MenuManager({ initialCategories, initialItems, settings }: MenuManagerProps) {
  const [categories, setCategories] = useState<MenuCategory[]>(initialCategories);
  const [items, setItems] = useState<MenuItem[]>(initialItems);
  const [tab, setTab] = useState<"items" | "categories">("items");
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [availabilityFilter, setAvailabilityFilter] = useState<"all" | "available" | "unavailable">("all");
  const [refreshing, setRefreshing] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [confirmDeleteDishId, setConfirmDeleteDishId] = useState<string | null>(null);
  const [confirmDeleteCategoryId, setConfirmDeleteCategoryId] = useState<string | null>(null);

  // Modal de plato
  const [dishModalOpen, setDishModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);
  const [dishForm, setDishForm] = useState<DishFormState | null>(null);
  const [slugTouched, setSlugTouched] = useState(false);
  const [savingDish, setSavingDish] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [dishError, setDishError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Modal de categoría
  const [categoryModalOpen, setCategoryModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<MenuCategory | null>(null);
  const [categoryForm, setCategoryForm] = useState<CategoryFormState | null>(null);
  const [categorySlugTouched, setCategorySlugTouched] = useState(false);
  const [savingCategory, setSavingCategory] = useState(false);
  const [categoryError, setCategoryError] = useState<string | null>(null);

  const orderedCategories = useMemo(
    () => [...categories].sort((a, b) => a.sort_order - b.sort_order || a.name.localeCompare(b.name)),
    [categories],
  );
  const categoryMap = useMemo(() => new Map(categories.map((c) => [c.id, c])), [categories]);
  const categoryOrder = useMemo(
    () => new Map(orderedCategories.map((c, index) => [c.id, index])),
    [orderedCategories],
  );

  const filteredItems = useMemo(() => {
    const query = search.trim().toLowerCase();
    return items
      .filter((item) => {
        if (categoryFilter !== "all" && item.category_id !== categoryFilter) return false;
        if (availabilityFilter === "available" && !item.is_available) return false;
        if (availabilityFilter === "unavailable" && item.is_available) return false;
        if (query) {
          const haystack = [item.name, item.description, item.slug, ...item.ingredients, ...item.tags]
            .join(" ")
            .toLowerCase();
          if (!haystack.includes(query)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        const order = (categoryOrder.get(a.category_id) ?? 99) - (categoryOrder.get(b.category_id) ?? 99);
        if (order !== 0) return order;
        if (a.sort_order !== b.sort_order) return a.sort_order - b.sort_order;
        return a.name.localeCompare(b.name, "es");
      });
  }, [items, search, categoryFilter, availabilityFilter, categoryOrder]);

  const unavailableCount = items.filter((item) => !item.is_available).length;
  const featuredCount = items.filter((item) => item.is_featured).length;

  async function refreshAll() {
    setRefreshing(true);
    setLoadError(null);
    try {
      const supabase = createClient();
      const [catRes, itemRes] = await Promise.all([
        supabase.from("menu_categories").select(CATEGORY_SELECT).order("sort_order", { ascending: true }),
        supabase
          .from("menu_items")
          .select(ITEM_SELECT)
          .order("sort_order", { ascending: true })
          .order("name", { ascending: true }),
      ]);
      if (catRes.error || itemRes.error) {
        setLoadError("No se pudo actualizar la carta. Inténtalo de nuevo.");
        return false;
      }
      setCategories((catRes.data ?? []) as unknown as MenuCategory[]);
      setItems((itemRes.data ?? []) as unknown as MenuItem[]);
      return true;
    } catch {
      setLoadError("No se pudo actualizar la carta. Revisa tu conexión.");
      return false;
    } finally {
      setRefreshing(false);
    }
  }

  /* ------------------------------ Disponibilidad ----------------------------- */

  async function toggleAvailability(item: MenuItem, next: boolean) {
    setTogglingId(item.id);
    const previous = items;
    setItems((current) =>
      current.map((row) => (row.id === item.id ? { ...row, is_available: next } : row)),
    );
    const supabase = createClient();
    const { error } = await supabase
      .from("menu_items")
      .update({ is_available: next })
      .eq("id", item.id);
    setTogglingId(null);
    if (error) {
      setItems(previous);
      toast.error("No se pudo cambiar la disponibilidad del plato.");
      return;
    }
    toast.success(next ? `«${item.name}» ya está disponible.` : `«${item.name}» marcado como agotado.`);
  }

  /* --------------------------------- Platos --------------------------------- */

  function openCreateDish() {
    const firstCategory = orderedCategories.find((c) => c.is_active) ?? orderedCategories[0];
    if (!firstCategory) {
      toast.error("Crea primero una categoría para poder añadir platos.");
      return;
    }
    setEditingItem(null);
    setDishForm({
      name: "",
      slug: "",
      categoryId: firstCategory.id,
      description: "",
      ingredients: "",
      price: "",
      tags: [],
      allergens: "",
      imageUrl: "",
      available: true,
      featured: false,
      sortOrder: items.filter((i) => i.category_id === firstCategory.id).length + 1,
    });
    setSlugTouched(false);
    setDishError(null);
    setDishModalOpen(true);
  }

  function openEditDish(item: MenuItem) {
    setEditingItem(item);
    setDishForm({
      name: item.name,
      slug: item.slug,
      categoryId: item.category_id,
      description: item.description,
      ingredients: item.ingredients.join(", "),
      price: formatCentsForInput(item.price_cents),
      tags: [...item.tags],
      allergens: item.allergens.join(", "),
      imageUrl: item.image_url ?? "",
      available: item.is_available,
      featured: item.is_featured,
      sortOrder: item.sort_order,
    });
    setSlugTouched(true);
    setDishError(null);
    setDishModalOpen(true);
  }

  function patchDish(patch: Partial<DishFormState>) {
    setDishForm((previous) => (previous ? { ...previous, ...patch } : previous));
  }

  function toggleDishTag(tag: MenuTag) {
    if (!dishForm) return;
    const has = dishForm.tags.includes(tag);
    patchDish({ tags: has ? dishForm.tags.filter((t) => t !== tag) : [...dishForm.tags, tag] });
  }

  async function handleImageUpload(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file || !dishForm) return;
    setDishError(null);

    const allowed = ["image/jpeg", "image/png", "image/webp", "image/avif"];
    if (!allowed.includes(file.type)) {
      setDishError("Formato no admitido. Sube una imagen JPG, PNG, WEBP o AVIF.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setDishError("La imagen supera los 5 MB permitidos. Prueba con una versión más ligera.");
      return;
    }

    setUploading(true);
    try {
      const supabase = createClient();
      const extension = file.type === "image/jpeg" ? "jpg" : file.type.split("/")[1];
      const path = `dishes/${crypto.randomUUID()}.${extension}`;
      const { error } = await supabase.storage
        .from(MENU_IMAGE_BUCKET)
        .upload(path, file, { cacheControl: "3600", upsert: false, contentType: file.type });
      if (error) {
        setDishError(`No se pudo subir la imagen: ${error.message}`);
        return;
      }
      const { data } = supabase.storage.from(MENU_IMAGE_BUCKET).getPublicUrl(path);
      patchDish({ imageUrl: data.publicUrl });
      toast.success("Fotografía subida correctamente.");
    } catch {
      setDishError("No se pudo subir la imagen. Inténtalo de nuevo.");
    } finally {
      setUploading(false);
    }
  }

  async function saveDish(event: React.FormEvent) {
    event.preventDefault();
    if (!dishForm) return;
    setDishError(null);

    const name = dishForm.name.trim();
    const slug = (dishForm.slug.trim() || slugify(name)).toLowerCase();
    const description = dishForm.description.trim();
    const priceCents = parsePriceToCents(dishForm.price);

    if (name.length < 2) {
      setDishError("El nombre del plato debe tener al menos 2 caracteres.");
      return;
    }
    if (!/^[a-z0-9-]{2,80}$/.test(slug)) {
      setDishError("La URL amigable solo puede contener letras minúsculas, números y guiones (2–80 caracteres).");
      return;
    }
    if (!dishForm.categoryId || !categoryMap.has(dishForm.categoryId)) {
      setDishError("Selecciona una categoría válida.");
      return;
    }
    if (description.length < 5) {
      setDishError("Añade una descripción breve del plato (mínimo 5 caracteres).");
      return;
    }
    if (priceCents === null) {
      setDishError("Introduce un precio válido, por ejemplo 24,50.");
      return;
    }
    if (!dishForm.imageUrl) {
      setDishError("Sube una fotografía del plato. Es obligatoria para aparecer en la carta.");
      return;
    }

    const payload = {
      category_id: dishForm.categoryId,
      slug,
      name,
      description,
      ingredients: splitList(dishForm.ingredients),
      price_cents: priceCents,
      image_url: dishForm.imageUrl,
      tags: dishForm.tags,
      allergens: splitList(dishForm.allergens),
      is_available: dishForm.available,
      is_featured: dishForm.featured,
      sort_order: Number.isFinite(dishForm.sortOrder) ? Math.max(0, Math.round(dishForm.sortOrder)) : 0,
    };

    setSavingDish(true);
    try {
      const supabase = createClient();
      const { error } = editingItem
        ? await supabase.from("menu_items").update(payload).eq("id", editingItem.id)
        : await supabase.from("menu_items").insert(payload);
      if (error) {
        setDishError(
          error.message.includes("duplicate key")
            ? "Ya existe un plato con esa URL amigable. Cambia el slug para que sea único."
            : `No se pudo guardar el plato: ${error.message}`,
        );
        return;
      }
      const ok = await refreshAll();
      if (ok) {
        toast.success(editingItem ? "Plato actualizado." : "Plato añadido a la carta.");
        setDishModalOpen(false);
      }
    } catch {
      setDishError("No se pudo guardar el plato. Inténtalo de nuevo.");
    } finally {
      setSavingDish(false);
    }
  }

  async function deleteDish(item: MenuItem) {
    setConfirmDeleteDishId(null);
    const supabase = createClient();
    const { error } = await supabase.from("menu_items").delete().eq("id", item.id);
    if (error) {
      toast.error("No se pudo eliminar el plato. Inténtalo de nuevo.");
      return;
    }
    toast.success(`«${item.name}» eliminado de la carta.`);
    await refreshAll();
  }

  /* ------------------------------- Categorías ------------------------------- */

  function openCreateCategory() {
    setEditingCategory(null);
    setCategoryForm({
      name: "",
      slug: "",
      description: "",
      sortOrder: orderedCategories.reduce((max, c) => Math.max(max, c.sort_order), 0) + 1,
      active: true,
    });
    setCategorySlugTouched(false);
    setCategoryError(null);
    setCategoryModalOpen(true);
  }

  function openEditCategory(category: MenuCategory) {
    setEditingCategory(category);
    setCategoryForm({
      name: category.name,
      slug: category.slug,
      description: category.description ?? "",
      sortOrder: category.sort_order,
      active: category.is_active,
    });
    setCategorySlugTouched(true);
    setCategoryError(null);
    setCategoryModalOpen(true);
  }

  function patchCategory(patch: Partial<CategoryFormState>) {
    setCategoryForm((previous) => (previous ? { ...previous, ...patch } : previous));
  }

  async function saveCategory(event: React.FormEvent) {
    event.preventDefault();
    if (!categoryForm) return;
    setCategoryError(null);
    const name = categoryForm.name.trim();
    const slug = (categoryForm.slug.trim() || slugify(name)).toLowerCase();
    if (name.length < 2) {
      setCategoryError("El nombre de la categoría debe tener al menos 2 caracteres.");
      return;
    }
    if (!/^[a-z0-9-]{2,40}$/.test(slug)) {
      setCategoryError("La URL amigable solo puede contener letras minúsculas, números y guiones (2–40).");
      return;
    }
    const payload = {
      name,
      slug,
      description: categoryForm.description.trim() || null,
      sort_order: Number.isFinite(categoryForm.sortOrder) ? Math.max(0, Math.round(categoryForm.sortOrder)) : 0,
      is_active: categoryForm.active,
    };
    setSavingCategory(true);
    try {
      const supabase = createClient();
      const { error } = editingCategory
        ? await supabase.from("menu_categories").update(payload).eq("id", editingCategory.id)
        : await supabase.from("menu_categories").insert(payload);
      if (error) {
        setCategoryError(
          error.message.includes("duplicate key")
            ? "Ya existe una categoría con esa URL amigable. Prueba con otro slug."
            : `No se pudo guardar la categoría: ${error.message}`,
        );
        return;
      }
      const ok = await refreshAll();
      if (ok) {
        toast.success(editingCategory ? "Categoría actualizada." : "Categoría creada.");
        setCategoryModalOpen(false);
      }
    } catch {
      setCategoryError("No se pudo guardar la categoría. Inténtalo de nuevo.");
    } finally {
      setSavingCategory(false);
    }
  }

  async function toggleCategoryActive(category: MenuCategory, next: boolean) {
    setTogglingId(category.id);
    const previous = categories;
    setCategories((current) =>
      current.map((row) => (row.id === category.id ? { ...row, is_active: next } : row)),
    );
    const supabase = createClient();
    const { error } = await supabase
      .from("menu_categories")
      .update({ is_active: next })
      .eq("id", category.id);
    setTogglingId(null);
    if (error) {
      setCategories(previous);
      toast.error("No se pudo cambiar el estado de la categoría.");
      return;
    }
    toast.success(next ? `Categoría «${category.name}» visible en la carta.` : `Categoría «${category.name}» ocultada.`);
  }

  async function deleteCategory(category: MenuCategory) {
    setConfirmDeleteCategoryId(null);
    const count = items.filter((item) => item.category_id === category.id).length;
    if (count > 0) {
      toast.error(
        `La categoría «${category.name}» tiene ${count} ${pluralize(count, "plato", "platos")}. Muévelos o elimínalos antes de borrarla.`,
      );
      return;
    }
    const supabase = createClient();
    const { error } = await supabase.from("menu_categories").delete().eq("id", category.id);
    if (error) {
      toast.error("No se pudo eliminar la categoría. Comprueba que no tenga platos asociados.");
      return;
    }
    toast.success(`Categoría «${category.name}» eliminada.`);
    await refreshAll();
  }

  const hasItemFilters = !!search.trim() || categoryFilter !== "all" || availabilityFilter !== "all";

  /* --------------------------------- Render --------------------------------- */

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="eyebrow text-gold-deep">Gastronomía</p>
          <h1 className="mt-2 font-display text-[2.4rem] leading-none text-forest sm:text-[3rem]">
            La carta
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted">
            Gestiona platos, precios, fotografías, etiquetas y disponibilidad. Los platos marcados
            como agotados siguen visibles en la carta, pero no se pueden pedir.
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-muted">
            <span>
              <strong className="font-semibold text-forest">{items.length}</strong>{" "}
              {pluralize(items.length, "plato", "platos")}
            </span>
            <span>
              <strong className="font-semibold text-forest">{orderedCategories.length}</strong>{" "}
              {pluralize(orderedCategories.length, "categoría", "categorías")}
            </span>
            <span>
              <strong className="font-semibold text-forest">{unavailableCount}</strong> agotados
            </span>
            <span>
              <strong className="font-semibold text-forest">{featuredCount}</strong> destacados en portada
            </span>
            <span className="text-muted/70">Moneda: {settings.currency || "EUR"}</span>
          </div>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={() => {
              void refreshAll();
            }}
            disabled={refreshing}
            className="btn btn-outline-forest btn-sm"
          >
            {refreshing ? <Spinner /> : null}
            Actualizar
          </button>
          {tab === "items" ? (
            <button type="button" onClick={openCreateDish} className="btn btn-forest btn-sm">
              <Plus className="h-4 w-4" aria-hidden />
              Nuevo plato
            </button>
          ) : (
            <button type="button" onClick={openCreateCategory} className="btn btn-forest btn-sm">
              <FolderPlus className="h-4 w-4" aria-hidden />
              Nueva categoría
            </button>
          )}
        </div>
      </header>

      {loadError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-[4px] border border-[#e5bfb6] bg-[#fbefec] px-4 py-3 text-sm text-[#7c2f28]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          <p>{loadError}</p>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div
          className="inline-flex rounded-full border border-line bg-warmwhite p-1"
          role="tablist"
          aria-label="Secciones de la carta"
        >
          <button
            type="button"
            role="tab"
            aria-selected={tab === "items"}
            onClick={() => setTab("items")}
            className={cn(
              "inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition-colors",
              tab === "items" ? "bg-forest text-cream" : "text-forest hover:bg-cream",
            )}
          >
            <BookOpen className="h-3.5 w-3.5" aria-hidden />
            Platos ({items.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === "categories"}
            onClick={() => setTab("categories")}
            className={cn(
              "inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition-colors",
              tab === "categories" ? "bg-forest text-cream" : "text-forest hover:bg-cream",
            )}
          >
            Categorías ({orderedCategories.length})
          </button>
        </div>
      </div>

      {tab === "items" ? (
        <>
          <section className="rounded-[4px] border border-line bg-warmwhite p-4">
            <div className="grid gap-2.5 md:grid-cols-[minmax(0,1fr)_220px_180px]">
              <div className="relative">
                <label htmlFor="menu-admin-search" className="sr-only">
                  Buscar platos
                </label>
                <Search
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
                  aria-hidden
                />
                <input
                  id="menu-admin-search"
                  type="search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Buscar por nombre, ingrediente o etiqueta…"
                  className="field-input field-search"
                  autoComplete="off"
                />
                {search && (
                  <button
                    type="button"
                    onClick={() => setSearch("")}
                    className="absolute right-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-muted hover:bg-cream hover:text-forest"
                    aria-label="Borrar búsqueda"
                  >
                    <X className="h-3.5 w-3.5" aria-hidden />
                  </button>
                )}
              </div>
              <div>
                <label htmlFor="menu-admin-category" className="sr-only">
                  Filtrar por categoría
                </label>
                <select
                  id="menu-admin-category"
                  className="field-input field-compact"
                  style={{ minHeight: "2.75rem", height: "2.75rem" }}
                  value={categoryFilter}
                  onChange={(event) => setCategoryFilter(event.target.value)}
                >
                  <option value="all">Todas las categorías</option>
                  {orderedCategories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                      {!category.is_active ? " (oculta)" : ""}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="menu-admin-availability" className="sr-only">
                  Filtrar por disponibilidad
                </label>
                <select
                  id="menu-admin-availability"
                  className="field-input field-compact"
                  style={{ minHeight: "2.75rem", height: "2.75rem" }}
                  value={availabilityFilter}
                  onChange={(event) =>
                    setAvailabilityFilter(event.target.value as "all" | "available" | "unavailable")
                  }
                >
                  <option value="all">Todos los estados</option>
                  <option value="available">Disponibles</option>
                  <option value="unavailable">Agotados</option>
                </select>
              </div>
            </div>
            {hasItemFilters && (
              <div className="mt-3 flex items-center justify-between gap-3 text-xs text-muted">
                <span aria-live="polite">
                  Mostrando <strong className="font-semibold text-forest">{filteredItems.length}</strong> de{" "}
                  {items.length} platos
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setSearch("");
                    setCategoryFilter("all");
                    setAvailabilityFilter("all");
                  }}
                  className="font-semibold text-forest underline decoration-gold underline-offset-4"
                >
                  Limpiar filtros
                </button>
              </div>
            )}
          </section>

          <section className="overflow-hidden rounded-[4px] border border-line bg-warmwhite">
            {filteredItems.length === 0 ? (
              <div className="px-6 py-14 text-center">
                <h2 className="font-display text-[1.7rem] leading-tight text-forest">
                  {items.length === 0 ? "La carta está vacía" : "Sin resultados para estos filtros"}
                </h2>
                <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-muted">
                  {items.length === 0
                    ? "Crea tu primer plato para empezar a construir la carta."
                    : "Prueba con otro término de búsqueda o limpia los filtros."}
                </p>
                {items.length === 0 && (
                  <button type="button" onClick={openCreateDish} className="btn btn-forest btn-sm mt-5">
                    <Plus className="h-4 w-4" aria-hidden />
                    Nuevo plato
                  </button>
                )}
              </div>
            ) : (
              <ul className="divide-y divide-line">
                {filteredItems.map((item) => {
                  const category = categoryMap.get(item.category_id);
                  return (
                    <li key={item.id} className="px-4 py-4 sm:px-5">
                      <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
                        <div className="flex min-w-0 flex-1 items-start gap-4">
                          <div className="relative h-[64px] w-[84px] shrink-0 overflow-hidden rounded-[2px] bg-cream-dark">
                            {item.image_url ? (
                              <img
                                src={item.image_url}
                                alt=""
                                className="h-full w-full object-cover"
                                loading="lazy"
                              />
                            ) : (
                              <span className="flex h-full w-full items-center justify-center text-muted/40">
                                <ImagePlus className="h-5 w-5" aria-hidden />
                              </span>
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="text-[0.6rem] font-semibold uppercase tracking-[0.15em] text-gold-deep">
                              {category?.name || "Sin categoría"}
                            </p>
                            <h3 className="mt-0.5 font-display text-[1.28rem] leading-tight text-forest">
                              {item.name}
                            </h3>
                            <p className="mt-1 line-clamp-1 text-xs text-muted">{item.description}</p>
                            <div className="mt-2 flex flex-wrap items-center gap-1.5">
                              {item.tags.map((tag) => (
                                <span
                                  key={tag}
                                  className={`pill border !px-2 !py-0.5 !text-[0.6rem] ${tagChipClass(tag)}`}
                                >
                                  <TagIcon tag={tag} className="h-2.5 w-2.5" />
                                  {TAG_LABELS[tag]}
                                </span>
                              ))}
                              {item.is_featured && (
                                <span className="pill border border-gold/50 bg-[#f4ead8] !px-2 !py-0.5 !text-[0.6rem] text-[#765a2e]">
                                  Destacado en portada
                                </span>
                              )}
                              {item.allergens.length > 0 && (
                                <span className="pill border border-line bg-cream !px-2 !py-0.5 !text-[0.6rem] text-muted">
                                  Alérgenos declarados
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-x-5 gap-y-3 lg:justify-end">
                          <p className="w-[76px] text-left font-display text-[1.25rem] leading-none text-forest lg:text-right">
                            {formatPrice(item.price_cents, settings.currency || "EUR")}
                          </p>

                          <div className="flex items-center gap-2.5">
                            <Switch
                              checked={item.is_available}
                              onCheckedChange={(checked) => {
                                void toggleAvailability(item, checked);
                              }}
                              disabled={togglingId === item.id}
                              label={`Disponibilidad de ${item.name}`}
                            />
                            <span
                              className={cn(
                                "w-[74px] text-xs font-semibold",
                                item.is_available ? "text-[#2f6148]" : "text-[#8d332c]",
                              )}
                            >
                              {item.is_available ? "Disponible" : "Agotado"}
                            </span>
                          </div>

                          <div className="flex items-center gap-1">
                            {confirmDeleteDishId === item.id ? (
                              <>
                                <button
                                  type="button"
                                  onClick={() => {
                                    void deleteDish(item);
                                  }}
                                  className="btn btn-danger btn-sm"
                                >
                                  Eliminar
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteDishId(null)}
                                  className="btn btn-outline-forest btn-sm"
                                >
                                  No
                                </button>
                              </>
                            ) : (
                              <>
                                <button
                                  type="button"
                                  onClick={() => openEditDish(item)}
                                  className="flex h-9 w-9 items-center justify-center rounded-full text-forest transition-colors hover:bg-cream"
                                  aria-label={`Editar ${item.name}`}
                                >
                                  <Pencil className="h-4 w-4" aria-hidden />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteDishId(item.id)}
                                  className="flex h-9 w-9 items-center justify-center rounded-full text-muted transition-colors hover:bg-[#fbefec] hover:text-[#8d332c]"
                                  aria-label={`Eliminar ${item.name}`}
                                >
                                  <Trash2 className="h-4 w-4" aria-hidden />
                                </button>
                              </>
                            )}
                          </div>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </>
      ) : (
        <section className="overflow-hidden rounded-[4px] border border-line bg-warmwhite">
          {orderedCategories.length === 0 ? (
            <div className="px-6 py-14 text-center">
              <h2 className="font-display text-[1.7rem] text-forest">Aún no hay categorías</h2>
              <p className="mx-auto mt-2 max-w-sm text-sm text-muted">
                Crea la primera categoría (por ejemplo, Entradas o Postres) para organizar la carta.
              </p>
              <button type="button" onClick={openCreateCategory} className="btn btn-forest btn-sm mt-5">
                <FolderPlus className="h-4 w-4" aria-hidden />
                Nueva categoría
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-line">
              {orderedCategories.map((category) => {
                const count = items.filter((item) => item.category_id === category.id).length;
                return (
                  <li key={category.id} className="px-4 py-4 sm:px-5">
                    <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                      <div className="flex min-w-0 items-start gap-4">
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-line bg-cream/60 font-display text-sm text-gold-deep">
                          {String(category.sort_order).padStart(2, "0")}
                        </span>
                        <div className="min-w-0">
                          <h3 className="font-display text-[1.3rem] leading-tight text-forest">
                            {category.name}
                            {!category.is_active && (
                              <span className="ml-2 rounded-full border border-line bg-cream px-2 py-0.5 align-middle font-sans text-[0.58rem] font-bold uppercase tracking-[0.12em] text-muted">
                                Oculta
                              </span>
                            )}
                          </h3>
                          <p className="mt-0.5 font-mono text-[0.65rem] text-muted/75">/{category.slug}</p>
                          {category.description && (
                            <p className="mt-1 max-w-2xl text-xs text-muted">{category.description}</p>
                          )}
                          <p className="mt-1.5 text-[0.68rem] font-semibold uppercase tracking-[0.12em] text-olive">
                            {count} {pluralize(count, "plato", "platos")}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-4 lg:justify-end">
                        <div className="flex items-center gap-2.5">
                          <Switch
                            checked={category.is_active}
                            onCheckedChange={(checked) => {
                              void toggleCategoryActive(category, checked);
                            }}
                            disabled={togglingId === category.id}
                            label={`Visibilidad de ${category.name}`}
                          />
                          <span className="w-[64px] text-xs font-medium text-muted">
                            {category.is_active ? "Visible" : "Oculta"}
                          </span>
                        </div>
                        <div className="flex items-center gap-1">
                          {confirmDeleteCategoryId === category.id ? (
                            <>
                              <button
                                type="button"
                                onClick={() => {
                                  void deleteCategory(category);
                                }}
                                className="btn btn-danger btn-sm"
                              >
                                Eliminar
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteCategoryId(null)}
                                className="btn btn-outline-forest btn-sm"
                              >
                                No
                              </button>
                            </>
                          ) : (
                            <>
                              <button
                                type="button"
                                onClick={() => openEditCategory(category)}
                                className="flex h-9 w-9 items-center justify-center rounded-full text-forest transition-colors hover:bg-cream"
                                aria-label={`Editar categoría ${category.name}`}
                              >
                                <Pencil className="h-4 w-4" aria-hidden />
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteCategoryId(category.id)}
                                className="flex h-9 w-9 items-center justify-center rounded-full text-muted transition-colors hover:bg-[#fbefec] hover:text-[#8d332c]"
                                aria-label={`Eliminar categoría ${category.name}`}
                              >
                                <Trash2 className="h-4 w-4" aria-hidden />
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      )}

      {/* Modal de plato */}
      <Modal
        open={dishModalOpen}
        onOpenChange={(open) => {
          if (!savingDish && !uploading) setDishModalOpen(open);
        }}
        title={editingItem ? `Editar «${editingItem.name}»` : "Nuevo plato"}
        description="Completa la ficha del plato. Los cambios se publican en la carta al guardar."
        size="lg"
        variant="sheet"
        footer={
          <>
            <button
              type="button"
              onClick={() => setDishModalOpen(false)}
              disabled={savingDish || uploading}
              className="btn btn-outline-forest btn-sm"
            >
              Cancelar
            </button>
            <button
              type="submit"
              form="dish-form"
              disabled={savingDish || uploading || !dishForm}
              className="btn btn-forest btn-sm"
            >
              {savingDish ? <Spinner /> : null}
              {savingDish ? "Guardando…" : editingItem ? "Guardar cambios" : "Crear plato"}
            </button>
          </>
        }
      >
        {dishForm && (
          <form id="dish-form" onSubmit={saveDish} className="space-y-7 px-5 py-6 md:px-7" noValidate>
            {dishError && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-[4px] border border-[#e5bfb6] bg-[#fbefec] px-4 py-3 text-sm leading-relaxed text-[#7c2f28]"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
                <p>{dishError}</p>
              </div>
            )}

            <section>
              <h3 className="font-sans text-[0.68rem] font-bold uppercase tracking-[0.16em] text-gold-deep">
                Fotografía
              </h3>
              <div className="mt-3 flex flex-col gap-4 sm:flex-row sm:items-center">
                <div className="relative h-[132px] w-full shrink-0 overflow-hidden rounded-[3px] border border-line bg-cream-dark sm:w-[176px]">
                  {dishForm.imageUrl ? (
                    <img src={dishForm.imageUrl} alt="Vista previa del plato" className="h-full w-full object-cover" />
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-muted/60">
                      <ImagePlus className="h-6 w-6" aria-hidden />
                      <span className="text-[0.68rem]">Sin fotografía</span>
                    </div>
                  )}
                </div>
                <div>
                  <input
                    ref={fileInputRef}
                    id="dish-image"
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/avif"
                    className="sr-only"
                    onChange={(event) => {
                      void handleImageUpload(event);
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={uploading}
                    className="btn btn-outline-forest btn-sm"
                  >
                    {uploading ? <Spinner /> : <ImagePlus className="h-4 w-4" aria-hidden />}
                    {uploading ? "Subiendo…" : dishForm.imageUrl ? "Cambiar fotografía" : "Subir fotografía"}
                  </button>
                  <p className="field-hint max-w-xs">
                    JPG, PNG, WEBP o AVIF · máximo 5 MB. Se guarda en Supabase Storage y se sirve
                    optimizada en la web.
                  </p>
                </div>
              </div>
            </section>

            <section className="border-t border-line pt-6">
              <h3 className="font-sans text-[0.68rem] font-bold uppercase tracking-[0.16em] text-gold-deep">
                Identidad del plato
              </h3>
              <div className="mt-3.5 space-y-4">
                <div>
                  <label htmlFor="dish-name" className="field-label">
                    Nombre del plato
                  </label>
                  <input
                    id="dish-name"
                    type="text"
                    className="field-input"
                    value={dishForm.name}
                    maxLength={120}
                    placeholder="Ej.: Lubina salvaje a la brasa"
                    onChange={(event) => {
                      const value = event.target.value;
                      setDishForm((previous) => {
                        if (!previous) return previous;
                        return {
                          ...previous,
                          name: value,
                          slug: slugTouched ? previous.slug : slugify(value),
                        };
                      });
                    }}
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="dish-category" className="field-label">
                      Categoría
                    </label>
                    <select
                      id="dish-category"
                      className="field-input"
                      value={dishForm.categoryId}
                      onChange={(event) => patchDish({ categoryId: event.target.value })}
                    >
                      {orderedCategories.map((category) => (
                        <option key={category.id} value={category.id}>
                          {category.name}
                          {!category.is_active ? " (oculta)" : ""}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="dish-slug" className="field-label">
                      URL amigable (slug)
                    </label>
                    <input
                      id="dish-slug"
                      type="text"
                      className="field-input font-mono text-[0.82rem]"
                      value={dishForm.slug}
                      maxLength={80}
                      placeholder="lubina-salvaje-brasa"
                      onChange={(event) => {
                        setSlugTouched(true);
                        patchDish({ slug: slugify(event.target.value) });
                      }}
                    />
                    <p className="field-hint">Se usa en enlaces como /carta?plato=slug.</p>
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="dish-price" className="field-label">
                      Precio ({settings.currency || "EUR"})
                    </label>
                    <input
                      id="dish-price"
                      type="text"
                      inputMode="decimal"
                      className="field-input"
                      value={dishForm.price}
                      placeholder="24,50"
                      onChange={(event) => patchDish({ price: event.target.value })}
                    />
                    <p className="field-hint">IVA incluido. Usa coma o punto para los decimales.</p>
                  </div>
                  <div>
                    <label htmlFor="dish-order" className="field-label">
                      Orden dentro de la categoría
                    </label>
                    <input
                      id="dish-order"
                      type="number"
                      min={0}
                      className="field-input"
                      value={dishForm.sortOrder}
                      onChange={(event) => patchDish({ sortOrder: Number(event.target.value) || 0 })}
                    />
                    <p className="field-hint">Los números menores aparecen primero.</p>
                  </div>
                </div>

                <div>
                  <label htmlFor="dish-description" className="field-label">
                    Descripción
                  </label>
                  <textarea
                    id="dish-description"
                    rows={3}
                    className="field-input resize-y"
                    value={dishForm.description}
                    placeholder="Describe el plato, su punto de cocción y lo que lo hace especial…"
                    onChange={(event) => patchDish({ description: event.target.value })}
                  />
                </div>

                <div>
                  <label htmlFor="dish-ingredients" className="field-label">
                    Ingredientes
                  </label>
                  <input
                    id="dish-ingredients"
                    type="text"
                    className="field-input"
                    value={dishForm.ingredients}
                    placeholder="lubina salvaje, hinojo, naranja, aceite de oliva"
                    onChange={(event) => patchDish({ ingredients: event.target.value })}
                  />
                  <p className="field-hint">Sepáralos con comas. Se muestran como etiquetas en la ficha del plato.</p>
                </div>
              </div>
            </section>

            <section className="border-t border-line pt-6">
              <h3 className="font-sans text-[0.68rem] font-bold uppercase tracking-[0.16em] text-gold-deep">
                Etiquetas y alérgenos
              </h3>
              <div className="mt-3.5 space-y-4">
                <div>
                  <span className="field-label">Etiquetas gastronómicas</span>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {MENU_TAGS.map((tag) => {
                      const active = dishForm.tags.includes(tag);
                      return (
                        <label
                          key={tag}
                          className={cn(
                            "flex cursor-pointer items-center gap-2.5 rounded-[3px] border px-3 py-2.5 text-xs font-medium transition-colors",
                            active
                              ? "border-forest bg-cream/70 text-forest"
                              : "border-line bg-warmwhite text-muted hover:border-forest/30",
                          )}
                        >
                          <input
                            type="checkbox"
                            className="h-4 w-4 accent-[#142820]"
                            checked={active}
                            onChange={() => toggleDishTag(tag)}
                          />
                          <TagIcon tag={tag} className="h-3.5 w-3.5 text-gold-deep" />
                          {TAG_LABELS[tag]}
                        </label>
                      );
                    })}
                  </div>
                  <p className="field-hint">
                    Marca «Sin gluten» únicamente si el plato ha sido verificado como libre de gluten
                    por el restaurante.
                  </p>
                </div>

                <div>
                  <label htmlFor="dish-allergens" className="field-label">
                    Alérgenos declarados <span className="font-normal text-muted">(opcional)</span>
                  </label>
                  <input
                    id="dish-allergens"
                    type="text"
                    className="field-input"
                    value={dishForm.allergens}
                    placeholder="gluten, lactosa, huevo, pescado…"
                    onChange={(event) => patchDish({ allergens: event.target.value })}
                  />
                  <p className="field-hint">
                    Añade solo alérgenos confirmados por cocina. Si no están verificados, deja el campo
                    vacío: la web no mostrará información de alérgenos.
                  </p>
                </div>
              </div>
            </section>

            <section className="border-t border-line pt-6">
              <h3 className="font-sans text-[0.68rem] font-bold uppercase tracking-[0.16em] text-gold-deep">
                Visibilidad
              </h3>
              <div className="mt-3.5 space-y-3.5">
                <div className="flex items-center justify-between gap-4 rounded-[4px] border border-line bg-cream/40 px-4 py-3.5">
                  <div>
                    <label htmlFor="dish-available" className="text-sm font-semibold text-forest">
                      Disponible en la carta
                    </label>
                    <p className="mt-0.5 text-xs text-muted">
                      Si se desactiva, aparece como «Agotado hoy» y no se puede pedir.
                    </p>
                  </div>
                  <Switch
                    id="dish-available"
                    checked={dishForm.available}
                    onCheckedChange={(checked) => patchDish({ available: checked })}
                    label="Disponible en la carta"
                  />
                </div>
                <div className="flex items-center justify-between gap-4 rounded-[4px] border border-line bg-cream/40 px-4 py-3.5">
                  <div>
                    <label htmlFor="dish-featured" className="text-sm font-semibold text-forest">
                      Destacar en la portada
                    </label>
                    <p className="mt-0.5 text-xs text-muted">
                      Los platos destacados ocupan la sección «Platos que cuentan quiénes somos» de la
                      home.
                    </p>
                  </div>
                  <Switch
                    id="dish-featured"
                    checked={dishForm.featured}
                    onCheckedChange={(checked) => patchDish({ featured: checked })}
                    label="Destacar en portada"
                  />
                </div>
              </div>
            </section>
          </form>
        )}
      </Modal>

      {/* Modal de categoría */}
      <Modal
        open={categoryModalOpen}
        onOpenChange={(open) => {
          if (!savingCategory) setCategoryModalOpen(open);
        }}
        title={editingCategory ? `Editar «${editingCategory.name}»` : "Nueva categoría"}
        description="Las categorías organizan la carta y los filtros de la página pública."
        size="md"
        footer={
          <>
            <button
              type="button"
              onClick={() => setCategoryModalOpen(false)}
              disabled={savingCategory}
              className="btn btn-outline-forest btn-sm"
            >
              Cancelar
            </button>
            <button
              type="submit"
              form="category-form"
              disabled={savingCategory || !categoryForm}
              className="btn btn-forest btn-sm"
            >
              {savingCategory ? <Spinner /> : null}
              {savingCategory ? "Guardando…" : editingCategory ? "Guardar cambios" : "Crear categoría"}
            </button>
          </>
        }
      >
        {categoryForm && (
          <form id="category-form" onSubmit={saveCategory} className="space-y-5 px-5 py-6 md:px-7" noValidate>
            {categoryError && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-[4px] border border-[#e5bfb6] bg-[#fbefec] px-4 py-3 text-sm leading-relaxed text-[#7c2f28]"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
                <p>{categoryError}</p>
              </div>
            )}

            <div>
              <label htmlFor="category-name" className="field-label">
                Nombre
              </label>
              <input
                id="category-name"
                type="text"
                className="field-input"
                value={categoryForm.name}
                maxLength={60}
                placeholder="Ej.: Entradas"
                onChange={(event) => {
                  const value = event.target.value;
                  setCategoryForm((previous) =>
                    previous
                      ? {
                          ...previous,
                          name: value,
                          slug: categorySlugTouched ? previous.slug : slugify(value),
                        }
                      : previous,
                  );
                }}
              />
            </div>

            <div>
              <label htmlFor="category-slug" className="field-label">
                URL amigable (slug)
              </label>
              <input
                id="category-slug"
                type="text"
                className="field-input font-mono text-[0.82rem]"
                value={categoryForm.slug}
                maxLength={40}
                placeholder="entradas"
                onChange={(event) => {
                  setCategorySlugTouched(true);
                  patchCategory({ slug: slugify(event.target.value) });
                }}
              />
            </div>

            <div>
              <label htmlFor="category-description" className="field-label">
                Descripción <span className="font-normal text-muted">(opcional)</span>
              </label>
              <textarea
                id="category-description"
                rows={2}
                className="field-input resize-y"
                value={categoryForm.description}
                placeholder="Una frase que introduzca este apartado de la carta…"
                onChange={(event) => patchCategory({ description: event.target.value })}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="category-order" className="field-label">
                  Orden
                </label>
                <input
                  id="category-order"
                  type="number"
                  min={0}
                  className="field-input"
                  value={categoryForm.sortOrder}
                  onChange={(event) => patchCategory({ sortOrder: Number(event.target.value) || 0 })}
                />
              </div>
              <div className="flex items-end pb-1">
                <label className="flex cursor-pointer items-center gap-2.5 text-xs font-medium text-forest">
                  <input
                    type="checkbox"
                    className="h-4 w-4 accent-[#142820]"
                    checked={categoryForm.active}
                    onChange={(event) => patchCategory({ active: event.target.checked })}
                  />
                  Visible en la carta pública
                </label>
              </div>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
