import React from "react";
import { AbsoluteFill } from "remotion";
import { SAFE } from "../../theme";
import { Camera, CameraKey } from "../camera/Camera";

const JUSTIFY = { start: "flex-start", center: "center", end: "flex-end", "space-between": "space-between" } as const;

/**
 * Root container for every scene. Applies the platform safe-area insets (top UI, right buttons,
 * bottom captions) and lays children out in a column. Scenes are transparent — the paper background
 * is drawn once by the VideoShell.
 *
 * `header` — the scene's title/note. It is PINNED: it never moves or scales with the camera.
 * `camera` — zoom/pan keys applied ONLY to the content below the header (the "stage").
 *
 *   <Scene header={<Note text="index = offset" />} camera={[{ at: 60, scale: 1.3, focus: [540, 1000] }]}>
 *     <ArrayViz ... />
 *   </Scene>
 */
export const Scene: React.FC<{
  children?: React.ReactNode;
  /** Pinned title/note at the top of the safe area. */
  header?: React.ReactNode;
  /** Height reserved for the header (px). ~220 for a Note, ~330 for a 2-line Title. */
  headerHeight?: number;
  /** Camera moves for the stage (content below the header). Focus points are 1080x1920 canvas coordinates. */
  camera?: CameraKey[];
  align?: "start" | "center";
  justify?: "start" | "center" | "end" | "space-between";
  gap?: number;
  style?: React.CSSProperties;
}> = ({ children, header, headerHeight = 220, camera, align = "center", justify = "center", gap = 56, style }) => {
  const stageTop = SAFE.top + (header ? headerHeight : 0);
  const alignItems = align === "center" ? "center" : "flex-start";

  const stage = (
    <AbsoluteFill
      style={{
        paddingTop: stageTop,
        paddingBottom: SAFE.bottom,
        paddingLeft: SAFE.left,
        paddingRight: SAFE.right,
        display: "flex",
        flexDirection: "column",
        alignItems,
        justifyContent: JUSTIFY[justify],
        gap,
        ...style,
      }}
    >
      {children}
    </AbsoluteFill>
  );

  // When the camera moves and there is a header, softly fade out stage content that reaches the header zone.
  const fadeEdge = stageTop - 20;
  const mask =
    header && camera?.length
      ? `linear-gradient(to bottom, transparent 0px, transparent ${fadeEdge - 40}px, black ${fadeEdge + 30}px)`
      : undefined;

  return (
    <AbsoluteFill>
      <AbsoluteFill style={mask ? { maskImage: mask, WebkitMaskImage: mask } : undefined}>
        {camera?.length ? <Camera keys={camera}>{stage}</Camera> : stage}
      </AbsoluteFill>
      {header && (
        <div
          style={{
            position: "absolute",
            top: SAFE.top,
            left: SAFE.left,
            right: SAFE.right,
            height: headerHeight,
            display: "flex",
            flexDirection: "column",
            alignItems,
            justifyContent: "center",
          }}
        >
          {header}
        </div>
      )}
    </AbsoluteFill>
  );
};
