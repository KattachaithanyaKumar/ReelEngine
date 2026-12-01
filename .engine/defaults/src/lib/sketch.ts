import { random } from "remotion";

/**
 * Deterministic "hand-drawn" geometry. Same seed => same wobble on every frame/render,
 * so shapes don't jitter. Change the seed to get a different-looking stroke.
 */

const r = (seed: string, i: number, amp: number) => (random(`${seed}-${i}`) - 0.5) * 2 * amp;

/** A slightly bowed line from (x1,y1) to (x2,y2), extended past both ends (pen overshoot). */
export const roughLine = (
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  seed: string,
  { jitter = 2.5, overshoot = 10, bow = 3 } = {},
) => {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len;
  const uy = dy / len;
  const os1 = overshoot * (0.4 + random(`${seed}-o1`) * 0.8);
  const os2 = overshoot * (0.4 + random(`${seed}-o2`) * 0.8);
  const sx = x1 - ux * os1 + r(seed, 1, jitter);
  const sy = y1 - uy * os1 + r(seed, 2, jitter);
  const ex = x2 + ux * os2 + r(seed, 3, jitter);
  const ey = y2 + uy * os2 + r(seed, 4, jitter);
  // control point: midpoint pushed perpendicular by a small bow
  const b = r(seed, 5, bow);
  const cx = (sx + ex) / 2 - uy * b;
  const cy = (sy + ey) / 2 + ux * b;
  return `M ${sx.toFixed(1)} ${sy.toFixed(1)} Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}`;
};

/** Four separate rough strokes forming a rectangle (top, right, bottom, left). */
export const roughRect = (x: number, y: number, w: number, h: number, seed: string, opts?: Parameters<typeof roughLine>[5]) => [
  roughLine(x, y, x + w, y, `${seed}-t`, opts),
  roughLine(x + w, y, x + w, y + h, `${seed}-r`, opts),
  roughLine(x + w, y + h, x, y + h, `${seed}-b`, opts),
  roughLine(x, y + h, x, y, `${seed}-l`, opts),
];

/** Slightly irregular filled quad for the pastel fill under a rough rect. */
export const roughFill = (x: number, y: number, w: number, h: number, seed: string, jitter = 3) =>
  `M ${x + r(seed, 11, jitter)} ${y + r(seed, 12, jitter)} L ${x + w + r(seed, 13, jitter)} ${y + r(seed, 14, jitter)} L ${
    x + w + r(seed, 15, jitter)
  } ${y + h + r(seed, 16, jitter)} L ${x + r(seed, 17, jitter)} ${y + h + r(seed, 18, jitter)} Z`;

/** Wavy underline (the red squiggle under titles). */
export const wavyPath = (width: number, { amplitude = 7, wavelength = 70, seed = "wave" } = {}) => {
  const steps = Math.max(2, Math.round(width / (wavelength / 2)));
  const stepW = width / steps;
  let d = `M 0 ${amplitude}`;
  for (let i = 0; i < steps; i++) {
    const x = (i + 1) * stepW;
    const cx = x - stepW / 2;
    const dir = i % 2 === 0 ? -1 : 1;
    const a = amplitude * (0.75 + random(`${seed}-${i}`) * 0.5);
    d += ` Q ${cx.toFixed(1)} ${(amplitude + dir * a * 1.6).toFixed(1)} ${x.toFixed(1)} ${amplitude}`;
  }
  return d;
};

/** Rough ellipse (for circling things) — two overlapping loops like a real pen circle. */
export const roughEllipse = (cx: number, cy: number, rx: number, ry: number, seed: string) => {
  const pts: string[] = [];
  const n = 40;
  const start = random(`${seed}-s`) * Math.PI * 2;
  for (let i = 0; i <= n * 1.15; i++) {
    const t = start + (i / n) * Math.PI * 2;
    const wob = 1 + r(seed, i, 0.03);
    const x = cx + Math.cos(t) * rx * wob;
    const y = cy + Math.sin(t) * ry * wob;
    pts.push(`${i === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`);
  }
  return pts.join(" ");
};
