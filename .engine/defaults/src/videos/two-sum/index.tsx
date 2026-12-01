import type { VideoDef } from "../../lib/timeline";
import { Hook, Problem, Brute, Idea, Walkthrough, Code, Compare, Outro } from "./scenes";

/**
 * Scene order + durations. Keep the `id: "...", seconds: N` format on one line —
 * scripts/narration.mjs reads it to check durations against narration.txt.
 */
export const video: VideoDef = {
  id: "two-sum",
  title: "Two Sum in one pass",
  scenes: [
    { id: "hook", seconds: 6.5, component: Hook },
    { id: "problem", seconds: 10.5, component: Problem },
    { id: "brute", seconds: 8, component: Brute },
    { id: "idea", seconds: 7, component: Idea },
    { id: "walkthrough", seconds: 8.5, component: Walkthrough },
    { id: "code", seconds: 10.5, component: Code },
    { id: "compare", seconds: 6, component: Compare },
    { id: "outro", seconds: 5, component: Outro },
  ],
};
