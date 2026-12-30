# Casa Umbría · Plataforma digital de restaurante

Experiencia web completa para un restaurante de alta cocina: identidad editorial propia, carta digital administrable, **reserva real con plano interactivo del salón** y panel privado de gestión. Construida con Next.js 16, React 19, TypeScript, Tailwind CSS v4, Radix UI, Motion (Framer Motion) y Supabase (PostgreSQL + Auth + Storage + RLS).

> **Estado:** aplicación funcional, compilada y verificada con 16 pruebas E2E reales (escritorio y móvil). La web pública está publicada en **GitHub Pages** con carta, disponibilidad, plano interactivo y **reservas reales** mediante las RPC públicas de Supabase; el panel privado y el envío de correo con Resend quedan en la app con servidor.

- **Web pública (GitHub Pages):** https://matt31101.github.io/casa-umbria/
- **Repositorio:** https://github.com/Matt31101/casa-umbria

---

## 1. Puesta en marcha

Requisitos: **Node.js 22+** (probado con Node 24), npm y un proyecto de Supabase.

```bash
npm install
cp .env.example .env.local   # o usa el .env.local ya incluido en este entorno
npm run dev                  # http://localhost:3000
```

Otros comandos:

```bash
npm run lint        # ESLint (0 errores)
npm run typecheck   # TypeScript estricto
npm run build       # build de producción
npm run start       # servidor de producción
npm run test:e2e    # 16 pruebas Playwright (requiere build previo)

# Web pública estática para GitHub Pages
npm run pages:data    # actualiza site-pages/data/site-data.json desde Supabase (solo lectura pública)
npm run build:pages   # exporta la web pública en site-pages/out (basePath /casa-umbria)
npm run verify:pages  # verifica la exportación en local, incluida la reserva real vía RPC
npm run deploy:pages  # construye, verifica y publica site-pages/out en la rama gh-pages
```

### Variables de entorno

| Variable | Ámbito | Obligatoria | Uso |
| --- | --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Pública | Sí | URL del proyecto Supabase |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Pública | Sí | Publishable key o anon key del proyecto |
| `NEXT_PUBLIC_SITE_URL` | Pública | Recomendada | URL canónica para SEO, sitemap, Open Graph y correos |
| `RESEND_API_KEY` | Servidor | No | Activa el envío real de confirmaciones con Resend |
| `RESEND_FROM_EMAIL` | Servidor | No | Remitente verificado en Resend |
| `SUPABASE_SERVICE_ROLE_KEY` | Servidor | No | Permite actualizar `notification_outbox` tras enviar el correo. Nunca se expone al navegador |
| `E2E_ADMIN_EMAIL` | Solo pruebas | No | Correo del administrador para Playwright (por defecto `admin@casaumbria.es`) |
| `E2E_ADMIN_PASSWORD` | Solo pruebas | Sí para E2E | Contraseña del administrador para Playwright. Se define en `.env.local`, nunca en Git |

`.env.local` no se sube al repositorio. Contiene la URL y la clave pública (anon/publishable) de Supabase, que pueden obtenerse en el panel del proyecto (Project Settings → API). En este entorno la publishable key nueva (`sb_publishable_…`) no era aceptada por el proyecto, por lo que se usa su **anon key JWT** equivalente. Si mueves la base de datos a otro proyecto, actualiza la URL, la clave y el `hostname` en `next.config.ts` (`images.remotePatterns`) para permitir las imágenes subidas a Storage.

### Acceso al panel privado

- URL local: `http://localhost:3000/admin`
- Las credenciales del administrador **no se publican en este repositorio**. Se facilitan por un canal seguro y se guardan únicamente en `.env.local` para las pruebas E2E.
- La contraseña se almacena con hash bcrypt en Supabase Auth. Si necesitas restablecerla, cámbiala desde Supabase Dashboard → Authentication → Users o mediante SQL con `crypt`.

