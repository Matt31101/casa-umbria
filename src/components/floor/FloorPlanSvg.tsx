"use client";

import * as React from "react";
import { useId, useState } from "react";
import { PLAN_HEIGHT, PLAN_WIDTH } from "@/lib/constants";
import { cn } from "@/lib/utils";
import type { AdminTableStatus, PublicTableStatus, RestaurantArea, RestaurantTable } from "@/lib/types";
import { computeTableGeometry, orientedBox } from "./plan-geometry";

export interface PlanTable extends RestaurantTable {
  status?: PublicTableStatus | AdminTableStatus;
}

export type HoverPoint = { x: number; y: number };

interface FloorPlanSvgProps {
  tables: PlanTable[];
  areas: RestaurantArea[];
  mode?: "public" | "admin";
  selectedId?: string | null;
  onSelect?: (table: PlanTable) => void;
  onHoverChange?: (table: PlanTable | null, point?: HoverPoint) => void;
  filteredOutIds?: Set<string>;
  disabled?: boolean;
  onTablePointerDown?: (event: React.PointerEvent<SVGGElement>, table: PlanTable) => void;
  showGrid?: boolean;
  className?: string;
}

interface Palette {
  fill: string;
  stroke: string;
  text: string;
  chairFill: string;
  chairStroke: string;
  soft: string;
}

const PALETTES: Record<string, Palette> = {
  available: {
    fill: "#FFFAF3",
    stroke: "#D9472B",
    text: "#1A1511",
    chairFill: "#F7EFE5",
    chairStroke: "#C9A596",
    soft: "#F7EDE2",
  },
  selected: {
    fill: "#D9472B",
    stroke: "#7F2412",
    text: "#1A1511",
    chairFill: "#F6D9CD",
    chairStroke: "#D9472B",
    soft: "#F2C5B5",
  },
  occupied: {
    fill: "#E3D9CD",
    stroke: "#A99B8B",
    text: "#7C7063",
    chairFill: "#EEE6DB",
    chairStroke: "#C1B4A4",
    soft: "#EBE3D8",
  },
  unavailable: {
    fill: "#EFE7DB",
    stroke: "#B7A999",
    text: "#8F8273",
    chairFill: "#F6F0E7",
    chairStroke: "#CFC4B7",
    soft: "#F4EDE3",
  },
};

export const PLAN_STATUS_LABELS: Record<string, string> = {
  available: "Disponible",
  selected: "Seleccionada",
  occupied: "Ocupada en este horario",
  blocked: "Bloqueada por el restaurante",
  too_small: "No disponible para este grupo",
  unavailable: "No disponible",
  inactive: "Fuera de servicio",
  filtered: "No coincide con los filtros",
};

const ZONE_FILLS: Record<string, string> = {
  salon: "#F8F1E7",
  mirador: "#F1E7DA",
  terraza: "url(#terracePattern)",
  privado: "#EEE2D3",
};

const TOP_WINDOWS = [
  { x: 96, width: 198 },
  { x: 468, width: 196 },
  { x: 802, width: 306 },
];

const RIGHT_WINDOWS = [
  { y: 100, height: 170 },
  { y: 318, height: 118 },
];

