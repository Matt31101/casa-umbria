import type { TableShape } from "@/lib/types";

export interface SeatPosition {
  /** Posición final absoluta (tras rotar con la mesa). */
  x: number;
  y: number;
  /** Rotación final en grados. */
  rotation: number;
  width: number;
  height: number;
}

export interface TableGeometry {
  /** Mesa redonda / elíptica o rectángulo redondeado. */
  kind: "ellipse" | "rect";
  cx: number;
  cy: number;
  width: number;
  height: number;
  rotation: number;
  rx: number;
  ry: number;
  cornerRadius: number;
  seats: SeatPosition[];
}

const DEG = Math.PI / 180;

function normalizeAngle(angle: number) {
  const mod = angle % 360;
  return mod < 0 ? mod + 360 : mod;
}

function rotatePoint(x: number, y: number, degrees: number) {
  if (!degrees) return { x, y };
  const rad = degrees * DEG;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);
  return { x: x * cos - y * sin, y: x * sin + y * cos };
}

interface LocalSeat {
  x: number;
  y: number;
  rotation: number;
}

const CHAIR_WIDTH = 20;
const CHAIR_HEIGHT = 10;
const CHAIR_OFFSET = 14;

function roundSeats(width: number, height: number, capacity: number): LocalSeat[] {
  const rx = width / 2;
  const ry = height / 2;
  const seats: LocalSeat[] = [];
  if (capacity <= 0) return seats;

  if (capacity === 1) {
    return [{ x: 0, y: -ry - CHAIR_OFFSET, rotation: 0 }];
  }
  if (capacity === 2) {
    return [
      { x: 0, y: -ry - CHAIR_OFFSET, rotation: 0 },
      { x: 0, y: ry + CHAIR_OFFSET, rotation: 180 },
    ];
  }
  if (capacity === 4) {
    return [
      { x: 0, y: -ry - CHAIR_OFFSET, rotation: 0 },
      { x: rx + CHAIR_OFFSET, y: 0, rotation: 90 },
      { x: 0, y: ry + CHAIR_OFFSET, rotation: 180 },
      { x: -rx - CHAIR_OFFSET, y: 0, rotation: 90 },
    ];
  }

  for (let i = 0; i < capacity; i++) {
    const angle = -90 + (360 / capacity) * i;
    const rad = angle * DEG;
    seats.push({
      x: Math.cos(rad) * (rx + CHAIR_OFFSET),
      y: Math.sin(rad) * (ry + CHAIR_OFFSET),
      rotation: normalizeAngle(angle + 90),
    });
  }
  return seats;
}

function squareSeats(width: number, height: number, capacity: number): LocalSeat[] {
  if (capacity <= 0) return [];
  if (capacity === 1) {
    return [{ x: 0, y: height / 2 + CHAIR_OFFSET, rotation: 180 }];
  }
  if (capacity === 2) {
    return [
      { x: 0, y: -height / 2 - CHAIR_OFFSET, rotation: 0 },
      { x: 0, y: height / 2 + CHAIR_OFFSET, rotation: 180 },
    ];
  }
  if (capacity === 3) {
    return [
      { x: 0, y: -height / 2 - CHAIR_OFFSET, rotation: 0 },
      { x: width / 2 + CHAIR_OFFSET, y: 0, rotation: 90 },
      { x: -width / 2 - CHAIR_OFFSET, y: 0, rotation: 90 },
    ];
  }
  if (capacity === 4) {
    return [
      { x: 0, y: -height / 2 - CHAIR_OFFSET, rotation: 0 },
      { x: width / 2 + CHAIR_OFFSET, y: 0, rotation: 90 },
      { x: 0, y: height / 2 + CHAIR_OFFSET, rotation: 180 },
      { x: -width / 2 - CHAIR_OFFSET, y: 0, rotation: 90 },
    ];
  }
  return rectangleSeats(width, height, capacity);
}

function rectangleSeats(width: number, height: number, capacity: number): LocalSeat[] {
  const seats: LocalSeat[] = [];
  if (capacity <= 0) return seats;

  let ends = 0;
  if (capacity >= 8) ends = 2;
  else if (capacity % 2 === 1) ends = 1;

  const sideTotal = capacity - ends;
  const topCount = Math.ceil(sideTotal / 2);
  const bottomCount = sideTotal - topCount;

  for (let i = 0; i < topCount; i++) {
    const x = -width / 2 + ((i + 1) * width) / (topCount + 1);
    seats.push({ x, y: -height / 2 - CHAIR_OFFSET, rotation: 0 });
  }
  for (let i = 0; i < bottomCount; i++) {
    const x = -width / 2 + ((i + 1) * width) / (bottomCount + 1);
    seats.push({ x, y: height / 2 + CHAIR_OFFSET, rotation: 180 });
  }
  if (ends >= 1) {
    seats.push({ x: width / 2 + CHAIR_OFFSET, y: 0, rotation: 90 });
  }
  if (ends >= 2) {
    seats.push({ x: -width / 2 - CHAIR_OFFSET, y: 0, rotation: 90 });
  }
  return seats;
}

export function computeTableGeometry(input: {
  x: number;
  y: number;
  width: number;
  height: number;
  shape: TableShape;
  capacity: number;
  rotation?: number | null;
}): TableGeometry {
  const width = Math.max(40, Number(input.width) || 80);
  const height = Math.max(40, Number(input.height) || 80);
  const capacity = Math.max(1, Math.round(Number(input.capacity) || 1));
  const rotation = normalizeAngle(Number(input.rotation) || 0);
  const cx = Number(input.x) || 0;
  const cy = Number(input.y) || 0;

  let localSeats: LocalSeat[];
  if (input.shape === "round") {
    localSeats = roundSeats(width, height, capacity);
  } else if (input.shape === "square") {
    localSeats = squareSeats(width, height, capacity);
  } else {
    localSeats = rectangleSeats(width, height, capacity);
  }

  const seats: SeatPosition[] = localSeats.map((seat) => {
    const p = rotatePoint(seat.x, seat.y, rotation);
    return {
      x: cx + p.x,
      y: cy + p.y,
      rotation: normalizeAngle(seat.rotation + rotation),
      width: CHAIR_WIDTH,
      height: CHAIR_HEIGHT,
    };
  });

  const isRound = input.shape === "round";
  const cornerRadius =
    input.shape === "square" ? 10 : input.shape === "rectangular" ? 14 : input.shape === "large" ? 18 : 20;

  return {
    kind: isRound ? "ellipse" : "rect",
    cx,
    cy,
    width,
    height,
    rotation,
    rx: width / 2,
    ry: height / 2,
    cornerRadius,
    seats,
  };
}

/** Caja visual orientada (sin sillas) para halos y etiquetas. */
export function orientedBox(table: {
  x: number;
  y: number;
  width: number;
  height: number;
  rotation?: number | null;
}) {
  const rot = normalizeAngle(Number(table.rotation) || 0);
  const swapped = rot === 90 || rot === 270;
  const w = swapped ? Number(table.height) : Number(table.width);
  const h = swapped ? Number(table.width) : Number(table.height);
  return {
    x: Number(table.x) - w / 2,
    y: Number(table.y) - h / 2,
    width: w,
    height: h,
  };
}