El acceso está protegido por tres capas: Proxy de Next.js que exige sesión, layout servidor que exige `is_admin()`, y RLS en PostgreSQL. Los usuarios autenticados que no estén en `admin_users` reciben un error de permisos y se les cierra la sesión.

Para crear un administrador en un proyecto Supabase nuevo: crea primero el usuario en Authentication → Users y después ejecuta:

```sql
insert into public.admin_users (user_id, note)
select id, 'Administrador inicial'
from auth.users
where lower(email) = lower('tu-correo@ejemplo.com')
on conflict (user_id) do nothing;
```

---

## 2. Qué incluye la plataforma

### Experiencia pública

- **Home con reserva primero** (`/`): entrada editorial inspirada en la estética de la plantilla Nagi (tinta cálida `#0E0C0A`, crema `#EFE7DB` y bermellón `#D9472B`), con portada de pantalla completa (`100svh`) sobre un fondo gastronómico oscuro (plato y copas), **ParticleRays** de React Bits (haces de luz y partículas WebGL que reaccionan al puntero) y el nombre “Casa Umbría” en el centro. Cada sección ocupa su propio bloque con barra de índice, borde y fondo propios, sin mezclarse con la anterior; los enlaces internos saltan directamente a la sección (sin animación de desplazamiento) y `scroll-margin-top` la deja alineada bajo la cabecera fija. Efectos e interacciones de React Bits: **ParticleRays** en la portada, **RippleGrid** como fondo interactivo en la reserva y el contacto (reacciona al puntero y al clic), **ClickSpark** (chispas al pulsar), **GlareHover + Magnet** en los botones CTA, **SpotlightCard** en las tarjetas de espacios, **BlurText** en subtítulos y **CountUp** en las métricas. El **asistente de reserva real de 7 pasos** está integrado en la propia home (`#reserva`) con el mismo lenguaje visual: calendario, horarios, comensales, **plano interactivo del salón**, resumen, datos y confirmación. Solo después de la reserva aparecen la carta (`#carta`, con pestañas por categoría animadas, precios, etiquetas y enlaces a la ficha de cada plato), una franja central de métricas con conteo animado (56 plazas, 4 espacios, 29 platos y 11 apartados), la historia de la casa (`#historia`), el chef (`#chef`), los espacios (`#ambiente`), la galería con lightbox (`#galeria`), la visita con horarios y mapa (`#visita`) y el cierre de contacto (`#contacto`). Los encabezados de sección usan una barra de índice consistente que se simplifica en móvil para evitar cortes y saltos de línea. Al confirmar la reserva se ofrecen accesos directos a la carta y a la historia. Respeta `prefers-reduced-motion` y se adapta a móvil sin desbordamientos.
- **Carta digital** (`/carta`): 29 platos en 11 categorías con fotografía, descripción, ingredientes, precio, etiquetas y disponibilidad. Búsqueda por nombre/ingrediente/etiqueta, filtros por categoría y etiquetas, ficha modal accesible con enlace profundo (`/carta?plato=slug`). Los alérgenos solo se muestran si el restaurante los ha declarado; no se han inventado. Comparte la dirección visual de la home (tinta cálida, crema y bermellón, esquinas rectas, titulares serif de gran escala, listas editoriales para vinos y cócteles, banner bermellón de reserva y modal oscuro).
- **Reserva con plano interactivo** (`/reservar`): flujo de 7 pasos + resultado, con plano SVG real construido por código (muros, ventanas, puertas, pasillos, zonas, cocina/barra, mesas y sillas). Cada mesa es un elemento enfocable y seleccionable; las sillas dibujadas coinciden exactamente con `capacity`. Filtros por comensales, zona, tipo de mesa y ambiente. Zoom, desplazamiento táctil y ficha lateral. En móvil se usan accesos táctiles de selección además del plano. La página `/reservar` conserva el mismo asistente y tema oscuro/cálido que la home.
- **SEO**: metadatos, Open Graph/Twitter, `sitemap.xml`, `robots.txt`, JSON-LD `Restaurant` + `ReserveAction`, páginas legales (`/legal/aviso-legal`, `/legal/privacidad`, `/legal/cookies`).
- **Accesibilidad**: skip link, landmarks, foco visible, diálogos Radix con gestión de foco, etiquetas en todos los campos, estados `aria-pressed`/`aria-disabled`/`aria-current`, texto alternativo, `prefers-reduced-motion` respetado.

