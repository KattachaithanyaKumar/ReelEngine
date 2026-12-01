#!/usr/bin/env node
/**
 * Scaffold a new video from src/videos/_template and register it.
 *
 *   npm run new -- <video-id> "Video title"
 *
 * <video-id> must be kebab-case (letters, digits, dashes) — it's the folder name and composition id.
 */
import fs from "node:fs";
import path from "node:path";

const [id, ...titleParts] = process.argv.slice(2);
const title = titleParts.join(" ") || id;
if (!id || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(id)) {
  console.error('Usage: npm run new -- <kebab-case-id> "Video title"');
  process.exit(2);
}
const videosDir = path.join("src", "videos");
const target = path.join(videosDir, id);
if (fs.existsSync(target)) {
  console.error(`${target} already exists`);
  process.exit(1);
}
fs.mkdirSync(target);
for (const f of fs.readdirSync(path.join(videosDir, "_template"))) {
  const src = fs.readFileSync(path.join(videosDir, "_template", f), "utf8");
  fs.writeFileSync(path.join(target, f), src.replaceAll("__ID__", id).replaceAll("__TITLE__", title.replace(/"/g, '\\"')));
}

const varName = id.replace(/-([a-z0-9])/g, (_, c) => c.toUpperCase()).replace(/^(\d)/, "v$1");
const registry = path.join(videosDir, "index.ts");
let reg = fs.readFileSync(registry, "utf8");
reg = reg.replace("// <new-video-import>", `import { video as ${varName} } from "./${id}";\n// <new-video-import>`);
reg = reg.replace("  // <new-video-entry>", `  ${varName},\n  // <new-video-entry>`);
fs.writeFileSync(registry, reg);

console.log(`Created ${target}/ (narration.txt, index.tsx, scenes.tsx) and registered composition "${id}".`);
console.log(`Next: write narration.txt, then  npm run narration -- ${id}`);
