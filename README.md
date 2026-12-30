# Casa Umbría · Plataforma digital de restaurante

Experiencia web completa para un restaurante de alta cocina: identidad editorial propia, carta digital administrable, **reserva real con plano interactivo del salón** y panel privado de gestión. Construida con Next.js 16, React 19, TypeScript, Tailwind CSS v4, Radix UI, Motion (Framer Motion) y Supabase (PostgreSQL + Auth + Storage + RLS).

> **Estado:** aplicación funcional, compilada y verificada con 16 pruebas E2E reales (escritorio y móvil), además de una **demo estática publicada en GitHub Pages** con la portada y la carta rediseñadas. Las integraciones que requieren credenciales externas (envío de correo con Resend y trazabilidad del envío con `service_role`) están implementadas y quedan pendientes de activar con claves.

- **Demo estática (GitHub Pages):** https://matt31101.github.io/casa-umbria/ — portada y carta navegables con datos de muestra; las reservas reales y el panel privado viven en la app completa (Vercel o local).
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

# Demo estática para GitHub Pages
npm run demo:data     # actualiza site-demo/data/site-data.json desde Supabase (solo lectura pública)
npm run build:pages   # exporta la demo en site-demo/out (basePath /casa-umbria)
npm run verify:pages  # comprueba la demo exportada en un servidor local con Playwright
npm run deploy:pages  # construye, verifica y publica site-demo/out en la rama gh-pages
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

- **Home editorial** (`/`): dirección cinematográfica oscura inspirada en Palazzo (verde tinta, crema y oro champagne), con portada a pantalla completa y **mesa giratoria interactiva** de platos (arrastre, flechas, teclado y pausa al pasar el cursor), declaración y cifras, historia y filosofía, experiencia en tres capítulos, platos destacados desde base de datos sobre tarjeta crema, presentación del chef, galería con lightbox, ambiente con zonas reales, mapa ilustrado en versión oscura, horarios dinámicos en tarjeta crema y CTA de contacto. Respeta `prefers-reduced-motion` y se adapta a móvil sin desbordamientos.
- **Carta digital** (`/carta`): 29 platos en 11 categorías con fotografía, descripción, ingredientes, precio, etiquetas y disponibilidad. Búsqueda por nombre/ingrediente/etiqueta, filtros por categoría y etiquetas, ficha modal accesible con enlace profundo (`/carta?plato=slug`). Los alérgenos solo se muestran si el restaurante los ha declarado; no se han inventado. La página tiene una dirección editorial oscura y cinematográfica inspirada en la estética de la plantilla Palazzo (verde tinta, crema y oro champagne): titular serif de gran escala, platos organizados como cursos con numerales romanos, carrusel táctil en móvil, vinos y cócteles en formato de carta editorial y ficha de plato en modal oscuro. El resto de la web conserva su identidad original.
- **Reserva con plano interactivo** (`/reservar`): flujo de 7 pasos + resultado, con plano SVG real construido por código (muros, ventanas, puertas, pasillos, zonas, cocina/barra, mesas y sillas). Cada mesa es un elemento enfocable y seleccionable; las sillas dibujadas coinciden exactamente con `capacity`. Filtros por comensales, zona, tipo de mesa y ambiente. Zoom, desplazamiento táctil y ficha lateral. En móvil se usan accesos táctiles de selección además del plano.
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

