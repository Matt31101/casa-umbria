// Construye, verifica y publica el sitio publico estatico en la rama gh-pages.
// Uso: npm run deploy:pages
import { cpSync, existsSync, mkdtempSync, rmSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const outDir = path.join(root, "site-pages", "out");
const buildScript = path.join(root, "scripts", "build-pages.mjs");
const checkScript = path.join(root, "scripts", "check-pages.mjs");

function run(command, args, options = {}) {
  return spawnSync(command, args, { encoding: "utf8", ...options });
}

function sanitize(text = "") {
  return text.replace(/https:\/\/[^@\s]+@/g, "https://***@");
}

function git(args, cwd) {
  const result = run("git", args, { cwd });
  if (result.status !== 0) {
    const details = sanitize(`${result.stdout || ""}\n${result.stderr || ""}`).trim();
    throw new Error(`git ${args[0]} fallo:\n${details}`);
  }
  return (result.stdout || "").trim();
}

// 1. Construir
const build = run(process.execPath, [buildScript], { cwd: root, stdio: "inherit" });
if (build.status !== 0) process.exit(build.status ?? 1);
if (!existsSync(path.join(outDir, "index.html"))) {
  console.error("No se genero site-pages/out/index.html");
  process.exit(1);
}

// 2. Verificar antes de publicar
const check = run(process.execPath, [checkScript], { cwd: root, stdio: "inherit" });
if (check.status !== 0) {
  console.error("La verificacion fallo; no se publica en gh-pages.");
  process.exit(check.status ?? 1);
}

// 3. Publicar el contenido de site-pages/out como raiz de la rama gh-pages
let originUrl;
try {
  originUrl = git(["remote", "get-url", "origin"], root);
} catch {
  console.error("No se encontro el remoto origin.");
  process.exit(1);
}
const userName = (() => {
  try {
    return git(["config", "user.name"], root) || "Casa Umbria";
  } catch {
    return "Casa Umbria";
  }
})();
const userEmail = (() => {
  try {
    return git(["config", "user.email"], root) || "deploy@casa-umbria.local";
  } catch {
    return "deploy@casa-umbria.local";
  }
})();

const tempDir = mkdtempSync(path.join(os.tmpdir(), "casa-umbria-pages-"));
try {
  cpSync(outDir, tempDir, { recursive: true });
  git(["init", "-q", "-b", "gh-pages"], tempDir);
  git(["config", "user.name", userName], tempDir);
  git(["config", "user.email", userEmail], tempDir);
  git(["add", "-A"], tempDir);
  git(["commit", "-q", "-m", `deploy: sitio publico ${new Date().toISOString()}`], tempDir);
  git(["remote", "add", "origin", originUrl], tempDir);

  console.log("Publicando site-pages/out en origin/gh-pages...");
  const push = run("git", ["push", "--force", "origin", "gh-pages"], { cwd: tempDir });
  if (push.status !== 0) {
    console.error(sanitize(`${push.stdout || ""}\n${push.stderr || ""}`).trim());
    process.exit(push.status ?? 1);
  }
  const pushed = sanitize(`${push.stdout || ""}\n${push.stderr || ""}`)
    .split(/\r?\n/)
    .filter((line) => /gh-pages|->/.test(line))
    .join("\n");
  if (pushed) console.log(pushed);
} finally {
  rmSync(tempDir, { recursive: true, force: true });
}

console.log("Sitio publicado en la rama gh-pages. GitHub Pages lo servira en unos instantes:");
console.log("https://matt31101.github.io/casa-umbria/");
