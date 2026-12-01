import React from "react";
import { useCurrentFrame } from "remotion";
import { colors, fonts, fontSize } from "../../theme";
import { EASE, tween } from "../../lib/animation";
import { roughEllipse, wavyPath } from "../../lib/sketch";
import { DrawPath, Overlay } from "./DrawPath";

/** Red wavy underline that draws left -> right (the signature title underline). */
export const Squiggle: React.FC<{
  width: number;
  color?: string;
  delay?: number;
  duration?: number;
  strokeWidth?: number;
  amplitude?: number;
  seed?: string;
}> = ({ width, color = colors.red, delay = 0, duration = 18, strokeWidth = 7, amplitude = 6, seed = "squiggle" }) => {
  const frame = useCurrentFrame();
  const d = wavyPath(width, { amplitude, seed });
  return (
    <svg width={width} height={amplitude * 4} style={{ overflow: "visible", display: "block" }}>
      <DrawPath d={d} progress={tween(frame, delay, duration, EASE)} color={color} width={strokeWidth} />
    </svg>
  );
};

/** Pen circle around something. Coordinates are in the parent's space (parent position:relative). */
export const CircleMark: React.FC<{
  cx: number;
  cy: number;
  rx: number;
  ry: number;
  color?: string;
  delay?: number;
  duration?: number;
  seed?: string;
  width?: number;
}> = ({ cx, cy, rx, ry, color = colors.red, delay = 0, duration = 20, seed = "circle", width = 6 }) => {
  const frame = useCurrentFrame();
  return (
    <Overlay>
      <DrawPath d={roughEllipse(cx, cy, rx, ry, seed)} progress={tween(frame, delay, duration, EASE)} color={color} width={width} />
    </Overlay>
  );
};

/** Bracket under an element with a small handwritten label, e.g. "base = 100". */
export const Bracket: React.FC<{
  width: number;
  label?: string;
  color?: string;
  delay?: number;
  depth?: number;
}> = ({ width, label, color = colors.blue, delay = 0, depth = 18 }) => {
  const frame = useCurrentFrame();
  const d = `M 2 0 L 0 ${depth} L ${width} ${depth} L ${width - 2} 0`;
  const lp = tween(frame, delay + 10, 12);
  return (
    <div style={{ width, display: "flex", flexDirection: "column", alignItems: "center" }}>
      <svg width={width} height={depth + 4} style={{ overflow: "visible" }}>
        <DrawPath d={d} progress={tween(frame, delay, 14, EASE)} color={color} width={5} />
      </svg>
      {label && (
        <div
          style={{
            fontFamily: fonts.hand,
            fontWeight: 700,
            fontSize: fontSize.small,
            color,
            opacity: lp,
            marginTop: 2,
            whiteSpace: "nowrap",
          }}
        >
          {label}
        </div>
      )}
    </div>
  );
};

/** Yellow highlighter swipe behind inline content. */
export const Highlighter: React.FC<{
  children: React.ReactNode;
  delay?: number;
  duration?: number;
  color?: string;
  /** Override progress (0..1) instead of delay/duration. */
  progress?: number;
}> = ({ children, delay = 0, duration = 14, color = colors.highlighter, progress }) => {
  const frame = useCurrentFrame();
  const p = progress ?? tween(frame, delay, duration, EASE);
  return (
    <span style={{ position: "relative", display: "inline-block" }}>
      <span
        style={{
          position: "absolute",
          left: -12,
          top: "12%",
          height: "80%",
          width: `calc(${p * 100}% + ${p * 24}px)`,
          background: color,
          borderRadius: 8,
          transform: "rotate(-0.8deg)",
          zIndex: 0,
        }}
      />
      <span style={{ position: "relative", zIndex: 1 }}>{children}</span>
    </span>
  );
};

/** Red triangle pointer with a small dot "head" (bobs gently). */
export const Pointer: React.FC<{ color?: string; size?: number; label?: string }> = ({
  color = colors.red,
  size = 34,
  label,
}) => {
  const frame = useCurrentFrame();
  const bob = Math.sin(frame / 6) * 3;
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", transform: `translateY(${bob}px)` }}>
      <svg width={size} height={size * 0.9} style={{ overflow: "visible" }}>
        <path d={`M ${size / 2} 0 L ${size} ${size * 0.9} L 0 ${size * 0.9} Z`} fill={color} />
      </svg>
      <div
        style={{
          width: size * 0.8,
          height: size * 0.8,
          borderRadius: "50%",
          background: color,
          marginTop: 2,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: size * 0.12,
        }}
      >
        <div style={{ width: 5, height: 5, borderRadius: 5, background: "white" }} />
        <div style={{ width: 5, height: 5, borderRadius: 5, background: "white" }} />
      </div>
      {label && (
        <div style={{ fontFamily: fonts.hand, fontWeight: 700, fontSize: fontSize.small, color, marginTop: 4 }}>{label}</div>
      )}
    </div>
  );
};

/** Dotted track with hollow stops (the line the pointer travels along). Parent coordinate space. */
export const DottedTrack: React.FC<{ stops: number[]; y?: number; delay?: number; color?: string }> = ({
  stops,
  y = 0,
  delay = 0,
  color = colors.faint,
}) => {
  const frame = useCurrentFrame();
  const p = tween(frame, delay, 20);
  if (stops.length < 2) return null;
  const x1 = stops[0];
  const x2 = stops[stops.length - 1];
  const reach = x1 + (x2 - x1) * p;
  return (
    <Overlay>
      <line x1={x1} y1={y} x2={reach} y2={y} stroke={color} strokeWidth={5} strokeDasharray="2 12" strokeLinecap="round" />
      {stops.map((x, i) => (
        <circle key={i} cx={x} cy={y} r={9} fill="white" stroke={color} strokeWidth={4} opacity={x <= reach + 1 ? 1 : 0} />
      ))}
    </Overlay>
  );
};
