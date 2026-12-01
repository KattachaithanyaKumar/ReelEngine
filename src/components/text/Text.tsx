import React from "react";
import { spring, useCurrentFrame, useVideoConfig } from "remotion";
import { colors, fonts, fontSize } from "../../theme";
import { tween, stepValue } from "../../lib/animation";
import { Squiggle } from "../sketch/Marks";

const norm = (w: string) => w.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");

/**
 * Handwritten text that writes in word by word (pop + tiny rotation).
 * `highlight` colours specific words: { and: colors.red }.
 */
export const HandText: React.FC<{
  text: string;
  size?: number;
  color?: string;
  delay?: number;
  /** Frames between words. */
  stagger?: number;
  align?: "left" | "center";
  highlight?: Record<string, string>;
  maxWidth?: number;
  lineHeight?: number;
  font?: string;
  weight?: number;
}> = ({
  text,
  size = fontSize.title,
  color = colors.ink,
  delay = 0,
  stagger = 4,
  align = "left",
  highlight = {},
  maxWidth = 920,
  lineHeight = 1.18,
  font = fonts.hand,
  weight = 700,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const hl = Object.fromEntries(Object.entries(highlight).map(([k, v]) => [norm(k), v]));
  const words = text.split(/\s+/).filter(Boolean);
  return (
    <div
      style={{
        fontFamily: font,
        fontWeight: weight,
        fontSize: size,
        lineHeight,
        color,
        maxWidth,
        textAlign: align,
        letterSpacing: "0.01em",
      }}
    >
      {words.map((w, i) => {
        const p = spring({ frame: frame - delay - i * stagger, fps, config: { damping: 13, stiffness: 170, mass: 0.7 } });
        return (
          <span
            key={i}
            style={{
              display: "inline-block",
              marginRight: "0.28em",
              opacity: Math.min(1, p * 1.5),
              transform: `translateY(${(1 - p) * 30}px) rotate(${(1 - p) * -6}deg) scale(${0.85 + 0.15 * p})`,
              color: hl[norm(w)] ?? color,
            }}
          >
            {w}
          </span>
        );
      })}
    </div>
  );
};

/** Big handwritten title + red squiggle underline (reference style "Functions can take input AND give output!"). */
export const Title: React.FC<{
  text: string;
  size?: number;
  color?: string;
  delay?: number;
  stagger?: number;
  align?: "left" | "center";
  underline?: boolean;
  underlineColor?: string;
  underlineWidth?: number;
  highlight?: Record<string, string>;
  maxWidth?: number;
}> = ({
  text,
  size = fontSize.title,
  color = colors.ink,
  delay = 0,
  stagger = 4,
  align = "left",
  underline = true,
  underlineColor = colors.red,
  underlineWidth = 680,
  highlight,
  maxWidth,
}) => {
  const words = text.split(/\s+/).filter(Boolean).length;
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: align === "center" ? "center" : "flex-start", gap: 18 }}>
      <HandText text={text} size={size} color={color} delay={delay} stagger={stagger} align={align} highlight={highlight} maxWidth={maxWidth} />
      {underline && <Squiggle width={underlineWidth} color={underlineColor} delay={delay + words * stagger + 6} seed={text} />}
    </div>
  );
};

/** Small red handwritten note with squiggle — e.g. "index = offset in slots". */
export const Note: React.FC<{ text: string; delay?: number; color?: string; size?: number; underlineWidth?: number }> = ({
  text,
  delay = 0,
  color = colors.red,
  size = 56,
  underlineWidth,
}) => (
  <Title
    text={text}
    size={size}
    color={color}
    delay={delay}
    stagger={3}
    align="center"
    underlineColor={color}
    underlineWidth={underlineWidth ?? Math.min(860, text.length * size * 0.46)}
  />
);

/** Small grey handwritten caption — e.g. "address" above a number. */
export const Label: React.FC<{ text: string; delay?: number; color?: string; size?: number }> = ({
  text,
  delay = 0,
  color = colors.muted,
  size = fontSize.small,
}) => {
  const frame = useCurrentFrame();
  const p = tween(frame, delay, 12);
  return (
    <div style={{ fontFamily: fonts.hand, fontWeight: 400, fontSize: size, color, opacity: p, transform: `translateY(${(1 - p) * 10}px)` }}>
      {text}
    </div>
  );
};

export type NumberStep = { at: number; value: string | number };

/**
 * Big bold rounded number with a soft glow (e.g. the red "100" address).
 * Pass `steps` to change the value over time — each change pops.
 */
export const BigNumber: React.FC<{
  value?: string | number;
  steps?: NumberStep[];
  label?: string;
  color?: string;
  size?: number;
  delay?: number;
}> = ({ value, steps = [], label, color = colors.red, size = 150, delay = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sorted = [...steps].sort((a, b) => a.at - b.at);
  const current = [...sorted].reverse().find((s) => frame >= s.at);
  const shown = current?.value ?? value ?? "";
  const changeAt = current?.at ?? delay;
  const pop = spring({ frame: frame - changeAt, fps, config: { damping: 10, stiffness: 200, mass: 0.6 } });
  const enter = tween(frame, delay, 12);
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 0, opacity: enter }}>
      {label && <Label text={label} delay={delay} />}
      <div
        style={{
          fontFamily: fonts.round,
          fontWeight: 900,
          fontSize: size,
          lineHeight: 1,
          color,
          textShadow: `0 8px 24px ${color}55`,
          transform: `scale(${0.8 + 0.2 * pop})`,
        }}
      >
        {shown}
      </div>
    </div>
  );
};

/** Short handwritten line that cross-fades between texts over time (for changing commentary). */
export const SwapText: React.FC<{
  steps: { at: number; text: string; color?: string }[];
  size?: number;
}> = ({ steps, size = fontSize.body }) => {
  const frame = useCurrentFrame();
  return (
    <div style={{ position: "relative", height: size * 1.4, width: "100%" }}>
      {steps.map((s, i) => {
        const vis = stepValue(frame, steps, 0, (o) => (o === s ? 1 : steps.indexOf(o) > i ? 0 : undefined), 10);
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              inset: 0,
              textAlign: "center",
              fontFamily: fonts.hand,
              fontWeight: 700,
              fontSize: size,
              color: s.color ?? colors.ink,
              opacity: vis,
              transform: `translateY(${(1 - vis) * 16}px)`,
            }}
          >
            {s.text}
          </div>
        );
      })}
    </div>
  );
};
