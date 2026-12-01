import React from "react";
import { useCurrentFrame } from "remotion";
import { colors } from "../../theme";
import { EASE, tween } from "../../lib/animation";
import { DrawPath, Overlay } from "./DrawPath";

export type Point = [number, number];

/**
 * Hand-drawn arrow, positioned in the PARENT's coordinate space (parent must be position:relative).
 * `bow` bends it: 0 = straight, 0.2 = gentle curve, negative = other side.
 */
export const SketchArrow: React.FC<{
  from: Point;
  to: Point;
  bow?: number;
  color?: string;
  width?: number;
  delay?: number;
  duration?: number;
  headSize?: number;
}> = ({ from, to, bow = 0.12, color = colors.ink, width = 6, delay = 0, duration = 18, headSize = 26 }) => {
  const frame = useCurrentFrame();
  const [x1, y1] = from;
  const [x2, y2] = to;
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const cx = (x1 + x2) / 2 - (dy / len) * len * bow;
  const cy = (y1 + y2) / 2 + (dx / len) * len * bow;
  const shaft = `M ${x1} ${y1} Q ${cx} ${cy} ${x2} ${y2}`;
  const ang = Math.atan2(y2 - cy, x2 - cx);
  const head = (sign: number) => {
    const a = ang + Math.PI + sign * 0.5;
    return `M ${x2} ${y2} L ${x2 + Math.cos(a) * headSize} ${y2 + Math.sin(a) * headSize}`;
  };
  const p = tween(frame, delay, duration, EASE);
  const hp = tween(frame, delay + duration * 0.85, 8);
  return (
    <Overlay>
      <DrawPath d={shaft} progress={p} color={color} width={width} />
      <DrawPath d={head(1)} progress={hp} color={color} width={width} />
      <DrawPath d={head(-1)} progress={hp} color={color} width={width} />
    </Overlay>
  );
};
