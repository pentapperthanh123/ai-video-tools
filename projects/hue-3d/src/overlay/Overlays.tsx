// HTML text layer over the 3D world. ALL Vietnamese text (cards, stamps, numbers, labels) lives here, never inside
// the WebGL scene. Every element is placed with ratios of the frame, appears with a frame-driven spring at its VO beat
// (body seconds) and fades before `until`. "mark" labels are pinned to a world point projected with the same camera
// pose as the WebGL layer (spec.ts project), so they track the bridge while the camera glides.
import React from "react";
import { AbsoluteFill, interpolate, spring, useVideoConfig } from "remotion";
import { project, shotAt, ShotSpec, V3 } from "../three/spec";
import { FONT_BODY, FONT_DISPLAY, INK, REF_W, Tone, TONES } from "../tokens";

type Base = { readonly at: number; readonly until?: number; readonly tone?: Tone };
type Placed = Base & { readonly x: number; readonly y: number; readonly rot?: number; readonly align?: "l" | "c" | "r" };
export type OverlaySpec =
  | (Placed & { readonly kind: "card"; readonly kicker?: string; readonly title: string; readonly lines?: readonly string[]; readonly w?: number; readonly size?: number })
  | (Placed & { readonly kind: "stamp"; readonly text: string; readonly size?: number })
  | (Placed & { readonly kind: "big"; readonly text: string; readonly sub?: string; readonly size?: number })
  | (Placed & { readonly kind: "tag"; readonly text: string; readonly size?: number })
  | (Placed & { readonly kind: "quote"; readonly text: string; readonly source?: string; readonly w?: number; readonly size?: number })
  | (Base & { readonly kind: "mark"; readonly world: V3; readonly text: string; readonly size?: number; readonly lift?: number; readonly only?: string });

const OUT = 0.25; // fade-out seconds