### Panel de administración (`/admin`)

- **Resumen**: reservas y comensales del día, mesas con reserva/libres, aforo, servicio de hoy, próximas reservas, estado de la sala y actividad reciente.
- **Reservas**: listado con búsqueda (nombre, referencia, email, teléfono), filtros rápidos (hoy, mañana, próximas), filtro por fecha exacta y estado. Crear, editar, sentar en mesa, completar, marcar no presentada, cancelar con motivo y reactivar. Todo se valida en servidor y queda registrado.
- **Mesas y plano**: editor visual SVG con arrastre (snap a rejilla de 5 unidades), movimiento con flechas del teclado, alta/baja de mesas, número, código, tipo, capacidad (con sillas exactas), dimensiones, orientación 0°/90°/180°/270°, zona, ubicación, etiquetas de ambiente, mesa activa/bloqueada y motivo. Guardado en bloque con validaciones; no permite eliminar mesas con reservas (propone desactivarlas). Incluye **bloqueos puntuales** por fecha y franja horaria o día completo, con validación contra reservas confirmadas.
- **Carta**: CRUD de platos y categorías, subida de fotografía a Supabase Storage, edición de precio/ingredientes/etiquetas/alérgenos, destacado en portada, disponible/agotado con interruptor inmediato y orden.
- **Ajustes**: identidad (nombre, razón social, lema, textos de portada, historia, filosofía), chef, contacto, dirección, coordenadas, logotipo (subida a Storage), horarios por día con validación de solapamientos, duración de reserva, intervalo de pases, máximo de comensales, antelación mínima/máxima, **aforo máximo por servicio** y política de cancelación.

---

## 3. Identidad visual

- **Nombre:** Casa Umbría (configurable en Ajustes).
- **Concepto web pública:** editorial oscuro y cálido inspirado en la estética de la plantilla Nagi, adaptado a la identidad de Casa Umbría: fotografía gastronómica a sangre, titulares serif de gran formato, etiquetas en mayúsculas con tracking amplio, líneas finas, esquinas rectas y bloques bermellón para la reserva. El **panel de administración** conserva los tokens originales de marca (verde bosque, crema y dorado) para no alterar su flujo de trabajo.
- **Paleta web pública:** `#0E0C0A` tinta cálida, `#EFE7DB` crema, `#D9472B` bermellón, `#A39A8D` gris cálido y `#D9472B`/`#E2684D` para acentos y estados. El plano del salón se dibuja sobre papel crema con mesas disponibles en bermellón.
- **Tipografías:** Fraunces (display serif variable) y Manrope (sans-serif), servidas con `next/font` y fallback del sistema.
- **Fotografía:** imágenes locales optimizadas en `public/images` (interiores, chef, producto y 29 platos). Origen y licencias en [CREDITS.md](CREDITS.md).
- **Logotipo:** monograma SVG propio (arco “U” con hoja dorada) dentro de un sello bermellón en la navegación y el footer. Si se sube un logotipo en Ajustes, se usa en navegación y panel.

---

## 4. Arquitectura

