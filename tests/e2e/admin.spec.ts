import { expect, test, type Page } from "@playwright/test";
import {
  ADMIN_EMAIL,
  ADMIN_PASSWORD,
  addDays,
  findOpenSlot,
  loginAsAdmin,
  todayInMadrid,
  uniqueEmail,
} from "./helpers";

test.describe.configure({ mode: "serial" });

async function saveTables(page: Page) {
  const button = page.getByRole("button", { name: "Guardar cambios" });
  await expect(button).toBeEnabled();
  await button.click();
  await expect(button).toBeDisabled({ timeout: 25_000 });
}

async function saveSettings(page: Page) {
  const button = page.getByRole("button", { name: "Guardar cambios" }).first();
  await expect(button).toBeEnabled();
  await button.click();
  await expect(button).toBeDisabled({ timeout: 25_000 });
}

test.describe("Panel de administración", () => {
  test("autenticación: credenciales incorrectas, acceso, rutas protegidas y cierre de sesión", async ({
    page,
  }) => {
    await page.goto("/admin/login", { waitUntil: "networkidle" });
    await page.getByLabel("Correo electrónico").fill(ADMIN_EMAIL);
    await page.getByLabel("Contraseña", { exact: true }).fill("ContraseñaIncorrecta#1");
    await page.getByRole("button", { name: /Entrar al panel/i }).click();
    await expect(page.getByRole("alert").filter({ hasText: /Correo o contraseña incorrectos/i })).toBeVisible();

    await page.getByLabel("Contraseña", { exact: true }).fill(ADMIN_PASSWORD);
    await page.getByRole("button", { name: /Entrar al panel/i }).click();
    await page.waitForURL((url) => url.pathname === "/admin", { timeout: 25_000 });

    await expect(page.getByRole("heading", { name: /equipo/i })).toBeVisible();
    await expect(page.getByText("Reservas hoy")).toBeVisible();
    await expect(page.getByText("Plazas activas en sala")).toBeVisible();

    // Navegación interna del panel
    await page.getByRole("link", { name: "Reservas", exact: true }).click();
    await page.waitForURL("**/admin/reservas");
    await expect(page.getByRole("heading", { level: 1, name: "Reservas" })).toBeVisible();

    // Cierre de sesión y bloqueo posterior
    await page.getByRole("button", { name: "Cerrar sesión" }).click();
    await page.waitForURL(/\/admin\/login/, { timeout: 20_000 });
    await page.goto("/admin/reservas", { waitUntil: "domcontentloaded" });
    await expect(page).toHaveURL(/\/admin\/login/);
  });

  test("reservas: crear, buscar, modificar, sentar en mesa y cancelar", async ({
    page,
    request,
  }) => {
    const slot = await findOpenSlot(request, {
      partySize: 2,
      minTables: 1,
      startOffsetDays: 3,
    });
    const table = slot.floor.tables.find((t) => t.status === "available")!;
    const email = uniqueEmail("admin.reserva");

    await loginAsAdmin(page, "/admin/reservas");
    await expect(page.getByRole("heading", { level: 1, name: "Reservas" })).toBeVisible();

    await page.getByRole("button", { name: "Nueva reserva" }).click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();

    await dialog.locator("#res-date").fill(slot.date);
    await dialog.locator("#res-time").fill(slot.time);
    await dialog.locator("#res-party").fill("2");
    await dialog.locator("#res-table").selectOption(table.id);
    await dialog.locator("#res-first").fill("María");
    await dialog.locator("#res-last").fill("Prueba Admin");
    await dialog.locator("#res-email").fill(email);
    await dialog.locator("#res-phone").fill("+34 644 555 666");
    await dialog.locator("#res-occasion").selectOption({ label: "Cumpleaños" });
    await dialog.locator("#res-requests").fill("Mesa junto a la ventana.");
    await dialog.locator("#res-notes").fill("Nota interna de prueba.");
    await dialog.getByRole("button", { name: "Crear reserva" }).click();

    await expect(dialog).toHaveCount(0, { timeout: 20_000 });
    await page.getByLabel("Buscar reservas por nombre, referencia, email o teléfono").fill(email);

    const row = page
      .getByRole("button", { name: /Gestionar reserva UMB-[A-Z0-9]{8} de María Prueba Admin/ })
      .first();
    await expect(row).toBeVisible({ timeout: 15_000 });
    const ariaLabel = (await row.getAttribute("aria-label")) || "";
    const reference = ariaLabel.match(/UMB-[A-Z0-9]{8}/)?.[0] || "";
    expect(reference).toMatch(/^UMB-[A-Z0-9]{8}$/);
    await expect(row).toContainText("Confirmada");
    await expect(row).toContainText("Recepción");

    // Editar datos
    await row.click();
    await expect(dialog).toBeVisible();
    await expect(dialog.locator("#res-email")).toHaveValue(email);
    await dialog.locator("#res-first").fill("María Editada");
    await dialog.locator("#res-notes").fill("Nota interna actualizada.");
    await dialog.getByRole("button", { name: "Guardar cambios" }).click();
    await expect(dialog).toHaveCount(0, { timeout: 20_000 });

    const editedRow = page
      .getByRole("button", { name: new RegExp(`Gestionar reserva ${reference} de María Editada Prueba Admin`) })
      .first();
    await expect(editedRow).toBeVisible({ timeout: 15_000 });

    // Cambiar estado a "En sala"
    await editedRow.click();
    await dialog.getByRole("button", { name: "Sentar en mesa" }).click();
    await expect(dialog).toHaveCount(0, { timeout: 20_000 });
    const seatedRow = page
      .getByRole("button", { name: new RegExp(`Gestionar reserva ${reference}`) })
      .first();
    await expect(seatedRow).toContainText("En sala", { timeout: 15_000 });

    // Cancelar con motivo
    await seatedRow.click();
    await dialog.getByRole("button", { name: "Cancelar reserva" }).click();
    await dialog.locator("#cancel-reason").fill("Cambio de planes del cliente");
    await dialog.getByRole("button", { name: "Confirmar cancelación" }).click();
    await expect(dialog).toHaveCount(0, { timeout: 20_000 });
    const cancelledRow = page
      .getByRole("button", { name: new RegExp(`Gestionar reserva ${reference}`) })
      .first();
    await expect(cancelledRow).toContainText("Cancelada", { timeout: 15_000 });

    // La mesa vuelve a estar disponible para el público
    const floorRes = await request.get(
      `/api/floor-plan?date=${slot.date}&time=${slot.time}&party=2`,
    );
    const floor = (await floorRes.json()) as {
      tables: Array<{ id: string; status: string }>;
    };
    expect(floor.tables.find((t) => t.id === table.id)?.status).toBe("available");
  });

  test("mesas: añadir, arrastrar, capacidad y sillas, bloquear y eliminar", async ({
    page,
    request,
  }) => {
    const slot = await findOpenSlot(request, {
      partySize: 2,
      minTables: 1,
      startOffsetDays: 22,
    });

    await loginAsAdmin(page, "/admin/mesas");
    await expect(page.getByRole("heading", { level: 1, name: "Mesas y plano" })).toBeVisible();
    await expect(page.locator('[data-testid="table-M01"]')).toBeVisible();

    // Crear una mesa nueva en el borrador
    await page.getByRole("button", { name: "Añadir mesa" }).click();
    await expect(page.getByText("Nueva", { exact: true })).toBeVisible();
    await page.locator("#table-code").fill("M99");
    await page.locator("#table-number").fill("99");
    await page.locator("#table-shape").selectOption("round");
    await page.locator("#table-capacity").fill("2");
    await page.locator("#table-capacity").blur();
    await page.locator("#table-location").fill("Mesa de prueba E2E");

    const newTable = page.locator('[data-testid="table-M99"]');
    await expect(newTable).toHaveAttribute("data-capacity", "2");
    await expect(newTable).toHaveAttribute("data-seats", "2");

    await saveTables(page);
    await expect(page.getByText(/Plano y mesas guardados/i).first()).toBeVisible({
      timeout: 15_000,
    });

    const floorUrl = `/api/floor-plan?date=${slot.date}&time=${slot.time}&party=2`;
    const floor1 = (await (await request.get(floorUrl)).json()) as {
      tables: Array<{
        id: string;
        code: string;
        capacity: number;
        status: string;
        x: number;
        y: number;
      }>;
    };
    const created = floor1.tables.find((t) => t.code === "M99");
    expect(created).toBeTruthy();
    expect(created?.capacity).toBe(2);
    expect(created?.status).toBe("available");

    // Arrastrar la mesa en el plano y guardar
    const tableLocator = page.locator('[data-testid="table-M99"]');
    await tableLocator.scrollIntoViewIfNeeded();
    const box = await tableLocator.boundingBox();
    expect(box).toBeTruthy();
    const startX = box!.x + box!.width / 2;
    const startY = box!.y + box!.height / 2;
    await page.mouse.move(startX, startY);
    await page.mouse.down();
    await page.mouse.move(startX + 48, startY + 28, { steps: 8 });
    await page.mouse.up();
    await page.waitForTimeout(250);
    await expect(page.getByText("Cambios sin guardar")).toBeVisible();
    await saveTables(page);
    await expect(page.getByText(/Plano y mesas guardados/i).last()).toBeVisible({
      timeout: 15_000,
    });

    const floor2 = (await (await request.get(floorUrl)).json()) as typeof floor1;
    const moved = floor2.tables.find((t) => t.code === "M99");
    expect(moved).toBeTruthy();
    expect(moved!.x !== created!.x || moved!.y !== created!.y).toBe(true);

    // La mesa sigue seleccionada tras guardar: programar un bloqueo de todo el día
    await expect(page.locator("#table-code")).toHaveValue("M99");
    await page.locator("#block-date").fill(slot.date);
    await page.locator("#block-reason").fill("Prueba E2E de bloqueo");
    await page.getByLabel("Todo el día").check();
    await page.getByRole("button", { name: "Añadir bloqueo" }).click();
    await expect(page.getByText(/Bloqueo añadido a la mesa M99/i)).toBeVisible({
      timeout: 15_000,
    });

    const floorBlocked = (await (await request.get(floorUrl)).json()) as typeof floor1;
    expect(floorBlocked.tables.find((t) => t.code === "M99")?.status).toBe("blocked");

    // Eliminar el bloqueo
    await page.getByRole("button", { name: /Eliminar bloqueo del/ }).first().click();
    await expect(page.getByText("Bloqueo eliminado.")).toBeVisible({ timeout: 15_000 });
    const floorUnblocked = (await (await request.get(floorUrl)).json()) as typeof floor1;
    expect(floorUnblocked.tables.find((t) => t.code === "M99")?.status).toBe("available");

    // Eliminar la mesa de prueba y guardar
    await page.getByRole("button", { name: "Eliminar mesa" }).click();
    await page.getByRole("button", { name: "Sí, eliminar" }).click();
    await saveTables(page);
    await expect(page.getByText(/Plano y mesas guardados/i).last()).toBeVisible({
      timeout: 15_000,
    });

    const floorDeleted = (await (await request.get(floorUrl)).json()) as typeof floor1;
    expect(floorDeleted.tables.find((t) => t.code === "M99")).toBeUndefined();
  });

  test("carta: crear plato con fotografía, agotarlo, editarlo, categorías y eliminar", async ({
    page,
  }) => {
    const stamp = Date.now();
    const dishName = `Tarta E2E ${stamp}`;
    const dishSlug = `tarta-e2e-${stamp}`;
    const categoryName = `Cat E2E ${stamp}`;

    await loginAsAdmin(page, "/admin/carta");
    await expect(page.getByRole("heading", { level: 1, name: "La carta" })).toBeVisible();
    await expect(page.getByText("29 platos").first()).toBeVisible();

    // Crear plato
    await page.getByRole("button", { name: "Nuevo plato" }).click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await dialog.locator("#dish-name").fill(dishName);
    await expect(dialog.locator("#dish-slug")).toHaveValue(dishSlug);
    await dialog.locator("#dish-category").selectOption({ label: "Postres" });
    await dialog.locator("#dish-price").fill("12,50");
    await dialog.locator("#dish-order").fill("9");
    await dialog.locator("#dish-description").fill("Postre de prueba creado desde el panel de administración.");
    await dialog.locator("#dish-ingredients").fill("chocolate, avellana, nata");
    await dialog.locator("#dish-image").setInputFiles("public/images/menu/pastel-vainilla-frambuesas.jpg");
    await expect(dialog.getByAltText("Vista previa del plato")).toBeVisible({ timeout: 25_000 });
    await dialog.getByRole("checkbox", { name: "Vegetariano", exact: true }).check();
    await dialog.getByRole("button", { name: "Crear plato" }).click();
    await expect(dialog).toHaveCount(0, { timeout: 25_000 });
    await expect(page.getByText("Plato añadido a la carta.")).toBeVisible({ timeout: 10_000 });

    const dishRow = () =>
      page
        .locator("section li")
        .filter({ has: page.getByRole("heading", { name: dishName, exact: true }) })
        .first();

    await page.getByLabel("Buscar platos", { exact: true }).fill(dishName);
    await expect(dishRow()).toBeVisible({ timeout: 10_000 });
    await expect(dishRow()).toContainText("12,50");

    // Visible en la carta pública con su ficha
    await page.goto(`/carta?plato=${dishSlug}`, { waitUntil: "networkidle" });
    const publicDialog = page.getByRole("dialog");
    await expect(publicDialog).toBeVisible();
    await expect(publicDialog.getByRole("heading", { name: dishName }).last()).toBeVisible();
    await expect(publicDialog.getByText(/12,50\s*€/)).toBeVisible();
    await expect(publicDialog.getByText("chocolate", { exact: true })).toBeVisible();
    await expect(publicDialog.getByText("Vegetariano").first()).toBeVisible();
    await expect(publicDialog.getByRole("link", { name: "Reservar una mesa" })).toBeVisible();

    // Marcar como agotado
    await page.goto("/admin/carta", { waitUntil: "networkidle" });
    await page.getByLabel("Buscar platos", { exact: true }).fill(dishName);
    await expect(dishRow()).toBeVisible();
    await dishRow().getByRole("switch").click();
    await expect(dishRow().getByText("Agotado", { exact: true })).toBeVisible({ timeout: 10_000 });
    await expect(page.getByText(/marcado como agotado/i)).toBeVisible({ timeout: 10_000 });

    await page.goto(`/carta?plato=${dishSlug}`, { waitUntil: "networkidle" });
    await expect(page.getByRole("dialog").getByText("Agotado hoy").first()).toBeVisible();
    await expect(
      page.getByRole("dialog").getByRole("button", { name: "No disponible hoy" }),
    ).toBeDisabled();

    // Editar precio
    await page.goto("/admin/carta", { waitUntil: "networkidle" });
    await page.getByLabel("Buscar platos", { exact: true }).fill(dishName);
    await expect(dishRow()).toBeVisible();
    await dishRow().getByRole("button", { name: `Editar ${dishName}` }).click();
    const editDialog = page.getByRole("dialog");
    await expect(editDialog).toBeVisible();
    await editDialog.locator("#dish-price").fill("13,00");
    await editDialog.getByRole("button", { name: "Guardar cambios" }).click();
    await expect(editDialog).toHaveCount(0, { timeout: 25_000 });
    await expect(dishRow()).toContainText("13", { timeout: 10_000 });

    // Gestión de categorías: crear y eliminar una categoría vacía
    await page.getByRole("tab", { name: /Categorías/ }).click();
    await page.getByRole("button", { name: "Nueva categoría" }).click();
    const categoryDialog = page.getByRole("dialog");
    await expect(categoryDialog).toBeVisible();
    await categoryDialog.locator("#category-name").fill(categoryName);
    await categoryDialog.locator("#category-order").fill("99");
    await categoryDialog.getByRole("button", { name: "Crear categoría" }).click();
    await expect(categoryDialog).toHaveCount(0, { timeout: 20_000 });

    const categoryRow = page
      .locator("section li")
      .filter({ has: page.getByRole("heading", { name: categoryName, exact: true }) })
      .first();
    await expect(categoryRow).toBeVisible({ timeout: 10_000 });
    await categoryRow.getByRole("button", { name: `Eliminar categoría ${categoryName}` }).click();
    await categoryRow.getByRole("button", { name: "Eliminar", exact: true }).click();
    await expect(categoryRow).toHaveCount(0, { timeout: 15_000 });

    // Eliminar el plato de prueba
    await page.getByRole("tab", { name: /Platos/ }).click();
    await page.getByLabel("Buscar platos", { exact: true }).fill(dishName);
    await expect(dishRow()).toBeVisible();
    await dishRow().getByRole("button", { name: `Eliminar ${dishName}` }).click();
    await dishRow().getByRole("button", { name: "Eliminar", exact: true }).click();
    await expect(dishRow()).toHaveCount(0, { timeout: 15_000 });
    await page.getByLabel("Buscar platos", { exact: true }).fill("");
    await expect(page.getByText("29 platos").first()).toBeVisible({ timeout: 10_000 });
  });

  test("ajustes: validación, identidad, logotipo, horarios y reflejo público", async ({
    page,
    request,
  }) => {
    await loginAsAdmin(page, "/admin/ajustes");
    await expect(page.getByRole("heading", { level: 1, name: "Ajustes" })).toBeVisible();

    // Validación en cliente/servidor: aforo 0
    await page.locator("#set-room-capacity").fill("0");
    await page.getByRole("button", { name: "Guardar cambios" }).first().click();
    await expect(page.getByRole("alert").filter({ hasText: /aforo máximo por servicio/i })).toBeVisible();
    await page.locator("#set-room-capacity").fill("56");

    const originalTagline = await page.locator("#set-tagline").inputValue();
    const originalKicker = await page.locator("#set-hero-kicker").inputValue();
    const tempTagline = `Cocina de raíz, edición E2E ${Date.now()}.`;
    const tempKicker = "Cocina de mercado · Prueba E2E";

    await page.locator("#set-tagline").fill(tempTagline);
    await page.locator("#set-hero-kicker").fill(tempKicker);

    // Subida y retirada de logotipo
    await page.locator("#logo-file").setInputFiles("public/images/menu/pichon-bresse.jpg");
    await expect(page.getByAltText("Vista previa del logotipo")).toBeVisible({ timeout: 25_000 });
    await page.getByRole("button", { name: "Quitar", exact: true }).click();
    await expect(page.getByAltText("Vista previa del logotipo")).toHaveCount(0);

    // Abrir el lunes (cerrado por defecto) con un servicio nuevo
    const mondayBlock = page.getByTestId("day-block-Lunes");
    await mondayBlock.scrollIntoViewIfNeeded();
    await mondayBlock.getByRole("button", { name: "Añadir servicio" }).click();
    await expect(mondayBlock.locator('input[type="time"]').first()).toHaveValue("13:00");
    await expect(mondayBlock.locator('input[type="time"]').nth(1)).toHaveValue("16:00");

    await saveSettings(page);
    await expect(page.getByText(/Configuración guardada/)).toBeVisible({ timeout: 15_000 });

    // Reflejo en la web pública
    await page.goto("/", { waitUntil: "networkidle" });
    await expect(page.locator("footer").getByText(tempTagline).first()).toBeVisible();
    await expect(page.getByText(tempKicker).first()).toBeVisible();

    // El lunes ya admite reservas según el servidor
    const today = todayInMadrid();
    let monday = addDays(today, 1);
    for (let i = 0; i < 8; i++) {
      const dow = new Date(`${monday}T12:00:00Z`).getUTCDay();
      if (dow === 1) break;
      monday = addDays(monday, 1);
    }
    const openRes = await request.get(`/api/availability?date=${monday}&party=2`);
    const openData = (await openRes.json()) as {
      is_open: boolean;
      slots: Array<{ time: string; is_available: boolean }>;
    };
    expect(openData.is_open).toBe(true);
    expect(openData.slots.some((s) => s.time === "13:00")).toBe(true);

    // Restaurar la configuración original
    await page.goto("/admin/ajustes", { waitUntil: "networkidle" });
    await page.locator("#set-tagline").fill(originalTagline);
    await page.locator("#set-hero-kicker").fill(originalKicker);
    const mondayAgain = page.getByTestId("day-block-Lunes");
    await mondayAgain.scrollIntoViewIfNeeded();
    await mondayAgain.getByRole("button", { name: "Eliminar servicio Almuerzo del Lunes" }).click();
    await saveSettings(page);
    await expect(page.getByText(/Configuración guardada/)).toBeVisible({ timeout: 15_000 });

    const closedRes = await request.get(`/api/availability?date=${monday}&party=2`);
    const closedData = (await closedRes.json()) as {
      is_open: boolean;
      closed_reason: string | null;
    };
    expect(closedData.is_open).toBe(false);
    expect(closedData.closed_reason).toBe("closed_day");

    await page.goto("/", { waitUntil: "networkidle" });
    await expect(page.locator("footer").getByText(originalTagline).first()).toBeVisible();
  });
});
