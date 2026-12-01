import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig, SpringConfig } from "remotion";

/** Smooth in-out — camera moves, highlight changes. */
export const EASE = Easing.bezier(0.65, 0, 0.35, 1);
/** Fast start, soft landing — entrances. */
export const EASE_OUT = Easing.bezier(0.16, 1, 0.3, 1);

/** Seconds -> frames. */
export const sec = (s: number, fps = 30) => Math.round(s * fps);

/** Linear blend. */
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** 0..1 progress of a tween starting at `start` lasting `duration` frames. */
export const tween = (frame: number, start: number, duration: number, easing = EASE_OUT) =>
  interpolate(frame, [start, start + Math.max(1, duration)], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing,
  });

/** Critically-damped spring (no overshoot) starting at `delay`. */
export const useEnter = (delay = 0, config: Partial<SpringConfig> = {}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - delay, fps, config: { damping: 200, ...config } });
};

/** Bouncy spring with overshoot — pops, badges, emphasis. */
export const usePop = (delay = 0) => useEnter(delay, { damping: 12, stiffness: 180, mass: 0.8 });

/** Style helper: fade + rise in, driven by 0..1 progress. */
export const fadeUp = (p: number, distance = 40): React.CSSProperties => ({
  opacity: p,
  transform: `translateY(${(1 - p) * distance}px)`,
});

/**
 * Narration pacing. The voiceover is assumed to run at ~2.6 words/second (≈155 wpm).
 * `wordAt(n)` = scene-local frame at which the n-th word (0-based) of the scene's
 * narration is spoken. Use it to sync animations to the voiceover.
 */
export const WORDS_PER_SECOND = 2.6;
export const wordAt = (wordIndex: number, fps = 30) => Math.round((wordIndex / WORDS_PER_SECOND) * fps);

/**
 * Evaluate a value driven by a list of timed steps. Each step smoothly moves the value
 * from wherever it was to the step's target over `duration` frames (default 12).
 * Return `undefined` from `target` to leave the value unchanged for that step.
 *
 *   const zoom = stepValue(frame, steps, 1, (s) => s.zoom);
 */
export const stepValue = <S extends { at: number; duration?: number }>(
  frame: number,
  steps: S[],
  initial: number,
  target: (s: S) => number | undefined,
  duration = 12,
) => {
  let v = initial;
  for (const s of [...steps].sort((a, b) => a.at - b.at)) {
    const t = target(s);
    if (t === undefined) continue;
    v = mix(v, t, tween(frame, s.at, s.duration ?? duration, EASE));
  }
  return v;
};
