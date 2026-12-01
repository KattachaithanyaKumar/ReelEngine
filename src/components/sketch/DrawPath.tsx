import React from "react";
import { evolvePath } from "@remotion/paths";

/** An SVG path that "draws itself" as progress goes 0 -> 1. */
export const DrawPath: React.FC<{
  d: string;
  progress: number;
  color: string;
  width?: number;
  opacity?: number;
}> = ({ d, progress, color, width = 6, opacity = 1 }) => {
  if (progress <= 0) return null;
  const evo = evolvePath(Math.min(1, progress), d);
  return (
    <path
      d={d}
      fill="none"
      stroke={color}
      strokeWidth={width}
      strokeLinecap="round"
      strokeLinejoin="round"
      opacity={opacity}
      strokeDasharray={evo.strokeDasharray}
      strokeDashoffset={evo.strokeDashoffset}
    />
  );
};

/** Zero-size, overflow-visible SVG so children can draw in the parent's coordinate space. */
export const Overlay: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <svg
    width={1}
    height={1}
    style={{ position: "absolute", left: 0, top: 0, overflow: "visible", pointerEvents: "none", ...style }}
  >
    {children}
  </svg>
);
