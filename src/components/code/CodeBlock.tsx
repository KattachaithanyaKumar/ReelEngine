import React from "react";
import { useCurrentFrame } from "remotion";
import { Highlight, PrismTheme } from "prism-react-renderer";
import { colors, fonts, fontSize as fs } from "../../theme";
import { EASE_OUT, stepValue, tween } from "../../lib/animation";

/** Notebook-style syntax colours: blue keywords, dark ink code, light-grey comments. */
const notebookTheme: PrismTheme = {
  plain: { color: colors.ink, backgroundColor: "transparent" },
  styles: [
    { types: ["comment", "prolog", "doctype", "cdata"], style: { color: colors.faint, fontWeight: "500" } },
    { types: ["keyword", "boolean", "builtin", "atrule", "important"], style: { color: colors.blue } },
    { types: ["number", "constant"], style: { color: colors.red } },
    { types: ["function"], style: { color: colors.purple } },
    { types: ["class-name", "tag"], style: { color: colors.green } },
    { types: ["string", "char", "template-string"], style: { color: colors.ink } },
    { types: ["operator", "punctuation"], style: { color: colors.inkSoft } },
  ],
};

export type CodeStep = {
  /** Scene-local frame. */
  at: number;
  /** 1-based line numbers to highlight (others dim). Omit to clear highlight. */
  lines?: number[];
  /** Zoom into the highlighted lines (1 = none). */
  zoom?: number;
  duration?: number;
};

/** Distance (px) each line travels while sliding in from the left. */
const SLIDE_PX = 70;
/** Frames each line takes to slide in. */
const SLIDE_FRAMES = 14;

/**
 * Code written directly on the notebook paper with a "</>" tag. Lines always appear one by one,
 * sliding in from left to right (house style — never a typing effect). Timed `steps` put a yellow
 * highlighter on lines, grey out the rest and zoom in.
 *
 * Keep lines ≤ ~38 chars at fontSize 36 so they fit the 9:16 frame.
 */
export const CodeBlock: React.FC<{
  code: string;
  language?: string;
  delay?: number;
  /** Frames between consecutive lines starting their slide-in. */
  lineStagger?: number;
  steps?: CodeStep[];
  fontSize?: number;
  showTag?: boolean;
}> = ({ code, language = "javascript", delay = 0, lineStagger = 6, steps = [], fontSize = fs.code, showTag = true }) => {
  const frame = useCurrentFrame();
  const src = code.replace(/^\n+|\s+$/g, "");
  const lineH = fontSize * 1.75;
  const charW = fontSize * 0.6;
  const lineCount = src.split("\n").length;
  const tagH = showTag ? fontSize * 1.3 : 0;

  const zoom = stepValue(frame, steps, 1, (s) => s.zoom ?? 1, 16);
  const focusY = stepValue(
    frame,
    steps,
    tagH + (lineCount * lineH) / 2,
    (s) => (s.lines?.length ? tagH + ((Math.min(...s.lines) + Math.max(...s.lines)) / 2 - 0.5) * lineH : undefined),
    16,
  );

  return (
    <div style={{ transform: `scale(${zoom})`, transformOrigin: `0px ${focusY}px`, width: "100%" }}>
      {showTag && (
        <div
          style={{
            fontFamily: fonts.mono,
            fontWeight: 700,
            fontSize: fontSize * 0.7,
            color: colors.faint,
            height: tagH,
            opacity: tween(frame, delay, 10),
          }}
        >
          {"</>"}
        </div>
      )}
      <Highlight theme={notebookTheme} code={src} language={language}>
        {({ tokens, getTokenProps }) => (
          <div style={{ fontFamily: fonts.mono, fontWeight: 700, fontSize, whiteSpace: "pre" }}>
            {tokens.map((line, i) => {
              const lineText = line.map((t) => t.content).join("");
              const lineP = tween(frame, delay + i * lineStagger, SLIDE_FRAMES, EASE_OUT);
              const hl = stepValue(frame, steps, 0, (s) => (s.lines ? (s.lines.includes(i + 1) ? 1 : 0) : 0));
              const dim = stepValue(frame, steps, 0, (s) => (s.lines ? (s.lines.includes(i + 1) ? 0 : 1) : 0));
              const indent = lineText.length - lineText.trimStart().length;
              const textW = (lineText.trimEnd().length - indent) * charW;
              return (
                <div
                  key={i}
                  style={{
                    position: "relative",
                    height: lineH,
                    display: "flex",
                    alignItems: "center",
                    opacity: lineP * (1 - dim * 0.68),
                    transform: `translateX(${(1 - lineP) * -SLIDE_PX}px)`,
                  }}
                >
                  {hl > 0.01 && (
                    <div
                      style={{
                        position: "absolute",
                        left: indent * charW - 14,
                        top: lineH * 0.1,
                        height: lineH * 0.8,
                        width: (textW + 28) * hl,
                        background: colors.highlighter,
                        borderRadius: 8,
                        transform: "rotate(-0.4deg)",
                      }}
                    />
                  )}
                  <span style={{ position: "relative" }}>
                    {line.map((token, k) => {
                      const props = getTokenProps({ token });
                      return (
                        <span key={k} style={props.style} className={props.className}>
                          {token.content}
                        </span>
                      );
                    })}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </Highlight>
    </div>
  );
};
