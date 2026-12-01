import { loadFont as loadKalam } from "@remotion/google-fonts/Kalam";
import { loadFont as loadNunito } from "@remotion/google-fonts/Nunito";
import { loadFont as loadMono } from "@remotion/google-fonts/JetBrainsMono";

/**
 * "Notebook / whiteboard" house style — keep every video consistent with this file.
 * Graph-paper background, handwritten ink, sketchy pastel boxes, yellow highlighter on code.
 */

const kalam = loadKalam("normal", { weights: ["400", "700"], subsets: ["latin"] });
const nunito = loadNunito("normal", { weights: ["700", "800", "900"], subsets: ["latin"] });
const mono = loadMono("normal", { weights: ["500", "700", "800"], subsets: ["latin"] });

/** Vertical 9:16 — YouTube Shorts & Instagram Reels. */
export const VIDEO = { width: 1080, height: 1920, fps: 30 } as const;

/**
 * Platform UI (play/CC buttons on top, channel/like buttons on the right) and the
 * captions added in post (around y≈1550–1700) cover parts of the frame.
 * Keep all content inside these insets.
 */
export const SAFE = { top: 200, bottom: 460, left: 80, right: 80 } as const;

export const fonts = {
  /** Handwritten — titles, labels inside boxes, notes. */
  hand: kalam.fontFamily,
  /** Rounded bold sans — numbers, index labels, addresses. */
  round: nunito.fontFamily,
  /** Code. */
  mono: mono.fontFamily,
};

export const colors = {
  paper: "#f7f9fb",
  grid: "rgba(150, 190, 220, 0.28)",
  gridSize: 54,
  ink: "#1b2238",
  inkSoft: "#4b5470",
  muted: "#a3aab8",
  faint: "#c9ced8",
  red: "#e5534b",
  green: "#1f8a4c",
  blue: "#2563eb",
  orange: "#f08c2e",
  purple: "#7c4dda",
  highlighter: "#fde68a",
  shadow: "rgba(27, 34, 56, 0.14)",
} as const;

/** Sketch box palettes (stroke + pastel fill) — matches the reference videos. */
export const palette = {
  red: { stroke: "#e5534b", fill: "#fde6d2" },
  green: { stroke: "#1f8a4c", fill: "#dcefe3" },
  blue: { stroke: "#2563eb", fill: "#dde7fb" },
  yellow: { stroke: "#d4a106", fill: "#fdf3c4" },
  purple: { stroke: "#7c4dda", fill: "#ebe2fb" },
  gray: { stroke: "#8a93a6", fill: "#eef0f4" },
} as const;

export type PaletteName = keyof typeof palette;

/** Type scale for phone screens. Never go below `label` for readable text. */
export const fontSize = {
  hero: 150,
  title: 120,
  heading: 84,
  body: 60,
  box: 50,
  label: 38,
  small: 32,
  code: 40,
} as const;
