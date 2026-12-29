// An episode that is still a frame: blockout sets, storyboard camera, text on the spoken words, estimated timing, no sound.
// When it goes into production, give it its own Body.tsx, Cover.tsx and chapters.tsx (see ep11) and stop importing this file.
import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import type { EpisodeDef, Timing } from "@core/engine/types";
import { type Chapter, TopBar } from "../sheet/chrome";
import { BLUE, body, ClockProvider, GOLD, Ink, PAPER, Pill, Put, RED, Sheet, Stamp, W } from "../sheet/kit";
import { Big } from "../sheet/plus";
import { PageWipe } from "../sheet/wipes";
import type { SetDef } from "../three/sets/types";
import type { ShotSpec } from "../three/spec";
import { type Episode3D, Stage3D } from "../three/Stage3D";
import { INK, REF_W } from "../tokens";
import { makeEpisode3D } from "./make";

/** one line of text on the picture: from its spoken word to the end of its block. row 0 = headline, 1 and 2 below it */
export type Line = { readonly at: number; readonly until: number; readonly row: 0 | 1 | 2; readonly kind: "big" | "pill" | "stamp"; readonly text: string };

const ROW_Y = [330, 456, 576] as const;
const fit = (text: string, max: number, k: number) => Math.min(max, Math.floor(960 / (Math.max(4, text.length) * k)));

const Lines: React.FC<{ readonly lines: readonly Line[] }> = ({ lines }) => (
  <>
    {lines.map((l) => {
      const key = `${l.at}-${l.text}`, y = ROW_Y[l.row];
      if (l.kind === "big") return <Big key={key} at={l.at} until={l.until} y={y} size={fit(l.text, 112, 0.62)} color={GOLD} r={-2}>{l.text}</Big>;
      if (l.kind === "stamp") return <Stamp key={key} x={W / 2} y={y} at={l.at} until={l.until} size={fit(l.text, 72, 0.72)} color={RED} r={-2}>{l.text}</Stamp>;
      return <Pill key={key} x={W / 2} y={y} at={l.at} until={l.until} size={fit(l.text, 46, 0.6)} bg={l.row === 2 ? BLUE : INK}>{l.text}</Pill>;
    })}
  </>
);

export type DraftInput = {
  readonly ep: string; // ep13 …
  readonly name: string;
  readonly title: string;
  readonly timing: Timing;
  readonly chapters: readonly Chapter[];
  readonly sets: Readonly<Record<string, SetDef>>;
  readonly shots: readonly ShotSpec[];
  readonly lines: readonly Line[];
  /** cover: the shot it is taken from, and at most two lines of title */
  readonly cover: { readonly shot: string; readonly big: string; readonly sub: string };
};

export const makeDraft = (d: DraftInput): EpisodeDef => {
  const tag = `TẬP ${Number(d.ep.slice(2))}`, stage: Episode3D = { sets: d.sets, shots: d.shots, overlays: [] };
  const src = d.shots.find((s) => s.id === d.cover.shot);
  if (!src) throw new Error(`${d.ep}: không có cảnh ${d.cover.shot} để làm bìa`);
  const Body: React.FC = () => {
    const frame = useCurrentFrame(), { fps, width } = useVideoConfig();
    return (
      <AbsoluteFill>
        <Stage3D ep={stage} showChip={false} />
        <ClockProvider value={frame / fps}>
          <Sheet u={width / REF_W}>
            <Lines lines={d.lines} />
            {d.chapters.slice(1).map((c) => <PageWipe key={c.id} at={c.start} />)}
            <TopBar tag={tag} chapters={d.chapters} />
            <Put x={W / 2} y={1660} o={0.85} style={{ ...body(30, PAPER), background: INK, borderRadius: 12, padding: "4px 18px" }}>BẢN KHUNG · khối thô, giờ ước tính</Put>
          </Sheet>
        </ClockProvider>
      </AbsoluteFill>
    );
  };
  const Cover: React.FC = () => {
    const { width } = useVideoConfig();
    return (
      <AbsoluteFill>
        <Stage3D ep={{ ...stage, shots: [src] }} stillAt={(src.a + src.b) / 2} showChip={false} />
        <ClockProvider value={0.5}>
          <Sheet u={width / REF_W}>
            <Put x={W / 2} y={276} style={{ ...body(38, PAPER), background: INK, border: `5px solid ${INK}`, borderRadius: 18, padding: "8px 28px" }}><span style={{ color: GOLD }}>{tag}</span>&nbsp;&nbsp;HUẾ CỦA TUI</Put>
            <Put x={W / 2} y={426} r={-3}><Ink size={fit(d.cover.big, 140, 0.6)} color={PAPER}>{d.cover.big}</Ink></Put>
            <Put x={W / 2} y={568} r={2}><Ink size={fit(d.cover.sub, 96, 0.6)} color={GOLD}>{d.cover.sub}</Ink></Put>
          </Sheet>
        </ClockProvider>
      </AbsoluteFill>
    );
  };
  const base = makeEpisode3D({ ep: d.ep, name: d.name, title: d.title, timing: d.timing, body: stage, cover: stage, voiceoverSrc: "" });
  return { ...base, endFade: false, noEnterScale: true, stills: base.stills.map((s) => ({ ...s, component: s.id.endsWith("-cover") ? Cover : Body })) };
};
