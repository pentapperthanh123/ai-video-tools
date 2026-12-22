import React from "react";
import { C, FONT_BODY, STROKE, useReveal } from "../../shared";

/**
 * Tập 02 (micro) — "Trường Tiền hay Tràng Tiền — sao vẫn treo cả 2 tên?"
 * LOCKED: "Trường Tiền" ← xưởng đúc tiền ("trường tiền") lập cuối 1775 – đầu 1776 ở bờ bắc;
 * đợt sửa 1991–1995 (xong 19/5/1995) gắn biển "Tràng Tiền"; đợt sửa 2026 từ 1/6/2026 (150 ngày, cấm xe 21h–5h)
 * trả lại màu sơn nhũ bạc nguyên bản; Tuổi Trẻ 18/7/2026: gỡ tên "Tràng Tiền" không nằm trong danh mục đợt này.
 * Roadmap visual: biển TRƯỜNG TIỀN (bê tông) vs biển TRÀNG TIỀN (khung sắt).
 *
 * Legacy drawings re-used (labels come from props / have no text): ConcreteSign, SteelFrameSign, MintFurnace,
 * NoCarSign, NightClock (video/src/legacy/tap2/art.tsx — pure drawings, no Beats).
 */
export { ConcreteSign, MintFurnace, NightClock, NoCarSign, SteelFrameSign } from "../../legacy/tap2/art";

/* ------------------------------------------------------------------ */
/* Geometry of <TruongTienBridge width={w}/> placed with <At x y>       */
/* ------------------------------------------------------------------ */
export const bridgeGeo = (x: number, y: number, width: number) => {
  const k = width / 1200;
  return {
    k,
    spanL: (n: number) => x + (60 + (n - 1) * 180) * k,
    spanR: (n: number) => x + (60 + n * 180) * k,
    spanC: (n: number) => x + (60 + (n - 0.5) * 180) * k,
    archTop: y + 148 * k,
    deck: y + 200 * k,
    water: y + 262 * k,
  };
};

/** Arch top chord of span n as an svg path (panel coords), same curve as TruongTienBridge. */
export const archChord = (g: ReturnType<typeof bridgeGeo>, n: number, lift = 0) => {
  const pts: string[] = [];
  const x0 = g.spanL(n);
  const L = 180 * g.k;
  const H = 52 * g.k;
  for (let i = 0; i <= 24; i++) {
    const t = i / 24;
    pts.push(`${(x0 + t * L).toFixed(1)} ${(g.deck - lift - H * Math.pow(Math.sin(Math.PI * t), 0.72)).toFixed(1)}`);
  }
  return `M${pts.join(" L")}`;
};

/* ------------------------------------------------------------------ */
/* Text helpers                                                        */
/* ------------------------------------------------------------------ */

/** Highlighter stroke that sweeps across inline text when `at` is reached (frame-driven). */
export const Marker: React.FC<{ readonly at?: number; readonly color?: string; readonly children: React.ReactNode }> = ({ at, color = "#F6D56E", children }) => {
  const p = useReveal(at, "wipe", 0.45);
  return (
    <span
      style={{
        backgroundImage: `linear-gradient(${color}, ${color})`,
        backgroundRepeat: "no-repeat",
        backgroundSize: `${Math.min(1, p) * 100}% 78%`,
        backgroundPosition: "0 85%",
        padding: "0 4px",
        boxDecorationBreak: "clone",
        WebkitBoxDecorationBreak: "clone",
      }}
    >
      {children}
    </span>
  );
};

/** Inline piece of text that fades in on its own beat (keeps its place in the line). */
export const RevealSpan: React.FC<{ readonly at?: number; readonly children: React.ReactNode }> = ({ at, children }) => {
  const p = useReveal(at, "fade");
  return <span style={{ opacity: p }}>{children}</span>;
};

/** Big word chip for the "Trường → Tràng" rhyme swap. */
export const WordChip: React.FC<{ readonly head: string; readonly tail: string; readonly tailColor?: string; readonly bg?: string; readonly size?: number; readonly at?: number }> = ({
  head,
  tail,
  tailColor = C.terracotta,
  bg = C.paperCard,
  size = 76,
  at,
}) => (
  <div
    style={{
      display: "inline-block",
      background: bg,
      border: `5px solid ${C.ink}`,
      borderRadius: 16,
      boxShadow: `8px 8px 0 ${C.ink}`,
      padding: "0 22px 6px",
      fontFamily: FONT_BODY,
      fontWeight: 900,
      fontSize: size,
      color: C.indigo,
      whiteSpace: "nowrap",
      letterSpacing: 1,
    }}
  >
    {head}
    <span style={{ color: tailColor }}>{at === undefined ? tail : <Marker at={at}>{tail}</Marker>}</span>
  </div>
);

/* ------------------------------------------------------------------ */
/* Small drawings (svg <g>, panel coordinates)                         */
/* ------------------------------------------------------------------ */

