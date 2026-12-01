import React from "react";
import { AbsoluteFill, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { stepValue } from "../../lib/animation";

export type CameraKey = {
  /** Scene-local frame where this move starts. */
  at: number;
  /** Zoom level (1 = no zoom). */
  scale?: number;
  /** Point on the 1080x1920 canvas to bring to the centre of the screen. */
  focus?: [number, number];
  /** Frames the move takes (default 24). */
  duration?: number;
};

/**
 * Virtual camera: smooth zooms and pans over the whole scene.
 * Each key moves from the previous state to its own over `duration` frames.
 *
 *   <Camera keys={[{ at: 60, scale: 1.5, focus: [540, 800] }, { at: 150, scale: 1 }]}>
 */
export const Camera: React.FC<{ keys: CameraKey[]; children: React.ReactNode }> = ({ keys, children }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const D = 24;
  const scale = stepValue(frame, keys, 1, (k) => k.scale, D);
  const fx = stepValue(frame, keys, width / 2, (k) => (k.focus ? k.focus[0] : k.scale === 1 ? width / 2 : undefined), D);
  const fy = stepValue(frame, keys, height / 2, (k) => (k.focus ? k.focus[1] : k.scale === 1 ? height / 2 : undefined), D);
  return (
    <AbsoluteFill
      style={{
        transformOrigin: "0 0",
        transform: `translate(${width / 2}px, ${height / 2}px) scale(${scale}) translate(${-fx}px, ${-fy}px)`,
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

/** Quick emphasis "punch-in" — scales children up briefly at `at` frame(s). */
export const Punch: React.FC<{ at: number | number[]; amount?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({
  at,
  amount = 0.08,
  children,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ats = Array.isArray(at) ? at : [at];
  let s = 1;
  for (const a of ats) {
    if (frame < a) continue;
    const up = spring({ frame: frame - a, fps, config: { damping: 8, stiffness: 220, mass: 0.5 } });
    const down = spring({ frame: frame - a - 6, fps, config: { damping: 14, stiffness: 120 } });
    s += amount * (up - down);
  }
  return <div style={{ transform: `scale(${s})`, ...style }}>{children}</div>;
};

/** Gentle constant drift (slow zoom) — keeps static scenes alive. */
export const Drift: React.FC<{ children: React.ReactNode; from?: number; to?: number; frames?: number }> = ({
  children,
  from = 1,
  to = 1.04,
  frames = 150,
}) => {
  const frame = useCurrentFrame();
  const s = from + (to - from) * Math.min(1, frame / frames);
  return <AbsoluteFill style={{ transform: `scale(${s})` }}>{children}</AbsoluteFill>;
};
