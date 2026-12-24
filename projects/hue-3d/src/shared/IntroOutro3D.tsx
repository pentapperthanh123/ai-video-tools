// Channel intro (1.5 s) and outro (3.0 s) in the 3D world: same lengths as the 2D series, so the shared master mix
// (intro sting, outro bed) lines up. Text stays in the HTML layer.
import React, { useMemo } from "react";
import { Episode3D, Stage3D } from "../three/Stage3D";
import { orbit, ShotSpec } from "../three/spec";
import { SETS } from "../three/sets";
import type { OverlaySpec } from "../overlay/Overlays";
import { findOutroData } from "./outro/config";
import { OutroScene3D } from "./outro/OutroScene3D";
import type { OutroData } from "./outro/types";

export const episodeLabel = (ep: string): string => (/^ep\d\d$/.test(ep) ? `TẬP ${ep.slice(2)}` : "TẬP PHỤ");

const INTRO_SHOT: ShotSpec = {
  id: "intro", a: 0, b: 1.5, set: "truongTien", light: "golden", blur: 4,
  cam: [orbit(0, [0, 10, 0], 230, 28, 9, 36), orbit(1.5, [0, 11, 0], 190, 16, 7, 36)],
};

export const ChannelIntro3D: React.FC<{ readonly ep: string; readonly title: string }> = ({ ep, title }) => {
  const spec = useMemo<Episode3D>(() => ({
    sets: SETS, shots: [INTRO_SHOT],
    overlays: [
      { kind: "tag", at: 0.0, x: 0.5, y: 0.16, text: "HUẾ CỦA TUI · CHUYỆN TRÊN ĐÔI BỜ HƯƠNG GIANG", size: 30, tone: "ink" },
      { kind: "stamp", at: 0.15, x: 0.5, y: 0.3, text: episodeLabel(ep), size: 96, tone: "red", rot: -6 },
      { kind: "card", at: 0.4, x: 0.5, y: 0.47, title, w: 0.8, size: 56, tone: "cream", rot: -1 },
    ] satisfies OverlaySpec[],
  }), [ep, title]);
  return <Stage3D ep={spec} showChip={false} />;
};

export const ChannelOutro3D: React.FC<{ readonly nextLabel: string; readonly nextTitle: string }> = ({ nextLabel, nextTitle }) => {
  const data = useMemo<OutroData>(() => findOutroData(nextLabel) ?? {
    nextEpisodeLabel: nextLabel,
    teaserQuestion: nextTitle,
    cameraPreset: "outro_outer_walkways",
    highlights: [],
  }, [nextLabel, nextTitle]);
  return <OutroScene3D data={data} />;
};