/** Square-hole coin (đồng tiền lỗ vuông). */
export const Coin: React.FC<{ readonly x: number; readonly y: number; readonly r: number; readonly tilt?: number }> = ({ x, y, r, tilt = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${tilt})`}>
    <circle cx={4} cy={5} r={r} fill={C.ink} />
    <circle cx={0} cy={0} r={r} fill={C.gold} stroke={C.ink} strokeWidth={STROKE.mid} />
    <circle cx={0} cy={0} r={r * 0.78} fill="none" stroke={C.ink} strokeWidth="2" opacity="0.45" />
    <rect x={-r * 0.24} y={-r * 0.24} width={r * 0.48} height={r * 0.48} fill={C.paperShade} stroke={C.ink} strokeWidth="3" />
    {/* four raised dots instead of characters (no fake inscriptions) */}
    {[0, 90, 180, 270].map((a) => (
      <circle key={a} cx={Math.cos((a * Math.PI) / 180) * r * 0.52} cy={Math.sin((a * Math.PI) / 180) * r * 0.52} r={r * 0.07} fill={C.ink} opacity="0.55" />
    ))}
    <path d={`M${-r * 0.62} ${-r * 0.45} A${r * 0.8} ${r * 0.8} 0 0 1 ${-r * 0.1} ${-r * 0.78}`} fill="none" stroke="#FFF1C2" strokeWidth={r * 0.1} strokeLinecap="round" />
  </g>
);

/** Far river bank (bờ bắc) seen across the water: grass lip + earth face + reeds. Spans the panel width. */
export const FarBank: React.FC<{ readonly top: number; readonly bottom: number }> = ({ top, bottom }) => (
  <g>
    <path d={`M0 ${top + 10} C200 ${top - 4} 420 ${top + 14} 640 ${top + 2} S900 ${top + 8} 984 ${top} L984 ${bottom} L0 ${bottom} Z`} fill="#B9A27E" stroke={C.ink} strokeWidth={STROKE.mid} strokeLinejoin="round" />
    {Array.from({ length: 18 }).map((_, i) => (
      <line key={i} x1={i * 58 + 10} y1={top + 30 + (i % 3) * 8} x2={i * 58 + 40} y2={top + 30 + (i % 3) * 8} stroke={C.ink} strokeWidth="2" opacity="0.3" />
    ))}
    <path d={`M0 ${top + 12} C200 ${top - 2} 420 ${top + 16} 640 ${top + 4} S900 ${top + 10} 984 ${top + 2} L984 ${top - 14} C820 ${top - 6} 640 ${top - 20} 420 ${top - 8} S120 ${top - 18} 0 ${top - 8} Z`} fill={C.leaf} stroke={C.ink} strokeWidth={STROKE.mid} strokeLinejoin="round" />
    {[30, 92, 150, 760, 820, 930].map((x, i) => (
      <g key={x}>
        <path d={`M${x} ${top - 4} q-6 -34 -16 -52 M${x + 6} ${top - 4} q2 -40 8 -60 M${x + 12} ${top - 4} q10 -30 22 -44`} fill="none" stroke={C.leafDark} strokeWidth="4" strokeLinecap="round" />
        <ellipse cx={x + 14 + (i % 2) * 2} cy={top - 64} rx="5" ry="11" fill="#8A6A45" stroke={C.ink} strokeWidth="2" />
      </g>
    ))}
  </g>
);

/** 4-point sparkle. */
export const Glint: React.FC<{ readonly x: number; readonly y: number; readonly s?: number; readonly color?: string }> = ({ x, y, s = 1, color = "#FFFFFF" }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M0 -24 L5 -5 L24 0 L5 5 L0 24 L-5 5 L-24 0 L-5 -5 Z" fill={color} stroke={C.ink} strokeWidth="2.5" strokeLinejoin="round" />
  </g>
);

/** Thick wet silver stroke over the arch tops of spans `from..to` (paint sweep). */
export const SilverStroke: React.FC<{ readonly g: ReturnType<typeof bridgeGeo>; readonly from?: number; readonly to?: number }> = ({ g, from = 1, to = 6 }) => (
  <g>
    {Array.from({ length: to - from + 1 }).map((_, i) => {
      const n = from + i;
      return (
        <g key={n}>
          <path d={archChord(g, n, 2)} fill="none" stroke="#FFFFFF" strokeWidth="26" strokeLinecap="round" opacity="0.35" />
          <path d={archChord(g, n, 2)} fill="none" stroke={C.silverLight} strokeWidth="12" strokeLinecap="round" />
          <path d={archChord(g, n, 4)} fill="none" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" opacity="0.9" />
        </g>
      );
    })}
  </g>
);

/** Silver paint swatch (HTML) — "NHŨ BẠC NGUYÊN BẢN". */
export const SilverSwatch: React.FC<{ readonly w: number; readonly h: number }> = ({ w, h }) => (
  <div
    style={{
      width: w,
      height: h,
      borderRadius: 10,
      border: `${STROKE.mid}px solid ${C.ink}`,
      background: `linear-gradient(115deg, ${C.silverDark} 0%, ${C.silverLight} 28%, #FFFFFF 40%, ${C.silver} 55%, ${C.silverLight} 75%, ${C.silverDark} 100%)`,
      boxShadow: `inset 0 -10px 0 rgba(30,30,30,0.12)`,
      boxSizing: "border-box",
    }}
  />
);
