import React from "react";
import { colors, fonts, PaletteName } from "../../theme";
import { SketchBox } from "../sketch/SketchBox";
import { SketchArrow } from "../sketch/SketchArrow";
import { useCurrentFrame } from "remotion";
import { tween } from "../../lib/animation";

export type FlowNode = {
  id: string;
  label: React.ReactNode;
  /** Centre position inside the diagram area. */
  x: number;
  y: number;
  w?: number;
  h?: number;
  color?: PaletteName;
  at: number;
  labelSize?: number;
};

export type FlowEdge = { from: string; to: string; at: number; label?: string; bow?: number; color?: string };

/**
 * Boxes-and-arrows diagram (request flow, architecture, call stack, recursion, pipelines).
 * Nodes are positioned by centre (x, y) inside a `width` x `height` area.
 */
export const FlowDiagram: React.FC<{
  width: number;
  height: number;
  nodes: FlowNode[];
  edges: FlowEdge[];
  /** 0..1 lift per node id at a frame — e.g. [{ at: 90, id: "db" }] */
  focus?: { at: number; id: string }[];
}> = ({ width, height, nodes, edges, focus = [] }) => {
  const frame = useCurrentFrame();
  const byId = Object.fromEntries(nodes.map((n) => [n.id, { w: 260, h: 120, ...n }]));
  const edgePoint = (a: (typeof byId)[string], b: (typeof byId)[string]): [number, number] => {
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const pad = 18;
    const t = Math.min((a.w / 2 + pad) / Math.abs(dx || 1e-6), (a.h / 2 + pad) / Math.abs(dy || 1e-6));
    return [a.x + dx * t, a.y + dy * t];
  };
  const current = [...focus].sort((a, b) => a.at - b.at).reverse().find((f) => frame >= f.at);
  return (
    <div style={{ position: "relative", width, height }}>
      {edges.map((e, i) => {
        const a = byId[e.from];
        const b = byId[e.to];
        if (!a || !b) return null;
        const from = edgePoint(a, b);
        const to = edgePoint(b, a);
        const lp = tween(frame, e.at + 14, 10);
        return (
          <React.Fragment key={i}>
            <SketchArrow from={from} to={to} delay={e.at} bow={e.bow ?? 0.08} color={e.color ?? colors.inkSoft} />
            {e.label && (
              <div
                style={{
                  position: "absolute",
                  left: (from[0] + to[0]) / 2 + 14,
                  top: (from[1] + to[1]) / 2 - 26,
                  fontFamily: fonts.hand,
                  fontWeight: 700,
                  fontSize: 32,
                  color: e.color ?? colors.red,
                  opacity: lp,
                  whiteSpace: "nowrap",
                }}
              >
                {e.label}
              </div>
            )}
          </React.Fragment>
        );
      })}
      {Object.values(byId).map((n) => {
        const lift = current && frame - current.at >= 0 ? (current.id === n.id ? tween(frame, current.at, 10) : 0) : 0;
        return (
          <div key={n.id} style={{ position: "absolute", left: n.x - n.w / 2, top: n.y - n.h / 2 }}>
            <SketchBox width={n.w} height={n.h} color={n.color ?? "blue"} delay={n.at} seed={`node-${n.id}`} label={n.label} labelSize={n.labelSize ?? 44} lift={lift} />
          </div>
        );
      })}
    </div>
  );
};
