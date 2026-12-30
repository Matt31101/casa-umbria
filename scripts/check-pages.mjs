// Comprueba el sitio publico ya construido (site-pages/out) simulando GitHub Pages
// bajo /casa-umbria/. Uso: npm run build:pages && npm run verify:pages
import assert from "node:assert/strict";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium, devices } from "playwright";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const outDir = path.join(root, "site-pages", "out");
const prefix = process.env.NEXT_PUBLIC_BASE_PATH ?? "/casa-umbria";
const shotsDir = process.env.PAGES_SHOTS_DIR || null;

if (!fs.existsSync(path.join(outDir, "index.html"))) {
  console.error("Falta site-pages/out. Ejecuta primero: npm run build:pages");
  process.exit(1);
}
if (shotsDir) fs.mkdirSync(shotsDir, { recursive: true });

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".svg": "image/svg+xml",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".avif": "image/avif",
  ".woff2": "font/woff2",
  ".ico": "image/x-icon",
};

const server = http.createServer((req, res) => {
  const pathname = decodeURIComponent(new URL(req.url, "http://localhost").pathname);
  const notFound = () => {
    res.writeHead(404, { "Content-Type": "text/html; charset=utf-8" });
    res.end(fs.readFileSync(path.join(outDir, "404.html")));
  };
  if (pathname === "/" || pathname === "" || pathname === prefix) {
    res.writeHead(302, { Location: `${prefix}/` });
    return res.end();
  }
  if (!pathname.startsWith(`${prefix}/`)) return notFound();
  const relative = pathname.slice(prefix.length + 1);
  const candidate = path.resolve(outDir, relative);
  if (!candidate.startsWith(outDir)) return notFound();
  let file = candidate;
  if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, "index.html");
  if (!fs.existsSync(file)) {
    if (fs.existsSync(path.join(candidate, "index.html"))) {
      res.writeHead(301, { Location: `${prefix}/${relative.replace(/\/?$/, "/")}` });
      return res.end();
    }
    return notFound();
  }
  res.writeHead(200, { "Content-Type": MIME[path.extname(file).toLowerCase()] || "application/octet-stream" });
  fs.createReadStream(file).pipe(res);
});

await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
const { port } = server.address();
const origin = `http://127.0.0.1:${port}`;
const BASE = `${origin}${prefix}/`;
console.log(`Servidor de prueba: ${BASE}`);

const browser = await chromium.launch();
const failures = [];
const consoleErrors = [];
let expectingNotFound = false;

function attach(page, label) {
  page.on("console", (message) => {
    if (message.type() !== "error") return;
    if (expectingNotFound && message.text().includes("404")) return;
    consoleErrors.push(`${label}: ${message.text().slice(0, 300)}`);
  });
  page.on("pageerror", (error) => consoleErrors.push(`${label}: ${error.message.slice(0, 300)}`));
  page.on("response", (response) => {
    if (response.status() >= 400 && !(expectingNotFound && response.url().includes("no-existe"))) {
      failures.push(`${label}: ${response.status()} ${response.url()}`);
    }
  });
}

async function expectNoOverflow(page, label) {
  const overflow = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    width: window.innerWidth,
  }));
  assert.ok(
    overflow.scrollWidth <= overflow.width + 1,
    `${label}: scrollWidth ${overflow.scrollWidth} > ${overflow.width}`,
  );
}

async function shot(page, name, viewport = { width: 1440, height: 950 }) {
  if (!shotsDir) return;
  await page.setViewportSize(viewport);
  await page.screenshot({ path: path.join(shotsDir, `${name}.jpg`), type: "jpeg", quality: 84 });
}

