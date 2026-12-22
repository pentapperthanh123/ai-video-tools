// Channel intro (1.5 s) and outro (3.0 s) in the 3D world: same lengths as the 2D series, so the shared master mix
// (intro sting, outro bed) lines up. Text stays in the HTML layer.
import React, { useMemo } from "react";
import { Episode3D, Stage3D } from "../three/Stage3D";
import { orbit, ShotSpec } from "../three/spec";
import { TT_ANCHOR } from "../three/sets/truongTien";
import { SETS } from "../three/sets";
import type { OverlaySpec } from "../overlay/Overlays";

export const episodeLabel = (ep: string): string => (/^ep\d\d$/.test(ep) ? `TẬP ${ep.slice(2)}` : "TẬP PHỤ");

const INTRO_SHOT: ShotSpec = {
  id: "intro", a: 0, b: 1.5, set: "truongTien", light: "golden", blur: 4,
  cam: [orbit(0, [0, 10, 0], 230, 28, 9, 36), orbit(1.5, [0, 11, 0], 190, 16, 7, 36)],
};
const OUTRO_SHOT: ShotSpec = {
  id: "outro", a: 0, b: 3, set: "truongTien", light: "night", blur: 6,
  params: () => ({ lights: "rainbow" }),
  cam: [orbit(0, TT_ANCHOR.spanTop(3), 260, -24, 6, 34), orbit(3, TT_ANCHOR.spanTop(3), 245, -30, 5, 34)],
  cast: [{ kind: "mascot", pose: "pointing", pos: [-144, 5, 38], walkTo: [-136, 5, 38], h: 3.2, from: 0, to: 3 }],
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
  const spec = useMemo<Episode3D>(() => ({
    sets: SETS, shots: [OUTRO_SHOT],
    overlays: [
      { kind: "tag", at: 0.1, x: 0.5, y: 0.14, text: "HẸN TẬP SAU", size: 34, tone: "ink" },
      { kind: "stamp", at: 0.25, x: 0.5, y: 0.25, text: nextLabel, size: 92, tone: "red", rot: -5 },
      { kind: "card", at: 0.5, x: 0.5, y: 0.4, title: nextTitle, w: 0.8, size: 52, tone: "cream", rot: 1 },
      { kind: "card", at: 0.9, x: 0.5, y: 0.56, kicker: "NGUỒN & CHI TIẾT", title: "Xem bình luận ghim 📌", lines: ["số liệu, trích dẫn, chỗ các nguồn còn lệch"], w: 0.74, size: 44, tone: "gold", rot: -1 },
    ] satisfies OverlaySpec[],
  }), [nextLabel, nextTitle]);
  return <Stage3D ep={spec} showChip={false} />;
};
