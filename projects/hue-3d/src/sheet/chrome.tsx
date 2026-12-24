// Fixed chrome of an episode: progress bar with chapter names, framed Mèo Mệ. Camera moves, shakes and flashes
// only touch the stage underneath it. Episode data (chapters, acts, words) comes in through props.
import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import type * as THREE from "three";
import { cancelRender, continueRender, delayRender } from "remotion";
import { loadMascots } from "../three/cast";
import { Puppet } from "../three/puppet";
import { clamp01, MascotPose } from "../three/spec";
import { INK } from "../tokens";
import { body, drift, GOLD, PAPER, pop, useT, W } from "./kit";

export type Chapter = { readonly id: string; readonly title: string; readonly start: number; readonly end: number };
export type Spoken = { readonly s: number; readonly e: number; readonly w: string };

const BAR_X = 40, BAR_W = W - 80;
export const TopBar: React.FC<{ readonly tag: string; readonly chapters: readonly Chapter[] }> = ({ tag, chapters: CHAPTERS }) => {
  const t = useT();
  const i = Math.max(0, CHAPTERS.findIndex((c) => t < c.end)), idx = t >= CHAPTERS[CHAPTERS.length - 1].end ? CHAPTERS.length - 1 : i;
  const cur = CHAPTERS[idx], k = idx === 0 ? 1 : pop(t, cur.start, 16, 170), gap = 10, seg = (BAR_W - gap * (CHAPTERS.length - 1)) / CHAPTERS.length;
  return (
    <>
      <div style={{ position: "absolute", left: BAR_X, top: 142, display: "flex", gap: 14, alignItems: "stretch" }}>
        <div style={{ ...body(31, INK), background: GOLD, border: `5px solid ${INK}`, borderRadius: 16, padding: "6px 18px", letterSpacing: 1 }}>{tag}</div>
        <div style={{ ...body(31, PAPER), background: INK, border: `5px solid ${INK}`, borderRadius: 16, padding: "6px 20px", overflow: "hidden", whiteSpace: "nowrap" }}>
          <div style={{ transform: `translateY(${(1 - k) * 110}%)`, opacity: Math.min(1, k * 1.5) }}>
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

type Prop = "ruler" | "rain" | "quill" | "none";
export type Act = { readonly t: number; readonly pose: MascotPose; readonly bg: string; readonly x?: number; readonly prop?: Prop; readonly nod?: boolean };
// bust crop of the 480 x 640 pose picture: centre x, centre y, side
const CROP: Record<MascotPose, readonly [number, number, number]> = {
  neutral: [236, 214, 410], surprised: [240, 212, 448], pointing: [226, 214, 420],
  magnifying_glass: [250, 238, 430], shrug_question: [266, 204, 516], reading_archive: [240, 240, 424],
};
export const useMascots = () => {
  const [tex, setTex] = useState<Record<MascotPose, THREE.Texture> | null>(null);
  const [handle] = useState(() => delayRender("hue-3d framed mascot"));
  useEffect(() => { loadMascots().then(setTex, (err) => cancelRender(err)); }, []);
  // release the frame only once the pictures are committed: MascotFrame has then drawn its canvas in the same pass
  useLayoutEffect(() => { if (tex) continueRender(handle); }, [tex, handle]);
  return tex;
};

const glideEase = (u: number) => 0.5 - 0.5 * Math.cos(Math.PI * clamp01(u));
export const PIP = { x: 158, y: 1378, d: 232 };
const RING = 9; // inner edge of the ring: the picture fills the disc inside it
/** pointing pose: hand and stick, in pose pixels, reach over the ring. The stick ends at the edge of the picture, so its tip is drawn here. */
const REACH = { x: 396, y: 178, w: 124, h: 130, stick: [[442, 247], [496, 207]], pivot: [292, 350] } as const;
const drawReach = (c: HTMLCanvasElement, puppet: Puppet, limbAngle: number) => {
  const g = c.getContext("2d");
  if (!g) return;
  const f = c.width / REACH.w, [px, py] = REACH.pivot, [[ax, ay], [bx, by]] = REACH.stick;
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height);
  g.setTransform(f, 0, 0, f, -REACH.x * f, -REACH.y * f);
  g.imageSmoothingQuality = "high"; g.drawImage(puppet.canvas, 0, 0);
  g.translate(px, py); g.rotate(limbAngle); g.translate(-px, -py);
  g.lineCap = "round";
  for (const [color, width] of [["#1d1b22", 17], ["#fff1dc", 8.5]] as const) {
    g.strokeStyle = color; g.lineWidth = width; g.beginPath(); g.moveTo(ax, ay); g.lineTo(bx, by); g.stroke();
  }
};

/** Mèo Mệ stays in one corner (except where an act says otherwise); only the pose, the colour behind it and the mouth change.
 *  `acts` is the schedule of the episode, `talk` the words read aloud (leave it out for a closed mouth). */
export const MascotFrame: React.FC<{ readonly acts: readonly Act[]; readonly x?: number; readonly y?: number; readonly d?: number; readonly talk?: readonly Spoken[] }> = ({ acts, x = PIP.x, y = PIP.y, d = PIP.d, talk }) => {
  const t = useT(), tex = useMascots(), ref = useRef<HTMLCanvasElement>(null), reach = useRef<HTMLCanvasElement>(null), puppet = useMemo(() => new Puppet(), []);
  const a = acts.reduce((cur, q) => (t >= q.t ? q : cur), acts[0]);
  const since = Math.max(0, t - a.t), res = 2;
  const enter = acts.length === 1 ? 1 : glideEase(since / 0.24); // new pose slides in from the left, just enough to be noticed
  const slide = `translateX(${(1 - enter) * -14}px)`;
  const [cx, cy, side] = CROP[a.pose], unit = (d - 2 * RING) / side;
  useLayoutEffect(() => {
    const c = ref.current;
    if (!c || !tex) return;
    const { limbs } = puppet.draw(a.pose, tex[a.pose].image as CanvasImageSource, t, talk);
    if (reach.current) drawReach(reach.current, puppet, limbs[0] ?? 0);
    const g = c.getContext("2d");
    if (!g) return;
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height);
    g.imageSmoothingQuality = "high";
    const f = c.width / side;
    g.drawImage(puppet.canvas, -(cx - side / 2) * f, -(cy - side / 2) * f, 480 * f, 640 * f);
  });
  const rays = Array.from({ length: 12 }, (_, i) => i * 30);
  return (
    <div style={{ position: "absolute", left: (a.x ?? x) - d / 2, top: y - d / 2, width: d, height: d, transform: `rotate(${drift(t, 0.9, 3.4)}deg)` }}>
      <div style={{ position: "absolute", inset: -9, borderRadius: "50%", background: PAPER, border: `6px solid ${INK}`, boxShadow: `9px 11px 0 ${INK}` }} />
      <div style={{ position: "absolute", inset: 4, borderRadius: "50%", overflow: "hidden", background: a.bg, border: `5px solid ${INK}`, boxSizing: "border-box" }}>
        <svg viewBox="-100 -100 200 200" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", transform: `rotate(${t * 9}deg)` }}>
          {rays.map((r) => <path key={r} d="M0 0 L-13 -150 L13 -150 Z" fill="#ffffff" opacity={0.28} transform={`rotate(${r})`} />)}
        </svg>
        <canvas ref={ref} width={d * res} height={d * res} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", transform: slide }} />
        {a.prop === "ruler" ? (
          <svg viewBox="0 0 232 232" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", transform: `translateX(${(1 - glideEase(since / 0.28)) * -70}px) rotate(${-8 + drift(t, 3, 1.6)}deg)` }}>
            <rect x={-6} y={168} width={250} height={34} fill={GOLD} stroke={INK} strokeWidth={6} />
            {Array.from({ length: 15 }, (_, i) => <line key={i} x1={6 + i * 16} y1={168} x2={6 + i * 16} y2={i % 5 === 0 ? 189 : 180} stroke={INK} strokeWidth={4} />)}
          </svg>
        ) : null}
        {a.prop === "rain" ? (
          <svg viewBox="0 0 232 232" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
            {Array.from({ length: 16 }, (_, i) => {
              const px = (i * 61) % 260, py = ((i * 97 + t * 760) % 300) - 40;
              return <line key={i} x1={px} y1={py} x2={px - 14} y2={py + 34} stroke="#e8f4ff" strokeWidth={5} strokeLinecap="round" opacity={0.85} />;
            })}
          </svg>
        ) : null}
      </div>
      {a.pose === "pointing" ? (
        <canvas ref={reach} width={Math.round(REACH.w * unit * res)} height={Math.round(REACH.h * unit * res)} style={{ position: "absolute", left: RING + (REACH.x - cx + side / 2) * unit, top: RING + (REACH.y - cy + side / 2) * unit, width: REACH.w * unit, height: REACH.h * unit, transform: slide }} />
      ) : null}
    </div>
  );
};
