import { applySubtitleConfig } from "@core/captions/schema";
import type { SubtitleOverride } from "@core/contracts/caption";
import type { StudioProject } from "@core/engine/types";
import { watermarkFromConfig } from "@core/watermark/schema";
import project from "../project.config.json";
import { EPISODES_3D } from "./episodes/registry";
import { ChannelIntro3D, episodeLabel } from "./shared/Intro3D";
import { FONT_BODY, INK, PROFILE, THEME } from "./tokens";

const W = PROFILE.width;

/** hue-3d: the Huế series rebuilt as "2D characters in a 3D toon world" (cartoon-3d-short skill, Huế overrides in
 *  genre-comic-hue/references/cartoon3d_hue.md). Registered by the engine host; core never imports it. */
export const HUE_3D: StudioProject = {
  id: project.id,
  title: project.title,
  theme: THEME,
  width: PROFILE.width,
  height: PROFILE.height,
  fps: PROFILE.fps,
  profileId: PROFILE.id,
  episodes: EPISODES_3D,
  introSec: project.intro_sec,
  outroSec: project.outro_sec,
  endFade: { sec: project.end_fade_sec, color: INK },
  Intro: ChannelIntro3D,
  episodeLabel,
  background: "#9fc3e8",
  watermark: watermarkFromConfig(project),
  caption: applySubtitleConfig(
    {
      // symmetric: centred pill (the TikTok right rail is y 0.46–0.83, above the subtitle band)
      leftRatio: 110 / W,
      rightRatio: 110 / W,
      bottomRatio: 84 / PROFILE.height,
      fontFamily: FONT_BODY,
      fontSizeRatio: 34 / W,
      fontWeight: 800,
      background: INK,
      color: "#FFF6E6",
      border: `5px solid ${INK}`,
      shadow: `6px 7px 0 #F6C445`,
      radiusRatio: 22 / W,
      paddingRatio: [10 / W, 20 / W],
      highlightColor: "#F6C445",
      strokeColor: INK,
      shadowColor: "#F6C445",
    },
    (project as { subtitle?: SubtitleOverride }).subtitle,
  ),
};

export default HUE_3D;
