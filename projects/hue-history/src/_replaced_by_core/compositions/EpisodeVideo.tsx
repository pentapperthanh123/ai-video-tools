import { Audio } from "@remotion/media";
import React from "react";
import {
  AbsoluteFill,
  Easing,
  getRemotionEnvironment,
  Html5Audio,
  interpolate,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { EPISODES, type CameraKey } from "../episodes/registry";
import { ChannelIntro, ChannelOutro, episodeLabel, INTRO_SEC, OUTRO_SEC } from "../shared/IntroOutro";
import { RevealProvider } from "../shared/Reveal";
import { SrtSubtitleOverlay } from "../shared/SrtSubtitleOverlay";

export const FPS = 30;

const INTRO_FRAMES = Math.round(INTRO_SEC * FPS);
const OUTRO_FRAMES = Math.round(OUTRO_SEC * FPS);

/** Frames of the episode body (scenes + VO), without intro/outro. */
const contentFrames = (ep: string): number => {
  const def = EPISODES.find((e) => e.ep === ep);
  if (!def) return 1;
  if (def.durationInFrames) return def.durationInFrames;
  const end = (def.timeline ?? []).reduce((m, s) => Math.max(m, s.from + s.dur), 1);
  return end;
};

/** Total video length: series intro + body + series outro (the master mix has the same layout). */
export const episodeDuration = (ep: string): number => INTRO_FRAMES + contentFrames(ep) + OUTRO_FRAMES;

export type EpisodeVideoProps = {
  readonly ep: string;
  readonly voiceoverSrc: string; // "" = no VO yet
  readonly srtPath: string; // "" = no captions yet
  readonly showSubtitles: boolean;
};

const W = 1080;
const H = 1920;
const CAM_EASE_SEC = 0.8;

/** Camera transform at absolute time t: ease between keys, clamped so the frame never shows outside the still. */
const cameraAt = (keys: readonly CameraKey[], t: number): string => {
  let cur = { zoom: 1, cx: W / 2, cy: H / 2 };
  for (const k of keys) {
    if (t < k.at) {
      break;
    }
    const p = interpolate(t, [k.at, k.at + CAM_EASE_SEC], [0, 1], { easing: Easing.inOut(Easing.cubic), extrapolateRight: "clamp" });
    cur = { zoom: cur.zoom + (k.zoom - cur.zoom) * p, cx: cur.cx + (k.cx - cur.cx) * p, cy: cur.cy + (k.cy - cur.cy) * p };
  }
  const z = cur.zoom;
  const tx = Math.min(0, Math.max(W * (1 - z), W / 2 - cur.cx * z));
  const ty = Math.min(0, Math.max(H * (1 - z), H / 2 - cur.cy * z));
  return `translate(${tx}px, ${ty}px) scale(${z})`;
};

/**
 * One scene in the video: spring pop-in of the frame, VO-synced beats inside (RevealProvider),
 * optional camera moves, very slow push-in, short fade-out. All frame-driven.
 */
const KeyframeScene: React.FC<{ readonly from: number; readonly dur: number; readonly camera?: readonly CameraKey[]; readonly children: React.ReactNode }> = ({
  from,
  dur,
  camera,
  children,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame, fps, config: { damping: 18, stiffness: 140 } });
  const push = interpolate(frame, [0, dur], [1, 1.02], { easing: Easing.inOut(Easing.quad), extrapolateRight: "clamp" });
  const scale = interpolate(enter, [0, 1], [1.025, 1]) * push;
  const t = (from + frame) / fps;
  return (
    <AbsoluteFill style={{ opacity: 1, transform: `scale(${scale})`, transformOrigin: "50% 62%" }}>
      <AbsoluteFill style={{ transform: camera ? cameraAt(camera, t) : undefined, transformOrigin: "0 0" }}>
        <RevealProvider offsetSec={from / fps}>{children}</RevealProvider>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const EpisodeVideo: React.FC<EpisodeVideoProps> = ({ ep, voiceoverSrc, srtPath, showSubtitles }) => {
  const def = EPISODES.find((e) => e.ep === ep);
  const stills = new Map((def?.stills ?? []).map((s) => [s.id, s]));
  const idx = EPISODES.findIndex((e) => e.ep === ep);
  const next = EPISODES[idx + 1] ?? EPISODES[0];
  const body = contentFrames(ep);
  return (
    <AbsoluteFill style={{ backgroundColor: "#F5EFE6" }}>
      <Sequence name="Intro" durationInFrames={INTRO_FRAMES}>
        <ChannelIntro ep={ep} title={def?.title ?? ""} />
      </Sequence>
      <Sequence name="Body" from={INTRO_FRAMES} durationInFrames={body}>
        {(def?.timeline ?? []).map(({ id, from, dur }) => {
          const still = stills.get(id);
          if (!still) {
            return null;
          }
          const Comp = still.component;
          return (
            <Sequence key={id} name={still.label} from={from} durationInFrames={dur}>
              <KeyframeScene from={from} dur={dur} camera={still.camera}>
                <Comp />
              </KeyframeScene>
            </Sequence>
          );
        })}
        {srtPath ? <SrtSubtitleOverlay srtPath={srtPath} visible={showSubtitles} /> : null}
      </Sequence>
      <Sequence name="Outro" from={INTRO_FRAMES + body} durationInFrames={OUTRO_FRAMES}>
        <ChannelOutro nextLabel={episodeLabel(next.ep)} nextTitle={next.title} />
      </Sequence>
      {/* master mix = intro sting + VO/SFX/beds + outro tail (scripts/build_audio_mix.py), starts at frame 0 */}
      {voiceoverSrc ? (
        getRemotionEnvironment().isStudio ? <Html5Audio src={staticFile(voiceoverSrc)} /> : <Audio src={staticFile(voiceoverSrc)} />
      ) : null}
    </AbsoluteFill>
  );
};
