import { Audio } from "@remotion/media";
import React from "react";
import { AbsoluteFill, getRemotionEnvironment, Html5Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { CaptionTrack } from "../captions/CaptionTrack";
import type { SubtitleOverride } from "../contracts/caption";
import type { WatermarkConfig } from "../contracts/watermark";
import { RevealProvider } from "../layout/Reveal";
import { sceneEnterScale } from "../transitions";
import { WatermarkLayer } from "../watermark/WatermarkLayer";
import { cameraAt } from "./camera";
import type { CameraKey, StudioProject } from "./types";

export type StudioCompositionProps = {
  readonly ep: string;
  readonly voiceoverSrc: string; // "" = no VO yet
  readonly srtPath: string; // "" = no captions yet
  readonly showSubtitles: boolean;
  readonly subtitle?: SubtitleOverride;
  readonly watermark?: WatermarkConfig;
};

const introFrames = (p: StudioProject) => Math.round(p.introSec * p.fps);
const outroFrames = (p: StudioProject) => Math.round(p.outroSec * p.fps);

/** Frames of the episode body (scenes + VO), without intro/outro. */
export const contentFrames = (p: StudioProject, ep: string): number => {
  const def = p.episodes.find((e) => e.ep === ep);
  if (!def) return 1;
  if (def.durationInFrames) return def.durationInFrames;
  return (def.timeline ?? []).reduce((m, s) => Math.max(m, s.from + s.dur), 1);
};

/** Total video length: intro + body + outro (the master mix has the same layout). */
export const episodeDuration = (p: StudioProject, ep: string): number => introFrames(p) + contentFrames(p, ep) + outroFrames(p);

/** One scene: spring settle, VO-synced beats (RevealProvider), optional camera, slow push-in. Frame-driven. */
const KeyframeScene: React.FC<{ readonly from: number; readonly dur: number; readonly camera?: readonly CameraKey[]; readonly noEnterScale?: boolean; readonly children: React.ReactNode }> = ({
  from,
  dur,
  camera,
  noEnterScale,
  children,
}) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const scale = noEnterScale ? 1 : sceneEnterScale(frame, fps, dur);
  const t = (from + frame) / fps;
  return (
    <AbsoluteFill style={noEnterScale ? undefined : { transform: `scale(${scale})`, transformOrigin: "50% 62%" }}>
      <AbsoluteFill style={{ transform: camera ? cameraAt(camera, t, width, height) : undefined, transformOrigin: "0 0" }}>
        <RevealProvider offsetSec={from / fps}>{children}</RevealProvider>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** Lies over everything (watermark included) at the end of the video. It stops short of a solid colour, so the last frame is still a picture. */
const EndFade: React.FC<{ readonly sec: number; readonly color: string }> = ({ sec, color }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const n = Math.max(1, Math.round(sec * fps));
  const k = (frame + 1 - (durationInFrames - n)) / n;
  return k <= 0 ? null : <AbsoluteFill style={{ backgroundColor: color, opacity: 0.9 * k * k * (3 - 2 * k) }} />;
};

/** Builds the episode video component for one project: Intro → Body (scenes + captions) → Outro, master audio from frame 0. */
export const makeStudioComposition = (project: StudioProject): React.FC<StudioCompositionProps> => {
  const Comp: React.FC<StudioCompositionProps> = ({ ep, voiceoverSrc, srtPath, showSubtitles, subtitle, watermark }) => {
    const eps = project.episodes;
    const def = eps.find((e) => e.ep === ep);
    const stills = new Map((def?.stills ?? []).map((s) => [s.id, s]));
    const idx = eps.findIndex((e) => e.ep === ep);
    const next = eps[idx + 1] ?? eps[0];
    const body = contentFrames(project, ep);
    const intro = introFrames(project);
    const outro = outroFrames(project);
    const { Intro, Outro } = project;
    return (
      <AbsoluteFill style={{ backgroundColor: project.background }}>
        {Intro && intro > 0 ? (
          <Sequence name="Intro" durationInFrames={intro}>
            <Intro ep={ep} title={def?.title ?? ""} />
          </Sequence>
        ) : null}
        <Sequence name="Body" from={intro} durationInFrames={body}>
          {(def?.timeline ?? []).map(({ id, from, dur }) => {
            const still = stills.get(id);
            if (!still) {
              return null;
            }
            const Scene = still.component;
            return (
              <Sequence key={id} name={still.label} from={from} durationInFrames={dur}>
                <KeyframeScene from={from} dur={dur} camera={still.camera} noEnterScale={def?.noEnterScale}>
                  <Scene />
                </KeyframeScene>
              </Sequence>
            );
          })}
          {srtPath && project.caption ? (
            <CaptionTrack srtPath={srtPath} captionStyle={project.caption} subtitleOverride={subtitle} visible={showSubtitles} />
          ) : null}
        </Sequence>
        {Outro && outro > 0 ? (
          <Sequence name="Outro" from={intro + body} durationInFrames={outro}>
            <Outro nextLabel={project.episodeLabel ? project.episodeLabel(next.ep) : next.ep} nextTitle={next.title} />
          </Sequence>
        ) : null}
        {watermark ? <WatermarkLayer watermark={watermark} fontFamily={project.caption?.fontFamily ?? project.theme.typography.bodyFont} /> : null}
        {project.endFade && def?.endFade !== false ? <EndFade {...project.endFade} /> : null}
        {voiceoverSrc ? (
          getRemotionEnvironment().isStudio ? <Html5Audio src={staticFile(voiceoverSrc)} /> : <Audio src={staticFile(voiceoverSrc)} />
        ) : null}
      </AbsoluteFill>
    );
  };
  Comp.displayName = `StudioComposition(${project.id})`;
  return Comp;
};
