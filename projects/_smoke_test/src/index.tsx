import type { StudioProject } from "@core/engine/types";
import { getProfile } from "@core/engine/profiles";
import { EDITORIAL_LIGHT as T } from "@themes/editorial-light";
import project from "../project.config.json";
import { FONTS, PROFILE, SceneOne, SceneTwo } from "./scenes";

const U = Math.min(PROFILE.width, PROFILE.height); // caption type unit = short side (see core CaptionStyle)
const FPS = PROFILE.fps;
// Multi-aspect variants: same scenes, laid out by ratio for each profile.
const VARIANTS = ["tiktok_9x16", "square_1x1"].map((id) => getProfile(id));

/** 5 s, 2 scenes, editorial-light, youtube_16x9 (+ 9:16 and 1:1 variants), CitationBadge + CaptionTrack + DSP audio. */
export const SMOKE_TEST: StudioProject = {
  id: project.id,
  title: project.title,
  theme: T,
  width: PROFILE.width,
  height: PROFILE.height,
  fps: FPS,
  profileId: PROFILE.id,
  introSec: 0,
  outroSec: 0,
  background: T.palette.canvas,
  episodes: [
    {
      ep: "smoke01",
      name: "SMOKE-01",
      title: "Smoke test",
      stills: [
        { id: "smoke01-s01-layout", label: "Cảnh 1: layout + pack", component: SceneOne },
        { id: "smoke01-s02-citation", label: "Cảnh 2: citation + timeline", component: SceneTwo },
      ],
      videoId: "SMOKE-Demo",
      timeline: [
        { id: "smoke01-s01-layout", from: 0, dur: Math.round(2.5 * FPS) },
        { id: "smoke01-s02-citation", from: Math.round(2.5 * FPS), dur: Math.round(2.5 * FPS) },
      ],
      voiceoverSrc: "audio/smoke01-master.mp3",
      srtPath: "subtitles/smoke01.srt",
    },
  ],
  variants: VARIANTS.map((v) => ({ profileId: v.id, width: v.width, height: v.height, fps: v.fps })),
  caption: {
    leftRatio: 0.12,
    rightRatio: 0.12,
    bottomRatio: 0.05,
    fontFamily: FONTS.body,
    fontSizeRatio: 30 / U,
    fontWeight: 600,
    background: T.palette.ink,
    color: T.palette.surface,
    border: "none",
    shadow: "none",
    radiusRatio: 10 / U,
    paddingRatio: [10 / U, 22 / U],
  },
};

export default SMOKE_TEST;
