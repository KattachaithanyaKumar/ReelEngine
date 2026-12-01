import type { VideoDef } from "../../lib/timeline";
import { Flow, Memory, Steps } from "./scenes";

export const video: VideoDef = {
  id: "blocks-demo",
  title: "Building blocks demo",
  scenes: [
    { id: "flow", seconds: 9.5, component: Flow },
    { id: "memory", seconds: 8, component: Memory },
    { id: "steps", seconds: 8, component: Steps },
  ],
};
