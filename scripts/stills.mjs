#!/usr/bin/env node
/**
 * Render preview PNGs of a video — one per scene by default — to eyeball layout & style
 * without rendering the whole MP4. Bundles once, so it's much faster than many `remotion still` calls.
 *
 *   npm run stills -- <video-id>                 one frame per scene (at 80% of each scene)
 *   npm run stills -- <video-id> 0,90,300        specific global frames
 *   npm run stills -- <video-id> --at 0.5        one frame per scene at 50% of each scene
 *
 * Output: out/stills/<video-id>/<frame>-<scene>.png
 */
import fs from "node:fs";
import path from "node:path";
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import { findBrowser } from "./browser.mjs";

const FPS = 30;
const args = process.argv.slice(2);
const id = args[0];
if (!id) {
  console.error("Usage: npm run stills -- <video-id> [frames|--at 0.8]");
  process.exit(2);
}
const atIdx = args.indexOf("--at");
const at = atIdx >= 0 ? parseFloat(args[atIdx + 1]) : 0.8;
const explicit = args[1] && !args[1].startsWith("--") ? args[1].split(",").map(Number) : null;

// Scene layout from src/videos/<id>/index.tsx
const indexFile = ["index.tsx", "index.ts"].map((f) => path.join("src", "videos", id, f)).find((f) => fs.existsSync(f));
const scenes = [];
if (indexFile) {
  let t = 0;
  const src = fs.readFileSync(indexFile, "utf8");
  [...src.matchAll(/\{\s*id:\s*"([\w-]+)",\s*seconds:\s*([\d.]+)([^}]*)\}/g)].forEach((m) => {
    const len = Math.round(parseFloat(m[2]) * FPS);
    scenes.push({ id: m[1], start: t, len });
    t += len;
  });
}
const sceneAt = (f) => [...scenes].reverse().find((s) => f >= s.start)?.id ?? "frame";
const frames = explicit ?? scenes.map((s) => s.start + Math.floor(s.len * at));

console.log("Bundling...");
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
const browserExecutable = findBrowser();
const composition = await selectComposition({ serveUrl, id, inputProps: { videoId: id }, browserExecutable });
const outDir = path.join("out", "stills", id);
fs.mkdirSync(outDir, { recursive: true });

for (const f of frames) {
  const frame = Math.min(Math.max(0, f), composition.durationInFrames - 1);
  const output = path.join(outDir, `${String(frame).padStart(4, "0")}-${sceneAt(frame)}.png`);
  await renderStill({ composition, serveUrl, output, frame, inputProps: { videoId: id }, imageFormat: "png", browserExecutable });
  console.log("  ", output);
}
console.log(`Done (${composition.durationInFrames} frames total, ${(composition.durationInFrames / FPS).toFixed(1)}s).`);
