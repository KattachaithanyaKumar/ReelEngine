import React from "react";
import { useCurrentFrame } from "remotion";
import { colors, fonts, fontSize, PaletteName } from "../../theme";
import { stepValue, tween } from "../../lib/animation";
import { SketchBox } from "../sketch/SketchBox";
import { Bracket, DottedTrack, Pointer } from "../sketch/Marks";

const CYCLE: PaletteName[] = ["red", "green", "blue", "yellow", "purple"];

export type ArrayItem = string | number | { label: string | number; color?: PaletteName; sub?: string };

export type ArrayStep = {
  at: number;
  /** Indices lifted/selected. */
  active?: number[];
  /** Indices turned green (answer found). */
  found?: number[];
  /** Indices faded back. */
  dim?: number[];
};

/**
 * Row of hand-drawn boxes with blue index labels on top, optional grey sub-labels
 * (e.g. memory addresses), a bracket, and a red pointer moving along a dotted track.
 */
export const ArrayViz: React.FC<{
  items: ArrayItem[];
  boxSize?: number;
  gap?: number;
  delay?: number;
  /** Frames between each box appearing. */
  stagger?: number;
  showIndex?: boolean;
  steps?: ArrayStep[];
  /** Pointer below the boxes. `keys` move it to an index at a frame. */
  pointer?: { appearAt?: number; keys: { at: number; index: number }[]; label?: string; color?: string };
  bracket?: { index: number; label: string; at?: number };
  labelSize?: number;
  seed?: string;
}> = ({
  items,
  boxSize = 190,
  gap = 34,
  delay = 0,
  stagger = 8,
  showIndex = true,
  steps = [],
  pointer,
  bracket,
  labelSize = fontSize.box,
  seed = "arr",
}) => {
  const frame = useCurrentFrame();
  const norm = items.map((it, i) =>
    typeof it === "object" ? { color: CYCLE[i % CYCLE.length], ...it } : { label: it, color: CYCLE[i % CYCLE.length], sub: undefined },
  );
  const hasSub = norm.some((n) => n.sub);
  const width = items.length * boxSize + (items.length - 1) * gap;
  const centerX = (i: number) => i * (boxSize + gap) + boxSize / 2;
  const indexH = showIndex ? 64 : 0;
  const subH = hasSub ? 50 : 0;
  const bracketH = bracket ? 70 : 0;
  const trackY = indexH + boxSize + subH + bracketH + 40;

  const pointerIdx = pointer ? stepValue(frame, pointer.keys, pointer.keys[0]?.index ?? 0, (k) => k.index, 14) : 0;
  const pointerP = pointer ? tween(frame, pointer.appearAt ?? pointer.keys[0]?.at ?? 0, 12) : 0;

  return (
    <div style={{ position: "relative", width, height: trackY + (pointer ? 110 : 0) }}>
      {norm.map((it, i) => {
        const d = delay + i * stagger;
        const lift = stepValue(frame, steps, 0, (s) => (s.active ? (s.active.includes(i) ? 1 : 0) : 0));
        const found = stepValue(frame, steps, 0, (s) => (s.found ? (s.found.includes(i) ? 1 : 0) : undefined));
        const dim = stepValue(frame, steps, 0, (s) => (s.dim ? (s.dim.includes(i) ? 1 : 0) : 0));
        const ip = tween(frame, d + 6, 10);
        return (
          <div key={i} style={{ position: "absolute", left: i * (boxSize + gap), top: 0, width: boxSize }}>
            {showIndex && (
              <div
                style={{
                  height: indexH,
                  textAlign: "center",
                  fontFamily: fonts.round,
                  fontWeight: 900,
                  fontSize: 44,
                  color: colors.blue,
                  opacity: ip * (1 - dim * 0.6),
                }}
              >
                {i}
              </div>
            )}
            <SketchBox
              width={boxSize}
              height={boxSize}
              color={found > 0.5 ? "green" : it.color}
              delay={d}
              seed={`${seed}-${i}`}
              label={it.label}
              labelSize={labelSize}
              lift={Math.max(lift, found)}
              dim={dim}
            />
            {hasSub && (
              <div
                style={{
                  height: subH,
                  paddingTop: 10,
                  textAlign: "center",
                  fontFamily: fonts.round,
                  fontWeight: 800,
                  fontSize: 32,
                  color: colors.muted,
                  opacity: ip,
                }}
              >
                {it.sub}
              </div>
            )}
          </div>
        );
      })}
      {bracket && (
        <div style={{ position: "absolute", left: bracket.index * (boxSize + gap) + 8, top: indexH + boxSize + subH + 6 }}>
          <Bracket width={boxSize - 16} label={bracket.label} delay={bracket.at ?? delay + items.length * stagger + 10} />
        </div>
      )}
      {pointer && (
        <>
          <DottedTrack stops={norm.map((_, i) => centerX(i))} y={trackY + 40} delay={pointer.appearAt ?? pointer.keys[0]?.at ?? 0} />
          <div
            style={{
              position: "absolute",
              left: centerX(0) + pointerIdx * (boxSize + gap) - 40,
              top: trackY - 10,
              width: 80,
              display: "flex",
              justifyContent: "center",
              opacity: pointerP,
              transform: `scale(${0.6 + 0.4 * pointerP})`,
            }}
          >
            <Pointer color={pointer.color} label={pointer.label} />
          </div>
        </>
      )}
    </div>
  );
};
