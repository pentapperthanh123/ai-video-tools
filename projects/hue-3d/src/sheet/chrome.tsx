// Fixed chrome of an episode: progress bar with chapter names. Camera moves, shakes and flashes only touch the stage
// underneath it. The narrator is not part of it: Mèo Mệ is a 3D character of the shots (three/cast.ts).
import React from "react";
import { clamp01 } from "../three/spec";
import { INK } from "../tokens";
import { body, GOLD, PAPER, pop, useT, W } from "./kit";

export type Chapter = { readonly id: string; readonly title: string; readonly start: number; readonly end: number };

const BAR_X = 40, BAR_W = W - 80;
export const TopBar: React.FC<{ readonly tag: string; readonly chapters: readonly Chapter[] }> = ({ tag, chapters: CHAPTERS }) => {
  const t = useT();
  const i = Math.max(0, CHAPTERS.findIndex((c) => t < c.end)), idx = t >= CHAPTERS[CHAPTERS.length - 1].end ? CHAPTERS.length - 1 : i;
  const cur = CHAPTERS[idx], k = idx === 0 ? 1 : pop(t, cur.start, 16, 170), gap = 10, seg = (BAR_W - gap * (CHAPTERS.length - 1)) / CHAPTERS.length;
  return (
    <>
      <div style={{ position: "absolute", left: BAR_X, top: 142, display: "flex", gap: 14, alignItems: "stretch", maxWidth: 740 }}>
        <div style={{ ...body(31, INK), background: GOLD, border: `5px solid ${INK}`, borderRadius: 16, padding: "6px 18px", letterSpacing: 1, flexShrink: 0 }}>{tag}</div>
        <div style={{ ...body(31, PAPER), background: INK, border: `5px solid ${INK}`, borderRadius: 16, padding: "6px 20px", overflow: "hidden", whiteSpace: "nowrap", maxWidth: 536, textOverflow: "ellipsis" }}>
          <div style={{ transform: `translateY(${(1 - k) * 110}%)`, opacity: Math.min(1, k * 1.5), overflow: "hidden", textOverflow: "ellipsis" }}>
            <span style={{ color: GOLD }}>{idx + 1}/{CHAPTERS.length}</span>&nbsp;&nbsp;{cur.title}
          </div>
        </div>
      </div>
      {CHAPTERS.map((c, n) => (
        <div key={c.id} style={{ position: "absolute", left: BAR_X + n * (seg + gap), top: 212, width: seg, height: 14, boxSizing: "border-box", borderRadius: 8, background: "rgba(255,246,230,0.55)", border: `3px solid ${INK}`, overflow: "hidden" }}>
          <div style={{ width: `${100 * clamp01((t - c.start) / (c.end - c.start))}%`, height: "100%", background: GOLD }} />
        </div>
      ))}
    </>
  );
};