- **Nombre provisional:** Casa Umbría (configurable en Ajustes).
- **Concepto:** editorial de lujo cálido, inspirado en una casa de comidas mediterránea; el verde bosque profundo aporta exclusividad, el crema calidez y el dorado champagne se reserva para acentos.
- **Paleta:** `#142820` verde bosque, `#66745A` verde oliva, `#F3EFE5` crema, `#C5A46D` dorado champagne, `#191B19` carbón, `#FAF9F5` blanco cálido.
- **Tipografías:** Fraunces (display serif variable) y Manrope (sans-serif), servidas con `next/font` y fallback del sistema.
- **Fotografía:** imágenes locales optimizadas en `public/images` (interiores, chef, producto y 29 platos). Origen y licencias en [CREDITS.md](CREDITS.md).
- **Logotipo:** monograma SVG propio (arco “U” con hoja dorada). Si se sube un logotipo en Ajustes, se usa en navegación, footer y panel.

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
  lib/
    supabase/               clientes browser/server/public/proxy
    data/public.ts          lectura pública cacheada por petición
    booking-errors.ts       traducción de errores SQL a mensajes de usuario
    email.ts                confirmación con Resend + outbox
    constants.ts, types.ts, utils.ts, admin-data.ts, ...
  proxy.ts                  refresco de sesión y protección de /admin/*
site-demo/                  app mínima de Next.js para exportar la demo estática a GitHub Pages
  app/                      home, carta, reservar, admin, legal y 404 (reutiliza componentes de src/)
  data/site-data.json       instantánea pública de ajustes, horarios, zonas, categorías y platos
  components/, lib/         aviso de demo, páginas informativas y loader de imágenes con basePath
scripts/
  export-demo-data.mjs      regenera la instantánea pública de la demo
  build-pages.mjs           exporta site-demo/out, copia imágenes y normaliza prefetch en Windows
  check-pages.mjs           verificación Playwright de la demo estática bajo /casa-umbria/
  deploy-pages.mjs          construye, verifica y publica site-demo/out en la rama gh-pages
supabase/migrations/        esquema, seed y migraciones incrementales
tests/e2e/                  Playwright: pública, reservas, admin, móvil
```

### Stack y decisiones

- **Next.js 16 App Router** con Server Components para datos públicos y panel, Client Components para interacción, Route Handlers para reservas y disponibilidad. `proxy.ts` (nuevo convenio de Next 16) refresca tokens con `getClaims()`.
- **Supabase**: Postgres 17, Auth por email/contraseña, Storage (`menu-images`, público para lectura, escritura solo admins) y RLS. Se usó **SQL directo + funciones RPC** en lugar de Prisma para mantener la lógica transaccional y la seguridad dentro de PostgreSQL.
- **Radix UI** para diálogos, menús y switches accesibles; **Motion (Framer Motion)** para animaciones; **Sonner** para avisos; **React Hook Form + Zod** para formularios; **Lucide** para iconografía.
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
| `npm run build:pages` + `npm run verify:pages` | **Correcto**: demo estática exportada y verificada bajo `/casa-umbria/` (home, carta, filtros, modal, enlace profundo, imágenes, enlaces internos, páginas informativas, 404 y móvil sin errores de consola ni 404) |
| `npm run deploy:pages` | **Correcto**: publica `site-demo/out` en la rama `gh-pages`; GitHub Pages sirve la demo en https://matt31101.github.io/casa-umbria/ |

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

### 8.1 App completa en Vercel (recomendado para producción)

1. El repositorio ya está en GitHub (`https://github.com/Matt31101/casa-umbria`); conéctalo a Vercel o importa la URL.
2. Importa en Vercel; framework Next.js detectado automáticamente (`npm run build`).
3. Configura las variables de entorno de la tabla anterior; usa la URL de producción en `NEXT_PUBLIC_SITE_URL`.
4. En Supabase → Authentication → URL Configuration, añade la URL de producción como Site URL y Redirect URL.
5. Configura Resend (opcional) y `SUPABASE_SERVICE_ROLE_KEY`.
6. Si cambia el proyecto Supabase, actualiza `next.config.ts` (`images.remotePatterns`) con el nuevo hostname.
7. Tras el primer despliegue: cambia la contraseña del administrador y revisa los advisors de Supabase.

La app completa necesita servidor (Route Handlers, Server Actions, Supabase Auth y RLS); **GitHub Pages no puede ejecutarla**. Vercel es el destino adecuado para reservas reales, panel privado y datos en vivo.

### 8.2 Demo estática en GitHub Pages

- **URL:** https://matt31101.github.io/casa-umbria/
- **Qué incluye:** portada rediseñada (mesa giratoria interactiva, historia, experiencia, platos destacados, chef, galería con lightbox, ambiente, visita y contacto), carta completa con los 29 platos y 11 apartados (filtros, búsqueda, etiquetas, modal y enlace profundo `?plato=slug`), páginas informativas de reservas/panel/legal y 404. Lleva un distintivo **DEMO** en la cabecera y un aviso antes del footer.
- **Qué no incluye:** reservas reales, disponibilidad en vivo, login, panel de administración ni escrituras en Supabase. Los botones de reserva y el acceso del equipo explican dónde funciona la app completa y enlazan al repositorio.
- **Arquitectura:** `site-demo/` es una app mínima de Next.js con `output: "export"`, `basePath: "/casa-umbria"` y `trailingSlash: true`. Reutiliza los componentes reales de `src/` (`HomeContent`, `Hero`, `CartaHero`, `MenuExplorer`, `DishModal`, `GalleryGrid`, `Navbar`, `Footer`…) y lee una instantánea estática en `site-demo/data/site-data.json`. El loader propio `site-demo/lib/image-loader.ts` antepone el `basePath` a las imágenes locales.
- **Publicación (`gh-pages`):** GitHub Pages está configurado con origen en la rama **`gh-pages`** (carpeta `/`). Esa rama contiene únicamente el resultado estático de `site-demo/out` (incluido `.nojekyll`), sin código de servidor. `npm run deploy:pages` construye la demo, ejecuta la verificación completa con Playwright y, solo si todo pasa, publica el contenido en `origin/gh-pages` (force-push de un commit huérfano con la fecha de despliegue). No requiere workflows ni permisos adicionales de GitHub Actions.
- **Actualizar la demo:** tras cambiar la portada, la carta o los estilos en `src/`, ejecuta `npm run deploy:pages` para reconstruir y publicar. Los cambios hechos desde el panel de administración se reflejan al instante en la app completa, pero la demo estática usa una instantánea: para refrescar los datos (platos, precios, horarios, ajustes), ejecuta `npm run demo:data`, revisa el diff de `site-demo/data/site-data.json`, haz commit y ejecuta `npm run deploy:pages`. El script de datos usa la clave pública de Supabase en `.env.local` y solo lee datos públicos.
- **Probar en local:** `npm run build:pages && npm run verify:pages`. La salida queda en `site-demo/out` (ignorada por Git). En Windows, `scripts/build-pages.mjs` normaliza los archivos de prefetch de Next para que los nombres coincidan con los que pide el cliente; en Linux ya se generan planos.
- **Cambiar de repositorio o dominio:** si el repositorio deja de llamarse `casa-umbria` o se usa un dominio propio, define `NEXT_PUBLIC_BASE_PATH` (por ejemplo `/` o `/nuevo-repo`) al ejecutar `npm run build:pages`/`deploy:pages` y actualiza `DEMO_SITE_URL` en `site-demo/lib/demo-config.ts`. Sin variable, el valor por defecto es `/casa-umbria`.

---

## 9. Skills consultadas

Instaladas con `npx skills add` en `.agents/skills` (y registradas en `skills-lock.json`):

- `anthropics/skills@frontend-design` — dirección visual, tipografía y criterios editoriales.
- `vercel-labs/agent-skills@vercel-react-best-practices` — pautas de rendimiento React/Next.
- `vercel-labs/agent-skills@web-design-guidelines` — revisión de interfaz y accesibilidad.
- `supabase/agent-skills@supabase` y `@supabase-postgres-best-practices` — RLS, funciones, privilegios y esquema Postgres.
- `microsoft/playwright-cli@playwright-cli` y `currents-dev/playwright-best-practices-skill@playwright-best-practices` — automatización y buenas prácticas E2E.
- `obra/superpowers@verification-before-completion` — verificación con evidencia antes de cerrar.
- `vercel-labs/agent-skills@vercel-composition-patterns` — patrones de composición React.

También se consultó la skill base `find-skills` para localizar el catálogo. Se leyó directamente el contenido de las skills de diseño frontend, Supabase, Postgres, React, Playwright CLI, Playwright best practices, verificación y guías de interfaz; las restantes quedaron instaladas como referencia. No se instalaron `prisma-orm` (se usa SQL/RPC de Supabase) ni `tailwind-design-system` (se creó un sistema de tokens propio con Tailwind v4). No se afirma haber instalado ninguna otra herramienta.

---

## 10. Créditos y licencias

- Código, textos, identidad “Casa Umbría”, plano SVG y datos de ejemplo: elaboración propia para este proyecto.
- Fotografías: Unsplash (uso permitido por la licencia de Unsplash). Los identificadores de cada imagen están en [CREDITS.md](CREDITS.md).
- Iconos: Lucide (ISC). Tipografías: Fraunces y Manrope vía Google Fonts (SIL Open Font License).