```
src/
  app/
    (site)/                 web pública: home, carta, reservar, legal
    admin/
      login/                acceso al panel
      (panel)/              dashboard, reservas, mesas, carta, ajustes (protegido)
      actions.ts            Server Actions de login/logout
    api/
      availability/         huecos disponibles por fecha y comensales
      floor-plan/           estado del plano para fecha/hora/comensales
      reservations/         creación de reserva (Zod + RPC + correo)
    layout.tsx, globals.css, sitemap.ts, robots.ts, not-found.tsx, error.tsx
  components/
    admin/                  gestores del panel (reservas, mesas, carta, ajustes)
    booking/                asistente de reserva y vistas por paso
    floor/                  geometría del plano, SVG y plano público con zoom
    home/, menu/, site/, brand/, ui/
    backgrounds/ParticleRays/  fondo WebGL de haces de luz y partículas (React Bits)
    reactbits/                ClickSpark, Magnet, GlareHover, SpotlightCard, BlurText, CountUp y RippleGrid (React Bits)
  lib/
    supabase/               clientes browser/server/public/proxy
    data/public.ts          lectura pública cacheada por petición
    booking-errors.ts       traducción de errores SQL a mensajes de usuario
    email.ts                confirmación con Resend + outbox
    constants.ts, types.ts, utils.ts, admin-data.ts, ...
  proxy.ts                  refresco de sesión y protección de /admin/*
site-pages/                 app mínima de Next.js para exportar la web pública a GitHub Pages
  app/                      portada, carta, reservar, admin (aviso), legal y 404
  data/site-data.json       instantánea pública de ajustes, horarios, zonas, categorías y platos
  lib/                      loader de imágenes con basePath y datos estáticos
scripts/
  export-pages-data.mjs     regenera la instantánea pública de site-pages
  build-pages.mjs           exporta site-pages/out, copia imágenes y normaliza prefetch en Windows
  check-pages.mjs           verificación Playwright del sitio exportado bajo /casa-umbria/
  deploy-pages.mjs          construye, verifica y publica site-pages/out en la rama gh-pages
supabase/migrations/        esquema, seed y migraciones incrementales
tests/e2e/                  Playwright: pública, reservas, admin, móvil
```

### Stack y decisiones

- **Next.js 16 App Router** con Server Components para datos públicos y panel, Client Components para interacción, Route Handlers para reservas y disponibilidad. `proxy.ts` (nuevo convenio de Next 16) refresca tokens con `getClaims()`.
- **Supabase**: Postgres 17, Auth por email/contraseña, Storage (`menu-images`, público para lectura, escritura solo admins) y RLS. Se usó **SQL directo + funciones RPC** en lugar de Prisma para mantener la lógica transaccional y la seguridad dentro de PostgreSQL.
- **Radix UI** para diálogos, menús y switches accesibles; **Motion (Framer Motion)** y **motion** (requerido por los componentes de React Bits) para animaciones; **Sonner** para avisos; **React Hook Form + Zod** para formularios; **Lucide** para iconografía.
- **Tailwind CSS v4** con tokens en `@theme` y componentes propios en `@layer components` (sin plantilla genérica).

---

## 5. Modelo de datos y lógica de reservas

Migraciones en `supabase/migrations/` (aplicadas en orden; todas idempotentes dentro de su propósito):

1. `20261229000100_casa_umbria_schema.sql` — tablas, restricciones, índices, triggers, funciones RPC, RLS, privilegios y políticas de Storage.
2. `20261229000200_seed_casa_umbria.sql` — configuración, 4 zonas, 13 mesas (56 plazas), 11 categorías, 29 platos, 11 servicios semanales y administrador inicial.
3. `20261229000300_fix_booking_time_wrap.sql` — corrige el desbordamiento de `time` al calcular el fin de reservas que terminan después de medianoche (p. ej. 22:00 + 90 min).
4. `20261229000400_room_capacity.sql` — añade `room_capacity` (aforo máximo por servicio), refuerza bloqueos de concurrencia y devuelve `start_at`/`end_at` en la confirmación.
5. `20261229000500_fix_table_block_trigger.sql` — ejecuta el trigger de validación de bloqueos como `SECURITY DEFINER` para consultar reservas y helpers internos.

