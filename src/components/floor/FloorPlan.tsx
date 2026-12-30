"use client";

import { useCallback, useMemo, useState } from "react";
import { Maximize2, Minus, Plus } from "lucide-react";
import { FEATURE_LABELS, SHAPE_LABELS } from "@/lib/constants";
import { cn } from "@/lib/utils";
import type { RestaurantArea } from "@/lib/types";
import { FloorPlanSvg, PLAN_STATUS_LABELS, type HoverPoint, type PlanTable } from "./FloorPlanSvg";
import { FxAction } from "@/components/ui/FxAction";

interface FloorPlanProps {
  tables: PlanTable[];
  areas: RestaurantArea[];
  selectedId?: string | null;
  onSelect?: (table: PlanTable) => void;
  filteredOutIds?: Set<string>;
  disabled?: boolean;
  className?: string;
}

const MIN_ZOOM = 1;
const MAX_ZOOM = 2.25;
const ZOOM_STEP = 0.25;

export function FloorPlan({
  tables,
  areas,
  selectedId,
  onSelect,
  filteredOutIds,
  disabled = false,
  className,
}: FloorPlanProps) {
  const [zoom, setZoom] = useState(1);
  const [hover, setHover] = useState<{ table: PlanTable; point: HoverPoint } | null>(null);

  const handleHover = useCallback((table: PlanTable | null, point?: HoverPoint) => {
    if (!table || !point) {
      setHover(null);
      return;
    }
    setHover({ table, point });
  }, []);

  const availableCount = useMemo(
    () => tables.filter((t) => t.status === "available" && !filteredOutIds?.has(t.id)).length,
    [tables, filteredOutIds],
  );

  const tooltipStyle = useMemo(() => {
    if (!hover || typeof window === "undefined") return undefined;
    const half = 128;
    const left = Math.min(Math.max(hover.point.x, half + 12), window.innerWidth - half - 12);
    const top = Math.max(hover.point.y - 12, 150);
    return { left, top };
  }, [hover]);

  let tooltipStatus = "";
  let tooltipColor = "#EFE7DB";
  let tooltipHint = "";
  if (hover) {
    const raw = hover.table.status ?? "available";
    const isFiltered = raw === "available" && !!filteredOutIds?.has(hover.table.id);
    const isSelected = hover.table.id === selectedId;
    const visual = isSelected ? "selected" : isFiltered ? "filtered" : raw;
    tooltipStatus = PLAN_STATUS_LABELS[visual] || visual;
    tooltipColor = isSelected
      ? "#F2A48F"
      : visual === "available"
        ? "#F0A18B"
        : visual === "occupied"
          ? "#B9AC9E"
          : "#E3C1B3";
    if (isSelected) tooltipHint = "Continúa para reservar esta mesa";
    else if (visual === "available") tooltipHint = "Haz clic para seleccionar esta mesa";
    else if (visual === "too_small") tooltipHint = "No tiene plazas suficientes para tu grupo";
    else if (visual === "filtered") tooltipHint = "Cambia los filtros para verla disponible";
  }

  return (
    <div className={cn("relative overflow-hidden rounded-[4px] border border-line bg-[#f6f1e7]", className)}>
      <div className="flex items-center justify-between gap-3 border-b border-line/80 bg-warmwhite/80 px-4 py-2.5">
        <p className="text-[0.66rem] font-semibold uppercase tracking-[0.16em] text-muted">
          Plano de sala · {tables.length} mesas
        </p>
        <div className="flex items-center gap-0.5" role="group" aria-label="Controles de zoom del plano">
          <FxAction
            type="button"
            onClick={() => setZoom((z) => Math.max(MIN_ZOOM, Number((z - ZOOM_STEP).toFixed(2))))}
            disabled={zoom <= MIN_ZOOM}
            effect="sheen"
            radius="full"
            className="flex h-8 w-8 items-center justify-center rounded-full text-forest transition-colors hover:bg-forest/8 disabled:opacity-30"
            aria-label="Reducir zoom del plano"
          >
            <Minus className="h-4 w-4" aria-hidden />
          </FxAction>
          <span className="w-12 text-center text-xs font-semibold tabular-nums text-forest" aria-live="polite">
            {Math.round(zoom * 100)}%
          </span>
          <FxAction
            type="button"
            onClick={() => setZoom((z) => Math.min(MAX_ZOOM, Number((z + ZOOM_STEP).toFixed(2))))}
            disabled={zoom >= MAX_ZOOM}
            effect="twin"
            radius="full"
            className="flex h-8 w-8 items-center justify-center rounded-full text-forest transition-colors hover:bg-forest/8 disabled:opacity-30"
            aria-label="Ampliar zoom del plano"
          >
            <Plus className="h-4 w-4" aria-hidden />
          </FxAction>
          <FxAction
            type="button"
            onClick={() => setZoom(1)}
            disabled={zoom === 1}
            effect="glare"
            radius="full"
            wrapperClassName="ml-1"
            className="flex h-8 w-8 items-center justify-center rounded-full text-forest transition-colors hover:bg-forest/8 disabled:opacity-30"
            aria-label="Restablecer zoom"
          >
            <Maximize2 className="h-3.5 w-3.5" aria-hidden />
          </FxAction>
        </div>
      </div>

      <div
        className="plan-viewport relative"
        style={{ maxHeight: zoom > 1 ? "min(78vh, 800px)" : undefined }}
      >
        <div
          className="relative mx-auto"
          style={{
            width: `${zoom * 100}%`,
            minWidth: zoom > 1 ? `${zoom * 620}px` : undefined,
          }}
        >
          <FloorPlanSvg
            tables={tables}
            areas={areas}
            mode="public"
            selectedId={selectedId}
            onSelect={onSelect}
            onHoverChange={handleHover}
            filteredOutIds={filteredOutIds}
            disabled={disabled}
          />
        </div>
      </div>

      <div className="flex items-center justify-between gap-3 border-t border-line/80 bg-warmwhite/80 px-4 py-2.5 text-[0.68rem] text-muted">
        <span className="hidden sm:inline">
          Pasa el cursor sobre una mesa para ver su información.
        </span>
        <span className="sm:hidden">Desliza para explorar y usa + / − para ampliar.</span>
        <span className="shrink-0 font-semibold text-forest">{availableCount} disponibles ahora</span>
      </div>

      {hover && tooltipStyle && (
        <div className="plan-tooltip" style={{ ...tooltipStyle, position: "fixed" }} role="tooltip">
          <div className="flex items-baseline justify-between gap-3">
            <p className="font-display text-[1.05rem] leading-none text-cream">
              Mesa {hover.table.number}
            </p>
            <span className="text-[0.6rem] font-semibold uppercase tracking-[0.16em] text-gold-soft">
              {hover.table.code}
            </span>
          </div>
          <p className="mt-1.5 text-cream/75">
            {hover.table.capacity} plazas · {SHAPE_LABELS[hover.table.shape]}
          </p>
          <p className="text-cream/55">
            {hover.table.area_name || "Sala"} · {hover.table.location_label}
          </p>
          {hover.table.features.length > 0 && (
            <p className="mt-1 text-[0.68rem] text-cream/45">
              {hover.table.features
                .slice(0, 3)
                .map((f) => FEATURE_LABELS[f] || f)
                .join(" · ")}
            </p>
          )}
          <div className="mt-2 flex items-center gap-1.5 border-t border-cream/12 pt-2 text-[0.7rem] font-semibold">
            <span className="h-1.5 w-1.5 rounded-full" style={{ background: tooltipColor }} aria-hidden />
            <span style={{ color: tooltipColor }}>{tooltipStatus}</span>
          </div>
          {tooltipHint && <p className="mt-0.5 text-[0.66rem] text-cream/45">{tooltipHint}</p>}
        </div>
      )}
    </div>
  );
}
