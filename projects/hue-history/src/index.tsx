import type React from "react";
import { applySubtitleConfig } from "@core/captions/schema";
import type { SubtitleOverride } from "@core/contracts/caption";
import type { StudioProject } from "@core/engine/types";
import project from "../project.config.json";
import { EPISODES } from "./episodes/registry";
import { ChannelIntro, ChannelOutro, episodeLabel, INTRO_SEC, OUTRO_SEC } from "./shared/IntroOutro";
import { MASCOT_POSES } from "./shared/Mascot";
import { MascotPoseStill, MascotTurnaroundSheet, PropsKitSheet } from "./shared/SharedSheets";
import { C, FONT_BODY, PROFILE, THEME } from "./shared/tokens";

const W = PROFILE.width;

/** hue-history as a studio project: the engine host (video/src) registers it; core never imports it. */
export const HUE_HISTORY: StudioProject = {
  id: project.id,
  title: project.title,
  theme: THEME,
  width: PROFILE.width,
  height: PROFILE.height,
  fps: PROFILE.fps,
  profileId: PROFILE.id,
  episodes: EPISODES,
  introSec: INTRO_SEC,
  outroSec: OUTRO_SEC,
  Intro: ChannelIntro,
  Outro: ChannelOutro,
  episodeLabel,
  background: C.paper,
  caption: applySubtitleConfig(
    {
      leftRatio: 64 / W,
      rightRatio: 364 / W,
      bottomRatio: 84 / PROFILE.height,
      fontFamily: FONT_BODY,
      fontSizeRatio: 32 / W,
      fontWeight: 700,
      background: C.indigo,
      color: C.paper,
      border: `4px solid ${C.ink}`,
      shadow: `6px 6px 0 ${C.gold}`,
      radiusRatio: 14 / W,
      paddingRatio: [10 / W, 18 / W],
      highlightColor: C.gold,
      strokeColor: C.ink,
      shadowColor: C.gold,
    },
    (project as { subtitle?: SubtitleOverride }).subtitle,
  ),
  extraFolders: [
    {
      name: "Shared-Kit",
      stills: [
        { id: "Shared-MascotTurnaround", component: MascotTurnaroundSheet as React.FC<Record<string, unknown>>, width: 1920, height: 1080 },
        { id: "Shared-PropsKit", component: PropsKitSheet as React.FC<Record<string, unknown>>, width: 1920, height: 2160 },
        ...MASCOT_POSES.map((pose) => ({
          id: `Mascot-${pose.replace(/_/g, "-")}`,
          component: MascotPoseStill as unknown as React.FC<Record<string, unknown>>,
          width: 480,
          height: 640,
          defaultProps: { pose },
        })),
      ],
    },
  ],
};

export default HUE_HISTORY;
