import { expect, test, devices } from "@playwright/test";
import { findOpenSlot, loginAsAdmin, selectDateInCalendar } from "./helpers";

test.use({ ...devices["Pixel 7"] });

async function expectNoHorizontalOverflow(page: import("@playwright/test").Page) {
  const overflow = await page.evaluate(() => {
    const width = window.innerWidth;
    return {
      scrollWidth: document.documentElement.scrollWidth,
      width,
    };
  });
  expect(overflow.scrollWidth, `scrollWidth ${overflow.scrollWidth} > viewport ${overflow.width}`).toBeLessThanOrEqual(
    overflow.width + 1,
  );
}

test.describe("Experiencia móvil", () => {
  test("home móvil: menú desplegable, navegación y sin desbordamientos", async ({ page }) => {
    await page.goto("/", { waitUntil: "networkidle" });
    await expectNoHorizontalOverflow(page);
    await expect(page.getByRole("heading", { level: 1 })).toContainText(/Casa Umbría/i);
    await expect(page.locator("#reserva")).toBeAttached();

    // El botón de menú abre el panel de navegación
    const menuButton = page.getByRole("button", { name: "Abrir menú de navegación" });
    await expect(menuButton).toBeVisible();
    await menuButton.click();
    const drawer = page.getByRole("dialog");
    await expect(drawer).toBeVisible();
    await expect(drawer.getByRole("link", { name: "Carta", exact: true })).toBeVisible();
    await drawer.getByRole("link", { name: "Carta", exact: true }).click();
    await page.waitForURL("**/carta");
    await expect(page.getByRole("heading", { level: 1, name: "La carta" })).toBeVisible();
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await expectNoHorizontalOverflow(page);
  });

  test("carta móvil: búsqueda, filtros y ficha del plato adaptada", async ({ page }) => {
    await page.goto("/carta", { waitUntil: "networkidle" });
    await expectNoHorizontalOverflow(page);

    await page.getByLabel("Buscar platos o ingredientes").fill("trufa");
    await expect(
      page.getByRole("heading", { name: "Pappardelle al tartufo", exact: true }),
    ).toBeVisible();
    await page.getByRole("button", { name: /Ver detalle de Pappardelle al tartufo/i }).click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    const box = await dialog.boundingBox();
    const viewport = page.viewportSize();
    expect(box).toBeTruthy();
    expect(viewport).toBeTruthy();
    expect(box!.width).toBeLessThanOrEqual(viewport!.width);
    await expect(dialog.getByRole("heading", { name: "Pappardelle al tartufo" }).last()).toBeVisible();
    await expect(dialog.getByRole("link", { name: "Reservar una mesa" })).toBeVisible();
    await dialog.getByRole("button", { name: "Cerrar detalle del plato" }).click();
    await expect(dialog).toHaveCount(0);
    await expectNoHorizontalOverflow(page);
  });

  test("reserva móvil: calendario, plano táctil con zoom, filtros y selección", async ({
    page,
    request,
  }) => {
    const slot = await findOpenSlot(request, {
      partySize: 2,
      minTables: 2,
      startOffsetDays: 1,
    });

    await page.goto("/reservar", { waitUntil: "networkidle" });
    await expectNoHorizontalOverflow(page);
    await selectDateInCalendar(page, slot.date);

    await expect(page.getByRole("heading", { name: "Elija su horario" })).toBeVisible();
    const slotButton = page.locator(`button[aria-label^="${slot.time},"]`).first();
    await expect(slotButton).toBeEnabled({ timeout: 15_000 });
    await slotButton.click();

    await expect(page.getByRole("heading", { name: /¿Cuántos serán/i })).toBeVisible();
    await page.getByRole("button", { name: "Ver mesas disponibles" }).click();

    await expect(page.getByRole("heading", { name: "Elija su mesa" })).toBeVisible();
    await page.waitForSelector('[data-testid^="table-"]', { timeout: 20_000 });
    await expectNoHorizontalOverflow(page);

    // Al 100 % el plano se ve completo; solo aparece desplazamiento al ampliar
    const viewport = page.locator(".plan-viewport");
    await expect(viewport).toBeVisible();
    const fitsComplete = await viewport.evaluate(
      (el) => el.scrollWidth <= el.clientWidth + 2 && el.scrollHeight <= el.clientHeight + 2,
    );
    expect(fitsComplete).toBe(true);

    await page.getByRole("button", { name: "Ampliar zoom del plano" }).click();
    await expect(page.getByText("125%", { exact: true })).toBeVisible();
    const scrollableZoomed = await viewport.evaluate(
      (el) => el.scrollWidth > el.clientWidth + 10,
    );
    expect(scrollableZoomed).toBe(true);
    await page.getByRole("button", { name: "Reducir zoom del plano" }).click();
    await expect(page.getByText("100%", { exact: true })).toBeVisible();

    // Seleccionar una mesa desde los accesos táctiles disponibles
    const quickPick = page.locator('button[aria-label^="Seleccionar mesa"]').first();
    await quickPick.scrollIntoViewIfNeeded();
    const chipLabel = (await quickPick.getAttribute("aria-label")) || "";
    const numberMatch = chipLabel.match(/Seleccionar mesa (\d+)/);
    expect(numberMatch).toBeTruthy();
    const tableNumber = numberMatch![1];
    await quickPick.click();

    await expect(page.getByText("Tu selección")).toBeVisible();
    await expect(
      page.getByRole("heading", { name: `Mesa ${tableNumber}`, exact: true }),
    ).toBeVisible();
    await expect(page.getByRole("button", { name: "Continuar con esta mesa" })).toBeVisible();
    await expect(
      page.locator(`[data-testid="table-M${tableNumber.padStart(2, "0")}"]`),
    ).toHaveAttribute("data-status", "selected");
    await expectNoHorizontalOverflow(page);
  });

  test("panel móvil: login, menú lateral y navegación entre secciones", async ({ page }) => {
    await loginAsAdmin(page);
    await expect(page.getByText("Reservas hoy")).toBeVisible();
    await expectNoHorizontalOverflow(page);

    await page.getByRole("button", { name: "Abrir menú del panel" }).click();
    const drawer = page.getByRole("dialog");
    await expect(drawer).toBeVisible();
    await drawer.getByRole("link", { name: "Reservas", exact: true }).click();
    await page.waitForURL("**/admin/reservas");
    await expect(page.getByRole("heading", { level: 1, name: "Reservas" })).toBeVisible();
    await expectNoHorizontalOverflow(page);

    await page.getByRole("button", { name: "Abrir menú del panel" }).click();
    await page.getByRole("dialog").getByRole("link", { name: "Carta", exact: true }).click();
    await page.waitForURL("**/admin/carta");
    await expect(page.getByRole("heading", { level: 1, name: "La carta" })).toBeVisible();
    await expectNoHorizontalOverflow(page);
  });
});
