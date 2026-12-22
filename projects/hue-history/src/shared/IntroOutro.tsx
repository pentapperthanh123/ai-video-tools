import React from "react";
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { RiverBridgeScene } from "./components/RiverBridgeScene";
import { MascotAnchor } from "./components/MascotAnchor";
import { DossierCard, SpeechBubble, Stamp, Tag } from "./InfoProps";
import { GrainOverlay, PaperBackground } from "./Paper";
import { Beat, RevealProvider } from "./Reveal";
import { At, ChannelMark, Hl, SceneLayout } from "./SceneLayout";
import project from "../../project.config.json";
import { C, FONT_BODY, hardShadow } from "./tokens";

/**
 * Series intro (1,5 s) and outro (3 s) shared by every episode video.
 * Lengths come from project.config.json (intro_sec/outro_sec), which core/audio/build_audio_mix.py also reads, so the
 * master mix (intro sting + VO + outro tail) and the video always line up.
 * Sound: assets/audio/intro_outro_cues.json (whoosh → stamp on "TẬP 0X" at 0,6 s → chime; outro pops).
 */
export const INTRO_SEC: number = project.intro_sec;
export const OUTRO_SEC: number = project.outro_sec;

/** "ep01" → "TẬP 01", "bonus" → "TẬP PHỤ" */
export const episodeLabel = (ep: string): string => (/^ep\d\d$/.test(ep) ? `TẬP ${ep.slice(2)}` : "TẬP PHỤ");

export const ChannelIntro: React.FC<{ readonly ep: string; readonly title: string }> = ({ ep, title }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sp = (at: number, cfg = { damping: 14, stiffness: 170 }) => spring({ frame: frame - at * fps, fps, config: cfg });
  const logo = sp(0);
  const name = sp(0.12);
  const card = sp(0.3);
  const stampP = spring({ frame: frame - 0.42 * fps, fps, config: { damping: 11, stiffness: 260, mass: 0.55 } });
  const logoScale = interpolate(logo, [0, 1], [1.85, 2.3]);
  const wave = interpolate(frame, [0.5 * fps, 1.05 * fps], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  return (
    <AbsoluteFill style={{ fontFamily: FONT_BODY, opacity: 1 }}>
      <PaperBackground />
      <div style={{ position: "absolute", left: 0, right: 0, top: 360, display: "flex", justifyContent: "center", transform: `scale(${logoScale})` }}>
        <ChannelMark />
      </div>
      <div
        style={{
          position: "absolute",
          left: 90,
          right: 90,
          top: 560,
          textAlign: "center",
          opacity: Math.max(0.85, name),
          transform: `translateY(${(1 - name) * 20}px)`,
          color: C.indigo,
          fontWeight: 900,
          fontSize: 44,
          letterSpacing: 1,
        }}
      >
        {project.series_title.toUpperCase()}
        <div style={{ fontSize: 28, fontWeight: 700, color: C.indigoSoft, marginTop: 6, letterSpacing: 3 }}>{project.channel_title.toUpperCase()}</div>
      </div>
      {/* episode title card */}
      <div
        style={{
          position: "absolute",
          left: 110,
          right: 110,
          top: 1010,
          background: C.paperCard,
          border: `6px solid ${C.ink}`,
          borderRadius: 22,
          boxShadow: hardShadow(C.terracotta, 12),
          padding: "40px 36px 40px",
          textAlign: "center",
          opacity: Math.min(1, card * 1.5),
          transform: `translateY(${(1 - card) * 60}px)`,
          overflow: "hidden",
        }}
      >
        <GrainOverlay opacity={0.5} seed={9} />
        <div style={{ position: "relative", fontFamily: FONT_BODY, fontWeight: 900, fontSize: 58, lineHeight: 1.12, color: C.ink, textWrap: "balance" }}>{title}</div>
      </div>
      {/* TẬP 0X stamp slams above the card at 0,6 s (stamp SFX in the master) */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 780,
          display: "flex",
          justifyContent: "center",
          opacity: stampP > 0 ? Math.min(1, stampP * 4) : 0,
          transform: `scale(${interpolate(stampP, [0, 1], [2.6, 1])}) rotate(${(1 - Math.min(1, stampP)) * -10}deg)`,
        }}
      >
        <Stamp id="intro-ep" text={episodeLabel(ep)} size={92} rotate={-6} />
      </div>
      {/* Hương river wave */}
      <svg width={1080} height={120} viewBox="0 0 1080 120" style={{ position: "absolute", left: 0, top: 1500, clipPath: `inset(0 ${(1 - wave) * 100}% 0 0)` }}>
        {[0, 1].map((k) => (
          <path
            key={k}
            d={`M60 ${50 + k * 34} Q150 ${20 + k * 34} 240 ${50 + k * 34} T420 ${50 + k * 34} T600 ${50 + k * 34} T780 ${50 + k * 34} T960 ${50 + k * 34} T1040 ${50 + k * 34}`}
            fill="none"
            stroke={k ? C.river : C.riverLight}
            strokeWidth={10}
            strokeLinecap="round"
          />
        ))}
      </svg>
    </AbsoluteFill>
  );
};

