import type { VideoDef } from "../lib/timeline";
import { video as twoSum } from "./two-sum";
import { video as blocksDemo } from "./blocks-demo";
// <new-video-import> (scripts/new-video.mjs inserts imports above this line)

/** Every video registered here becomes a Remotion composition (id = folder name). */
export const videos: VideoDef[] = [
  twoSum,
  blocksDemo,
  // <new-video-entry> (scripts/new-video.mjs inserts entries above this line)
];
