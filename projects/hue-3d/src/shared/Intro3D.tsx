// Channel intro (1.5 s) in the 3D world, mounted only when `intro_sec` > 0. Text stays in the HTML layer.
// There is no channel outro: a video ends on the last line of its own story (`end_fade_sec` in project.config.json).
import React, { useMemo } from "react";
import { Episode3D, Stage3D } from "../three/Stage3D";
import { orbit, ShotSpec } from "../three/spec";
import { TRUONG_TIEN } from "../three/sets/truongTien";
import type { OverlaySpec } from "../overlay/Overlays";

export const episodeLabel = (ep: string): string => (/^ep\d\d$/.test(ep) ? `TẬP ${ep.slice(2)}` : "TẬP PHỤ");

const INTRO_SHOT: ShotSpec = {
  id: "intro", a: 0, b: 1.5, set: TRUONG_TIEN.id, light: "golden", blur: 4,
  cam: [orbit(0, [0, 10, 0], 230, 28, 9, 36), orbit(1.5, [0, 11, 0], 190, 16, 7, 36)],
};

export const ChannelIntro3D: React.FC<{ readonly ep: string; readonly title: string }> = ({ ep, title }) => {
  const spec = useMemo<Episode3D>(() => ({
    sets: { [TRUONG_TIEN.id]: TRUONG_TIEN }, shots: [INTRO_SHOT],
    overlays: [
      { kind: "tag", at: 0.0, x: 0.5, y: 0.16, text: "HUẾ CỦA TUI · CHUYỆN TRÊN ĐÔI BỜ HƯƠNG GIANG", size: 30, tone: "ink" },
      { kind: "stamp", at: 0.15, x: 0.5, y: 0.3, text: episodeLabel(ep), size: 96, tone: "red", rot: -6 },
      { kind: "card", at: 0.4, x: 0.5, y: 0.47, title, w: 0.8, size: 56, tone: "cream", rot: -1 },
    ] satisfies OverlaySpec[],
  }), [ep, title]);
  return <Stage3D ep={spec} showChip={false} />;
};