/** End card: next episode, pinned-comment pointer, follow, mascot. `at` times are seconds from the outro start. */
export const ChannelOutro: React.FC<{ readonly nextLabel: string; readonly nextTitle: string }> = ({ nextLabel, nextTitle }) => {
  return (
    <AbsoluteFill style={{ opacity: 1 }}>
      <RevealProvider offsetSec={0}>
        <SceneLayout
          kicker="HẸN TẬP SAU"
          badge={nextLabel}
          titleSize={62}
          title={
            <>
              <Hl>{nextLabel}</Hl>
              <br />
              <span style={{ fontSize: 54 }}>{nextTitle}</span>
            </>
          }
        >
          <RiverBridgeScene
            gid="outro"
            variant="dusk"
            bridgeTopY={448}
            tall
            boat={{ x: 210, y: 1020, s: 0.72 }}
            clouds={[{ x: 640, y: 48, s: 0.85 }]}
            reflections={[{ x: 492, w: 880, color: C.goldSoft }]}
            bridgeProps={{ paint: "silver", balconies: true, walkways: true, lights: true }}
          />
          <Beat at={0.25} fx="left">
            <At x={30} y={60} rotate={-1.5}>
              <DossierCard id="outro-src" w={560} title="NGUỒN & CHI TIẾT" attach={["clip"]} padding="14px 20px" shadow={C.terracotta}>
                <div style={{ fontFamily: FONT_BODY, fontSize: 34, fontWeight: 900, color: C.ink, lineHeight: 1.15 }}>Xem bình luận ghim 📌</div>
                <div style={{ fontFamily: FONT_BODY, fontSize: 24, fontWeight: 700, color: C.indigoSoft, marginTop: 6 }}>số liệu, trích dẫn, chỗ các nguồn còn lệch</div>
              </DossierCard>
            </At>
          </Beat>
          <Beat at={0.85} fx="pop" origin={[300, 330]}>
            <At x={60} y={300}>
              <div
                data-layer-type="ui_pill"
                data-id="outro-follow"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 14,
                  background: C.terracotta,
                  color: C.paper,
                  border: `5px solid ${C.ink}`,
                  borderRadius: 999,
                  boxShadow: hardShadow(C.ink, 7),
                  padding: "12px 34px",
                  fontFamily: FONT_BODY,
                  fontWeight: 900,
                  fontSize: 38,
                }}
              >
                + THEO DÕI KÊNH
              </div>
            </At>
          </Beat>
          <Beat at={1.2} fx="rise">
            <At x={60} y={392}>
              <Tag id="outro-series" size={24} color={C.goldSoft}>
                {project.series_title}
              </Tag>
            </At>
          </Beat>
          <Beat at={0.4} fx="rise">
            <MascotAnchor id="outro-mascot" anchorMode="bottom_bust" dockY={1280} x={720} pose="pointing" height={300} flip />
          </Beat>
          <Beat at={1.05} fx="pop" origin={[680, 1080]}>
            <At x={436} y={1044}>
              <SpeechBubble id="outro-bub" w={250} tail="right" size={28}>
                Hẹn tập sau nghen!
              </SpeechBubble>
            </At>
          </Beat>
        </SceneLayout>
      </RevealProvider>
    </AbsoluteFill>
  );
};