function Plant({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`} aria-hidden="true">
      <circle r="10" fill="#F1E7DA" stroke="#B9A58F" strokeWidth="1" />
      <path d="M0 3c-1-6-5-9-8-9 0 5 3 8 8 9Z" fill="#C28A70" />
      <path d="M1 3c1-6 5-9 8-9 0 5-3 8-8 9Z" fill="#D9472B" />
      <path d="M0 4V-6" stroke="#6D4A38" strokeWidth="1" strokeLinecap="round" />
    </g>
  );
}

export function FloorPlanSvg({
  tables,
  areas,
  mode = "public",
  selectedId,
  onSelect,
  onHoverChange,
  filteredOutIds,
  disabled = false,
  onTablePointerDown,
  showGrid = false,
  className,
}: FloorPlanSvgProps) {
  const uid = useId().replace(/:/g, "");
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const clearHover = (tableId: string) => {
    if (hoveredId === tableId) {
      setHoveredId(null);
      onHoverChange?.(null);
    }
  };

  return (
    <svg
      viewBox={`0 0 ${PLAN_WIDTH} ${PLAN_HEIGHT}`}
      className={cn("block h-auto w-full select-none", className)}
      role="img"
      aria-label="Plano interactivo del restaurante"
      preserveAspectRatio="xMidYMid meet"
    >
      <defs>
        <pattern id="terracePattern" width="24" height="24" patternUnits="userSpaceOnUse">
          <rect width="24" height="24" fill="#F2E8DB" />
          <path d="M0 24 24 0" stroke="#E2D3C2" strokeWidth="1" />
        </pattern>
        <pattern id={`grid-${uid}`} width="20" height="20" patternUnits="userSpaceOnUse">
          <circle cx="1" cy="1" r="0.9" fill="#1A1511" opacity="0.16" />
        </pattern>
      </defs>

      {/* Fondo de la sala */}
      <rect width={PLAN_WIDTH} height={PLAN_HEIGHT} fill="#F2E9DD" />

      {/* Zonas */}
      {areas.map((area) => (
        <g key={area.id}>
          <rect
            x={Number(area.x)}
            y={Number(area.y)}
            width={Number(area.width)}
            height={Number(area.height)}
            fill={ZONE_FILLS[area.code] || "#F6EFE6"}
            stroke="#D8C9B8"
            strokeWidth="1"
          />
        </g>
      ))}

      {/* Bloque de cocina y barra */}
      <g>
        <rect x="950" y="500" width="220" height="270" fill="#1A1511" />
        <text
          x="1060"
          y="628"
          textAnchor="middle"
          className="font-sans"
          fontSize="10.5"
          fontWeight="700"
          letterSpacing="2.6"
          fill="#D9472B"
        >
          COCINA
        </text>
        <text
          x="1060"
          y="646"
          textAnchor="middle"
          className="font-sans"
          fontSize="8.5"
          fontWeight="600"
          letterSpacing="1.6"
          fill="#EFE7DB"
          opacity="0.55"
        >
          BRASA · PASO
        </text>
        <line x1="1004" y1="664" x2="1116" y2="664" stroke="#EFE7DB" strokeOpacity="0.16" />
        <g fill="none" stroke="#D9472B" strokeOpacity="0.65" strokeWidth="1.2">
          <circle cx="1024" cy="690" r="7" />
          <circle cx="1056" cy="690" r="7" />
          <circle cx="1088" cy="690" r="7" />
          <path d="M1114 684h18M1114 690h18M1114 696h18" stroke="#EFE7DB" strokeOpacity="0.3" />
        </g>
      </g>

      {showGrid && (
        <rect x="30" y="30" width="1140" height="740" fill={`url(#grid-${uid})`} pointerEvents="none" />
      )}

      {/* Muros interiores */}
      <g fill="none" stroke="#1A1511" strokeWidth="5" strokeLinecap="square">
        {/* Salón / Mirador */}
        <path d="M730 30V205" />
        <path d="M730 275V500" />
        {/* Salón / Terraza y Salón / Reservado */}
        <path d="M30 500H140" />
        <path d="M325 500H395" />
        <path d="M545 500H610" />
        <path d="M610 500H700" />
        <path d="M770 500H1170" />
        {/* Terraza / Reservado y Reservado / Cocina */}
        <path d="M610 500V770" />
        <path d="M950 500V560" />
        <path d="M950 620V770" />
      </g>

      {/* Puertas correderas de cristal hacia la terraza */}
      <g fill="none" stroke="#8F6F5A" strokeWidth="2">
        <path d="M140 496H242" />
        <path d="M228 504H325" />
        <path d="M395 496H470" />
        <path d="M456 504H545" />
      </g>
      <g fill="none" stroke="#D9472B" strokeWidth="1.6" strokeLinecap="round">
        <path d="M238 492v16M462 492v16" />
      </g>

      {/* Muro exterior */}
      <rect x="30" y="30" width="1140" height="740" fill="none" stroke="#1A1511" strokeWidth="7" />

      {/* Ventanales superiores */}
      {TOP_WINDOWS.map((win) => {
        const panes = Math.round(win.width / 66);
        return (
          <g key={`top-${win.x}`}>
            <rect x={win.x} y="25.5" width={win.width} height="9" fill="#F7ECDF" stroke="#1A1511" strokeWidth="1.2" />
            <line x1={win.x} y1="30" x2={win.x + win.width} y2="30" stroke="#D9472B" strokeWidth="1.3" />
            {Array.from({ length: panes - 1 }).map((_, i) => {
              const x = win.x + (win.width / panes) * (i + 1);
              return <line key={i} x1={x} y1="25.5" x2={x} y2="34.5" stroke="#1A1511" strokeWidth="1.1" />;
            })}
          </g>
        );
      })}

      {/* Ventanales derechos (mirador) */}
      {RIGHT_WINDOWS.map((win) => {
        const panes = Math.round(win.height / 56);
        return (
          <g key={`right-${win.y}`}>
            <rect x="1165.5" y={win.y} width="9" height={win.height} fill="#F7ECDF" stroke="#1A1511" strokeWidth="1.2" />
            <line x1="1170" y1={win.y} x2="1170" y2={win.y + win.height} stroke="#D9472B" strokeWidth="1.3" />
            {Array.from({ length: panes - 1 }).map((_, i) => {
              const y = win.y + (win.height / panes) * (i + 1);
              return <line key={i} x1="1165.5" y1={y} x2="1174.5" y2={y} stroke="#1A1511" strokeWidth="1.1" />;
            })}
          </g>
        );
      })}

      {/* Puerta principal (izquierda) */}
      <g>
        <rect x="24.5" y="184" width="11" height="72" fill="#F2E9DD" />
        <line x1="30" y1="255" x2="100" y2="255" stroke="#1A1511" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M30 185A70 70 0 0 1 100 255" fill="none" stroke="#D9472B" strokeWidth="1.4" strokeDasharray="3 4" />
      </g>

      {/* Puerta salón / mirador */}
      <g>
        <rect x="724" y="204" width="12" height="72" fill="#F8F1E7" />
        <line x1="730" y1="275" x2="800" y2="275" stroke="#1A1511" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M730 205A70 70 0 0 1 800 275" fill="none" stroke="#D9472B" strokeWidth="1.4" strokeDasharray="3 4" />
      </g>

      {/* Puerta salón reservado */}
      <g>
        <rect x="699" y="494.5" width="72" height="11" fill="#EEE2D3" />
        <line x1="700" y1="500" x2="700" y2="570" stroke="#1A1511" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M770 500A70 70 0 0 1 700 570" fill="none" stroke="#D9472B" strokeWidth="1.4" strokeDasharray="3 4" />
      </g>

      {/* Puerta de servicio */}
      <g>
        <rect x="944.5" y="559" width="11" height="62" fill="#EEE2D3" />
        <line x1="950" y1="620" x2="890" y2="620" stroke="#D9472B" strokeWidth="2" strokeLinecap="round" />
        <path d="M950 560A60 60 0 0 0 890 620" fill="none" stroke="#D9472B" strokeWidth="1.3" strokeDasharray="3 4" />
      </g>

      {/* Plantas decorativas */}
      <Plant x={68} y={456} scale={0.85} />
      <Plant x={694} y={460} scale={0.85} />
      <Plant x={1140} y={458} scale={0.85} />
      <Plant x={68} y={740} scale={0.85} />
      <Plant x={924} y={736} scale={0.8} />

      {/* Etiquetas de zona */}
      {areas.map((area) => (
        <text
          key={`label-${area.id}`}
          x={Number(area.x) + 20}
          y={Number(area.y) + 31}
          className="font-sans"
          fontSize="10.5"
          fontWeight="700"
          letterSpacing="2"
          fill="#1A1511"
          opacity="0.45"
          pointerEvents="none"
        >
          {area.name.toUpperCase()}
        </text>
      ))}

      {/* Mesas y sillas */}
      {tables.map((table) => {
        const rawStatus: string =
          table.status ?? (table.is_active === false ? "inactive" : table.is_blocked ? "blocked" : "available");
        const isFiltered =
          mode === "public" && rawStatus === "available" && !!filteredOutIds?.has(table.id);
        const isSelected = selectedId === table.id;
        const visualStatus = isSelected ? "selected" : isFiltered ? "filtered" : rawStatus;
        const paletteKey = isSelected
          ? "selected"
          : visualStatus === "available"
            ? "available"
            : visualStatus === "occupied"
              ? "occupied"
              : "unavailable";
        const palette = PALETTES[paletteKey];
        const interactive =
          mode === "admin" ? !disabled : rawStatus === "available" && !isFiltered && !disabled;
        const isHovered = hoveredId === table.id && mode === "public";
        const geo = computeTableGeometry(table);
        const box = orientedBox(table);
        const isDashed = ["blocked", "too_small", "unavailable", "inactive"].includes(visualStatus);
        const showBadge = isSelected || ["blocked", "too_small", "unavailable", "inactive"].includes(visualStatus);
        const showCapacity = table.capacity >= 6;
        const strokeWidth = isSelected ? 3 : isHovered && interactive ? 2.8 : 2.2;
        const groupOpacity =
          visualStatus === "filtered" ? 0.26 : visualStatus === "inactive" ? 0.55 : 1;
        const numberSize = showCapacity ? 20 : geo.width >= 86 ? 19 : 16;
        const badgeX = box.x + box.width - 3;
        const badgeY = box.y + 3;

        const activate = () => {
          if (interactive) onSelect?.(table);
        };

        return (
          <g
            key={table.id}
            data-testid={`table-${table.code}`}
            data-table-id={table.id}
            data-code={table.code}
            data-status={visualStatus}
            data-capacity={table.capacity}
            data-seats={geo.seats.length}
            data-selected={isSelected ? "true" : "false"}
            role="button"
            tabIndex={interactive ? 0 : -1}
            aria-label={`Mesa ${table.number} (${table.code}), ${table.capacity} plazas, ${PLAN_STATUS_LABELS[visualStatus] || visualStatus}`}
            aria-pressed={isSelected}
            aria-disabled={!interactive}
            className={cn("plan-table-group", mode === "admin" && "cursor-grab active:cursor-grabbing")}
            style={{ opacity: groupOpacity }}
            onClick={activate}
            onKeyDown={(event) => {
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                activate();
              }
            }}
            onPointerDown={(event) => {
              if (mode === "admin") onTablePointerDown?.(event, table);
            }}
            onMouseEnter={(event) => {
              if (mode !== "public") return;
              setHoveredId(table.id);
              onHoverChange?.(table, { x: event.clientX, y: event.clientY });
            }}
            onMouseLeave={() => {
              if (mode !== "public") return;
              clearHover(table.id);
            }}
            onFocus={(event) => {
              if (mode !== "public") return;
              const rect = event.currentTarget.getBoundingClientRect();
              setHoveredId(table.id);
              onHoverChange?.(table, { x: rect.left + rect.width / 2, y: rect.top + 4 });
            }}
            onBlur={() => {
              if (mode !== "public") return;
              clearHover(table.id);
            }}
          >
            {/* Halo de selección / hover */}
            {isSelected && (
              <rect
                className="selected-halo"
                x={box.x - 11}
                y={box.y - 11}
                width={box.width + 22}
                height={box.height + 22}
                rx={26}
                fill="none"
                stroke="#D9472B"
                strokeWidth="2.4"
                pointerEvents="none"
              />
            )}
            {!isSelected && isHovered && interactive && (
              <rect
                className="plan-hover-halo"
                x={box.x - 8}
                y={box.y - 8}
                width={box.width + 16}
                height={box.height + 16}
                rx={22}
                fill="#1A1511"
                fillOpacity="0.035"
                stroke="#1A1511"
                strokeOpacity="0.24"
                strokeWidth="1.5"
                pointerEvents="none"
              />
            )}

            {/* Área de pulsación cómoda (incluye parte de las sillas) */}
            <rect
              x={box.x - 20}
              y={box.y - 20}
              width={box.width + 40}
              height={box.height + 40}
              fill="transparent"
              aria-hidden="true"
            />

            {/* Sillas */}
            {geo.seats.map((seat, index) => (
              <rect
                key={index}
                x={-seat.width / 2}
                y={-seat.height / 2}
                width={seat.width}
                height={seat.height}
                rx="3.4"
                fill={palette.chairFill}
                stroke={palette.chairStroke}
                strokeWidth="1.2"
                transform={`translate(${seat.x} ${seat.y}) rotate(${seat.rotation})`}
                pointerEvents="none"
              />
            ))}

            {/* Tablero */}
            <g transform={`rotate(${geo.rotation} ${geo.cx} ${geo.cy})`}>
              {geo.kind === "ellipse" ? (
                <ellipse
                  cx={geo.cx}
                  cy={geo.cy}
                  rx={geo.rx}
                  ry={geo.ry}
                  fill={palette.fill}
                  stroke={palette.stroke}
                  strokeWidth={strokeWidth}
                  strokeDasharray={isDashed ? "5 4" : undefined}
                />
              ) : (
                <rect
                  x={geo.cx - geo.width / 2}
                  y={geo.cy - geo.height / 2}
                  width={geo.width}
                  height={geo.height}
                  rx={geo.cornerRadius}
                  fill={palette.fill}
                  stroke={palette.stroke}
                  strokeWidth={strokeWidth}
                  strokeDasharray={isDashed ? "5 4" : undefined}
                />
              )}
              {!isDashed && (
                <rect
                  x={geo.cx - geo.width / 2 + 4}
                  y={geo.cy - geo.height / 2 + 4}
                  width={Math.max(0, geo.width - 8)}
                  height={Math.max(0, geo.height - 8)}
                  rx={geo.kind === "ellipse" ? Math.max(0, geo.ry - 4) : Math.max(0, geo.cornerRadius - 3)}
                  fill="none"
                  stroke="#FFFFFF"
                  strokeOpacity="0.32"
                  strokeWidth="1"
                  pointerEvents="none"
                />
              )}
            </g>

            {/* Número y capacidad */}
            <text
              x={geo.cx}
              y={geo.cy - (showCapacity ? 4 : 0)}
              textAnchor="middle"
              dominantBaseline="central"
              className="font-display"
              fontSize={numberSize}
              fontWeight="600"
              fill={palette.text}
              pointerEvents="none"
            >
              {table.number}
            </text>
            {showCapacity && (
              <text
                x={geo.cx}
                y={geo.cy + 11}
                textAnchor="middle"
                className="font-sans"
                fontSize="7.6"
                fontWeight="700"
                letterSpacing="0.9"
                fill={palette.text}
                opacity="0.68"
                pointerEvents="none"
              >
                {table.capacity} PLAZAS
              </text>
            )}

            {/* Indicador de estado */}
            {showBadge && (
              <g transform={`translate(${badgeX} ${badgeY})`} pointerEvents="none">
                <circle
                  r="7.5"
                  fill={isSelected ? "#1A1511" : palette.stroke}
                  stroke="#F8F1E7"
                  strokeWidth="1.5"
                />
                {isSelected ? (
                  <path
                    d="M-3.2 0.1-1 2.4 3.4-2.3"
                    fill="none"
                    stroke="#EFE7DB"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                ) : (
                  <path
                    d="M-2.6-2.6 2.6 2.6M2.6-2.6-2.6 2.6"
                    fill="none"
                    stroke="#F8F1E7"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                  />
                )}
              </g>
            )}
          </g>
        );
      })}
    </svg>
  );
}