const useAppear = (at: number, until: number | undefined, t: number, still = false) => {
  const { fps } = useVideoConfig();
  if (still || at < 0) {
    const ok = still ? (at <= t && (until === undefined || t < until)) : (until === undefined || t < until);
    return { s: 1, alpha: ok ? 1 : 0, live: ok };
  }
  const f = Math.round((t - at) * fps);
  const s = spring({ frame: f, fps, config: { damping: 13, stiffness: 190, mass: 0.7 } });
  const out = until === undefined ? 1 : interpolate(t, [until - OUT, until], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return { s, alpha: Math.min(1, Math.max(0, f >= 0 ? Math.min(1, f / 4) : 0)) * out, live: f >= 0 && (until === undefined || t < until) };
};

const anchorX = (align: "l" | "c" | "r" | undefined) => (align === "l" ? "0%" : align === "r" ? "-100%" : "-50%");

const Card: React.FC<{ o: Extract<OverlaySpec, { kind: "card" }>; t: number; u: number; still: boolean }> = ({ o, t, u, still }) => {
  const { s, alpha, live } = useAppear(o.at, o.until, t, still);
  if (!live) return null;
  const tone = TONES[o.tone ?? "cream"], size = (o.size ?? 54) * u;
  return (
    <div style={{ position: "absolute", left: `${o.x * 100}%`, top: `${o.y * 100}%`, opacity: alpha,
      transform: `translate(${anchorX(o.align)}, -50%) scale(${0.7 + 0.3 * s}) rotate(${o.rot ?? -1.5}deg)`,
      width: o.w ? `${o.w * 100}%` : undefined, maxWidth: "78%", background: tone.bg, color: tone.fg, border: `${6 * u}px solid ${tone.edge}`,
      borderRadius: 26 * u, padding: `${16 * u}px ${26 * u}px`, boxShadow: `${8 * u}px ${9 * u}px 0 ${INK}` }}>
      {o.kicker ? <div style={{ fontFamily: FONT_BODY, fontWeight: 800, fontSize: size * 0.42, letterSpacing: 2 * u, opacity: 0.85, marginBottom: 4 * u }}>{o.kicker}</div> : null}
      <div style={{ fontFamily: FONT_DISPLAY, fontWeight: 800, fontSize: size, lineHeight: 1.08 }}>{o.title}</div>
      {(o.lines ?? []).map((l, i) => (
        <div key={i} style={{ fontFamily: FONT_BODY, fontWeight: 700, fontSize: size * 0.52, lineHeight: 1.25, marginTop: 6 * u }}>{l}</div>
      ))}
    </div>
  );
};

const Stamp: React.FC<{ o: Extract<OverlaySpec, { kind: "stamp" }>; t: number; u: number; still: boolean }> = ({ o, t, u, still }) => {
  const { s, alpha, live } = useAppear(o.at, o.until, t, still);
  if (!live) return null;
  const tone = TONES[o.tone ?? "red"], size = (o.size ?? 70) * u;
  const slam = 1.7 - 0.7 * s;
  return (
    <div style={{ position: "absolute", left: `${o.x * 100}%`, top: `${o.y * 100}%`, opacity: alpha,
      transform: `translate(${anchorX(o.align)}, -50%) scale(${slam}) rotate(${o.rot ?? -8}deg)`,
      fontFamily: FONT_DISPLAY, fontWeight: 800, fontSize: size, lineHeight: 1, color: tone.bg === "#fff6e6" ? INK : tone.bg,
      background: "#fff6e6", border: `${8 * u}px solid ${tone.bg}`, outline: `${4 * u}px solid ${INK}`, borderRadius: 18 * u,
      padding: `${10 * u}px ${24 * u}px ${4 * u}px`, whiteSpace: "nowrap", boxShadow: `${7 * u}px ${8 * u}px 0 ${INK}` }}>
      {o.text}
    </div>
  );
};

const Big: React.FC<{ o: Extract<OverlaySpec, { kind: "big" }>; t: number; u: number; still: boolean }> = ({ o, t, u, still }) => {
  const { s, alpha, live } = useAppear(o.at, o.until, t, still);
  if (!live) return null;
  const tone = TONES[o.tone ?? "gold"], size = (o.size ?? 190) * u, stroke = 10 * u;
  return (
    <div style={{ position: "absolute", left: `${o.x * 100}%`, top: `${o.y * 100}%`, opacity: alpha, textAlign: "center",
      transform: `translate(${anchorX(o.align)}, -50%) scale(${0.4 + 0.6 * s}) rotate(${o.rot ?? -3}deg)` }}>
      <div style={{ fontFamily: FONT_DISPLAY, fontWeight: 800, fontSize: size, lineHeight: 0.95, color: tone.bg, WebkitTextStroke: `${stroke}px ${INK}`,
        paintOrder: "stroke fill", textShadow: `${9 * u}px ${10 * u}px 0 ${INK}`, whiteSpace: "nowrap" }}>{o.text}</div>
      {o.sub ? (
        <div style={{ display: "inline-block", marginTop: 6 * u, fontFamily: FONT_BODY, fontWeight: 800, fontSize: size * 0.24, color: "#fff6e6",
          background: INK, borderRadius: 14 * u, padding: `${6 * u}px ${18 * u}px` }}>{o.sub}</div>
      ) : null}
    </div>
  );
};

const Tag: React.FC<{ o: Extract<OverlaySpec, { kind: "tag" }>; t: number; u: number; still: boolean }> = ({ o, t, u, still }) => {
  const { s, alpha, live } = useAppear(o.at, o.until, t, still);
  if (!live) return null;
  const tone = TONES[o.tone ?? "ink"], size = (o.size ?? 38) * u;
  return (
    <div style={{ position: "absolute", left: `${o.x * 100}%`, top: `${o.y * 100}%`, opacity: alpha,
      transform: `translate(${anchorX(o.align)}, -50%) scale(${0.6 + 0.4 * s}) rotate(${o.rot ?? 0}deg)`,
      fontFamily: FONT_BODY, fontWeight: 800, fontSize: size, color: tone.fg, background: tone.bg, border: `${4 * u}px solid ${tone.edge}`,
      borderRadius: 999, padding: `${8 * u}px ${22 * u}px`, whiteSpace: "nowrap", boxShadow: `${5 * u}px ${6 * u}px 0 ${INK}` }}>
      {o.text}
    </div>
  );
};

const Quote: React.FC<{ o: Extract<OverlaySpec, { kind: "quote" }>; t: number; u: number; still: boolean }> = ({ o, t, u, still }) => {
  const { s, alpha, live } = useAppear(o.at, o.until, t, still);
  if (!live) return null;
  const tone = TONES[o.tone ?? "cream"], size = (o.size ?? 58) * u;
  return (
    <div style={{ position: "absolute", left: `${o.x * 100}%`, top: `${o.y * 100}%`, opacity: alpha, width: `${(o.w ?? 0.8) * 100}%`,
      transform: `translate(${anchorX(o.align)}, -50%) scale(${0.75 + 0.25 * s}) rotate(${o.rot ?? 1.2}deg)`,
      background: tone.bg, color: tone.fg, border: `${6 * u}px solid ${INK}`, borderRadius: 30 * u, padding: `${22 * u}px ${30 * u}px`,
      boxShadow: `${8 * u}px ${9 * u}px 0 ${INK}` }}>
      <div style={{ fontFamily: FONT_DISPLAY, fontWeight: 800, fontSize: size * 1.6, lineHeight: 0.6, color: "#e0533f" }}>“</div>
      <div style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: size, lineHeight: 1.12, fontStyle: "italic" }}>{o.text}</div>
      {o.source ? <div style={{ fontFamily: FONT_BODY, fontWeight: 800, fontSize: size * 0.42, marginTop: 10 * u, letterSpacing: 1.5 * u, opacity: 0.8 }}>{o.source}</div> : null}
    </div>
  );
};

