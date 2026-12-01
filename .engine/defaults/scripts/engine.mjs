#!/usr/bin/env node
/**
 * Engine defaults: snapshot / status / reset / undo.
 *
 * The "engine" = building blocks, theme, timeline, scripts, template, reference videos and agent docs.
 * A pristine copy lives in .engine/defaults/. Your own videos (src/videos/<id>/) are never touched.
 *
 *   npm run engine:status            what differs from the defaults (modified / added / deleted)
 *   npm run engine:reset             restore the defaults (current files are backed up first)
 *   npm run engine:reset -- --dry    show what reset would do, change nothing
 *   npm run engine:undo              undo the last reset (restore the most recent backup)
 *   npm run engine:snapshot -- --yes make the CURRENT engine the new defaults (only when you decide so)
 */
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { execSync } from "node:child_process";

const ROOT = process.cwd();
const STORE = path.join(ROOT, ".engine");
const DEFAULTS = path.join(STORE, "defaults");
const BACKUPS = path.join(STORE, "backups");

/** Everything that belongs to the engine. Directories are tracked recursively. */
const ENGINE_PATHS = [
  "src/components",
  "src/lib",
  "src/theme.ts",
  "src/VideoShell.tsx",
  "src/Root.tsx",
  "src/index.ts",
  "src/videos/_template",
  "src/videos/two-sum",
  "src/videos/blocks-demo",
  "scripts",
  "AGENTS.md",
  "CLAUDE.md",
  "remotion.config.ts",
  "tsconfig.json",
  "package.json",
  ".claude/commands",
  ".opencode/commands",
];

const walk = (base, rel) => {
  const abs = path.join(base, rel);
  if (!fs.existsSync(abs)) return [];
  if (fs.statSync(abs).isFile()) return [rel];
  return fs.readdirSync(abs).flatMap((name) => walk(base, path.join(rel, name)));
};
const listFiles = (base) => ENGINE_PATHS.flatMap((p) => walk(base, p)).map((p) => p.split(path.sep).join("/"));
const hash = (file) => crypto.createHash("sha1").update(fs.readFileSync(file)).digest("hex");
const copy = (from, to) => {
  fs.mkdirSync(path.dirname(to), { recursive: true });
  fs.copyFileSync(from, to);
};
const stamp = () => new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19);

const diff = () => {
  if (!fs.existsSync(DEFAULTS)) {
    console.error("No defaults snapshot found (.engine/defaults). Create one with: npm run engine:snapshot -- --yes");
    process.exit(2);
  }
  const def = new Set(listFiles(DEFAULTS));
  const cur = new Set(listFiles(ROOT));
  const modified = [...def].filter((f) => cur.has(f) && hash(path.join(DEFAULTS, f)) !== hash(path.join(ROOT, f)));
  const deleted = [...def].filter((f) => !cur.has(f));
  const added = [...cur].filter((f) => !def.has(f));
  return { modified, deleted, added };
};

const printDiff = ({ modified, deleted, added }) => {
  const show = (label, arr) => arr.length && console.log(`${label}\n${arr.map((f) => `   ${f}`).join("\n")}`);
  show("Modified:", modified);
  show("Added (not in defaults):", added);
  show("Deleted:", deleted);
  if (!modified.length && !added.length && !deleted.length) console.log("Engine matches the defaults. ✔");
};

const typecheck = () => {
  try {
    execSync("npx tsc --noEmit", { stdio: "pipe" });
    console.log("Typecheck OK ✔");
  } catch (e) {
    console.log("⚠ Typecheck failed — a video may depend on a component change that was reverted:\n");
    console.log(String(e.stdout || e.message).slice(0, 3000));
  }
};

const [cmd, ...flags] = process.argv.slice(2);

switch (cmd) {
  case "status": {
    printDiff(diff());
    break;
  }

  case "reset": {
    const d = diff();
    const dry = flags.includes("--dry");
    if (!d.modified.length && !d.added.length && !d.deleted.length) {
      console.log("Engine already matches the defaults. Nothing to reset. ✔");
      break;
    }
    printDiff(d);
    if (dry) {
      console.log("\n(dry run — nothing changed)");
      break;
    }
    const backup = path.join(BACKUPS, stamp());
    for (const f of [...d.modified, ...d.added]) copy(path.join(ROOT, f), path.join(backup, f));
    fs.writeFileSync(path.join(backup, "_manifest.json"), JSON.stringify(d, null, 2));
    for (const f of [...d.modified, ...d.deleted]) copy(path.join(DEFAULTS, f), path.join(ROOT, f));
    for (const f of d.added) fs.rmSync(path.join(ROOT, f));
    console.log(`\nEngine reset to defaults. Previous versions backed up to ${path.relative(ROOT, backup)}`);
    console.log("Undo with: npm run engine:undo");
    if (d.modified.includes("package.json") || d.deleted.includes("package.json")) {
      console.log("package.json restored → running npm install...");
      execSync("npm install", { stdio: "inherit" });
    }
    typecheck();
    break;
  }

  case "undo": {
    const all = fs.existsSync(BACKUPS) ? fs.readdirSync(BACKUPS).sort() : [];
    const last = all[all.length - 1];
    if (!last) {
      console.log("No backups to restore.");
      break;
    }
    const dir = path.join(BACKUPS, last);
    const manifest = JSON.parse(fs.readFileSync(path.join(dir, "_manifest.json"), "utf8"));
    for (const f of [...manifest.modified, ...manifest.added]) copy(path.join(dir, f), path.join(ROOT, f));
    for (const f of manifest.deleted) if (fs.existsSync(path.join(ROOT, f))) fs.rmSync(path.join(ROOT, f));
    fs.renameSync(dir, path.join(BACKUPS, `${last}-undone`));
    console.log(`Restored the engine from backup ${last}.`);
    typecheck();
    break;
  }

  case "snapshot": {
    if (!flags.includes("--yes")) {
      console.log("This makes the CURRENT engine the new defaults that `engine:reset` restores to.");
      console.log("Re-run with --yes to confirm:  npm run engine:snapshot -- --yes");
      process.exit(1);
    }
    if (fs.existsSync(DEFAULTS)) {
      const prev = path.join(BACKUPS, `${stamp()}-previous-defaults`);
      fs.mkdirSync(BACKUPS, { recursive: true });
      fs.renameSync(DEFAULTS, prev);
      console.log(`Previous defaults kept in ${path.relative(ROOT, prev)}`);
    }
    const files = listFiles(ROOT);
    for (const f of files) copy(path.join(ROOT, f), path.join(DEFAULTS, f));
    console.log(`Saved ${files.length} engine files as the new defaults in .engine/defaults/`);
    break;
  }

  default:
    console.log("Usage: npm run engine:status | engine:reset [-- --dry] | engine:undo | engine:snapshot -- --yes");
    process.exit(cmd ? 2 : 0);
}
