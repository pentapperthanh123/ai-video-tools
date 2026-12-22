// Turns a 3D episode spec into the engine's EpisodeDef: one body still spanning the whole VO (one ThreeCanvas,
// shots cut inside it), a cover still, the shared master mix + SRT (copied from hue-history by
// scripts/sync_from_2d.py). Ids are prefixed so they never collide with the 2D release ("ep01-3d-…", "H3D-…").
import React from "react";
import type { EpisodeDef, Timing } from "@core/engine/types";
import { timelineFromTiming } from "@core/engine/types";
import { Episode3D, Stage3D } from "../three/Stage3D";

export type Ep3DInput = {
  readonly ep: string; // short id (ep01 … bonus)
  readonly name: string; // Studio folder / composition suffix
  readonly title: string;
  readonly timing: Timing; // the 2D episode's VO timing (same narration)
  readonly body: Episode3D;
  readonly cover: Episode3D;
  /** overrides for the bonus long cut (its released mix/SRT do not follow the micro naming) */
  readonly frames?: number;
  readonly voiceoverSrc?: string;
  readonly srtPath?: string;
};

/** body length in frames, computed exactly like the 2D timeline so the master mix lines up */
export const bodyFrames = (t: Timing) => timelineFromTiming(t).reduce((m, s) => Math.max(m, s.from + s.dur), 1);

export const makeEpisode3D = (i: Ep3DInput): EpisodeDef => {
  const Body: React.FC = () => <Stage3D ep={i.body} />;
  Body.displayName = `Body3D(${i.ep})`;
  const Cover: React.FC = () => <Stage3D ep={i.cover} stillAt={i.cover.shots[0].a} showChip={false} />;
  Cover.displayName = `Cover3D(${i.ep})`;
  const frames = i.frames ?? bodyFrames(i.timing);
  const bodyId = `${i.ep}-3d-body`;
  return {
    ep: i.ep,
    name: `H3D-${i.name}`,
    title: i.title,
    stills: [
      { id: `${i.ep}-3d-cover`, label: "Ảnh bìa 3D", component: Cover },
      { id: bodyId, label: "Thân tập 3D (khung đầu)", component: Body },
    ],
    videoId: `H3D-${i.name}`,
    timeline: [{ id: bodyId, from: 0, dur: frames }],
    durationInFrames: frames,
    voiceoverSrc: i.voiceoverSrc ?? `audio/${i.ep}-master.mp3`,
    srtPath: i.srtPath ?? `subtitles/${i.ep}.srt`,
  };
};
