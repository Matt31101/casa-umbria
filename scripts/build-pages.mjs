// Construye la version estatica publica para GitHub Pages.
// Uso: npm run build:pages   (salida en site-pages/out)
import { cpSync, existsSync, readdirSync, renameSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
dotenv.config({ path: path.join(root, ".env.local"), quiet: true });

const pagesDir = path.join(root, "site-pages");
const outDir = path.join(pagesDir, "out");
const nextBin = path.join(root, "node_modules", "next", "dist", "bin", "next");
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "/casa-umbria";

if (!basePath.startsWith("/") || basePath.endsWith("/")) {
  console.error("NEXT_PUBLIC_BASE_PATH debe empezar por / y no terminar en / (ejemplo: /casa-umbria).");
  process.exit(1);
}
if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) {
  console.error("Faltan NEXT_PUBLIC_SUPABASE_URL o NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY en .env.local");
  process.exit(1);
}
if (!existsSync(path.join(pagesDir, "data", "site-data.json"))) {
  console.error("Falta site-pages/data/site-data.json. Ejecuta primero: npm run pages:data");
  process.exit(1);
}

rmSync(outDir, { recursive: true, force: true });

console.log(`Construyendo sitio publico estatico (basePath: ${basePath})...`);
const result = spawnSync(process.execPath, [nextBin, "build"], {
  cwd: pagesDir,
  stdio: "inherit",
  env: {
    ...process.env,
    NEXT_PUBLIC_BASE_PATH: basePath,
    NEXT_PUBLIC_STATIC_BOOKING: "1",
    NEXT_TELEMETRY_DISABLED: "1",
  },
});

if (result.error) {
  console.error(result.error);
  process.exit(1);
}
if (result.status !== 0) {
  process.exit(result.status ?? 1);
}
if (!existsSync(outDir)) {
  console.error("No se encontro la carpeta de salida site-pages/out.");
  process.exit(1);
}

// En Windows, Next exporta algunos payloads de prefetch con separadores "\" en
// lugar de "." (__next.carta/__PAGE__.txt en vez de __next.carta.__PAGE__.txt).
function normalizeSegmentExportFiles(dir) {
  let moved = 0;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const fullPath = path.join(dir, entry.name);
    if (!entry.name.startsWith("__next.")) {
      moved += normalizeSegmentExportFiles(fullPath);
      continue;
    }
    const files = [];
    const collect = (source, parts) => {
      for (const child of readdirSync(source, { withFileTypes: true })) {
        const childPath = path.join(source, child.name);
        if (child.isDirectory()) collect(childPath, [...parts, child.name]);
        else files.push({ file: childPath, parts: [...parts, child.name] });
      }
    };
    collect(fullPath, [entry.name]);
    for (const item of files) {
      renameSync(item.file, path.join(dir, item.parts.join(".")));
      moved += 1;
    }
    rmSync(fullPath, { recursive: true, force: true });
  }
  return moved;
}

const normalized = normalizeSegmentExportFiles(outDir);
if (normalized > 0) {
  console.log(`Normalizados ${normalized} archivos de prefetch para GitHub Pages.`);
}

// Recursos publicos compartidos con la app principal.
cpSync(path.join(root, "public", "images"), path.join(outDir, "images"), { recursive: true });
cpSync(path.join(root, "public", "favicon.svg"), path.join(outDir, "favicon.svg"));

// GitHub Pages + Jekyll: evita procesar los archivos estaticos.
writeFileSync(path.join(outDir, ".nojekyll"), "");

console.log("Sitio publico listo en site-pages/out");
