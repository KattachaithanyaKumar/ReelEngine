import React from "react";
import { HandText, Note, Scene, SketchBox, Title, Punch } from "../../components";
import { wordAt } from "../../lib/animation";
import { colors } from "../../theme";

// Paste each scene's narration as a comment above it and time animations with wordAt(n).
// Put the scene's title/note in `header` (pinned, never zoomed) and zooms in `camera` (moves only the content).

// "Write the hook here. One punchy sentence that makes people stay."
export const Hook: React.FC = () => (
  <Scene align="start">
    <Title text="Your hook goes here!" highlight={{ "here!": colors.red }} />
  </Scene>
);

// "Write the explanation here."
export const Main: React.FC = () => (
  <Scene header={<Note text="the scene's title" />} headerHeight={180} camera={[{ at: wordAt(3), scale: 1.15, duration: 30 }]}>
    <HandText text="Explain one idea per scene." size={84} align="center" />
    <SketchBox width={520} height={170} color="blue" delay={wordAt(2)} label="a visual" />
  </Scene>
);

// "Save this, and follow for more."
export const Outro: React.FC = () => (
  <Scene>
    <Punch at={wordAt(3)}>
      <SketchBox width={660} height={150} color="green" delay={wordAt(2)} seed="follow" label="Follow for more →" labelSize={64} />
    </Punch>
  </Scene>
);
