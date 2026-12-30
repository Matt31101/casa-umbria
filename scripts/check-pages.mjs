// Comprueba la demo estática ya construida (site-demo/out) simulando GitHub Pages
// bajo /casa-umbria/. Uso: npm run build:pages && npm run verify:pages
import assert from "node:assert/strict";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium, devices } from "playwright";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const outDir = path.join(root, "site-demo", "out");
const prefix = process.env.NEXT_PUBLIC_BASE_PATH ?? "/casa-umbria";
const shotsDir = process.env.PAGES_SHOTS_DIR || null;

if (!fs.existsSync(path.join(outDir, "index.html"))) {
  console.error("Falta site-demo/out. Ejecuta primero: npm run build:pages");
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
    consoleErrors.push(`${label}: ${message.text()}`);
  });
  page.on("pageerror", (error) => consoleErrors.push(`${label}: ${error.message}`));
  page.on("response", (response) => {
    if (response.status() >= 400 && !response.url().includes("no-existe")) {
      failures.push(`${label}: ${response.status()} ${response.url()}`);
    }
  });
}

async function waitForImages(page) {
  await page.evaluate(async () => {
    const step = 600;
    for (let y = 0; y <= document.documentElement.scrollHeight; y += step) {
      window.scrollTo(0, y);
      await new Promise((resolve) => setTimeout(resolve, 160));
    }
    window.scrollTo(0, document.documentElement.scrollHeight);
    await new Promise((resolve) => setTimeout(resolve, 300));
  });
  await page
    .waitForFunction(
      () => [...document.images].every((image) => image.complete && image.naturalWidth > 0),
      null,
      { timeout: 15000 },
    )
    .catch(() => {});
  const broken = await page.evaluate(() =>
    [...document.images]
      .filter((image) => !image.complete || image.naturalWidth === 0)
      .map((image) => image.currentSrc || image.src),
  );
  assert.deepEqual(broken, [], `Imágenes sin cargar: ${broken.join(", ")}`);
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
  await page.waitForTimeout(1200);
  assert.match(await page.title(), /Casa Umbría/);
  assert.match(await page.locator("h1").innerText(), /La mesa donde el tiempo/i);
  await expectNoOverflow(page, "home escritorio");
  await shot(page, "home-top");

  // Mesa giratoria: el botón siguiente cambia el plato activo.
  const lazySusan = page.locator(".lazy-susan").locator("xpath=ancestor::div[contains(@class,'max-w-[560px]')]");
  const before = await lazySusan.locator("a").last().innerText();
  await page.getByRole("button", { name: "Plato siguiente" }).click();
  await page.waitForTimeout(1100);
  const after = await lazySusan.locator("a").last().innerText();
  assert.notEqual(before, after, "La mesa giratoria no cambió de plato");

  await waitForImages(page);
  await shot(page, "home-footer");

  // Navegación interna por ancla y a la carta.
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.locator("header").getByRole("link", { name: "La casa", exact: true }).click();
  await page.locator("#historia").waitFor();
  await page.waitForTimeout(800);
  const historiaVisible = await page.locator("#historia").evaluate((element) => {
    const rect = element.getBoundingClientRect();
    return rect.top < window.innerHeight && rect.bottom > 0;
  });
  assert.ok(historiaVisible, "#historia no quedó visible tras la navegación");

  await page.locator("header").getByRole("link", { name: "Carta", exact: true }).click();
  await page.waitForURL(`${BASE}carta/`);
  await page.waitForLoadState("networkidle");
  await page.waitForTimeout(500);
  assert.ok(await page.getByRole("heading", { level: 1, name: "La carta" }).isVisible());
  assert.ok(await page.getByText("29 platos en 11 apartados").isVisible());
  await shot(page, "carta-top");

  // Filtros, búsqueda y modal.
  await page.getByRole("button", { name: "Postres", exact: true }).click();
  await page.getByText("3 platos encontrados").waitFor();
  assert.ok(await page.getByRole("heading", { name: "Pastel de vainilla y frambuesas frescas", exact: true }).isVisible());
  await page.getByRole("button", { name: "Toda la carta", exact: true }).click();
  await page.getByLabel("Buscar platos o ingredientes").fill("trufa");
  await page.getByText("1 plato encontrado").waitFor();
  await page.getByRole("button", { name: /Ver detalle de Pappardelle al tartufo/i }).click();
  const dialog = page.getByRole("dialog");
  await dialog.waitFor();
  assert.ok(await dialog.getByRole("heading", { name: "Pappardelle al tartufo" }).last().isVisible());
  await page.waitForTimeout(400);
  await shot(page, "carta-modal");

  const openedUrl = new URL(page.url());
  assert.equal(openedUrl.pathname, `${prefix}/carta/`);
  assert.equal(openedUrl.searchParams.get("plato"), "pappardelle-tartufo");
  await dialog.getByRole("button", { name: "Cerrar detalle del plato" }).click();
  await dialog.waitFor({ state: "detached" });
  const closedUrl = new URL(page.url());
  assert.equal(closedUrl.pathname, `${prefix}/carta/`);
  assert.equal(closedUrl.searchParams.get("plato"), null);

  await page.getByRole("button", { name: "Borrar búsqueda" }).click();
  await page.getByText("29 platos en 11 apartados").waitFor();
  await waitForImages(page);
  await expectNoOverflow(page, "carta escritorio");
  await shot(page, "carta-footer");

  // Enlace profundo a un plato en la demo estática.
  await page.goto(`${BASE}carta/?plato=pichon-bresse`, { waitUntil: "networkidle" });
  await page.waitForTimeout(500);
  const deepDialog = page.getByRole("dialog");
  await deepDialog.waitFor();
  assert.ok(await deepDialog.getByRole("heading", { name: "Pichón de Bresse lacado" }).last().isVisible());
  await deepDialog.getByRole("button", { name: "Cerrar detalle del plato" }).click();
  await deepDialog.waitFor({ state: "detached" });
  assert.equal(new URL(page.url()).searchParams.get("plato"), null);
  assert.equal(new URL(page.url()).pathname, `${prefix}/carta/`);

  // Todos los enlaces internos de home y carta responden 200.
  const internalLinks = new Set();
  for (const target of [BASE, `${BASE}carta/`]) {
    await page.goto(target, { waitUntil: "networkidle" });
    const hrefs = await page.evaluate(() =>
      [...document.querySelectorAll("a[href]")]
        .map((anchor) => anchor.getAttribute("href"))
        .filter((href) => href && href.startsWith("/")),
    );
    for (const href of hrefs) internalLinks.add(href.split("#")[0].split("?")[0] || "/");
  }
  for (const href of internalLinks) {
    const response = await context.request.get(new URL(href, origin).toString());
    assert.equal(response.status(), 200, `Enlace interno ${href} respondió ${response.status()}`);
  }
  console.log(`Enlaces internos comprobados: ${internalLinks.size}`);

  // Páginas informativas y 404.
  for (const [route, heading] of [
    ["reservar/", /La mesa se elige en/],
    ["admin/", /El panel del equipo vive en/],
    ["legal/aviso-legal/", /Aviso legal/],
    ["legal/privacidad/", /Política de privacidad/],
    ["legal/cookies/", /Política de cookies/],
  ]) {
    const response = await page.goto(`${BASE}${route}`, { waitUntil: "networkidle" });
    assert.equal(response.status(), 200, `${route} respondió ${response.status()}`);
    assert.match(await page.locator("h1").innerText(), heading);
    await expectNoOverflow(page, route);
    if (route === "reservar/") await shot(page, "reservar");
    if (route === "admin/") await shot(page, "admin");
  }
  expectingNotFound = true;
  const notFound = await page.goto(`${BASE}no-existe/`, { waitUntil: "networkidle" });
  assert.equal(notFound.status(), 404);
  assert.match(await page.locator("h1").innerText(), /Esta página no está en/);
  await shot(page, "404");
  await context.close();

  // ---------------- Móvil ----------------
  const mobileContext = await browser.newContext({ ...devices["Pixel 7"], locale: "es-ES" });
  const mobile = await mobileContext.newPage();
  attach(mobile, "móvil");

  await mobile.goto(BASE, { waitUntil: "networkidle" });
  await mobile.waitForTimeout(900);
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
  await shot(mobile, "mobile-carta", { width: 412, height: 915 });

  await mobile.getByRole("button", { name: "Postres", exact: true }).click();
  await mobile.waitForTimeout(350);
  await mobile.getByRole("button", { name: /Ver detalle de Pastel de vainilla y frambuesas frescas/i }).click();
  const mobileDialog = mobile.getByRole("dialog");
  await mobileDialog.waitFor();
  const box = await mobileDialog.boundingBox();
  assert.ok(box && box.width <= 412, "El modal móvil se sale del viewport");
  await mobile.waitForTimeout(350);
  await shot(mobile, "mobile-modal", { width: 412, height: 915 });
  await mobileDialog.getByRole("button", { name: "Cerrar detalle del plato" }).click();
  await mobileDialog.waitFor({ state: "detached" });

  await mobile.goto(`${BASE}reservar/`, { waitUntil: "networkidle" });
  await expectNoOverflow(mobile, "reservar móvil");
  await shot(mobile, "mobile-reservar", { width: 412, height: 915 });
  await mobileContext.close();
} finally {
  await browser.close();
  await new Promise((resolve) => server.close(resolve));
}

assert.deepEqual(failures, [], `Peticiones fallidas:\n${failures.join("\n")}`);
assert.deepEqual(consoleErrors, [], `Errores de consola:\n${consoleErrors.join("\n")}`);
console.log("Demo estática verificada: home, carta, modal, enlaces, páginas informativas, 404 y móvil.");
