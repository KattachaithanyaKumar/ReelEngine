import React from "react";
import { AbsoluteFill } from "remotion";
import { colors } from "../../theme";

/** Off-white graph paper with a light blue grid — the house background for every video. */
export const PaperBackground: React.FC = () => {
  const g = colors.gridSize;
  return (
    <AbsoluteFill
      style={{
        backgroundColor: colors.paper,
        backgroundImage: `linear-gradient(${colors.grid} 2px, transparent 2px), linear-gradient(90deg, ${colors.grid} 2px, transparent 2px)`,
        backgroundSize: `${g}px ${g}px`,
        backgroundPosition: "-1px -1px",
      }}
    >
      {/* very soft vignette so the centre reads brighter */}
      <AbsoluteFill
        style={{ background: "radial-gradient(ellipse at 50% 40%, rgba(255,255,255,0.55) 0%, rgba(255,255,255,0) 70%)" }}
      />
    </AbsoluteFill>
  );
};
