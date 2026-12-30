"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  Armchair,
  CalendarOff,
  Check,
  Plus,
  RotateCw,
  Save,
  Trash2,
  Undo2,
} from "lucide-react";
import { toast } from "sonner";
import { FloorPlanSvg, type PlanTable } from "@/components/floor/FloorPlanSvg";
import { Switch } from "@/components/ui/Switch";
import { Spinner } from "@/components/ui/Spinner";
import { mapBookingError } from "@/lib/booking-errors";
import {
  ALL_TABLE_FEATURES,
  FEATURE_LABELS,
  PLAN_HEIGHT,
  PLAN_WIDTH,
  SHAPE_DESCRIPTIONS,
  SHAPE_LABELS,
  recommendedTableSize,
} from "@/lib/constants";
import { createClient } from "@/lib/supabase/client";
import type {
  RestaurantArea,
  RestaurantSettings,
  RestaurantTable,
  TableBlock,
  TableShape,
} from "@/lib/types";
import {
  cn,
  formatDateMedium,
  formatTimeRange,
  getTodayInTimeZone,
  pluralize,
} from "@/lib/utils";

interface DraftTable {
  id: string;
  code: string;
  number: number;
  shape: TableShape;
  capacity: number;
  area_id: string;
  location_label: string;
  features: string[];
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  is_active: boolean;
  is_blocked: boolean;
  blocked_reason: string | null;
  sort_order: number;
  isNew?: boolean;
}

interface TablesEditorProps {
  initialTables: RestaurantTable[];
  areas: RestaurantArea[];
  initialBlocks: TableBlock[];
  settings: RestaurantSettings;
}

const SHAPES: TableShape[] = ["round", "square", "rectangular", "large", "group"];
const ROTATIONS = [0, 90, 180, 270];
const TABLE_SELECT =
  "id,code,number,shape,capacity,area_id,location_label,features,x,y,width,height,rotation,is_active,is_blocked,blocked_reason,sort_order";
const BLOCK_SELECT = "id,table_id,block_date,start_time,end_time,reason,created_at";

function toDraft(table: RestaurantTable): DraftTable {
  return {
    id: table.id,
    code: table.code,
    number: Number(table.number),
    shape: table.shape,
    capacity: Number(table.capacity),
    area_id: table.area_id,
    location_label: table.location_label ?? "",
    features: table.features ?? [],
    x: Number(table.x),
    y: Number(table.y),
    width: Number(table.width),
    height: Number(table.height),
    rotation: Number(table.rotation) || 0,
    is_active: table.is_active,
    is_blocked: table.is_blocked,
    blocked_reason: table.blocked_reason,
    sort_order: Number(table.sort_order) || 0,
  };
}

