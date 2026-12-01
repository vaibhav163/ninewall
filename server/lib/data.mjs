// Shared data-file helpers for the Ninewall backend.
// All content lives in JSON files under server/data/. Every read goes to disk
// (no in-memory-at-boot caching) so admin edits are visible via the public
// API immediately, without a server restart.
import { readFileSync, writeFileSync, renameSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

export const serverDir = join(dirname(fileURLToPath(import.meta.url)), "..");
export const dataDir = join(serverDir, "data");
export const uploadsDir = join(serverDir, "uploads");
export const rootDir = join(serverDir, "..");

export function readJson(name, fallback) {
  const p = join(dataDir, name);
  if (!existsSync(p)) return fallback;
  try {
    return JSON.parse(readFileSync(p, "utf-8"));
  } catch {
    return fallback;
  }
}

// Atomic-ish write: temp file + rename, so a crash mid-write cannot corrupt data.
export function writeJson(name, value) {
  const p = join(dataDir, name);
  const tmp = `${p}.tmp-${process.pid}-${Date.now()}`;
  writeFileSync(tmp, JSON.stringify(value, null, 1), "utf-8");
  renameSync(tmp, p);
}

export function slugify(text) {
  return String(text || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

// Ensure slug is unique within items[] (excluding excludeSlug), suffixing -2, -3…
export function uniqueSlug(base, items, excludeSlug = null) {
  let slug = slugify(base) || "item";
  if (!items.some((x) => x.slug === slug && x.slug !== excludeSlug)) return slug;
  let n = 2;
  while (items.some((x) => x.slug === `${slug}-${n}` && `${slug}-${n}` !== excludeSlug)) n++;
  return `${slug}-${n}`;
}
