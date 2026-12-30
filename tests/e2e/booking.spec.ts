import { expect, test } from "@playwright/test";
import {
  findOpenSlot,
  selectDateInCalendar,
  uniqueEmail,
  type OpenSlot,
} from "./helpers";

test.describe("Reservas y disponibilidad real", () => {
  test("flujo completo: fecha, horario, comensales, plano, datos y confirmación", async ({
    page,
    request,
  }) => {
    const slot: OpenSlot = await findOpenSlot(request, {
      partySize: 4,
      minTables: 3,
      startOffsetDays: 1,
    });
    const targetTable =
      slot.floor.tables.find((t) => t.code === "M05" && t.status === "available") ||
      slot.floor.tables.find((t) => t.status === "available" && t.capacity >= 4)!;
    expect(targetTable).toBeTruthy();

    const guest = {
      firstName: "Lucía",
      lastName: "García Prueba",
      email: uniqueEmail("reserva.ui"),
      phone: "+34 600 123 456",
      requests: "Mesa tranquila si es posible. Celebramos un aniversario.",
    };

    await page.goto("/reservar", { waitUntil: "networkidle" });
    await expect(page.getByRole("heading", { name: /¿Cuándo le gustaría venir/i })).toBeVisible();
    await selectDateInCalendar(page, slot.date);

    // Paso 2 · Horario
    await expect(page.getByRole("heading", { name: "Elija su horario" })).toBeVisible();
    const slotButton = page.locator(`button[aria-label^="${slot.time},"]`).first();
    await expect(slotButton).toBeEnabled({ timeout: 15_000 });
    await slotButton.click();

    // Paso 3 · Comensales
    await expect(page.getByRole("heading", { name: /¿Cuántos serán/i })).toBeVisible();
    await page.getByRole("button", { name: "4 personas", exact: true }).click();
    const continueButton = page.getByRole("button", { name: "Ver mesas disponibles" });
    await expect(continueButton).toBeEnabled({ timeout: 15_000 });
    await continueButton.click();

    // Paso 4 · Plano interactivo
    await expect(page.getByRole("heading", { name: "Elija su mesa" })).toBeVisible();
    const tableSelector = `[data-testid="table-${targetTable.code}"]`;
    await page.waitForSelector(tableSelector, { timeout: 20_000 });

    // Las sillas dibujadas coinciden exactamente con la capacidad real
    for (const code of ["M06", "M12", "M13"]) {
      const locator = page.locator(`[data-testid="table-${code}"]`);
      const capacity = await locator.getAttribute("data-capacity");
      const seats = await locator.getAttribute("data-seats");
      expect(seats, `sillas de ${code}`).toBe(capacity);
    }
    const targetLocator = page.locator(tableSelector);
    expect(await targetLocator.getAttribute("data-seats")).toBe(
      await targetLocator.getAttribute("data-capacity"),
    );

    // Una mesa demasiado pequeña para 4 personas aparece deshabilitada
    const smallTable = page.locator('[data-testid="table-M01"]');
    await expect(smallTable).toHaveAttribute("data-status", "too_small");
    await expect(smallTable).toHaveAttribute("aria-disabled", "true");
    await smallTable.click({ force: true });
    await expect(smallTable).toHaveAttribute("data-selected", "false");
    await expect(page.getByText("Elige tu mesa")).toBeVisible();

    // Hover con información resumida
    await targetLocator.scrollIntoViewIfNeeded();
    await targetLocator.hover();
    const tooltip = page.getByRole("tooltip");
    await expect(tooltip).toBeVisible();
    await expect(tooltip).toContainText(`Mesa ${targetTable.number}`);
    await expect(tooltip).toContainText("Disponible");
    await expect(tooltip).toContainText(`${targetTable.capacity} plazas`);

    // Selección y ficha lateral
    await targetLocator.click();
    await expect(targetLocator).toHaveAttribute("data-status", "selected");
    await expect(page.getByText("Tu selección")).toBeVisible();
    await expect(
      page.getByRole("heading", { name: `Mesa ${targetTable.number}`, exact: true }),
    ).toBeVisible();
    await expect(page.getByText("Disponible para tu reserva")).toBeVisible();

    // Filtros del plano: un tipo de mesa distinto al de la mesa objetivo la atenúa y quita la selección
    const mismatchShape = targetTable.capacity === 10 ? "round" : "group";
    await page.getByLabel("Filtrar por tipo de mesa").selectOption(mismatchShape);
    await expect(targetLocator).toHaveAttribute("data-status", "filtered");
    await expect(page.getByText("Elige tu mesa")).toBeVisible();

    await page.getByLabel("Filtrar por tipo de mesa").selectOption("all");
    await page.getByLabel("Filtrar por ubicación").selectOption({ label: "Salón principal" });
    if (targetTable.area_name !== "Salón principal") {
      await expect(targetLocator).toHaveAttribute("data-status", "filtered");
    }
    await page.getByLabel("Filtrar por ubicación").selectOption("all");
    await page.getByLabel("Filtrar por preferencia de ambiente").selectOption("ventana");
    if (!["M05", "M09"].includes(targetTable.code)) {
      await expect(targetLocator).toHaveAttribute("data-status", "filtered");
    }
    // Limpiamos filtros y volvemos a seleccionar la mesa objetivo
    await page.getByLabel("Filtrar por preferencia de ambiente").selectOption("all");
    await page.getByLabel("Filtrar por ubicación").selectOption("all");
    await page.getByLabel("Filtrar por tipo de mesa").selectOption("all");
    await expect(targetLocator).toHaveAttribute("data-status", "available");
    await targetLocator.click();
    await expect(page.getByText("Disponible para tu reserva")).toBeVisible();
    await page.getByRole("button", { name: "Continuar con esta mesa" }).click();

    // Paso 5 · Resumen
    await expect(page.getByRole("heading", { name: "Revise su selección" })).toBeVisible();
    await expect(page.getByText(`${targetTable.capacity} plazas`).first()).toBeVisible();
    await expect(page.getByText(targetTable.location_label).first()).toBeVisible();
    await page.getByRole("button", { name: "Continuar con mis datos" }).click();

    // Paso 6 · Datos personales
    await expect(page.getByRole("heading", { name: "Sus datos de contacto" })).toBeVisible();
    await page.getByLabel("Nombre", { exact: true }).fill(guest.firstName);
    await page.getByLabel("Apellidos").fill(guest.lastName);
    await page.getByLabel("Correo electrónico").fill(guest.email);
    await page.getByLabel("Teléfono").fill(guest.phone);
    await page.locator("#occasion").selectOption({ label: "Aniversario" });
    await page.locator("#specialRequests").fill(guest.requests);
    await page.locator("#privacyAccepted").check();
    await page.getByRole("button", { name: "Revisar reserva" }).click();

    // Paso 7 · Confirmación
    await expect(page.getByRole("heading", { name: "Confirme su reserva" })).toBeVisible();
    await expect(page.getByText(guest.email).first()).toBeVisible();
    await page.getByRole("button", { name: "Confirmar reserva" }).click();

    const referenceEl = page.getByTestId("reservation-reference");
    await expect(referenceEl).toBeVisible({ timeout: 20_000 });
    const reference = (await referenceEl.textContent())?.trim() || "";
    expect(reference).toMatch(/^UMB-[A-Z0-9]{8}$/);

    await expect(page.getByRole("heading", { name: "Su mesa está reservada." })).toBeVisible();
    await expect(page.getByTestId("confirmation-time")).toContainText(slot.time);
    await expect(page.getByTestId("confirmation-table")).toContainText(`Mesa ${targetTable.number}`);
    await expect(page.getByTestId("confirmation-email-message")).toContainText(guest.email);
    await expect(page.getByTestId("confirmation-email-message")).toContainText(
      /en cola de envío|enviado la confirmación/i,
    );
    await expect(page.getByText(`Mesa ${targetTable.number}`).first()).toBeVisible();

    // El calendario .ics se descarga correctamente
    const [download] = await Promise.all([
      page.waitForEvent("download"),
      page.getByRole("button", { name: "Añadir al calendario" }).click(),
    ]);
    expect(download.suggestedFilename()).toBe(`reserva-${reference}.ics`);

    // Persistencia real: la mesa queda ocupada en el servidor
    const floorAfter = await request.get(
      `/api/floor-plan?date=${slot.date}&time=${slot.time}&party=4`,
    );
    const floorData = (await floorAfter.json()) as OpenSlot["floor"];
    const updated = floorData.tables.find((t) => t.id === targetTable.id);
    expect(updated?.status).toBe("occupied");

    // Intento de doble reserva sobre la misma mesa y hora
    const duplicate = await request.post("/api/reservations", {
      data: {
        date: slot.date,
        time: slot.time,
        tableId: targetTable.id,
        partySize: 4,
        firstName: "Otra",
        lastName: "Persona",
        email: uniqueEmail("duplicada"),
        phone: "+34 611 222 333",
        specialRequests: "",
        occasion: "",
      },
    });
    expect(duplicate.status()).toBe(409);
    const duplicateBody = (await duplicate.json()) as { error: { code: string; message: string } };
    expect(duplicateBody.error.code).toBe("TABLE_UNAVAILABLE");
    expect(duplicateBody.error.message).toMatch(/acaba de ocuparse/i);

    test.info().annotations.push({ type: "referencia", description: reference });
  });

  test("concurrencia: dos solicitudes simultáneas no duplican la misma mesa", async ({
    request,
  }) => {
    const slot = await findOpenSlot(request, {
      partySize: 2,
      minTables: 1,
      startOffsetDays: 8,
    });
    const table = slot.floor.tables.find((t) => t.status === "available")!;
    const basePayload = {
      date: slot.date,
      time: slot.time,
      tableId: table.id,
      partySize: 2,
      lastName: "Concurrencia",
      phone: "+34 622 333 444",
      specialRequests: "",
      occasion: "",
    };

    const [first, second] = await Promise.all([
      request.post("/api/reservations", {
        data: {
          ...basePayload,
          firstName: "Primera",
          email: uniqueEmail("concurrencia.a"),
        },
      }),
      request.post("/api/reservations", {
        data: {
          ...basePayload,
          firstName: "Segunda",
          email: uniqueEmail("concurrencia.b"),
        },
      }),
    ]);

    const statuses = [first.status(), second.status()].sort((a, b) => a - b);
    expect(statuses).toEqual([201, 409]);

    const success = first.status() === 201 ? first : second;
    const conflict = first.status() === 409 ? first : second;
    const successBody = (await success.json()) as { reservation: { reference: string } };
    const conflictBody = (await conflict.json()) as { error: { code: string } };
    expect(successBody.reservation.reference).toMatch(/^UMB-[A-Z0-9]{8}$/);
    expect(conflictBody.error.code).toBe("TABLE_UNAVAILABLE");

    // Solo existe una reserva activa para esa mesa en ese horario
    const floorRes = await request.get(
      `/api/floor-plan?date=${slot.date}&time=${slot.time}&party=2`,
    );
    const floor = (await floorRes.json()) as OpenSlot["floor"];
    const tableAfter = floor.tables.find((t) => t.id === table.id);
    expect(tableAfter?.status).toBe("occupied");
  });

  test("el servidor rechaza datos inválidos, aforo y mesas demasiado pequeñas", async ({
    request,
  }) => {
    const slot = await findOpenSlot(request, {
      partySize: 2,
      minTables: 1,
      startOffsetDays: 14,
    });
    const table = slot.floor.tables.find((t) => t.status === "available")!;
    const validBase = {
      date: slot.date,
      time: slot.time,
      tableId: table.id,
      partySize: 2,
      firstName: "Validación",
      lastName: "Servidor",
      email: uniqueEmail("validacion"),
      phone: "+34 633 444 555",
      specialRequests: "",
      occasion: "",
    };

    const badEmail = await request.post("/api/reservations", {
      data: { ...validBase, email: "no-es-un-email" },
    });
    expect(badEmail.status()).toBe(400);
    expect(((await badEmail.json()) as { error: { code: string } }).error.code).toBe(
      "VALIDATION_ERROR",
    );

    const pastDate = await request.post("/api/reservations", {
      data: { ...validBase, date: "2020-01-01" },
    });
    expect(pastDate.status()).toBe(400);
    expect(((await pastDate.json()) as { error: { code: string } }).error.code).toBe("PAST_DATE");

    const tooMany = await request.post("/api/reservations", {
      data: { ...validBase, partySize: 11 },
    });
    expect(tooMany.status()).toBe(400);
    expect(((await tooMany.json()) as { error: { code: string } }).error.code).toBe(
      "INVALID_PARTY_SIZE",
    );

    // Buscamos una mesa de capacidad 2 para pedir 3 comensales
    const smallTableRes = await request.get("/api/floor-plan?date=" + slot.date + "&time=" + slot.time + "&party=2");
    const smallFloor = (await smallTableRes.json()) as OpenSlot["floor"];
    const smallTable = smallFloor.tables.find((t) => t.status === "available" && t.capacity === 2);
    if (smallTable) {
      const tooSmall = await request.post("/api/reservations", {
        data: {
          ...validBase,
          tableId: smallTable.id,
          partySize: 3,
          email: uniqueEmail("mesa-pequena"),
        },
      });
      expect(tooSmall.status()).toBe(400);
      expect(((await tooSmall.json()) as { error: { code: string } }).error.code).toBe(
        "TABLE_TOO_SMALL",
      );
    }

    // Las funciones administrativas no son ejecutables por un cliente anónimo
    const anonKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || "";
    const rpcRes = await request.post("/rest/v1/rpc/admin_set_reservation_status", {
      headers: { apikey: anonKey, Authorization: `Bearer ${anonKey}` },
      data: { p_id: "00000000-0000-4000-8000-000000000000", p_status: "cancelled", p_reason: null },
    });
    expect([401, 403, 404]).toContain(rpcRes.status());
  });
});
