import type { VideoDef } from "../../lib/timeline";
import { Hook, Main, Outro } from "./scenes";

// Keep `{ id: "...", seconds: N, ... }` on one line per scene — scripts/narration.mjs parses it.
export const video: VideoDef = {
  id: "__ID__",
  title: "__TITLE__",
  scenes: [
    { id: "hook", seconds: 4, component: Hook },
    { id: "main", seconds: 6, component: Main },
    { id: "outro", seconds: 4, component: Outro },
  ],
};
