import { expect, test } from "@playwright/test";

test.describe("Experiencia pública", () => {
  test("home: navegación, secciones, galería y datos estructurados", async ({ page }) => {
    await page.goto("/", { waitUntil: "networkidle" });
    await expect(page).toHaveTitle(/Casa Umbría/);
    await expect(page.getByRole("heading", { level: 1 })).toContainText(/Casa Umbría/i);

    // La reserva es lo primero: el asistente real está integrado en la portada.
    await expect(page.locator("#reserva")).toBeAttached();
    await expect(
      page.getByRole("heading", { name: /¿Cuándo le gustaría venir/i }),
    ).toBeVisible();
    await expect(page.getByRole("heading", { name: /La carta\./i })).toBeVisible();

    // Navegación fluida a una sección desde la cabecera
    await page.locator("header").getByRole("link", { name: "La casa", exact: true }).click();
    await expect(page.locator("#historia")).toBeInViewport({ timeout: 8000 });
    await expect(
      page.getByRole("heading", { name: /Nacimos para cocinar despacio/i }),
    ).toBeVisible();

    for (const id of ["reserva", "carta", "historia", "chef", "galeria", "ambiente", "visita", "contacto"]) {
      await expect(page.locator(`#${id}`)).toBeAttached();
    }

    // Galería con lightbox accesible
    await page.locator("#galeria").scrollIntoViewIfNeeded();
    const galleryButton = page.locator('#galeria button[aria-label^="Ampliar imagen"]').first();
    await expect(galleryButton).toBeVisible();
    await galleryButton.click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await expect(page.getByRole("button", { name: "Cerrar imagen" })).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("button", { name: "Cerrar imagen" })).toHaveCount(0);

    // Horarios, ubicación y contacto
    await page.locator("#visita").scrollIntoViewIfNeeded();
    await expect(page.locator("#visita").getByText("Nuestras horas")).toBeVisible();
    await expect(page.locator("#visita").getByText("Cerrado").first()).toBeVisible();
    await expect(page.locator("#visita").getByText("13:00 – 16:00").first()).toBeVisible();
    await expect(page.locator("#contacto").getByText("reservas@casaumbria.es").first()).toBeVisible();

    // Datos estructurados SEO
    const jsonLd = await page.locator('script[type="application/ld+json"]').first().textContent();
    expect(jsonLd).toContain('"@type":"Restaurant"');
    expect(jsonLd).toContain("openingHoursSpecification");
    expect(jsonLd).toContain('"@type":"ReserveAction"');

    // El footer mantiene el acceso al panel privado
    await expect(page.locator("footer").getByRole("link", { name: "Acceso equipo" })).toHaveAttribute(
      "href",
      "/admin",
    );
  });

  test("carta: filtros, búsqueda, detalle del plato y enlace directo", async ({ page }) => {
    await page.goto("/carta", { waitUntil: "networkidle" });
    await expect(page.getByRole("heading", { level: 1, name: "La carta" })).toBeVisible();
    await expect(page.getByText("29 platos en 11 apartados")).toBeVisible();

    // Filtro por categoría
    await page.getByRole("button", { name: "Postres", exact: true }).click();
    await expect(page.getByText("3 platos encontrados")).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Pastel de vainilla y frambuesas frescas", exact: true }),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Carpaccio de vaca madurada", exact: true }),
    ).toHaveCount(0);

    // Búsqueda por ingrediente
    await page.getByRole("button", { name: "Toda la carta", exact: true }).click();
    await page.getByLabel("Buscar platos o ingredientes").fill("trufa");
    await expect(page.getByText("1 plato encontrado")).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Pappardelle al tartufo", exact: true }),
    ).toBeVisible();

    // Ficha detallada
    await page.getByRole("button", { name: /Ver detalle de Pappardelle al tartufo/i }).click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole("heading", { name: "Pappardelle al tartufo" }).last()).toBeVisible();
    await expect(dialog.getByText("Recomendación del chef")).toBeVisible();
    await expect(dialog.getByText("sémola de trigo duro")).toBeVisible();
    await expect(dialog.getByText(/28\s*€/)).toBeVisible();
    // Los alérgenos solo se muestran si el restaurante los ha declarado
    await expect(dialog.getByText(/Alérgenos declarados/)).toHaveCount(0);
    await expect(dialog.getByRole("link", { name: "Reservar una mesa" })).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toHaveCount(0);

    // Filtro por etiqueta gastronómica
    await page.getByRole("button", { name: "Borrar búsqueda" }).click();
    await page.getByRole("button", { name: "Vegano", exact: true }).click();
    await expect(
      page.getByRole("heading", { name: "Penne rigate all'arrabbiata", exact: true }),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Pichón de Bresse lacado", exact: true }),
    ).toHaveCount(0);

    // Estado vacío y limpieza de filtros
    await page.getByLabel("Buscar platos o ingredientes").fill("xyznoexiste");
    await expect(
      page.getByRole("heading", { name: "No hay platos con esos filtros" }),
    ).toBeVisible();
    await page.getByRole("button", { name: "Limpiar filtros" }).last().click();
    await expect(page.getByText("29 platos en 11 apartados")).toBeVisible();

    // Enlace directo a un plato
    await page.goto("/carta?plato=pichon-bresse", { waitUntil: "networkidle" });
    const directDialog = page.getByRole("dialog");
    await expect(directDialog).toBeVisible();
    await expect(
      directDialog.getByRole("heading", { name: "Pichón de Bresse lacado" }).last(),
    ).toBeVisible();
    await expect(directDialog.getByText("Especialidad de la casa").first()).toBeVisible();
  });

  test("SEO: robots.txt, sitemap y página legal", async ({ page, request }) => {
    const robots = await request.get("/robots.txt");
    expect(robots.ok()).toBeTruthy();
    const robotsText = await robots.text();
    expect(robotsText).toContain("Disallow: /admin");
    expect(robotsText).toContain("Sitemap:");

    const sitemap = await request.get("/sitemap.xml");
    expect(sitemap.ok()).toBeTruthy();
    const sitemapText = await sitemap.text();
    expect(sitemapText).toContain("/carta");
    expect(sitemapText).toContain("/reservar");

    await page.goto("/legal/privacidad", { waitUntil: "networkidle" });
    await expect(page.getByRole("heading", { level: 1, name: "Política de privacidad" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Tus derechos" })).toBeVisible();
  });

  test("el panel privado exige autenticación", async ({ page }) => {
    await page.goto("/admin/reservas", { waitUntil: "domcontentloaded" });
    await expect(page).toHaveURL(/\/admin\/login/);
    await expect(page.getByRole("heading", { name: /Bienvenido de nuevo/i })).toBeVisible();
  });
});
