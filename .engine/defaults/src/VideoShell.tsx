import React from "react";
import { AbsoluteFill } from "remotion";
import { PaperBackground } from "./components";
import { SceneTimeline } from "./lib/timeline";
import { videos } from "./videos";

export type VideoShellProps = { videoId: string };

/** Paper background + scene timeline. No audio: the voiceover is added in post, paced by narration.txt. */
export const VideoShell: React.FC<VideoShellProps> = ({ videoId }) => {
  const video = videos.find((v) => v.id === videoId);
  if (!video) throw new Error(`Unknown video "${videoId}". Register it in src/videos/index.ts`);
  return (
    <AbsoluteFill>
      <PaperBackground />
      <SceneTimeline scenes={video.scenes} />
    </AbsoluteFill>
  );
};