try {
  // ---------------- Escritorio ----------------
  const context = await browser.newContext({ viewport: { width: 1440, height: 950 }, locale: "es-ES" });
  const page = await context.newPage();
  attach(page, "escritorio");

  await page.goto(BASE, { waitUntil: "networkidle" });
  await page.waitForTimeout(2200);
  assert.match(await page.title(), /Casa Umbría/);
  assert.match(await page.locator("h1").innerText(), /Casa Umbría/i);
  const hero = await page.evaluate(() => ({
    height: Math.round(document.getElementById("inicio").getBoundingClientRect().height),
    viewport: window.innerHeight,
  }));
  assert.ok(hero.height >= hero.viewport - 2, `La portada debe ocupar el viewport (${hero.height}/${hero.viewport})`);
  await expectNoOverflow(page, "home escritorio");
  await shot(page, "home-hero");

  // Scroll suave desde el CTA de la portada: debe terminar alineado bajo la cabecera.
  await page.locator("#inicio a[href='#reserva']").click();
  await page.waitForTimeout(1500);
  const aligned = await page.evaluate(() => ({
    header: Math.round(document.querySelector("header").getBoundingClientRect().height),
    reservaTop: Math.round(document.getElementById("reserva").getBoundingClientRect().top),
    hash: window.location.hash,
  }));
  assert.equal(aligned.hash, "#reserva");
  assert.ok(
    aligned.reservaTop >= aligned.header - 2 && aligned.reservaTop <= aligned.header + 2,
    `Reserva desalineada: ${JSON.stringify(aligned)}`,
  );
  assert.ok(await page.getByRole("heading", { name: /¿Cuándo le gustaría venir/i }).isVisible());
  await shot(page, "home-reserva");

  // Reserva real en modo estático: disponibilidad y plano vía RPC públicas de Supabase.
  const enabledDays = page.locator("#reserva div.grid-cols-7 button:not([disabled])");
  const dayCount = await enabledDays.count();
  assert.ok(dayCount > 0, "El calendario no tiene días disponibles");
  let slotsLoaded = false;
  for (let i = dayCount - 1; i >= 0 && !slotsLoaded; i--) {
    await enabledDays.nth(i).click();
    await page.getByRole("heading", { name: "Elija su horario" }).waitFor();
    try {
      await page
        .locator(
          '#reserva button[aria-label*="Disponible"]:not([disabled]), #reserva button[aria-label*="Última"]:not([disabled])',
        )
        .first()
        .waitFor({ timeout: 12000 });
      slotsLoaded = true;
    } catch {
      await page.locator("#reserva").getByRole("button", { name: /Cambiar fecha/i }).click();
      await page.waitForTimeout(300);
    }
  }
  assert.ok(slotsLoaded, "No se cargaron horarios reales desde Supabase en la reserva estática");
  const slot = page
    .locator(
      '#reserva button[aria-label*="Disponible"]:not([disabled]), #reserva button[aria-label*="Última"]:not([disabled])',
    )
    .first();
  await slot.click();
  await page.getByRole("heading", { name: /¿Cuántos serán/i }).waitFor();
  await page.getByRole("button", { name: "Ver mesas disponibles" }).click();
  await page.getByRole("heading", { name: "Elija su mesa" }).waitFor();
  await page.waitForSelector('[data-testid^="table-"]', { timeout: 20000 });
  assert.ok(await page.locator('[data-testid^="table-"]').count() >= 10, "El plano no cargó las mesas");
  await page.waitForTimeout(500);
  await shot(page, "home-plano");

  // Carta: navegación, filtros, modal y enlace profundo.
  await page.locator("header").getByRole("link", { name: "Carta", exact: true }).click();
  await page.waitForURL(`${BASE}carta/`);
  await page.waitForLoadState("networkidle");
  await page.waitForTimeout(500);
  assert.ok(await page.getByText("29 platos en 11 apartados").isVisible());
  await page.getByRole("button", { name: "Postres", exact: true }).click();
  await page.getByText("3 platos encontrados").waitFor();
  await page.getByRole("button", { name: "Toda la carta", exact: true }).click();
  await page.getByLabel("Buscar platos o ingredientes").fill("trufa");
  await page.getByText("1 plato encontrado").waitFor();
  await page.getByRole("button", { name: /Ver detalle de Pappardelle al tartufo/i }).click();
  const dialog = page.getByRole("dialog");
  await dialog.waitFor();
  assert.ok(await dialog.getByRole("heading", { name: "Pappardelle al tartufo" }).last().isVisible());
  const openedUrl = new URL(page.url());
  assert.equal(openedUrl.pathname, `${prefix}/carta/`);
  assert.equal(openedUrl.searchParams.get("plato"), "pappardelle-tartufo");
  await dialog.getByRole("button", { name: "Cerrar detalle del plato" }).click();
  await dialog.waitFor({ state: "detached" });

  await page.goto(`${BASE}carta/?plato=pichon-bresse`, { waitUntil: "networkidle" });
  await page.waitForTimeout(700);
  const deepDialog = page.getByRole("dialog");
  await deepDialog.waitFor();
  assert.ok(await deepDialog.getByRole("heading", { name: "Pichón de Bresse lacado" }).last().isVisible());
  await deepDialog.getByRole("button", { name: "Cerrar detalle del plato" }).click();
  await deepDialog.waitFor({ state: "detached" });
  await shot(page, "carta");

  // Páginas internas y enlaces.
  for (const [route, heading] of [
    ["reservar/", /Reserve su mesa/i],
    ["admin/", /El panel del equipo no se publica/i],
    ["legal/aviso-legal/", /Aviso legal/],
    ["legal/privacidad/", /Política de privacidad/],
    ["legal/cookies/", /Política de cookies/],
  ]) {
    const response = await page.goto(`${BASE}${route}`, { waitUntil: "networkidle" });
    assert.equal(response.status(), 200, `${route} respondió ${response.status()}`);
    assert.match(await page.locator("h1").innerText(), heading);
    await expectNoOverflow(page, route);
  }

  const links = new Set();
  for (const target of [BASE, `${BASE}carta/`]) {
    await page.goto(target, { waitUntil: "networkidle" });
    const hrefs = await page.evaluate(() =>
      [...document.querySelectorAll("a[href]")]
        .map((anchor) => anchor.getAttribute("href"))
        .filter((href) => href && href.startsWith("/")),
    );
    for (const href of hrefs) links.add(href.split("#")[0].split("?")[0] || "/");
  }
  for (const href of links) {
    const response = await context.request.get(new URL(href, origin).toString());
    assert.equal(response.status(), 200, `Enlace interno ${href} respondió ${response.status()}`);
  }
  console.log(`Enlaces internos comprobados: ${links.size}`);

  expectingNotFound = true;
  const notFound = await page.goto(`${BASE}no-existe/`, { waitUntil: "networkidle" });
  assert.equal(notFound.status(), 404);
  assert.match(await page.locator("h1").innerText(), /Esta página no está en/);
  expectingNotFound = false;
  await context.close();

  // ---------------- Móvil ----------------
  const mobileContext = await browser.newContext({ ...devices["Pixel 7"], locale: "es-ES" });
  const mobile = await mobileContext.newPage();
  attach(mobile, "móvil");

  await mobile.goto(BASE, { waitUntil: "networkidle" });
  await mobile.waitForTimeout(1800);
  await expectNoOverflow(mobile, "home móvil");
  await shot(mobile, "mobile-home", { width: 412, height: 915 });

  await mobile.getByRole("button", { name: "Abrir menú de navegación" }).click();
  const drawer = mobile.getByRole("dialog");
  await drawer.waitFor();
  await drawer.getByRole("link", { name: "Carta", exact: true }).click();
  await mobile.waitForURL(`${BASE}carta/`);
  await mobile.waitForLoadState("networkidle");
  await mobile.waitForTimeout(500);
  await expectNoOverflow(mobile, "carta móvil");

  await mobile.goto(`${BASE}reservar/`, { waitUntil: "networkidle" });
  await expectNoOverflow(mobile, "reservar móvil");
  assert.ok(await mobile.getByRole("heading", { name: /¿Cuándo le gustaría venir/i }).isVisible());
  await mobileContext.close();
} finally {
  await browser.close();
  await new Promise((resolve) => server.close(resolve));
}

assert.deepEqual(failures, [], `Peticiones fallidas:\n${failures.join("\n")}`);
assert.deepEqual(consoleErrors, [], `Errores de consola:\n${consoleErrors.join("\n")}`);
console.log("Sitio estático verificado: portada, reserva real (RPC Supabase), carta, modal, enlaces, páginas y móvil.");
