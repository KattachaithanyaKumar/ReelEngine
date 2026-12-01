// Building blocks for notebook-style Shorts/Reels. See AGENTS.md for the catalogue and usage.

// layout
export { PaperBackground } from "./layout/PaperBackground";
export { Scene } from "./layout/Scene";

// text
export { HandText, Title, Note, Label, BigNumber, SwapText } from "./text/Text";

// sketch primitives
export { SketchBox } from "./sketch/SketchBox";
export { SketchArrow } from "./sketch/SketchArrow";
export { Squiggle, CircleMark, Bracket, Highlighter, Pointer, DottedTrack } from "./sketch/Marks";
export { DrawPath, Overlay } from "./sketch/DrawPath";

// code
export { CodeBlock } from "./code/CodeBlock";
export type { CodeStep } from "./code/CodeBlock";

// visualizations
export { ArrayViz } from "./viz/ArrayViz";
export { KeyValueTable } from "./viz/KeyValueTable";
export { BarChart } from "./viz/BarChart";
export { FlowDiagram } from "./viz/FlowDiagram";
export { StepList } from "./viz/StepList";

// camera
export { Camera, Punch, Drift } from "./camera/Camera";
export type { CameraKey } from "./camera/Camera";
