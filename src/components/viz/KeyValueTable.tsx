import React from "react";
import { useCurrentFrame } from "remotion";
import { colors, fonts, fontSize, PaletteName } from "../../theme";
import { stepValue, tween } from "../../lib/animation";
import { SketchBox } from "../sketch/SketchBox";
import { Squiggle } from "../sketch/Marks";

export type KVRow = { at: number; k: string | number; v: string | number };

/**
 * Hash map / dictionary drawn as key -> value box pairs. Rows appear at their `at` frame.
 * `lookups` lift the matching row (e.g. "found it in the map!").
 */
export const KeyValueTable: React.FC<{
  title?: string;
  rows: KVRow[];
  lookups?: { at: number; k: string | number }[];
  delay?: number;
  keyColor?: PaletteName;
  valueColor?: PaletteName;
  boxW?: number;
  boxH?: number;
  emptyText?: string;
  headers?: [string, string];
}> = ({
  title,
  rows,
  lookups = [],
  delay = 0,
  keyColor = "blue",
  valueColor = "yellow",
  boxW = 170,
  boxH = 110,
  emptyText = "{ empty }",
  headers,
}) => {
  const frame = useCurrentFrame();
  const tp = tween(frame, delay, 12);
  const anyVisible = rows.some((r) => frame >= r.at);
  const rowW = boxW * 2 + 110;
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 18, width: rowW }}>
      {title && (
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", opacity: tp }}>
          <div style={{ fontFamily: fonts.hand, fontWeight: 700, fontSize: fontSize.heading * 0.8, color: colors.ink }}>{title}</div>
          <Squiggle width={Math.max(120, title.length * 30)} delay={delay + 6} amplitude={4} strokeWidth={5} seed={`kv-${title}`} />
        </div>
      )}
      {headers && (
        <div style={{ display: "flex", width: rowW, justifyContent: "space-between", opacity: tp }}>
          {headers.map((h) => (
            <div key={h} style={{ width: boxW, textAlign: "center", fontFamily: fonts.hand, fontSize: fontSize.small, color: colors.muted }}>
              {h}
            </div>
          ))}
        </div>
      )}
      {!anyVisible && (
        <div style={{ fontFamily: fonts.hand, fontSize: fontSize.label, color: colors.faint, height: boxH, display: "flex", alignItems: "center", opacity: tp }}>
          {emptyText}
        </div>
      )}
      {rows.map((r, i) => {
        if (frame < r.at) return null;
        const lift = stepValue(frame, lookups, 0, (l) => (l.k === r.k ? 1 : 0));
        const arrowP = tween(frame, r.at + 10, 10);
        return (
          <div key={i} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", width: rowW }}>
            <SketchBox width={boxW} height={boxH} color={keyColor} delay={r.at} seed={`kvk-${i}`} label={r.k} lift={lift} />
            <div style={{ fontFamily: fonts.hand, fontWeight: 700, fontSize: 56, color: colors.inkSoft, opacity: arrowP }}>→</div>
            <SketchBox width={boxW} height={boxH} color={valueColor} delay={r.at + 6} seed={`kvv-${i}`} label={r.v} lift={lift} />
          </div>
        );
      })}
    </div>
  );
};