Tablas principales: `restaurant_settings`, `opening_periods`, `restaurant_areas`, `restaurant_tables`, `table_blocks`, `customers`, `reservations`, `menu_categories`, `menu_items`, `admin_users`, `notification_outbox`.

### Disponibilidad y prevención de dobles reservas

- **`get_booking_slots(date, party)`**: genera los pases según los servicios activos del día, la duración configurada y el intervalo de pases; descuenta reservas activas (`confirmed`, `seated`), bloqueos puntuales, mesas demasiado pequeñas, mesas inactivas/bloqueadas y el aforo global (`room_capacity`). No devuelve información de clientes.
- **`get_floor_availability(date, time, party)`**: devuelve zonas y mesas con estado `available | occupied | blocked | too_small`. Si el aforo está completo devuelve `valid: false, reason: capacity_reached`.
- **`create_reservation(...)`** (pública): valida todos los campos, fecha/hora dentro del horario, antelación mínima, mesa activa/no bloqueada, capacidad, bloqueos, solapamientos y aforo. **Serializa las reservas con `SELECT … FOR UPDATE` sobre la fila de configuración**, de modo que dos solicitudes simultáneas no pueden superar el aforo; además bloquea la fila de la mesa.
- **Restricción de exclusión GiST** en `reservations` (`btree_gist`): impide a nivel de base de datos que dos reservas activas se solapen en la misma mesa (`table_id WITH =, tstzrange(start_at, end_at, '[)') WITH &&`). Es la última barrera ante cualquier carrera.
- **`admin_create_reservation` / `admin_update_reservation` / `admin_set_reservation_status`**: RPCs `SECURITY DEFINER` que exigen `is_admin()`, revalidan capacidad, horario, bloqueos, solapamientos y aforo, y permiten transiciones de estado. Las escrituras directas sobre `reservations`, `customers` y `notification_outbox` están denegadas por privilegios/RLS.
- **`table_blocks`**: trigger que rechaza bloques que solapen reservas activas (`BLOCK_CONFLICTS_RESERVATION`). Los bloqueos se aplican inmediatamente a la disponibilidad pública.
- **Hora local:** todas las reservas se almacenan con `timestamptz` calculado en la zona horaria del restaurante (`Europe/Madrid`) y se muestran en hora local. Las fechas se guardan además como `date` local para filtros administrativos.

### Seguridad

- **RLS activada en las 11 tablas.** Lectura pública únicamente de configuración, horarios, zonas, mesas y carta. `reservations`, `customers`, `table_blocks`, `admin_users` y `notification_outbox` solo son legibles por administradores autenticados. Todas las escrituras de carta/mesas/ajustes exigen `is_admin()`.
- **Privilegios explícitos** para `anon` y `authenticated` (las tablas nuevas no se exponen solas en el Data API). `create_reservation` es la única función pública de escritura; las funciones internas y helpers tienen `EXECUTE` revocado.
- **Storage:** bucket `menu-images` con lectura pública y escritura/borrado solo para administradores. Validación de MIME y tamaño (5 MB en subidas de platos, 3 MB en logotipo).
- **Autenticación:** Supabase Auth con cookies gestionadas por `@supabase/ssr`, `getClaims()` en Proxy y layout; cierre de sesión por Server Action. No se usa `user_metadata` para autorizar.
- **Validación en dos capas:** Zod/HTML en cliente + restricciones SQL, triggers y RPC en servidor. La UI nunca confirma una reserva hasta recibir la respuesta del servidor.
- **Privacidad:** la web pública no consulta ni devuelve datos de clientes; las observaciones de salud solo se recogen si el usuario las escribe voluntariamente.

