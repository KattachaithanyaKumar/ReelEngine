import React from "react";
import { useCurrentFrame } from "remotion";
import { colors, fonts, fontSize, PaletteName } from "../../theme";
import { EASE_OUT, tween } from "../../lib/animation";
import { SketchBox } from "../sketch/SketchBox";

export type Bar = { label: string; value: number; color?: PaletteName; display?: string };

/** Hand-drawn vertical bars that grow from the baseline (comparisons, complexity, stats). */
export const BarChart: React.FC<{
  data: Bar[];
  maxHeight?: number;
  barWidth?: number;
  gap?: number;
  delay?: number;
  stagger?: number;
  growFrames?: number;
  minHeight?: number;
  max?: number;
}> = ({ data, maxHeight = 640, barWidth = 220, gap = 90, delay = 0, stagger = 20, growFrames = 30, minHeight = 14, max }) => {
  const frame = useCurrentFrame();
  const top = max ?? Math.max(...data.map((d) => d.value));
  return (
    <div style={{ display: "flex", alignItems: "flex-end", gap }}>
      {data.map((d, i) => {
        const start = delay + i * stagger;
        const p = tween(frame, start, growFrames, EASE_OUT);
        const h = Math.max(minHeight, (d.value / top) * maxHeight) * p;
        const vp = tween(frame, start + growFrames * 0.7, 10);
        return (
          <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: "center", width: barWidth }}>
            <div style={{ fontFamily: fonts.round, fontWeight: 900, fontSize: 52, color: colors.ink, opacity: vp, marginBottom: 14 }}>
              {d.display ?? d.value}
            </div>
            <SketchBox width={barWidth} height={Math.max(2, h)} color={d.color ?? "blue"} delay={start} seed={`bar-${i}`} drawFrames={growFrames} />
            <div
              style={{
                fontFamily: fonts.hand,
                fontWeight: 700,
                fontSize: fontSize.label,
                color: colors.ink,
                marginTop: 18,
                textAlign: "center",
                opacity: tween(frame, start, 12),
              }}
            >
              {d.label}
            </div>
          </div>
        );
      })}
    </div>
  );
};