const Mark: React.FC<{ o: Extract<OverlaySpec, { kind: "mark" }>; t: number; u: number; shot: ShotSpec; aspect: number; still: boolean }> = ({ o, t, u, shot, aspect, still }) => {
  const { s, alpha, live } = useAppear(o.at, o.until, t, still);
  if (!live || (o.only && o.only !== shot.id)) return null;
  const p = project(shot, t, o.world, aspect);
  if (!p.visible) return null;
  const tone = TONES[o.tone ?? "gold"], size = (o.size ?? 46) * u, lift = (o.lift ?? 34) * u;
  return (
    <div style={{ position: "absolute", left: `${p.x * 100}%`, top: `${p.y * 100}%`, opacity: alpha, transform: `translate(-50%, -100%) translateY(${-lift}px) scale(${0.5 + 0.5 * s})`, transformOrigin: "50% 100%" }}>
      <div style={{ fontFamily: FONT_DISPLAY, fontWeight: 800, fontSize: size, lineHeight: 1, color: tone.fg, background: tone.bg, border: `${5 * u}px solid ${INK}`,
        borderRadius: 16 * u, padding: `${8 * u}px ${16 * u}px ${2 * u}px`, whiteSpace: "nowrap", boxShadow: `${5 * u}px ${6 * u}px 0 ${INK}` }}>{o.text}</div>
      <div style={{ position: "absolute", left: "50%", bottom: -lift, width: 5 * u, height: lift, marginLeft: -2.5 * u, background: INK }} />
    </div>
  );
};

/** one chip in the top-left corner: episode + current scene label */
const Chip: React.FC<{ text: string; u: number }> = ({ text, u }) => (
  <div style={{ position: "absolute", left: 44 * u, top: 64 * u, fontFamily: FONT_BODY, fontWeight: 800, fontSize: 30 * u, letterSpacing: 2 * u,
    color: "#fff6e6", background: INK, borderRadius: 999, padding: `${10 * u}px ${24 * u}px`, boxShadow: `${4 * u}px ${5 * u}px 0 #f6c445` }}>
    {text}
  </div>
);

export const OverlayLayer: React.FC<{ overlays: readonly OverlaySpec[]; shots: readonly ShotSpec[]; t: number; chip?: string; still?: boolean }> = ({ overlays, shots, t, chip, still = false }) => {
  const { width, height } = useVideoConfig();
  const u = width / REF_W, aspect = width / height, shot = shotAt(shots, t);
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {chip ? <Chip text={chip} u={u} /> : null}
      {overlays.map((o, i) => {
        switch (o.kind) {
          case "card": return <Card key={i} o={o} t={t} u={u} still={still} />;
          case "stamp": return <Stamp key={i} o={o} t={t} u={u} still={still} />;
          case "big": return <Big key={i} o={o} t={t} u={u} still={still} />;
          case "tag": return <Tag key={i} o={o} t={t} u={u} still={still} />;
          case "quote": return <Quote key={i} o={o} t={t} u={u} still={still} />;
          case "mark": return <Mark key={i} o={o} t={t} u={u} shot={shot} aspect={aspect} still={still} />;
          default: return null;
        }
      })}
    </AbsoluteFill>
  );
};
