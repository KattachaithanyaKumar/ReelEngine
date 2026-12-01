import React from "react";
import { Composition } from "remotion";
import { VIDEO } from "./theme";
import { getVideoDuration } from "./lib/timeline";
import { videos } from "./videos";
import { VideoShell } from "./VideoShell";

export const RemotionRoot: React.FC = () => (
  <>
    {videos.map((v) => (
      <Composition
        key={v.id}
        id={v.id}
        component={VideoShell}
        durationInFrames={getVideoDuration(v, VIDEO.fps)}
        fps={VIDEO.fps}
        width={VIDEO.width}
        height={VIDEO.height}
        defaultProps={{ videoId: v.id }}
      />
    ))}
  </>
);