> Nota de asesores de Supabase: `get_advisors` marca advertencias informativas por las funciones `SECURITY DEFINER` ejecutables por `anon`/`authenticated` (`create_reservation`, `get_booking_slots`, `get_floor_availability`, RPCs admin). Son intencionadas: las públicas están endurecidas y las de administración comprueban `is_admin()`; no existe ninguna función interna ejecutable públicamente.

### Correo de confirmación

- Cada reserva crea un registro `pending` en `notification_outbox`.
- `POST /api/reservations` llama a `sendReservationConfirmation()`: si existen `RESEND_API_KEY` y `RESEND_FROM_EMAIL`, envía un HTML de marca con los detalles. Si además está `SUPABASE_SERVICE_ROLE_KEY`, actualiza el outbox a `sent`/`failed`.
- Sin `RESEND_API_KEY`, la reserva se confirma igualmente y el outbox permanece `pending`; la pantalla de resultado lo indica con honestidad (“queda en cola de envío”). Para activarlo: crea una cuenta en Resend, verifica el dominio remitente y añade las variables.

---

## 6. Base de datos y cómo moverla

- La aplicación usa un proyecto Supabase activo del propietario; su URL y clave pública están en `.env.local` (fuera de Git). La organización había alcanzado el límite de proyectos gratuitos activos, por lo que se reutilizó un proyecto existente vacío en lugar de crear uno nuevo. No se modificó ningún otro proyecto.
- **Para usar un proyecto dedicado:** crea el proyecto, ejecuta las 5 migraciones en orden (con `supabase db push` tras enlazar el proyecto, o pegando cada archivo en el SQL Editor / MCP `apply_migration`), crea tu usuario administrador en Supabase Auth, concédele el rol con el SQL de la sección 1, actualiza `.env.local` y el hostname de imágenes en `next.config.ts`. El seed ya no incluye contraseñas.
- Si en el futuro se migra la base de datos, los datos pueden trasladarse con `pg_dump`/`pg_restore` o desde el dashboard.

---

## 7. Pruebas y verificación

### Resultados de la última ejecución

| Comprobación | Resultado |
| --- | --- |
| `npm run lint` | 0 errores, 0 advertencias |
| `npm run typecheck` | 0 errores |
| `npm run build` | Correcto (Next.js 16.5.3, Turbopack) |
| `npx playwright test` | **16/16 pruebas superadas** (Chromium escritorio 1440×1000 + Pixel 7 emulado) |
| `npm run build:pages` + `npm run verify:pages` | **Correcto**: web pública exportada y verificada bajo `/casa-umbria/` (portada, scroll suave, disponibilidad y plano reales vía RPC de Supabase, carta, modal, enlaces, páginas legales/aviso de panel, 404 y móvil) |

Cobertura E2E (`tests/e2e/`):

- **`public.spec.ts` (4):** navegación home y secciones, galería con lightbox, filtros/búsqueda/ficha de carta, enlace profundo a plato, `robots.txt`, `sitemap.xml`, página legal y protección de `/admin`.
- **`booking.spec.ts` (3):** flujo completo de 7 pasos + confirmación con persistencia real y descarga `.ics`; verificación de sillas = capacidad; mesa pequeña deshabilitada; tooltip; filtros de zona/tipo/ambiente; **dos POST simultáneos a la misma mesa → un 201 y un 409**; rechazo de email inválido, fecha pasada, grupo por encima del máximo, mesa demasiado pequeña y RPC admin desde anónimo.
- **`admin.spec.ts` (5):** login incorrecto/correcto, cierre de sesión y bloqueo posterior; crear/buscar/editar/sentar/cancelar reserva y comprobar que la mesa se libera; crear mesa, comprobar sillas, arrastrar y guardar, bloquear todo el día, desbloquear y eliminar; crear plato con **subida real de imagen a Storage**, verlo en la carta pública, marcarlo agotado, editar precio, crear/eliminar categoría y eliminar plato; validación de aforo, cambio de lema/antetítulo, subida/retirada de logotipo, apertura del lunes con nuevo servicio, comprobación en web y API, y restauración.
- **`mobile.spec.ts` (4):** menú móvil, carta móvil con ficha adaptada, reserva móvil con plano desplazable/zoom/selección táctil y panel admin móvil con menú lateral; sin desbordamiento horizontal.

