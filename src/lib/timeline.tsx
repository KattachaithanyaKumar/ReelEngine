import React from "react";
import { AbsoluteFill, Series, useCurrentFrame, useVideoConfig } from "remotion";
import { EASE, sec, tween } from "./animation";

/**
 * Scene transitions are ALWAYS a smooth fade: the current scene fades out completely,
 * then the next scene fades in. Scenes never overlap and never hard-cut.
 */

export type SceneDef = {
  /** Must match a `[scene: <id>]` block in the video's narration.txt */
  id: string;
  /** Scene length in seconds (includes its fade-in + fade-out). Size with `npm run narration -- <video-id>`. */
  seconds: number;
  component: React.FC;
};

export type VideoDef = {
  /** Composition id, also the folder name under src/videos/ */
  id: string;
  title: string;
  scenes: SceneDef[];
};

/** Frames a scene takes to fade in at its start. */
export const FADE_IN_FRAMES = 20;
/** Frames a scene takes to fade out at its end (narration should be finished by then). */
export const FADE_OUT_FRAMES = 18;

/** Total composition length — scenes play back to back. */
export const getVideoDuration = (video: VideoDef, fps: number) =>
  video.scenes.reduce((acc, s) => acc + sec(s.seconds, fps), 0);

/** Start frame of every scene in the final video (for lining up the voiceover in post). */
export const getSceneStarts = (video: VideoDef, fps: number) => {
  let t = 0;
  return video.scenes.map((s) => {
    const start = t;
    t += sec(s.seconds, fps);
    return { id: s.id, start };
  });
};

/** Fades a scene in at its start and out at its end. The very first scene starts visible (no fade from blank). */
const SceneFade: React.FC<{ children: React.ReactNode; durationInFrames: number; first: boolean; last: boolean }> = ({
  children,
  durationInFrames,
  first,
  last,
}) => {
  const frame = useCurrentFrame();
  const fadeIn = first ? 1 : tween(frame, 0, FADE_IN_FRAMES, EASE);
  const fadeOut = last ? 1 : 1 - tween(frame, durationInFrames - FADE_OUT_FRAMES, FADE_OUT_FRAMES, EASE);
  return <AbsoluteFill style={{ opacity: Math.min(fadeIn, fadeOut) }}>{children}</AbsoluteFill>;
};

export const SceneTimeline: React.FC<{ scenes: SceneDef[] }> = ({ scenes }) => {
  const { fps } = useVideoConfig();
  return (
    <Series>
      {scenes.map((s, i) => {
        const Scene = s.component;
        const dur = sec(s.seconds, fps);
        return (
          <Series.Sequence key={s.id} durationInFrames={dur} name={s.id}>
            <SceneFade durationInFrames={dur} first={i === 0} last={i === scenes.length - 1}>
              <Scene />
            </SceneFade>
          </Series.Sequence>
        );
      })}
    </Series>
  );
};
