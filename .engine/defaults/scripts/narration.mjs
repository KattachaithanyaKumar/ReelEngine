#!/usr/bin/env node
/**
 * Narration timing check.
 *
 *   npm run narration -- <video-id>          table: words, estimated speech time vs scene length
 *   npm run narration -- <video-id> --plain  plain narration text (paste into a TTS / teleprompter)
 *   npm run narration -- <video-id> --cues   scene start times in the final video (for audio editing)
 *
 * Reads src/videos/<id>/narration.txt and the `{ id: "...", seconds: N }` entries in
 * src/videos/<id>/index.tsx. Exit code 1 if any scene is too short for its narration.
 */
import fs from "node:fs";
import path from "node:path";

const WPS = 2.6; // words per second — keep in sync with src/lib/animation.ts
// Per-scene padding (s): ~0.4s breath + ~0.6s exit animation (EXIT_FRAMES in src/lib/timeline.tsx).
// Speech must finish before the scene starts leaving. Scenes never overlap.
const PAD = 1.0;

const [id, flag] = process.argv.slice(2);
if (!id) {
  console.error("Usage: npm run narration -- <video-id> [--plain|--cues]");
  process.exit(2);
}
const dir = path.join("src", "videos", id);
const narrationFile = path.join(dir, "narration.txt");
const indexFile = ["index.tsx", "index.ts"].map((f) => path.join(dir, f)).find((f) => fs.existsSync(f));
if (!fs.existsSync(narrationFile)) {
  console.error(`Missing ${narrationFile}`);
  process.exit(2);
}

/** Parse narration.txt into [{ id, text }] */
const parseNarration = (src) => {
  const scenes = [];
  let cur = null;
  for (const raw of src.split(/\r?\n/)) {
    const line = raw.trim();
    if (line.startsWith("#")) continue;
    const m = line.match(/^\[scene:\s*([\w-]+)\s*\]$/);
    if (m) {
      cur = { id: m[1], text: "" };
      scenes.push(cur);
    } else if (cur && line) {
      cur.text += (cur.text ? " " : "") + line;
    }
  }
  return scenes;
};

const narration = parseNarration(fs.readFileSync(narrationFile, "utf8"));

if (flag === "--plain") {
  console.log(narration.map((s) => s.text).join("\n\n"));
  process.exit(0);
}

const timeline = [];
if (indexFile) {
  const src = fs.readFileSync(indexFile, "utf8");
  for (const m of src.matchAll(/\{\s*id:\s*"([\w-]+)",\s*seconds:\s*([\d.]+)([^}]*)\}/g)) {
    timeline.push({ id: m[1], seconds: parseFloat(m[2]) });
  }
}

const words = (t) => t.split(/\s+/).filter(Boolean).length;
let failed = false;
let t = 0;
const rows = [];
const ids = new Set([...narration.map((s) => s.id), ...timeline.map((s) => s.id)]);
const order = timeline.length ? [...timeline.map((s) => s.id), ...[...ids].filter((i) => !timeline.some((s) => s.id === i))] : [...ids];

order.forEach((sid) => {
  const n = narration.find((s) => s.id === sid);
  const ti = timeline.findIndex((s) => s.id === sid);
  const sc = timeline[ti];
  const w = n ? words(n.text) : 0;
  const need = n ? Math.ceil((w / WPS + PAD) * 2) / 2 : 0;
  let status = "ok";
  if (!n) status = "NO NARRATION";
  else if (!sc) status = "NOT IN TIMELINE";
  else if (sc.seconds < need) {
    status = `TOO SHORT (+${(need - sc.seconds).toFixed(1)}s)`;
    failed = true;
  } else if (sc.seconds > need + 3) status = "long (dead air?)";
  rows.push({ scene: sid, words: w, "speech s": n ? (w / WPS).toFixed(1) : "-", "suggest s": need || "-", "timeline s": sc?.seconds ?? "-", "starts at": sc ? `${t.toFixed(1)}s` : "-", status });
  if (sc) t += sc.seconds;
});

if (flag === "--cues") {
  rows.forEach((r) => console.log(`${r["starts at"].padStart(7)}  [${r.scene}]  ${narration.find((s) => s.id === r.scene)?.text ?? ""}`));
  process.exit(0);
}

console.table(rows);
const totalWords = narration.reduce((a, s) => a + words(s.text), 0);
console.log(`Total: ${totalWords} words ≈ ${(totalWords / WPS).toFixed(1)}s speech | video ≈ ${t.toFixed(1)}s`);
if (t > 180) console.log("Note: over 3 min — YouTube Shorts and Instagram Reels cap at 3 minutes.");
process.exit(failed ? 1 : 0);