### No verificado / pendiente de credenciales

- Envío real de correo con Resend (no hay `RESEND_API_KEY`).
- Actualización del outbox a `sent` (requiere `SUPABASE_SERVICE_ROLE_KEY`).
- Pruebas de carga/stress, auditoría axe automática y Lighthouse formal (no ejecutadas; sí se revisó rendimiento y accesibilidad de forma manual y con capturas).
- Los datos de alérgenos están vacíos a propósito en todos los platos; el restaurante debe introducirlos verificados desde el panel.

### Notas de pruebas

- `playwright.config.ts` arranca `npm run start` automáticamente (reutiliza servidor si ya está levantado) y carga `.env.local` con `dotenv`.
- Las pruebas crean reservas y, en la prueba de administración, una reserva que se cancela. Para dejar la base de datos limpia tras una ejecución manual: elimina reservas/clientes de prueba desde el panel o con SQL (`notification_outbox`, `reservations`, `customers`). Los archivos subidos por pruebas anteriores pueden quedar en el bucket `menu-images` aunque sus platos se hayan borrado.
- Las pruebas E2E requieren `E2E_ADMIN_EMAIL` y `E2E_ADMIN_PASSWORD` definidos en `.env.local` (o en el entorno); el repositorio no contiene contraseñas. `playwright.config.ts` carga `.env.local` con `dotenv`.

---

## 8. Despliegue

### 8.1 GitHub Pages · web pública con reservas reales (activo)

- **URL:** https://matt31101.github.io/casa-umbria/
- **Qué incluye:** portada con ParticleRays y RippleGrid interactivo, carta completa con filtros/búsqueda/modal y enlace profundo (`/carta/?plato=slug`), página `/reservar`, y el asistente de reserva de 7 pasos integrado en la home. **Las reservas son reales:** la disponibilidad (`get_booking_slots`), el plano (`get_floor_availability`) y la creación de la reserva (`create_reservation`) se llaman desde el navegador a las RPC públicas de Supabase con la clave anon, las mismas que usa la app con servidor, manteniendo validaciones, aforo y prevención de dobles reservas en PostgreSQL.
- **Qué no incluye:** el panel privado `/admin` (necesita servidor con Supabase Auth, cookies y Server Actions; en Pages muestra una página informativa) ni el envío de correo con Resend. La reserva sí queda registrada junto con su aviso en `notification_outbox` (estado pendiente).
- **Arquitectura:** `site-pages/` es una app mínima de Next.js con `output: "export"`, `basePath: "/casa-umbria"` y `trailingSlash: true` que reutiliza los componentes reales de `src/` (HomeContent, BookingWizard, MenuExplorer, CartaHero, Navbar, Footer, etc.). `NEXT_PUBLIC_STATIC_BOOKING=1` activa en `src/lib/booking-client.ts` las llamadas directas a Supabase en lugar de `/api/*`. Los datos de ajustes, horarios, zonas, carta y platos se guardan en `site-pages/data/site-data.json`; las imágenes locales se copian a `site-pages/out/images` y un loader propio antepone el `basePath`.
- **Publicar/actualizar:** `npm run deploy:pages` construye, ejecuta `verify:pages` y publica `site-pages/out` en la rama `gh-pages` (origen configurado en GitHub Pages, carpeta `/`). Si cambias platos, precios, horarios o ajustes desde el panel, ejecuta `npm run pages:data` para refrescar la instantánea, haz commit y vuelve a ejecutar `npm run deploy:pages`. La disponibilidad y las reservas siempre son en vivo.
- **Probar en local:** `npm run pages:data && npm run build:pages && npm run verify:pages`. En Windows, `scripts/build-pages.mjs` normaliza los nombres de los archivos de prefetch de Next para que coincidan con los que pide el cliente.

