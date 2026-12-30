import { expect, type APIRequestContext, type Page } from "@playwright/test";

export const ADMIN_EMAIL = process.env.E2E_ADMIN_EMAIL || "admin@casaumbria.es";
export const ADMIN_PASSWORD = process.env.E2E_ADMIN_PASSWORD || "";

export interface OpenSlot {
  date: string;
  time: string;
  endTime: string;
  floor: {
    valid: boolean;
    tables: Array<{
      id: string;
      code: string;
      number: number;
      capacity: number;
      status: string;
      area_name: string;
      location_label: string;
      capacity_label?: string;
    }>;
  };
}

function pad(n: number) {
  return String(n).padStart(2, "0");
}

export function todayInMadrid() {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Madrid",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  })
    .format(new Date())
    .replace(/\//g, "-");
}

export function addDays(iso: string, days: number) {
  const [y, m, d] = iso.split("-").map(Number);
  const date = new Date(Date.UTC(y, m - 1, d + days, 12));
  return `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())}`;
}

export function monthLabelEs(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  const text = new Intl.DateTimeFormat("es-ES", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(y, m - 1, d, 12)));
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export function uniqueEmail(prefix: string) {
  return `${prefix}.${Date.now()}.${Math.floor(Math.random() * 10000)}@example.com`;
}

export async function findOpenSlot(
  request: APIRequestContext,
  options: {
    partySize?: number;
    minTables?: number;
    startOffsetDays?: number;
    maxDays?: number;
    excludeDates?: string[];
    preferredTime?: string;
  } = {},
): Promise<OpenSlot> {
  const {
    partySize = 2,
    minTables = 2,
    startOffsetDays = 1,
    maxDays = 45,
    excludeDates = [],
    preferredTime,
  } = options;
  const today = todayInMadrid();

  for (let offset = startOffsetDays; offset <= maxDays; offset++) {
    const date = addDays(today, offset);
    if (excludeDates.includes(date)) continue;
    const res = await request.get(`/api/availability?date=${date}&party=${partySize}`);
    if (!res.ok()) continue;
    const data = (await res.json()) as {
      is_open: boolean;
      slots: Array<{ time: string; end_time: string; is_available: boolean; available_tables: number }>;
    };
    if (!data.is_open) continue;
    const orderedSlots = preferredTime
      ? [...data.slots].sort((a, b) =>
          a.time === preferredTime ? -1 : b.time === preferredTime ? 1 : 0,
        )
      : data.slots;

    for (const slot of orderedSlots) {
      if (!slot.is_available || slot.available_tables < minTables) continue;
      const floorRes = await request.get(
        `/api/floor-plan?date=${date}&time=${slot.time}&party=${partySize}`,
      );
      if (!floorRes.ok()) continue;
      const floor = (await floorRes.json()) as OpenSlot["floor"];
      if (!floor.valid) continue;
      const free = floor.tables.filter((t) => t.status === "available");
      if (free.length < minTables) continue;
      return { date, time: slot.time, endTime: slot.end_time, floor };
    }
  }

  throw new Error(`No se encontró ningún hueco libre (party=${partySize}, minTables=${minTables})`);
}

export async function selectDateInCalendar(page: Page, iso: string) {
  const [, , d] = iso.split("-").map(Number);
  const targetLabel = monthLabelEs(iso);
  const heading = page.locator('button[aria-label="Mes anterior"] + p');

  for (let i = 0; i < 6; i++) {
    const current = (await heading.textContent())?.trim();
    if (current === targetLabel) break;
    await page.locator('button[aria-label="Mes siguiente"]').click();
    await expect(heading).not.toHaveText(current || "", { timeout: 5000 });
  }
  await expect(heading).toHaveText(targetLabel);

  const dayButton = page.getByRole("button", { name: new RegExp(`^${d}(,|$)`) }).first();
  await expect(dayButton).toBeEnabled();
  await dayButton.click();
}

export async function loginAsAdmin(page: Page, expectedPath = "/admin") {
  await page.goto(`/admin/login?next=${encodeURIComponent(expectedPath)}`, {
    waitUntil: "domcontentloaded",
  });
  if (new URL(page.url()).pathname !== "/admin/login") {
    if (new URL(page.url()).pathname !== expectedPath) {
      await page.goto(expectedPath, { waitUntil: "domcontentloaded" });
    }
    return;
  }
  if (!ADMIN_PASSWORD) {
    throw new Error("Falta E2E_ADMIN_PASSWORD en el entorno (.env.local) para ejecutar las pruebas E2E.");
  }
  await page.getByLabel("Correo electrónico").fill(ADMIN_EMAIL);
  await page.getByLabel("Contraseña", { exact: true }).fill(ADMIN_PASSWORD);
  await page.getByRole("button", { name: /Entrar al panel/i }).click();
  await page.waitForURL((url) => url.pathname === expectedPath, { timeout: 25_000 });
}

export async function apiGetJson<T>(request: APIRequestContext, url: string): Promise<T> {
  const res = await request.get(url);
  expect(res.ok(), `GET ${url} → ${res.status()}`).toBeTruthy();
  return (await res.json()) as T;
}
