import React from "react";
import { useCurrentFrame } from "remotion";
import { colors, fonts, fontSize } from "../../theme";
import { stepValue, tween } from "../../lib/animation";
import { CircleMark, Highlighter } from "../sketch/Marks";

/** Numbered handwritten steps; `active` puts the highlighter on one step at a time. */
export const StepList: React.FC<{
  items: string[];
  delay?: number;
  stagger?: number;
  active?: { at: number; index: number }[];
  size?: number;
}> = ({ items, delay = 0, stagger = 18, active = [], size = fontSize.body }) => {
  const frame = useCurrentFrame();
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: size * 0.6 }}>
      {items.map((text, i) => {
        const d = delay + i * stagger;
        const p = tween(frame, d, 12);
        const hl = stepValue(frame, active, 0, (a) => (a.index === i ? 1 : 0));
        const dim = active.length && frame >= active[0].at ? 1 - hl : 0;
        const r = size * 0.55;
        return (
          <div
            key={i}
            style={{
              display: "flex",
              alignItems: "center",
              gap: size * 0.5,
              opacity: p * (1 - dim * 0.45),
              transform: `translateX(${(1 - p) * -30}px)`,
            }}
          >
            <div style={{ position: "relative", width: r * 2, height: r * 2, flexShrink: 0 }}>
              <CircleMark cx={r} cy={r} rx={r} ry={r * 0.92} delay={d} color={colors.blue} seed={`step-${i}`} width={5} />
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontFamily: fonts.round,
                  fontWeight: 900,
                  fontSize: size * 0.7,
                  color: colors.blue,
                }}
              >
                {i + 1}
              </div>
            </div>
            <div style={{ fontFamily: fonts.hand, fontWeight: 700, fontSize: size, color: colors.ink, lineHeight: 1.15 }}>
              <Highlighter progress={hl}>{text}</Highlighter>
            </div>
          </div>
        );
      })}
    </div>
  );
};
