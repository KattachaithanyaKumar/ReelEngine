import React from "react";
import { useCurrentFrame } from "remotion";
import { colors, fonts, fontSize, palette, PaletteName } from "../../theme";
import { EASE, tween, useEnter } from "../../lib/animation";
import { roughFill, roughRect } from "../../lib/sketch";
import { DrawPath } from "./DrawPath";

export type SketchBoxProps = {
  width: number;
  height: number;
  color?: PaletteName;
  /** Frame (scene-local) at which the box starts drawing. */
  delay?: number;
  /** Frames to draw the 4 strokes. */
  drawFrames?: number;
  /** Changes the hand-drawn wobble. Give each box a unique seed. */
  seed?: string;
  label?: React.ReactNode;
  labelSize?: number;
  labelFont?: string;
  /** 0..1 — lifts and enlarges the box (use for "active"/"selected"). */
  lift?: number;
  /** 0..1 — fades the box back. */
  dim?: number;
  strokeWidth?: number;
  rotate?: number;
  style?: React.CSSProperties;
};

/** Hand-drawn pastel box with overshooting pen strokes and a soft shadow. */
export const SketchBox: React.FC<SketchBoxProps> = ({
  width,
  height,
  color = "blue",
  delay = 0,
  drawFrames = 20,
  seed = "box",
  label,
  labelSize = fontSize.box,
  labelFont = fonts.hand,
  lift = 0,
  dim = 0,
  strokeWidth = 6,
  rotate = 0,
  style,
}) => {
  const frame = useCurrentFrame();
  const pop = useEnter(delay, { damping: 14, stiffness: 160 });
  const pal = palette[color];
  const seg = drawFrames / 4;
  const strokes = roughRect(0, 0, width, height, seed, {
    overshoot: Math.min(16, Math.max(6, width * 0.07)),
    jitter: 2,
    bow: 2.5,
  });
  const fillP = tween(frame, delay + drawFrames * 0.4, drawFrames * 0.6);
  const labelP = tween(frame, delay + drawFrames * 0.55, 12);
  if (frame < delay) return <div style={{ width, height, ...style }} />;

  return (
    <div
      style={{
        position: "relative",
        width,
        height,
        opacity: 1 - dim * 0.6,
        transform: `translateY(${-lift * 18}px) scale(${(0.9 + 0.1 * pop) * (1 + lift * 0.06)}) rotate(${rotate}deg)`,
        ...style,
      }}
    >
      <svg width={width} height={height} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <path
          d={roughFill(0, 0, width, height, seed)}
          fill={pal.fill}
          opacity={fillP}
          style={{ filter: `drop-shadow(0 ${10 + lift * 12}px ${14 + lift * 12}px ${colors.shadow})` }}
        />
        {strokes.map((d, i) => (
          <DrawPath key={i} d={d} progress={tween(frame, delay + i * seg, seg + 2, EASE)} color={pal.stroke} width={strokeWidth} />
        ))}
      </svg>
      {label !== undefined && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            textAlign: "center",
            fontFamily: labelFont,
            fontWeight: 700,
            fontSize: labelSize,
            color: colors.ink,
            lineHeight: 1.1,
            opacity: labelP,
            transform: `translateY(${(1 - labelP) * 10}px)`,
          }}
        >
          {label}
        </div>
      )}
    </div>
  );
};