function toPlanTable(table: DraftTable): PlanTable {
  const status = !table.is_active ? "inactive" : table.is_blocked ? "blocked" : "available";
  return {
    ...table,
    area_name: undefined,
    status,
  };
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

export function TablesEditor({
  initialTables,
  areas,
  initialBlocks,
  settings,
}: TablesEditorProps) {
  const today = useMemo(() => getTodayInTimeZone(settings.timezone), [settings.timezone]);
  const [draft, setDraft] = useState<DraftTable[]>(() => initialTables.map(toDraft));
  const [removed, setRemoved] = useState<DraftTable[]>([]);
  const [blocks, setBlocks] = useState<TableBlock[]>(initialBlocks);
  const [selectedId, setSelectedId] = useState<string | null>(initialTables[0]?.id ?? null);
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  // Formulario de bloqueo puntual
  const [blockDate, setBlockDate] = useState(today);
  const [blockAllDay, setBlockAllDay] = useState(false);
  const [blockStart, setBlockStart] = useState("12:00");
  const [blockEnd, setBlockEnd] = useState("15:30");
  const [blockReason, setBlockReason] = useState("");
  const [blockSaving, setBlockSaving] = useState(false);
  const [blockError, setBlockError] = useState<string | null>(null);

  const planWrapRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{ id: string; pointerId: number; moved: boolean } | null>(null);

  const selected = useMemo(
    () => draft.find((table) => table.id === selectedId) ?? null,
    [draft, selectedId],
  );

  const selectedBlocks = useMemo(() => {
    if (!selected || selected.isNew) return [];
    return blocks
      .filter((block) => block.table_id === selected.id)
      .sort((a, b) =>
        a.block_date === b.block_date
          ? a.start_time.localeCompare(b.start_time)
          : a.block_date.localeCompare(b.block_date),
      );
  }, [blocks, selected]);

  const totalCapacity = useMemo(
    () => draft.filter((t) => t.is_active && !t.is_blocked).reduce((sum, t) => sum + t.capacity, 0),
    [draft],
  );

  const planTables = useMemo(() => draft.map(toPlanTable), [draft]);

  /* --------------------------- Carga y persistencia -------------------------- */

  const reloadAll = useCallback(async (preferCode?: string) => {
    const supabase = createClient();
    const [tablesRes, blocksRes] = await Promise.all([
      supabase.from("restaurant_tables").select(TABLE_SELECT).order("sort_order").order("number"),
      supabase
        .from("table_blocks")
        .select(BLOCK_SELECT)
        .order("block_date", { ascending: true })
        .order("start_time", { ascending: true }),
    ]);

    if (tablesRes.error) throw new Error(tablesRes.error.message);
    const fetchedTables = ((tablesRes.data ?? []) as unknown as RestaurantTable[]).map(toDraft);
    setDraft(fetchedTables);
    if (!blocksRes.error) setBlocks((blocksRes.data ?? []) as unknown as TableBlock[]);

    setSelectedId((current) => {
      if (preferCode) {
        return fetchedTables.find((t) => t.code === preferCode)?.id ?? fetchedTables[0]?.id ?? null;
      }
      if (current && fetchedTables.some((t) => t.id === current)) return current;
      return fetchedTables[0]?.id ?? null;
    });
    setRemoved([]);
    setDirty(false);
    setConfirmDelete(false);
  }, []);

  async function refreshBlocks() {
    const supabase = createClient();
    const { data, error: blocksError } = await supabase
      .from("table_blocks")
      .select(BLOCK_SELECT)
      .order("block_date", { ascending: true })
      .order("start_time", { ascending: true });
    if (blocksError) {
      setBlockError("No se pudieron actualizar los bloqueos.");
      return;
    }
    setBlocks((data ?? []) as unknown as TableBlock[]);
  }

  function validateDraft() {
    if (draft.length === 0) return "Debe existir al menos una mesa en el plano.";
    const codes = new Set<string>();
    const numbers = new Set<number>();
    for (const table of draft) {
      const code = table.code.trim().toUpperCase();
      if (!/^[A-Z0-9-]{2,10}$/.test(code)) {
        return `El código «${table.code}» no es válido. Usa entre 2 y 10 letras mayúsculas, números o guiones.`;
      }
      if (!Number.isInteger(table.number) || table.number < 1) {
        return `El número de la mesa «${code}» debe ser un entero positivo.`;
      }
      if (codes.has(code)) return `El código «${code}» está repetido. Cada mesa necesita un código único.`;
      if (numbers.has(table.number)) {
        return `El número ${table.number} está repetido. Cada mesa necesita un número único.`;
      }
      codes.add(code);
      numbers.add(table.number);
      if (!Number.isInteger(table.capacity) || table.capacity < 1 || table.capacity > 20) {
        return `La capacidad de la mesa ${table.number} debe estar entre 1 y 20 plazas.`;
      }
      if (!areas.some((area) => area.id === table.area_id)) {
        return `Selecciona una zona válida para la mesa ${table.number}.`;
      }
      if (!Number.isFinite(table.width) || table.width < 40 || table.width > 400) {
        return `El ancho de la mesa ${table.number} debe estar entre 40 y 400.`;
      }
      if (!Number.isFinite(table.height) || table.height < 40 || table.height > 300) {
        return `El alto de la mesa ${table.number} debe estar entre 40 y 300.`;
      }
      if (!Number.isFinite(table.x) || table.x < 0 || table.x > PLAN_WIDTH || !Number.isFinite(table.y) || table.y < 0 || table.y > PLAN_HEIGHT) {
        return `La posición de la mesa ${table.number} está fuera del plano.`;
      }
    }
    return null;
  }

  async function handleSave() {
    setError(null);
    const validationError = validateDraft();
    if (validationError) {
      setError(validationError);
      return;
    }

    setSaving(true);
    const supabase = createClient();
    const selectedCode = selected?.code.trim().toUpperCase();

    try {
      // 1. Comprobar que las mesas a eliminar no tengan reservas asociadas.
      const existingRemoved = removed.filter((t) => !t.isNew);
      if (existingRemoved.length > 0) {
        const { data: linked, error: linkedError } = await supabase
          .from("reservations")
          .select("table_id")
          .in(
            "table_id",
            existingRemoved.map((t) => t.id),
          )
          .limit(1000);
        if (linkedError) throw new Error("No se pudo comprobar si las mesas tienen reservas.");
        const linkedIds = new Set(((linked ?? []) as { table_id: string }[]).map((row) => row.table_id));
        const blockedDeletes = existingRemoved.filter((t) => linkedIds.has(t.id));
        if (blockedDeletes.length > 0) {
          setDraft((previous) => [...previous, ...blockedDeletes.map((t) => ({ ...t, isNew: false }))].sort((a, b) => a.number - b.number));
          setRemoved((previous) => previous.filter((t) => !blockedDeletes.some((b) => b.id === t.id)));
          setError(
            `No se pueden eliminar las mesas ${blockedDeletes
              .map((t) => t.code)
              .join(", ")} porque tienen reservas asociadas. Desactívalas en lugar de eliminarlas.`,
          );
          return;
        }
        const { error: deleteError } = await supabase
          .from("restaurant_tables")
          .delete()
          .in(
            "id",
            existingRemoved.map((t) => t.id),
          );
        if (deleteError) throw new Error(`No se pudieron eliminar las mesas: ${deleteError.message}`);
      }

      // 2. Actualizar mesas existentes.
      for (const table of draft.filter((t) => !t.isNew)) {
        const { error: updateError } = await supabase
          .from("restaurant_tables")
          .update({
            code: table.code.trim().toUpperCase(),
            number: table.number,
            shape: table.shape,
            capacity: table.capacity,
            area_id: table.area_id,
            location_label: table.location_label.trim(),
            features: table.features,
            x: table.x,
            y: table.y,
            width: table.width,
            height: table.height,
            rotation: table.rotation,
            is_active: table.is_active,
            is_blocked: table.is_blocked,
            blocked_reason: table.is_blocked ? table.blocked_reason?.trim() || null : null,
            sort_order: table.sort_order,
          })
          .eq("id", table.id);
        if (updateError) {
          const duplicate = updateError.message.includes("duplicate key");
          throw new Error(
            duplicate
              ? `Ya existe otra mesa con el código o número de la mesa ${table.number}.`
              : `No se pudo guardar la mesa ${table.code}: ${updateError.message}`,
          );
        }
      }

      // 3. Insertar mesas nuevas.
      const maxSort = draft.reduce((max, t) => Math.max(max, t.sort_order), 0);
      let offset = 1;
      for (const table of draft.filter((t) => t.isNew)) {
        const { error: insertError } = await supabase.from("restaurant_tables").insert({
          code: table.code.trim().toUpperCase(),
          number: table.number,
          shape: table.shape,
          capacity: table.capacity,
          area_id: table.area_id,
          location_label: table.location_label.trim(),
          features: table.features,
          x: table.x,
          y: table.y,
          width: table.width,
          height: table.height,
          rotation: table.rotation,
          is_active: table.is_active,
          is_blocked: table.is_blocked,
          blocked_reason: table.is_blocked ? table.blocked_reason?.trim() || null : null,
          sort_order: table.sort_order || maxSort + offset,
        });
        offset += 1;
        if (insertError) {
          const duplicate = insertError.message.includes("duplicate key");
          throw new Error(
            duplicate
              ? `Ya existe otra mesa con el código o número de la mesa ${table.number}.`
              : `No se pudo crear la mesa ${table.code}: ${insertError.message}`,
          );
        }
      }

      await reloadAll(selectedCode);
      toast.success("Plano y mesas guardados. La web pública ya muestra los cambios.");
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "No se pudieron guardar los cambios.");
      try {
        await reloadAll(selectedCode);
      } catch {
        // Si falla la recarga, mantenemos el borrador para que el usuario no pierda el trabajo.
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleDiscard() {
    setError(null);
    try {
      await reloadAll();
      toast.message("Cambios descartados.");
    } catch {
      setError("No se pudo recargar el plano desde el servidor.");
    }
  }

  /* ------------------------------ Edición local ------------------------------ */

  function updateSelected(patch: Partial<DraftTable>) {
    if (!selectedId) return;
    setDraft((previous) =>
      previous.map((table) => (table.id === selectedId ? { ...table, ...patch } : table)),
    );
    setDirty(true);
    setError(null);
  }

  function changeShape(shape: TableShape) {
    if (!selected) return;
    const size = recommendedTableSize(shape, selected.capacity);
    updateSelected({ shape, width: size.width, height: size.height });
  }

  function changeCapacity(next: number) {
    if (!selected) return;
    const capacity = clamp(Math.round(Number.isFinite(next) ? next : 1), 1, 20);
    const size = recommendedTableSize(selected.shape, capacity);
    updateSelected({ capacity, width: size.width, height: size.height });
  }

  function applyRecommendedSize() {
    if (!selected) return;
    const size = recommendedTableSize(selected.shape, selected.capacity);
    updateSelected({ width: size.width, height: size.height });
  }

  function toggleFeature(feature: string) {
    if (!selected) return;
    updateSelected({
      features: selected.features.includes(feature)
        ? selected.features.filter((f) => f !== feature)
        : [...selected.features, feature],
    });
  }

  function addTable() {
    if (areas.length === 0) {
      setError("Primero debe existir al menos una zona en el plano.");
      return;
    }
    const nextNumber = draft.reduce((max, t) => Math.max(max, t.number), 0) + 1;
    let code = `M${String(nextNumber).padStart(2, "0")}`;
    let suffix = 1;
    while (draft.some((t) => t.code === code)) {
      code = `M${String(nextNumber).padStart(2, "0")}-${suffix++}`;
    }
    const area = areas.find((a) => a.id === selected?.area_id) ?? areas[0];
    const countInArea = draft.filter((t) => t.area_id === area.id).length;
    const size = recommendedTableSize("square", 4);
    const jitter = (countInArea % 4) * 26 - 40;
    const newTable: DraftTable = {
      id: `temp-${crypto.randomUUID()}`,
      code,
      number: nextNumber,
      shape: "square",
      capacity: 4,
      area_id: area.id,
      location_label: "Nueva mesa",
      features: [],
      x: clamp(Number(area.x) + Number(area.width) / 2 + jitter, 70, PLAN_WIDTH - 70),
      y: clamp(Number(area.y) + Number(area.height) / 2 + jitter * 0.7, 70, PLAN_HEIGHT - 70),
      width: size.width,
      height: size.height,
      rotation: 0,
      is_active: true,
      is_blocked: false,
      blocked_reason: null,
      sort_order: draft.reduce((max, t) => Math.max(max, t.sort_order), 0) + 1,
      isNew: true,
    };
    setDraft((previous) => [...previous, newTable]);
    setSelectedId(newTable.id);
    setDirty(true);
    setError(null);
    setConfirmDelete(false);
    toast.message("Mesa añadida al borrador. Guarda los cambios para publicarla.");
  }

  function deleteSelected() {
    if (!selected) return;
    if (!selected.isNew) {
      setRemoved((previous) => [...previous.filter((t) => t.id !== selected.id), selected]);
    }
    const remaining = draft.filter((t) => t.id !== selected.id);
    setDraft(remaining);
    setSelectedId(remaining[0]?.id ?? null);
    setDirty(true);
    setConfirmDelete(false);
    setError(null);
  }

  /* --------------------------------- Arrastre -------------------------------- */

  function handleTablePointerDown(
    event: React.PointerEvent<SVGGElement>,
    table: PlanTable,
  ) {
    if (event.button !== 0 && event.pointerType === "mouse") return;
    event.preventDefault();
    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      // Algunos navegadores no permiten capturar el puntero en SVG; el arrastre sigue funcionando dentro del plano.
    }
    dragRef.current = { id: table.id, pointerId: event.pointerId, moved: false };
    setSelectedId(table.id);
    setConfirmDelete(false);
  }

  function handlePointerMove(event: React.PointerEvent<HTMLDivElement>) {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    const svg = planWrapRef.current?.querySelector("svg");
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    const rawX = ((event.clientX - rect.left) / rect.width) * PLAN_WIDTH;
    const rawY = ((event.clientY - rect.top) / rect.height) * PLAN_HEIGHT;
    const x = clamp(Math.round(rawX / 5) * 5, 30, PLAN_WIDTH - 30);
    const y = clamp(Math.round(rawY / 5) * 5, 30, PLAN_HEIGHT - 30);
    drag.moved = true;
    setDraft((previous) =>
      previous.map((table) => (table.id === drag.id ? { ...table, x, y } : table)),
    );
    setDirty(true);
  }

  function handlePointerEnd(event: React.PointerEvent<HTMLDivElement>) {
    const drag = dragRef.current;
    if (drag && drag.pointerId === event.pointerId) {
      dragRef.current = null;
    }
  }

  function handleKeyboardMove(event: React.KeyboardEvent<HTMLDivElement>) {
    if (!selected) return;
    const target = event.target as HTMLElement;
    if (target.closest("input, select, textarea, button, a")) return;
    const step = event.shiftKey ? 1 : 5;
    let dx = 0;
    let dy = 0;
    if (event.key === "ArrowLeft") dx = -step;
    else if (event.key === "ArrowRight") dx = step;
    else if (event.key === "ArrowUp") dy = -step;
    else if (event.key === "ArrowDown") dy = step;
    else return;
    event.preventDefault();
    setDraft((previous) =>
      previous.map((table) =>
        table.id === selected.id
          ? {
              ...table,
              x: clamp(table.x + dx, 20, PLAN_WIDTH - 20),
              y: clamp(table.y + dy, 20, PLAN_HEIGHT - 20),
            }
          : table,
      ),
    );
    setDirty(true);
  }

  /* -------------------------------- Bloqueos -------------------------------- */

  async function handleAddBlock(event: React.FormEvent) {
    event.preventDefault();
    if (!selected || selected.isNew) return;
    setBlockError(null);
    if (!blockDate) {
      setBlockError("Indica la fecha del bloqueo.");
      return;
    }
    if (!blockAllDay && blockEnd <= blockStart) {
      setBlockError("La hora de fin debe ser posterior a la hora de inicio.");
      return;
    }
    setBlockSaving(true);
    const supabase = createClient();
    const { error: insertError } = await supabase.from("table_blocks").insert({
      table_id: selected.id,
      block_date: blockDate,
      start_time: blockAllDay ? "00:00" : blockStart,
      end_time: blockAllDay ? "23:59" : blockEnd,
      reason: blockReason.trim() || null,
    });
    if (insertError) {
      setBlockError(mapBookingError(insertError.message).message);
      setBlockSaving(false);
      return;
    }
    setBlockReason("");
    await refreshBlocks();
    setBlockSaving(false);
    toast.success(`Bloqueo añadido a la mesa ${selected.code}.`);
  }

  async function handleDeleteBlock(blockId: string) {
    setBlockError(null);
    const supabase = createClient();
    const { error: deleteError } = await supabase.from("table_blocks").delete().eq("id", blockId);
    if (deleteError) {
      setBlockError("No se pudo eliminar el bloqueo. Inténtalo de nuevo.");
      return;
    }
    await refreshBlocks();
    toast.success("Bloqueo eliminado.");
  }

  /* --------------------------------- Render --------------------------------- */

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="eyebrow text-gold-deep">Distribución de la sala</p>
          <h1 className="mt-2 font-display text-[2.4rem] leading-none text-forest sm:text-[3rem]">
            Mesas y plano
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted">
            Arrastra las mesas para colocarlas, cambia su capacidad, tipo, orientación o zona, y
            gestiona bloqueos puntuales. Los cambios se publican en la web al guardar.
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-muted">
            <span>
              <strong className="font-semibold text-forest">{draft.length}</strong>{" "}
              {pluralize(draft.length, "mesa", "mesas")} en el plano
            </span>
            <span>
              <strong className="font-semibold text-forest">{totalCapacity}</strong> plazas activas
            </span>
            <span>
              Aforo configurado: <strong className="font-semibold text-forest">{settings.room_capacity}</strong>
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {dirty && (
            <span className="inline-flex items-center gap-2 text-xs font-semibold text-gold-deep">
              <span className="h-2 w-2 rounded-full bg-gold" aria-hidden />
              Cambios sin guardar
            </span>
          )}
          <button
            type="button"
            onClick={() => {
              void handleDiscard();
            }}
            disabled={!dirty || saving}
            className="btn btn-outline-forest btn-sm"
          >
            <Undo2 className="h-4 w-4" aria-hidden />
            Descartar
          </button>
          <button
            type="button"
            onClick={() => {
              void handleSave();
            }}
            disabled={!dirty || saving}
            className="btn btn-forest btn-sm"
          >
            {saving ? <Spinner /> : <Save className="h-4 w-4" aria-hidden />}
            {saving ? "Guardando…" : "Guardar cambios"}
          </button>
        </div>
      </header>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-[4px] border border-[#e5bfb6] bg-[#fbefec] px-4 py-3 text-sm leading-relaxed text-[#7c2f28]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          <p>{error}</p>
        </div>
      )}

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_372px]">
        {/* Plano */}
        <section className="min-w-0 overflow-hidden rounded-[4px] border border-line bg-warmwhite">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-3 sm:px-5">
            <div>
              <h2 className="font-display text-[1.45rem] leading-none text-forest">Plano editable</h2>
              <p className="mt-1.5 text-xs text-muted">
                Arrastra para mover · Rejilla de 5 unidades · Flechas del teclado para ajustar
              </p>
            </div>
            <button type="button" onClick={addTable} className="btn btn-forest btn-sm">
              <Plus className="h-4 w-4" aria-hidden />
              Añadir mesa
            </button>
          </div>

          <div
            ref={planWrapRef}
            className="relative touch-none select-none outline-none"
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerEnd}
            onPointerCancel={handlePointerEnd}
            onKeyDown={handleKeyboardMove}
          >
            <FloorPlanSvg
              tables={planTables}
              areas={areas}
              mode="admin"
              selectedId={selectedId}
              onSelect={(table) => {
                setSelectedId(table.id);
                setConfirmDelete(false);
              }}
              onTablePointerDown={handleTablePointerDown}
              showGrid
              disabled={saving}
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-4 py-3 text-xs text-muted sm:px-5">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
              <span className="inline-flex items-center gap-2">
                <span className="h-3.5 w-5 rounded-[4px] border-2 border-[#3F6A52] bg-[#DCE9DE]" aria-hidden />
                Activa
              </span>
              <span className="inline-flex items-center gap-2">
                <span className="h-3.5 w-5 rounded-[4px] border-2 border-[#705224] bg-[#C8A872]" aria-hidden />
                Seleccionada
              </span>
              <span className="inline-flex items-center gap-2">
                <span className="h-3.5 w-5 rounded-[4px] border-2 border-dashed border-[#ADA595] bg-[#F2EEE5]" aria-hidden />
                Bloqueada o inactiva
              </span>
            </div>
            <span className="hidden sm:inline">Los cambios se aplican al guardar</span>
          </div>
        </section>

        {/* Inspector + bloqueos */}
        <div className="space-y-5">
          {selected ? (
            <section className="rounded-[4px] border border-line bg-warmwhite">
              <div className="flex items-start justify-between gap-3 border-b border-line px-5 py-4">
                <div>
                  <p className="eyebrow text-gold-deep">Propiedades</p>
                  <h2 className="mt-2 font-display text-[1.75rem] leading-none text-forest">
                    Mesa {selected.number}
                    <span className="ml-2 align-middle font-sans text-[0.65rem] font-semibold uppercase tracking-[0.14em] text-muted">
                      {selected.code}
                    </span>
                  </h2>
                </div>
                {selected.isNew && (
                  <span className="rounded-full border border-gold/50 bg-[#f4ead8] px-2.5 py-1 text-[0.6rem] font-bold uppercase tracking-[0.12em] text-[#765a2e]">
                    Nueva
                  </span>
                )}
              </div>

              <div className="space-y-5 px-5 py-5">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="table-number" className="field-label">
                      Número
                    </label>
                    <input
                      id="table-number"
                      type="number"
                      min={1}
                      className="field-input"
                      value={selected.number}
                      onChange={(event) => {
                        const value = Number(event.target.value);
                        if (Number.isFinite(value)) updateSelected({ number: Math.max(1, Math.round(value)) });
                      }}
                    />
                  </div>
                  <div>
                    <label htmlFor="table-code" className="field-label">
                      Código
                    </label>
                    <input
                      id="table-code"
                      type="text"
                      className="field-input uppercase"
                      value={selected.code}
                      maxLength={10}
                      onChange={(event) => updateSelected({ code: event.target.value.toUpperCase() })}
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="table-shape" className="field-label">
                    Tipo de mesa
                  </label>
                  <select
                    id="table-shape"
                    className="field-input"
                    value={selected.shape}
                    onChange={(event) => changeShape(event.target.value as TableShape)}
                  >
                    {SHAPES.map((shape) => (
                      <option key={shape} value={shape}>
                        {SHAPE_LABELS[shape]}
                      </option>
                    ))}
                  </select>
                  <p className="field-hint">{SHAPE_DESCRIPTIONS[selected.shape]}</p>
                </div>

                <div>
                  <span className="field-label">Capacidad y sillas</span>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => changeCapacity(selected.capacity - 1)}
                      disabled={selected.capacity <= 1}
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-line text-forest transition-colors hover:border-forest hover:bg-cream disabled:opacity-35"
                      aria-label="Reducir capacidad"
                    >
                      −
                    </button>
                    <input
                      id="table-capacity"
                      type="number"
                      min={1}
                      max={20}
                      className="field-input w-20 text-center"
                      value={selected.capacity}
                      onChange={(event) => changeCapacity(Number(event.target.value))}
                      aria-label="Número de plazas"
                    />
                    <button
                      type="button"
                      onClick={() => changeCapacity(selected.capacity + 1)}
                      disabled={selected.capacity >= 20}
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-line text-forest transition-colors hover:border-forest hover:bg-cream disabled:opacity-35"
                      aria-label="Aumentar capacidad"
                    >
                      +
                    </button>
                    <p className="text-xs leading-snug text-muted">
                      Se dibujan exactamente{" "}
                      <strong className="font-semibold text-forest">{selected.capacity}</strong>{" "}
                      {pluralize(selected.capacity, "silla", "sillas")}.
                    </p>
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="field-label mb-0">Dimensiones visuales</span>
                    <button
                      type="button"
                      onClick={applyRecommendedSize}
                      className="text-[0.68rem] font-semibold text-forest underline decoration-gold underline-offset-4 hover:text-gold-deep"
                    >
                      Tamaño recomendado
                    </button>
                  </div>
                  <div className="mt-2 grid grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="table-width" className="sr-only">
                        Ancho
                      </label>
                      <input
                        id="table-width"
                        type="number"
                        min={40}
                        max={400}
                        className="field-input"
                        value={selected.width}
                        onChange={(event) => updateSelected({ width: Number(event.target.value) || 40 })}
                        placeholder="Ancho"
                      />
                      <p className="mt-1 text-[0.65rem] text-muted">Ancho (40–400 u.)</p>
                    </div>
                    <div>
                      <label htmlFor="table-height" className="sr-only">
                        Alto
                      </label>
                      <input
                        id="table-height"
                        type="number"
                        min={40}
                        max={300}
                        className="field-input"
                        value={selected.height}
                        onChange={(event) => updateSelected({ height: Number(event.target.value) || 40 })}
                        placeholder="Alto"
                      />
                      <p className="mt-1 text-[0.65rem] text-muted">Alto (40–300 u.)</p>
                    </div>
                  </div>
                  <p className="field-hint">
                    Al cambiar tipo o capacidad ajustamos el tamaño; puedes afinarlo después.
                  </p>
                </div>

                <div>
                  <span className="field-label">Orientación</span>
                  <div className="grid grid-cols-4 gap-2" role="group" aria-label="Rotar mesa">
                    {ROTATIONS.map((rotation) => (
                      <button
                        key={rotation}
                        type="button"
                        onClick={() => updateSelected({ rotation })}
                        aria-pressed={selected.rotation === rotation}
                        className={cn(
                          "flex items-center justify-center gap-1.5 rounded-[3px] border px-2 py-2 text-xs font-semibold transition-colors",
                          selected.rotation === rotation
                            ? "border-forest bg-forest text-cream"
                            : "border-line bg-warmwhite text-forest hover:border-forest/40 hover:bg-cream",
                        )}
                      >
                        {selected.rotation === rotation && rotation !== 0 ? (
                          <RotateCw className="h-3 w-3" aria-hidden />
                        ) : null}
                        {rotation}°
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-1">
                  <div>
                    <label htmlFor="table-area" className="field-label">
                      Zona
                    </label>
                    <select
                      id="table-area"
                      className="field-input"
                      value={selected.area_id}
                      onChange={(event) => updateSelected({ area_id: event.target.value })}
                    >
                      {areas.map((area) => (
                        <option key={area.id} value={area.id}>
                          {area.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="table-location" className="field-label">
                      Ubicación dentro de la zona
                    </label>
                    <input
                      id="table-location"
                      type="text"
                      className="field-input"
                      value={selected.location_label}
                      maxLength={120}
                      placeholder="Ej.: Ventanal del jardín"
                      onChange={(event) => updateSelected({ location_label: event.target.value })}
                    />
                  </div>
                </div>

                <div>
                  <span className="field-label">Ambiente y características</span>
                  <div className="mt-1.5 flex flex-wrap gap-2">
                    {ALL_TABLE_FEATURES.map((feature) => {
                      const active = selected.features.includes(feature);
                      return (
                        <button
                          key={feature}
                          type="button"
                          onClick={() => toggleFeature(feature)}
                          aria-pressed={active}
                          className={cn(
                            "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[0.7rem] font-semibold transition-colors",
                            active
                              ? "border-forest bg-forest text-cream"
                              : "border-line bg-warmwhite text-muted hover:border-forest/40 hover:text-forest",
                          )}
                        >
                          {active && <Check className="h-3 w-3" aria-hidden />}
                          {FEATURE_LABELS[feature] || feature}
                        </button>
                      );
                    })}
                  </div>
                  <p className="field-hint">
                    Se usan en los filtros de ambiente del plano público.
                  </p>
                </div>

                <div className="space-y-3 rounded-[4px] border border-line bg-cream/45 p-4">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <label htmlFor="table-active" className="text-sm font-semibold text-forest">
                        Mesa activa
                      </label>
                      <p className="mt-0.5 text-xs text-muted">Si se desactiva, desaparece del plano público.</p>
                    </div>
                    <Switch
                      id="table-active"
                      checked={selected.is_active}
                      onCheckedChange={(checked) => updateSelected({ is_active: checked })}
                      label="Mesa activa"
                    />
                  </div>
                  <div className="h-px bg-line" />
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <label htmlFor="table-blocked" className="text-sm font-semibold text-forest">
                        Bloquear mesa
                      </label>
                      <p className="mt-0.5 text-xs text-muted">No se podrá reservar hasta desbloquearla.</p>
                    </div>
                    <Switch
                      id="table-blocked"
                      checked={selected.is_blocked}
                      onCheckedChange={(checked) => updateSelected({ is_blocked: checked })}
                      label="Bloquear mesa"
                    />
                  </div>
                  {selected.is_blocked && (
                    <div>
                      <label htmlFor="table-blocked-reason" className="field-label">
                        Motivo del bloqueo
                      </label>
                      <input
                        id="table-blocked-reason"
                        type="text"
                        className="field-input"
                        value={selected.blocked_reason ?? ""}
                        maxLength={240}
                        placeholder="Ej.: mesa en mantenimiento"
                        onChange={(event) => updateSelected({ blocked_reason: event.target.value })}
                      />
                    </div>
                  )}
                </div>

                <div className="border-t border-line pt-4">
                  {confirmDelete ? (
                    <div className="rounded-[4px] border border-[#e5bfb6] bg-[#fbefec] p-3.5">
                      <p className="text-xs leading-relaxed text-[#7c2f28]">
                        {selected.isNew
                          ? "¿Quitar esta mesa nueva del borrador?"
                          : `¿Eliminar la mesa ${selected.code}? Si tiene reservas asociadas no se podrá eliminar; en ese caso desactívala.`}
                      </p>
                      <div className="mt-3 flex gap-2">
                        <button type="button" onClick={deleteSelected} className="btn btn-danger btn-sm">
                          <Trash2 className="h-3.5 w-3.5" aria-hidden />
                          Sí, eliminar
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDelete(false)}
                          className="btn btn-outline-forest btn-sm"
                        >
                          Cancelar
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(true)}
                      className="inline-flex items-center gap-2 text-xs font-semibold text-[#8d332c] transition-colors hover:text-[#6f241f]"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden />
                      Eliminar mesa
                    </button>
                  )}
                </div>
              </div>
            </section>
          ) : (
            <section className="rounded-[4px] border border-dashed border-line bg-warmwhite p-6 text-center">
              <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-line bg-cream/60 text-gold-deep">
                <Armchair className="h-5 w-5" aria-hidden />
              </span>
              <h2 className="mt-4 font-display text-[1.6rem] leading-tight text-forest">
                Selecciona una mesa
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                Haz clic sobre cualquier mesa del plano para editar sus propiedades o añade una
                nueva.
              </p>
            </section>
          )}

          {/* Bloqueos puntuales */}
          <section className="rounded-[4px] border border-line bg-warmwhite">
            <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-4">
              <div>
                <p className="eyebrow text-gold-deep">Disponibilidad</p>
                <h2 className="mt-2 font-display text-[1.55rem] leading-none text-forest">
                  Bloqueos puntuales
                </h2>
              </div>
              <span className="flex h-9 w-9 items-center justify-center rounded-full border border-line bg-cream/60 text-gold-deep">
                <CalendarOff className="h-4 w-4" aria-hidden />
              </span>
            </div>

            <div className="px-5 py-5">
              {!selected ? (
                <p className="text-sm text-muted">Selecciona una mesa para programar bloqueos.</p>
              ) : selected.isNew ? (
                <p className="rounded-[3px] border border-line bg-cream/45 px-4 py-3 text-xs leading-relaxed text-muted">
                  Guarda primero la mesa nueva para poder programar bloqueos puntuales.
                </p>
              ) : (
                <>
                  {blockError && (
                    <div
                      role="alert"
                      className="mb-4 flex items-start gap-2.5 rounded-[4px] border border-[#e5bfb6] bg-[#fbefec] px-3.5 py-2.5 text-xs leading-relaxed text-[#7c2f28]"
                    >
                      <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden />
                      <p>{blockError}</p>
                    </div>
                  )}

                  <div className="mb-4 flex items-center justify-between gap-3">
                    <p className="text-xs text-muted">
                      Bloqueos de <strong className="font-semibold text-forest">Mesa {selected.number}</strong>
                    </p>
                    <span className="text-[0.68rem] text-muted">
                      {selectedBlocks.length} {pluralize(selectedBlocks.length, "bloqueo", "bloqueos")}
                    </span>
                  </div>

                  {selectedBlocks.length === 0 ? (
                    <p className="rounded-[3px] border border-dashed border-line bg-cream/35 px-4 py-3 text-xs leading-relaxed text-muted">
                      Esta mesa no tiene bloqueos programados.
                    </p>
                  ) : (
                    <ul className="mb-5 space-y-2">
                      {selectedBlocks.map((block) => (
                        <li
                          key={block.id}
                          className="flex items-start justify-between gap-3 rounded-[3px] border border-line bg-cream/40 px-3.5 py-2.5"
                        >
                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-forest">
                              {formatDateMedium(block.block_date)}
                            </p>
                            <p className="mt-0.5 text-[0.68rem] text-muted">
                              {block.start_time.startsWith("00:00") && block.end_time.startsWith("23:59")
                                ? "Todo el día"
                                : formatTimeRange(block.start_time, block.end_time)}
                              {block.reason ? ` · ${block.reason}` : ""}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              void handleDeleteBlock(block.id);
                            }}
                            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-muted transition-colors hover:bg-[#fbefec] hover:text-[#8d332c]"
                            aria-label={`Eliminar bloqueo del ${block.block_date}`}
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden />
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}

                  <form onSubmit={handleAddBlock} className="space-y-3 border-t border-line pt-4" noValidate>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label htmlFor="block-date" className="field-label">
                          Fecha
                        </label>
                        <input
                          id="block-date"
                          type="date"
                          className="field-input"
                          style={{ minHeight: "2.75rem", fontSize: "0.82rem" }}
                          min={today}
                          value={blockDate}
                          onChange={(event) => setBlockDate(event.target.value)}
                        />
                      </div>
                      <div className="flex items-end pb-1.5">
                        <label className="flex cursor-pointer items-center gap-2.5 text-xs font-medium text-forest">
                          <input
                            type="checkbox"
                            className="h-4 w-4 accent-[#142820]"
                            checked={blockAllDay}
                            onChange={(event) => setBlockAllDay(event.target.checked)}
                          />
                          Todo el día
                        </label>
                      </div>
                    </div>

                    {!blockAllDay && (
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label htmlFor="block-start" className="field-label">
                            Desde
                          </label>
                          <input
                            id="block-start"
                            type="time"
                            className="field-input"
                            style={{ minHeight: "2.75rem", fontSize: "0.82rem" }}
                            value={blockStart}
                            onChange={(event) => setBlockStart(event.target.value)}
                          />
                        </div>
                        <div>
                          <label htmlFor="block-end" className="field-label">
                            Hasta
                          </label>
                          <input
                            id="block-end"
                            type="time"
                            className="field-input"
                            style={{ minHeight: "2.75rem", fontSize: "0.82rem" }}
                            value={blockEnd}
                            onChange={(event) => setBlockEnd(event.target.value)}
                          />
                        </div>
                      </div>
                    )}

                    <div>
                      <label htmlFor="block-reason" className="field-label">
                        Motivo <span className="font-normal text-muted">(opcional)</span>
                      </label>
                      <input
                        id="block-reason"
                        type="text"
                        className="field-input"
                        value={blockReason}
                        maxLength={240}
                        placeholder="Mantenimiento, evento privado…"
                        onChange={(event) => setBlockReason(event.target.value)}
                      />
                    </div>

                    <button type="submit" disabled={blockSaving} className="btn btn-forest btn-sm w-full">
                      {blockSaving ? <Spinner /> : <Plus className="h-4 w-4" aria-hidden />}
                      {blockSaving ? "Añadiendo…" : "Añadir bloqueo"}
                    </button>
                    <p className="text-[0.68rem] leading-relaxed text-muted">
                      No se puede bloquear una mesa en un horario con reservas confirmadas. La
                      disponibilidad pública se actualiza al instante.
                    </p>
                  </form>
                </>
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