### 8.2 App completa con servidor (opcional, Vercel)

1. Importa el repositorio en Vercel; framework Next.js detectado automáticamente (`npm run build`).
2. Configura las variables de entorno de la tabla anterior; usa la URL de producción en `NEXT_PUBLIC_SITE_URL`.
3. En Supabase → Authentication → URL Configuration, añade la URL de producción como Site URL y Redirect URL.
4. Configura Resend (opcional) y `SUPABASE_SERVICE_ROLE_KEY` si quieres envío real de correos.
5. Si cambia el proyecto Supabase, actualiza `next.config.ts` (`images.remotePatterns`) y `site-pages/next.config.ts` no necesita cambios mientras las imágenes sean locales.
6. Esta versión sí incluye `/admin`, login, Route Handlers (`/api/*`) y el envío de confirmaciones.

La app completa con panel privado necesita servidor; GitHub Pages cubre la web pública y las reservas reales mediante RPC públicas de Supabase.

---

## 9. Skills consultadas

Instaladas con `npx skills add` en `.agents/skills` (y registradas en `skills-lock.json`):

- `anthropics/skills@frontend-design` — dirección visual, tipografía y criterios editoriales.
- `vercel-labs/agent-skills@vercel-react-best-practices` — pautas de rendimiento React/Next.
- `vercel-labs/agent-skills@web-design-guidelines` — revisión de interfaz y accesibilidad.
- `supabase/agent-skills@supabase` y `@supabase-postgres-best-practices` — RLS, funciones, privilegios y esquema Postgres.
- `react-bits` — obtención del componente ParticleRays desde el registro oficial de React Bits.
- `microsoft/playwright-cli@playwright-cli` y `currents-dev/playwright-best-practices-skill@playwright-best-practices` — automatización y buenas prácticas E2E.
- `obra/superpowers@verification-before-completion` — verificación con evidencia antes de cerrar.
- `vercel-labs/agent-skills@vercel-composition-patterns` — patrones de composición React.

También se consultó la skill base `find-skills` para localizar el catálogo. Se leyó directamente el contenido de las skills de diseño frontend, Supabase, Postgres, React, Playwright CLI, Playwright best practices, verificación y guías de interfaz; las restantes quedaron instaladas como referencia. No se instalaron `prisma-orm` (se usa SQL/RPC de Supabase) ni `tailwind-design-system` (se creó un sistema de tokens propio con Tailwind v4). No se afirma haber instalado ninguna otra herramienta.

---

## 10. Créditos y licencias

- Código, textos, identidad “Casa Umbría”, plano SVG y datos de ejemplo: elaboración propia para este proyecto.
- Fotografías: Unsplash (uso permitido por la licencia de Unsplash). Los identificadores de cada imagen están en [CREDITS.md](CREDITS.md).
- Iconos: Lucide (ISC). Tipografías: Fraunces y Manrope vía Google Fonts (SIL Open Font License).
- Componentes animados de [React Bits](https://reactbits.dev/get-started/index) (David Haz, licencia MIT + Commons Clause), obtenidos del registro público y usados con la paleta bermellón/ámbar de Casa Umbría: **ParticleRays** (fondo WebGL de la portada), **RippleGrid** (fondo interactivo de rejilla y ondas en la reserva y el contacto), **ClickSpark** (chispas al hacer clic), **Magnet** y **GlareHover** (botones CTA magnéticos con brillo al pasar el cursor), **SpotlightCard** (foco de luz que sigue al puntero en las tarjetas de espacios), **BlurText** (subtítulos que se enfocan palabra a palabra) y **CountUp** (contador animado de las métricas). Todos respetan `prefers-reduced-motion`.
