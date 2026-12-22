import React from "react";
import { C, FONT_BODY, Padlock, STROKE } from "../../shared";

/**
 * Episode-04-only drawings (chùa Thiên Mụ). All are <g> elements in local coordinates,
 * placed with x/y/s inside an <svg> (e.g. <PanelSvg>), like shared/Icons.tsx.
 * Generic figures only (no recognisable faces). Text drawn here is short SVG text.
 *
 * Origin convention: unless noted, (x, y) = BASE CENTRE of the object (it grows upward, y < 0).
 */
type P = { readonly x: number; readonly y: number; readonly s?: number; readonly rotate?: number };
const T = ({ x, y, s = 1, rotate = 0 }: P) => `translate(${x} ${y}) rotate(${rotate}) scale(${s})`;
const SW = STROKE.mid;

/* Local material tones (muted, derived from the palette family). */
const BRICK = "#B98F72";
const BRICK_DARK = "#97705A";
const STONE = "#B7B1A4";
const STONE_DARK = "#8E887C";
const BRONZE = "#8C6A3E";
const BRONZE_LIGHT = "#B48E53";
const WOOD = "#6B4A36";
/** FACT LOCK: the 1963 Austin A95 Westminster is BLUE (dương). */
export const AUSTIN_BLUE = "#3F6EA6";
const AUSTIN_BLUE_DARK = "#2D5383";

/* ================================================================== */
/* THÁP PHƯỚC DUYÊN — octagonal, EXACTLY 7 tiers                       */
/* ================================================================== */

const TIERS = Array.from({ length: 7 }).map((_, i) => ({ w: 230 - i * 16, h: 92 - i * 5 }));
const BASE_H = 26;
/** y (negative, up) of the bottom of tier i. */
const tierBottom = (i: number) => -BASE_H - TIERS.slice(0, i).reduce((a, t) => a + t.h, 0);
export const TOWER_HEIGHT = -tierBottom(7) + 86; // ≈ 651 local units (incl. finial)

/** Eave (mái) of an octagonal tier seen face-on: 3 facets + upturned corner tips. */
const Eave: React.FC<{ readonly w: number; readonly y: number }> = ({ w, y }) => {
  const ew = w + 40;
  const a = ew / 2;
  const f = 0.207 * ew; // half-width of the central facet (octagon: 0.414 / 2)
  return (
    <g>
      {/* tile roof slope (dark) */}
      <path d={`M${-a + 12} ${y + 6} L${-w / 2 + 14} ${y - 8} L${w / 2 - 14} ${y - 8} L${a - 12} ${y + 6} Z`} fill={C.indigoSoft} stroke={C.ink} strokeWidth="3" strokeLinejoin="round" />
      {Array.from({ length: 9 }).map((_, k) => {
        const t = (k + 1) / 10;
        const xb = -a + 12 + t * (2 * a - 24);
        const xt = -w / 2 + 14 + t * (w - 28);
        return <line key={k} x1={xb} y1={y + 5} x2={xt} y2={y - 7} stroke={C.ink} strokeWidth="1.4" opacity="0.5" />;
      })}
      {/* fascia band, 3 facets */}
      <path d={`M${-a} ${y + 18} L${-f} ${y + 20} L${f} ${y + 20} L${a} ${y + 18} L${a - 10} ${y + 5} L${-a + 10} ${y + 5} Z`} fill={C.goldSoft} stroke={C.ink} strokeWidth={SW} strokeLinejoin="round" />
      <line x1={-f} y1={y + 5} x2={-f} y2={y + 20} stroke={C.ink} strokeWidth="2.5" />
      <line x1={f} y1={y + 5} x2={f} y2={y + 20} stroke={C.ink} strokeWidth="2.5" />
      <path d={`M${-a + 6} ${y + 14} L${a - 6} ${y + 14}`} stroke={BRONZE} strokeWidth="2" opacity="0.6" />
      {/* upturned tips (đầu đao) */}
      <path d={`M${-a} ${y + 18} C${-a - 10} ${y + 12} ${-a - 12} ${y + 2} ${-a - 6} ${y - 8}`} fill="none" stroke={C.ink} strokeWidth="5" strokeLinecap="round" />
      <path d={`M${a} ${y + 18} C${a + 10} ${y + 12} ${a + 12} ${y + 2} ${a + 6} ${y - 8}`} fill="none" stroke={C.ink} strokeWidth="5" strokeLinecap="round" />
      <path d={`M${-f} ${y + 4} l0 -10`} stroke={C.ink} strokeWidth="4" strokeLinecap="round" />
      <path d={`M${f} ${y + 4} l0 -10`} stroke={C.ink} strokeWidth="4" strokeLinecap="round" />
    </g>
  );
};

/**
 * Phước Duyên tower (1844), OCTAGONAL with 7 tiers. Base centre at (x, y); ~300 x 651 local units.
 * cutaway: longitudinal cut showing the gold spiral staircase + padlock (closed for conservation).
 * ghostStairs: dim the stair (unused); tierNumbers: small 1..7 markers on the right.
 */
export const PhuocDuyenTower: React.FC<
  P & { readonly cutaway?: boolean; readonly tierNumbers?: boolean; readonly buddha?: boolean; readonly lock?: boolean; readonly gid: string }
> = ({ cutaway = false, tierNumbers = false, buddha = true, lock = true, gid, ...p }) => (
  <g transform={T(p)}>
    <defs>
      <pattern id={`${gid}-brick`} width="16" height="9" patternUnits="userSpaceOnUse">
        <path d="M0 9 L16 9 M8 0 L8 4.5 M0 4.5 L16 4.5 M0 4.5 L0 9 M16 4.5 L16 9" stroke={C.ink} strokeWidth="0.9" opacity="0.28" fill="none" />
      </pattern>
    </defs>
    {/* contact shadow */}
    <ellipse cx="6" cy="2" rx="170" ry="12" fill={C.ink} opacity="0.18" />
    {/* base platform (2 steps) */}
    <path d={`M-160 0 L160 0 L150 -12 L-150 -12 Z`} fill={STONE} stroke={C.ink} strokeWidth={SW} strokeLinejoin="round" />
    <path d={`M-140 -12 L140 -12 L134 ${-BASE_H} L-134 ${-BASE_H} Z`} fill={C.paperShade} stroke={C.ink} strokeWidth={SW} strokeLinejoin="round" />
    {TIERS.map((t, i) => {
      const yb = tierBottom(i);
      const yt = yb - t.h;
      const half = t.w / 2;
      const f = 0.207 * t.w;
      const bodyTop = yt + 16;
      return (
        <g key={i}>
          {/* side facets (darker) + central facet */}
          <rect x={-half} y={bodyTop} width={t.w} height={yb - bodyTop} fill={BRICK} stroke={C.ink} strokeWidth={SW} />
          <rect x={-half} y={bodyTop} width={half - f} height={yb - bodyTop} fill={BRICK_DARK} />
          <rect x={f} y={bodyTop} width={half - f} height={yb - bodyTop} fill={BRICK_DARK} opacity="0.75" />
          <rect x={-half} y={bodyTop} width={t.w} height={yb - bodyTop} fill={`url(#${gid}-brick)`} />
          <line x1={-f} y1={bodyTop} x2={-f} y2={yb} stroke={C.ink} strokeWidth="3" />
          <line x1={f} y1={bodyTop} x2={f} y2={yb} stroke={C.ink} strokeWidth="3" />
          <rect x={-half} y={bodyTop} width={t.w} height={yb - bodyTop} fill="none" stroke={C.ink} strokeWidth={SW} />
          {/* openings: arched door on tier 1, arched niche on others, oculi on side facets */}
          {!cutaway ? (
            i === 0 ? (
              <path d={`M-20 ${yb} L-20 ${yb - 44} A20 20 0 0 1 20 ${yb - 44} L20 ${yb} Z`} fill={C.ink} opacity="0.85" />
            ) : (
              <path d={`M-11 ${yb - 12} L-11 ${yb - 34} A11 11 0 0 1 11 ${yb - 34} L11 ${yb - 12} Z`} fill={C.ink} opacity="0.8" />
            )
          ) : null}
          <circle cx={-(half + f) / 2} cy={(bodyTop + yb) / 2 + 4} r={Math.max(5, t.w * 0.03)} fill={C.ink} opacity="0.55" />
          <circle cx={(half + f) / 2} cy={(bodyTop + yb) / 2 + 4} r={Math.max(5, t.w * 0.03)} fill={C.ink} opacity="0.45" />
          <Eave w={t.w} y={yt} />
          {tierNumbers ? (
            <g>
              <circle cx={half + 34} cy={(bodyTop + yb) / 2 + 2} r="15" fill={C.paperCard} stroke={C.ink} strokeWidth="3" />
              <text x={half + 34} y={(bodyTop + yb) / 2 + 9} textAnchor="middle" fontFamily={FONT_BODY} fontWeight={900} fontSize="19" fill={C.indigo}>
                {i + 1}
              </text>
            </g>
          ) : null}
        </g>
      );
    })}
    {/* finial: cap + gourd + spire */}
    <g transform={`translate(0 ${tierBottom(7)})`}>
      <path d="M-46 0 L46 0 L20 -22 L-20 -22 Z" fill={C.indigoSoft} stroke={C.ink} strokeWidth={SW} strokeLinejoin="round" />
      <ellipse cx="0" cy="-34" rx="16" ry="14" fill={C.goldSoft} stroke={C.ink} strokeWidth="4" />
      <ellipse cx="0" cy="-56" rx="10" ry="10" fill={C.goldSoft} stroke={C.ink} strokeWidth="4" />
      <line x1="0" y1="-66" x2="0" y2="-86" stroke={C.ink} strokeWidth="5" strokeLinecap="round" />
    </g>

    {cutaway ? (
      <g>
        {TIERS.map((t, i) => {
          const yb = tierBottom(i);
          const top = yb - t.h + 20;
          const iw = 0.42 * t.w;
          const x0 = -iw / 2;
          const ih = yb - 4 - top;
          const up = i % 2 === 0;
          const xa = up ? x0 + 8 : x0 + iw - 8;
          const xb = up ? x0 + iw - 8 : x0 + 8;
          const ya = yb - 8;
          const yz = top + 6;
          const steps = 6;
          return (
            <g key={`c${i}`}>
              <rect x={x0} y={top} width={iw} height={ih + 4} fill="#3B3D57" stroke={C.ink} strokeWidth="3" />
              <rect x={x0} y={yb - 4} width={iw} height={4} fill={C.paperShade} />
              {/* central newel post */}
              <line x1="0" y1={top} x2="0" y2={yb - 4} stroke={C.silverDark} strokeWidth="3" />
              {/* spiral flight (gold) */}
              <path d={`M${xa} ${ya} L${xb} ${yz}`} stroke={C.ink} strokeWidth="11" strokeLinecap="round" />
              <path d={`M${xa} ${ya} L${xb} ${yz}`} stroke={C.gold} strokeWidth="6.5" strokeLinecap="round" />
              {Array.from({ length: steps }).map((_, k) => {
                const tt = (k + 0.5) / steps;
                const sx = xa + (xb - xa) * tt;
                const sy = ya + (yz - ya) * tt;
                return <line key={k} x1={sx} y1={sy - 6} x2={sx} y2={sy + 6} stroke={C.ink} strokeWidth="2" />;
              })}
              {/* back half of the turn (dashed, behind the post) */}
              <path d={`M${xb} ${yz} Q${(xa + xb) / 2} ${yz - 10} ${xa} ${yz - 2}`} fill="none" stroke={C.goldSoft} strokeWidth="3" strokeDasharray="5 4" opacity="0.9" />
            </g>
          );
        })}
        {/* jagged cut line around the section (the "rẹt" cut) */}
        <path
          d={(() => {
            const pts: string[] = [];
            for (let i = 0; i < 7; i++) {
              const t = TIERS[i];
              const iw = 0.42 * t.w;
              pts.push(`${-iw / 2 - 5} ${tierBottom(i)}`, `${-iw / 2 - 5} ${tierBottom(i) - t.h + 18}`);
            }
            const left = `M${pts.join(" L")}`;
            const right: string[] = [];
            for (let i = 6; i >= 0; i--) {
              const t = TIERS[i];
              const iw = 0.42 * t.w;
              right.push(`${iw / 2 + 5} ${tierBottom(i) - t.h + 18}`, `${iw / 2 + 5} ${tierBottom(i)}`);
            }
            return `${left} L${right.join(" L")}`;
          })()}
          fill="none"
          stroke={C.paperCard}
          strokeWidth="4"
          strokeDasharray="9 6"
        />
        {buddha ? (
          <g transform={`translate(0 ${tierBottom(6) - 6})`}>
            <ellipse cx="0" cy="-4" rx="13" ry="6" fill={C.gold} stroke={C.ink} strokeWidth="2.5" />
            <path d="M-11 -6 C-11 -22 11 -22 11 -6 Z" fill={C.gold} stroke={C.ink} strokeWidth="2.5" />
            <circle cx="0" cy="-26" r="6" fill={C.gold} stroke={C.ink} strokeWidth="2.5" />
            <circle cx="0" cy="-26" r="11" fill="none" stroke={C.goldSoft} strokeWidth="2" />
          </g>
        ) : null}
        {lock ? <Padlock x={-28} y={tierBottom(0) - 74} s={0.8} /> : null}
      </g>
    ) : lock ? (
      <Padlock x={-22} y={tierBottom(0) - 60} s={0.62} />
    ) : null}
  </g>
);

/** Small octagon plan badge ("bát giác"). Centre at (x, y), r ~ 44. */
export const OctagonPlan: React.FC<P> = (p) => {
  const pts = Array.from({ length: 8 }).map((_, i) => {
    const a = (Math.PI / 8) * (2 * i + 1);
    return `${(44 * Math.cos(a)).toFixed(1)} ${(44 * Math.sin(a)).toFixed(1)}`;
  });
  return (
    <g transform={T(p)}>
      <circle r="56" fill={C.paperCard} stroke={C.ink} strokeWidth={SW} />
      <path d={`M${pts.join(" L")} Z`} fill={BRICK} stroke={C.ink} strokeWidth="4" strokeLinejoin="round" />
      <path d="M0 0 m-14 0 a14 14 0 1 1 28 0 a10 10 0 1 1 -20 0 a6 6 0 1 1 12 0" fill="none" stroke={C.gold} strokeWidth="4" />
    </g>
  );
};

/* ================================================================== */
/* ĐÌNH HƯƠNG NGUYỆN — dashed ghost (destroyed 11/9/1904)              */
/* ================================================================== */

/** Dharma wheel (Pháp luân), 8 spokes. Centre (x, y), r 28 by default. */
export const DharmaWheel: React.FC<P & { readonly color?: string; readonly ghost?: boolean }> = ({ color = C.gold, ghost = false, ...p }) => (
  <g transform={T(p)} opacity={ghost ? 0.85 : 1}>
    <circle r="28" fill={ghost ? "none" : C.paperCard} stroke={color} strokeWidth="5" strokeDasharray={ghost ? "7 4" : undefined} />
    <circle r="7" fill={color} stroke={C.ink} strokeWidth="2" />
    {Array.from({ length: 8 }).map((_, i) => {
      const a = (Math.PI / 4) * i;
      return (
        <g key={i}>
          <line x1={7 * Math.cos(a)} y1={7 * Math.sin(a)} x2={27 * Math.cos(a)} y2={27 * Math.sin(a)} stroke={color} strokeWidth="3.5" />
          <circle cx={34 * Math.cos(a)} cy={34 * Math.sin(a)} r="4" fill={color} stroke={C.ink} strokeWidth="1.5" />
        </g>
      );
    })}
  </g>
);

/** Wind swirl lines (gió). Local ~120x50. */
export const WindSwirl: React.FC<P & { readonly color?: string }> = ({ color = C.indigo, ...p }) => (
  <g transform={T(p)} fill="none" stroke={color} strokeWidth="5" strokeLinecap="round">
    <path d="M0 10 C30 0 60 0 80 12 C96 22 92 40 76 38 C64 36 66 24 76 22" />
    <path d="M10 34 C40 30 70 34 100 44" opacity="0.7" />
    <path d="M24 52 C50 50 74 54 118 62" opacity="0.5" />
  </g>
);

/** Ghost outline of đình Hương Nguyện (1844–1904) on its surviving platform. ~320 x 300. */
export const HuongNguyenGhost: React.FC<P & { readonly wind?: boolean }> = ({ wind = true, ...p }) => {
  const dash = { fill: "none", stroke: C.indigo, strokeWidth: 4, strokeDasharray: "12 8", strokeLinejoin: "round" as const };
  return (
    <g transform={T(p)}>
      {/* surviving platform (nền) — solid */}
      <path d="M-160 0 L160 0 L148 -24 L-148 -24 Z" fill={STONE} stroke={C.ink} strokeWidth={SW} strokeLinejoin="round" />
      {[-110, -55, 0, 55, 110].map((x) => (
        <line key={x} x1={x} y1="-24" x2={x * 1.06} y2="0" stroke={C.ink} strokeWidth="2" opacity="0.4" />
      ))}
      {/* ghost body */}
      <g opacity="0.9">
        <path d="M-132 -24 L-132 -120 L132 -120 L132 -24" {...dash} fill={C.paperCard} fillOpacity="0.28" />
        {[-96, -40, 40, 96].map((x) => (
          <line key={x} x1={x} y1="-24" x2={x} y2="-120" {...dash} strokeWidth={3} />
        ))}
        {/* lower roof */}
        <path d="M-172 -112 C-150 -124 -140 -150 -120 -160 L120 -160 C140 -150 150 -124 172 -112 Z" {...dash} fill={C.indigoSoft} fillOpacity="0.15" />
        {/* upper roof */}
        <path d="M-120 -170 L-96 -176 L96 -176 L120 -170 L120 -190 L-120 -190 Z" {...dash} strokeWidth={3} />
        <path d="M-136 -186 C-110 -196 -96 -222 -70 -232 L70 -232 C96 -222 110 -196 136 -186 Z" {...dash} fill={C.indigoSoft} fillOpacity="0.15" />
        {/* wheel stand on the ridge */}
        <line x1="0" y1="-232" x2="0" y2="-252" {...dash} strokeDasharray="5 4" />
      </g>
      <DharmaWheel x={0} y={-286} s={1} ghost />
      {wind ? (
        <g>
          <path d="M38 -310 A38 38 0 0 1 40 -262" fill="none" stroke={C.terracotta} strokeWidth="4" strokeLinecap="round" />
          <path d="M40 -262 l-10 -2 l8 -8 Z" fill={C.terracotta} />
          <WindSwirl x={-176} y={-320} s={0.8} color={C.indigoSoft} />
        </g>
      ) : null}
    </g>
  );
};

/* ================================================================== */
/* ĐẠI HỒNG CHUNG (1710) — 1 local unit = 1 cm                          */
/* ================================================================== */

/**
 * Đại Hồng Chung (cast 1710): body 188 + bồ lao handle 52 = 240 local units tall, mouth 140 wide.
 * Base centre = middle of the mouth rim. dims: draws "2,40 m" and "1,40 m" dimension lines.
 * hung: wooden beam + static striker log on ropes to the RIGHT (bell NOT rung any more). dims are drawn on the LEFT.
 */
export const DaiHongChung: React.FC<P & { readonly dims?: boolean; readonly hung?: boolean }> = ({ dims = false, hung = false, ...p }) => (
  <g transform={T(p)}>
    {hung ? (
      <g>
        <rect x="-120" y="-292" width="340" height="22" rx="4" fill={WOOD} stroke={C.ink} strokeWidth={SW} />
        <line x1="0" y1="-270" x2="0" y2="-246" stroke={C.ink} strokeWidth="7" />
        {/* striker log (chày) hanging still, to the right */}
        <line x1="112" y1="-270" x2="112" y2="-88" stroke="#8A6A45" strokeWidth="4" />
        <line x1="188" y1="-270" x2="188" y2="-88" stroke="#8A6A45" strokeWidth="4" />
        <rect x="96" y="-100" width="112" height="26" rx="13" fill="#A88457" stroke={C.ink} strokeWidth={SW} />
        <line x1="106" y1="-87" x2="198" y2="-87" stroke={C.ink} strokeWidth="1.5" opacity="0.4" />
      </g>
    ) : null}
    <ellipse cx="0" cy="4" rx="84" ry="9" fill={C.ink} opacity="0.18" />
    {/* bồ lao handle: two dragons back to back */}
    <path d="M-36 -186 C-40 -214 -26 -238 0 -240 C26 -238 40 -214 36 -186" fill="none" stroke={C.ink} strokeWidth="18" strokeLinecap="round" />
    <path d="M-36 -186 C-40 -214 -26 -238 0 -240 C26 -238 40 -214 36 -186" fill="none" stroke={BRONZE_LIGHT} strokeWidth="11" strokeLinecap="round" />
    {[-30, -20, -8, 8, 20, 30].map((x) => (
      <path key={x} d={`M${x} ${-200 - (30 - Math.abs(x)) * 1.1} l3 6`} stroke={C.ink} strokeWidth="2" />
    ))}
    <circle cx="-36" cy="-194" r="7" fill={BRONZE_LIGHT} stroke={C.ink} strokeWidth="3" />
    <circle cx="36" cy="-194" r="7" fill={BRONZE_LIGHT} stroke={C.ink} strokeWidth="3" />
    {/* body */}
    <path d="M-70 0 C-66 -40 -58 -86 -56 -130 C-55 -160 -54 -176 -46 -186 Q0 -194 46 -186 C54 -176 55 -160 56 -130 C58 -86 66 -40 70 0 Z" fill={BRONZE} stroke={C.ink} strokeWidth={SW} strokeLinejoin="round" />
    <path d="M18 -186 C30 -150 34 -80 46 0 L70 0 C66 -40 58 -86 56 -130 C55 -160 54 -176 46 -186 Z" fill="#6F5230" opacity="0.6" />
    <path d="M-40 -180 C-46 -140 -48 -90 -54 -20" fill="none" stroke={BRONZE_LIGHT} strokeWidth="5" strokeLinecap="round" opacity="0.8" />
    {/* bands */}
    {[-150, -98, -40].map((y) => (
      <path key={y} d={`M${-58 - (y > -100 ? (y + 100) * 0.12 : 0)} ${y} Q0 ${y + 6} ${58 + (y > -100 ? (y + 100) * 0.12 : 0)} ${y}`} fill="none" stroke={C.ink} strokeWidth="3" />
    ))}
    <line x1="0" y1="-150" x2="0" y2="-40" stroke={C.ink} strokeWidth="3" />
    <line x1="-30" y1="-150" x2="-33" y2="-40" stroke={C.ink} strokeWidth="2" opacity="0.6" />
    <line x1="30" y1="-150" x2="33" y2="-40" stroke={C.ink} strokeWidth="2" opacity="0.6" />
    {/* panel inscriptions (abstract strokes, not real characters) */}
    {[-44, -16, 14, 42].map((x) =>
      [-140, -128, -116, -104].map((y) => <line key={`${x}${y}`} x1={x - 6} y1={y + 2} x2={x + 2} y2={y + 2} stroke={C.ink} strokeWidth="2" opacity="0.45" />),
    )}
    {/* striking bosses (núm gõ hình hoa sen) */}
    {[-34, 34].map((x) => (
      <g key={x}>
        <circle cx={x} cy="-70" r="11" fill={BRONZE_LIGHT} stroke={C.ink} strokeWidth="3" />
        {Array.from({ length: 6 }).map((_, k) => (
          <circle key={k} cx={x + 7 * Math.cos((k * Math.PI) / 3)} cy={-70 + 7 * Math.sin((k * Math.PI) / 3)} r="2" fill={C.ink} opacity="0.6" />
        ))}
      </g>
    ))}
    <path d="M-70 0 Q0 10 70 0" fill="none" stroke={C.ink} strokeWidth="4" />
    {dims ? (
      <g fontFamily={FONT_BODY} fontWeight={900} fill={C.ink}>
        <line x1="-96" y1="0" x2="-96" y2="-240" stroke={C.terracotta} strokeWidth="4" />
        <line x1="-108" y1="0" x2="-84" y2="0" stroke={C.terracotta} strokeWidth="4" />
        <line x1="-108" y1="-240" x2="-84" y2="-240" stroke={C.terracotta} strokeWidth="4" />
        <path d="M-96 -240 l-7 14 l14 0 Z M-96 0 l-7 -14 l14 0 Z" fill={C.terracotta} />
        <rect x="-190" y="-138" width="86" height="36" rx="7" fill={C.paperCard} stroke={C.ink} strokeWidth="3" />
        <text x="-147" y="-112" textAnchor="middle" fontSize="23">2,40 m</text>
        <line x1="-70" y1="26" x2="70" y2="26" stroke={C.terracotta} strokeWidth="4" />
        <line x1="-70" y1="16" x2="-70" y2="36" stroke={C.terracotta} strokeWidth="4" />
        <line x1="70" y1="16" x2="70" y2="36" stroke={C.terracotta} strokeWidth="4" />
        <rect x="-43" y="36" width="86" height="34" rx="7" fill={C.paperCard} stroke={C.ink} strokeWidth="3" />
        <text x="0" y="61" textAnchor="middle" fontSize="22">1,40 m</text>
      </g>
    ) : null}
  </g>
);

/* ================================================================== */
/* BIA "NGỰ KIẾN THIÊN MỤ TỰ" (1715) on a stone turtle                 */
/* ================================================================== */

/** Square red seal, 9 cells (3x3) of abstract white strokes = "ấn 9 chữ". Centre (x,y), side 64. */
export const NineCharSeal: React.FC<P & { readonly side?: number; readonly opacity?: number }> = ({ side = 64, opacity = 0.82, ...p }) => {
  const c = side / 3;
  return (
    <g transform={T(p)}>
      <rect x={-side / 2} y={-side / 2} width={side} height={side} fill={C.terracotta} opacity={opacity} stroke="#7A2318" strokeWidth="3" />
      <rect x={-side / 2 + 4} y={-side / 2 + 4} width={side - 8} height={side - 8} fill="none" stroke={C.paperCard} strokeWidth="1.6" opacity="0.8" />
      {Array.from({ length: 9 }).map((_, i) => {
        const cx = -side / 2 + c * (i % 3) + c / 2;
        const cy = -side / 2 + c * Math.floor(i / 3) + c / 2;
        const k = c * 0.28;
        return (
          <g key={i} stroke={C.paperCard} strokeWidth={Math.max(1.4, side / 42)} opacity="0.9" fill="none">
            <path d={`M${cx - k} ${cy - k} L${cx + k} ${cy - k} M${cx} ${cy - k} L${cx} ${cy + k} M${cx - k} ${cy + (i % 2 ? 0 : k)} L${cx + k} ${cy + k}`} />
          </g>
        );
      })}
    </g>
  );
};

/**
 * Stele 1715 on its turtle. Units follow DSVH proportions: stele 389 tall x 168 wide, turtle 224 long x 66 high.
 * Base centre under the turtle. Total ≈ 455 tall. Seal of 9 characters stamped over 天姥 at the top.
 */
export const SteleTurtle: React.FC<P & { readonly seal?: boolean; readonly sealOpacity?: number; readonly gid: string }> = ({ seal = true, sealOpacity = 0.82, gid, ...p }) => (
  <g transform={T(p)}>
    <defs>
      <pattern id={`${gid}-stone`} width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(25)">
        <circle cx="3" cy="3" r="1.2" fill={C.ink} opacity="0.18" />
        <circle cx="9" cy="8" r="0.9" fill={C.ink} opacity="0.14" />
      </pattern>
    </defs>
    <ellipse cx="0" cy="4" rx="140" ry="10" fill={C.ink} opacity="0.18" />
    {/* turtle: head (left), legs, shell */}
    <path d="M-104 -30 C-130 -36 -150 -30 -152 -16 C-152 -4 -136 2 -112 -6 Z" fill={STONE} stroke={C.ink} strokeWidth={SW} strokeLinejoin="round" />
    <circle cx="-138" cy="-20" r="3.5" fill={C.ink} />
    <path d="M-150 -14 L-136 -12" stroke={C.ink} strokeWidth="2.5" />
    {[-80, 60].map((x) => (
      <path key={x} d={`M${x} -12 L${x - 14} 2 L${x + 26} 2 L${x + 22} -12 Z`} fill={STONE_DARK} stroke={C.ink} strokeWidth="4" strokeLinejoin="round" />
    ))}
    <path d="M112 -18 L132 -8 L112 -4 Z" fill={STONE_DARK} stroke={C.ink} strokeWidth="3.5" strokeLinejoin="round" />
    <path d="M-112 -6 C-112 -50 -60 -66 0 -66 C60 -66 112 -50 112 -6 Z" fill={STONE} stroke={C.ink} strokeWidth={SW} strokeLinejoin="round" />
    <path d="M-112 -6 C-112 -50 -60 -66 0 -66 C60 -66 112 -50 112 -6 Z" fill={`url(#${gid}-stone)`} />
    {/* shell hexes */}
    {[-70, -24, 24, 70].map((x) => (
      <path key={x} d={`M${x - 16} -26 l8 -14 l16 0 l8 14 l-8 14 l-16 0 Z`} fill="none" stroke={C.ink} strokeWidth="2.5" opacity="0.55" />
    ))}
    {/* stele socket */}
    <rect x="-96" y="-78" width="192" height="18" rx="3" fill={STONE_DARK} stroke={C.ink} strokeWidth="4" />
    {/* stele slab */}
    <path d={`M-84 -78 L-84 -400 C-84 -440 -50 -455 0 -455 C50 -455 84 -440 84 -400 L84 -78 Z`} fill={STONE} stroke={C.ink} strokeWidth={SW} strokeLinejoin="round" />
    <path d={`M-84 -78 L-84 -400 C-84 -440 -50 -455 0 -455 C50 -455 84 -440 84 -400 L84 -78 Z`} fill={`url(#${gid}-stone)`} />
    <path d="M52 -84 L52 -404 C52 -430 70 -436 84 -420 L84 -78 Z" fill={STONE_DARK} opacity="0.45" />
    {/* top cartouche (trán bia) with paired dragon curls */}
    <path d="M-70 -392 C-60 -430 -20 -440 0 -440 C20 -440 60 -430 70 -392 Z" fill="none" stroke={C.ink} strokeWidth="3" />
    <path d="M-62 -404 c10 -14 26 -14 30 -2 c4 10 -8 14 -12 6" fill="none" stroke={C.ink} strokeWidth="2.5" />
    <path d="M62 -404 c-10 -14 -26 -14 -30 -2 c-4 10 8 14 12 6" fill="none" stroke={C.ink} strokeWidth="2.5" />
    {/* title 天姥 (the two characters under the seal) */}
    <text x="0" y="-396" textAnchor="middle" fontSize="34" fontWeight={700} fill={C.ink} fontFamily="'Noto Serif CJK SC','Noto Serif TC','SimSun','MS Mincho','Microsoft YaHei',serif">
      天姥
    </text>
    {seal ? <NineCharSeal x={0} y={-408} side={60} opacity={sealOpacity} /> : null}
    {/* inner frame + 12 text columns (1.250 chữ Hán — abstract strokes) */}
    <rect x="-66" y="-382" width="132" height="290" fill="none" stroke={C.ink} strokeWidth="2.5" opacity="0.7" />
    {Array.from({ length: 12 }).map((_, col) => {
      const cx = 56 - col * 10.2;
      return Array.from({ length: 24 }).map((__, r) => (
        <line key={`${col}-${r}`} x1={cx - 3} y1={-372 + r * 11.5} x2={cx + 3} y2={-372 + r * 11.5 + (r % 3 === 0 ? 2 : 0)} stroke={C.ink} strokeWidth="2" opacity="0.42" />
      ));
    })}
  </g>
);

/* ================================================================== */
/* GIA LONG BELL (1815) in the gate bell tower                          */
/* ================================================================== */

/** Gate bell pavilion (lầu chuông) with the 1815 bell + swinging striker log. Base centre; ~300 x 330. */
export const GiaLongBellTower: React.FC<P & { readonly swing?: boolean; readonly lit?: boolean }> = ({ swing = true, lit = false, ...p }) => (
  <g transform={T(p)}>
    <ellipse cx="0" cy="4" rx="150" ry="10" fill={C.ink} opacity="0.18" />
    {/* plinth */}
    <path d="M-140 0 L140 0 L130 -28 L-130 -28 Z" fill={STONE} stroke={C.ink} strokeWidth={SW} strokeLinejoin="round" />
    {/* upper storey walls */}
    <rect x="-108" y="-112" width="216" height="84" fill={C.paperShade} stroke={C.ink} strokeWidth={SW} />
    <path d="M-36 -28 L-36 -78 A36 36 0 0 1 36 -78 L36 -28 Z" fill={C.ink} opacity="0.75" />
    {/* bell storey (open) */}
    <rect x="-96" y="-232" width="192" height="104" fill={lit ? "#5B4F6A" : "#4A4D6B"} stroke={C.ink} strokeWidth={SW} />
    {[-96, 96].map((x) => (
      <rect key={x} x={x - 9} y="-236" width="18" height="112" fill="#8A3A2C" stroke={C.ink} strokeWidth="4" />
    ))}
    <rect x="-122" y="-132" width="244" height="22" fill={C.goldSoft} stroke={C.ink} strokeWidth={SW} />
    {/* bell 1815 */}
    <g transform="translate(14 -144)">
      <line x1="0" y1="-84" x2="0" y2="-72" stroke={C.ink} strokeWidth="5" />
      <path d="M-30 -60 C-34 -74 -18 -82 0 -82 C18 -82 34 -74 30 -60" fill="none" stroke={C.ink} strokeWidth="7" strokeLinecap="round" />
      <path d="M-34 0 C-32 -20 -30 -40 -28 -54 Q0 -64 28 -54 C30 -40 32 -20 34 0 Z" fill={C.gold} stroke={C.ink} strokeWidth="4" strokeLinejoin="round" />
      <path d="M-24 -40 Q0 -36 24 -40 M-30 -16 Q0 -12 30 -16" fill="none" stroke={C.ink} strokeWidth="2.5" />
      <path d="M-20 -50 C-24 -30 -24 -16 -26 -4" fill="none" stroke={C.goldSoft} strokeWidth="4" strokeLinecap="round" />
    </g>
    {/* striker log on ropes, swung back */}
    <g transform={swing ? "rotate(14 -60 -226)" : undefined}>
      <line x1="-80" y1="-226" x2="-80" y2="-174" stroke="#B48E53" strokeWidth="3" />
      <line x1="-40" y1="-226" x2="-40" y2="-174" stroke="#B48E53" strokeWidth="3" />
      <rect x="-96" y="-182" width="80" height="16" rx="8" fill="#A88457" stroke={C.ink} strokeWidth="3.5" />
    </g>
    {swing ? (
      <g stroke={C.ink} strokeWidth="3.5" strokeLinecap="round">
        <path d="M-12 -190 l-14 -6 M-10 -176 l-16 0 M-12 -162 l-14 6" />
      </g>
    ) : null}
    {/* two-tier roof */}
    <path d="M-150 -226 C-128 -236 -118 -256 -100 -268 L100 -268 C118 -256 128 -236 150 -226 Z" fill={C.indigo} stroke={C.ink} strokeWidth={SW} strokeLinejoin="round" />
    <rect x="-70" y="-286" width="140" height="18" fill={C.goldSoft} stroke={C.ink} strokeWidth="4" />
    <path d="M-104 -282 C-86 -292 -76 -310 -60 -320 L60 -320 C76 -310 86 -292 104 -282 Z" fill={C.indigo} stroke={C.ink} strokeWidth={SW} strokeLinejoin="round" />
    <path d="M-60 -320 L60 -320" stroke={C.gold} strokeWidth="4" />
    <path d="M-150 -226 c-8 -4 -10 -14 -6 -22 M150 -226 c8 -4 10 -14 6 -22 M-104 -282 c-8 -4 -10 -14 -6 -22 M104 -282 c8 -4 10 -14 6 -22" fill="none" stroke={C.ink} strokeWidth="5" strokeLinecap="round" />
    <circle cx="0" cy="-330" r="9" fill={C.gold} stroke={C.ink} strokeWidth="3" />
  </g>
);

/* ================================================================== */
/* AUSTIN A95 WESTMINSTER (blue, DBA 599) — 3/4 front view             */
/* ================================================================== */

/** Austin A95 Westminster, BLUE, plate "DBA 599", 3/4 front (facing left). Top-left origin; ~390 x 230. */
export const AustinA95: React.FC<P> = (p) => (
  <g transform={T(p)}>
    <ellipse cx="200" cy="204" rx="196" ry="16" fill={C.ink} opacity="0.22" />
    {/* far-side wheel peeking under the front */}
    <ellipse cx="42" cy="190" rx="15" ry="22" fill={C.ink} />
    {/* side panel */}
    <path d="M140 96 L352 102 C372 104 384 120 382 146 L376 178 L150 190 Z" fill={AUSTIN_BLUE} stroke={C.ink} strokeWidth={SW} strokeLinejoin="round" />
    {/* cabin */}
    <path d="M100 96 L128 46 C140 38 270 38 300 46 L340 102 Z" fill={AUSTIN_BLUE} stroke={C.ink} strokeWidth={SW} strokeLinejoin="round" />
    <path d="M118 92 L136 54 L184 52 L180 92 Z" fill={C.riverLight} stroke={C.ink} strokeWidth="3.5" strokeLinejoin="round" />
    <path d="M192 52 L250 52 L250 94 L188 94 Z" fill={C.riverLight} stroke={C.ink} strokeWidth="3.5" strokeLinejoin="round" />
    <path d="M258 52 L294 54 L326 98 L258 96 Z" fill={C.riverLight} stroke={C.ink} strokeWidth="3.5" strokeLinejoin="round" />
    <path d="M124 86 L140 58 M200 58 L212 58" stroke={C.paperCard} strokeWidth="3" strokeLinecap="round" opacity="0.8" />
    {/* front face */}
    <path d="M12 116 C10 102 24 94 44 92 L140 96 L150 190 L24 192 C12 190 6 178 8 160 Z" fill={AUSTIN_BLUE_DARK} stroke={C.ink} strokeWidth={SW} strokeLinejoin="round" />
    {/* bonnet highlight + hood ornament */}
    <path d="M30 100 L132 102" stroke={C.riverLight} strokeWidth="4" strokeLinecap="round" opacity="0.8" />
    <path d="M80 98 l6 -10 l6 10 Z" fill={C.silver} stroke={C.ink} strokeWidth="2" />
    {/* grille */}
    <rect x="44" y="116" width="74" height="42" rx="10" fill={C.silver} stroke={C.ink} strokeWidth="4" />
    {[124, 132, 140, 148].map((y) => (
      <line key={y} x1="48" y1={y} x2="114" y2={y} stroke={C.ink} strokeWidth="2.2" />
    ))}
    <line x1="81" y1="116" x2="81" y2="158" stroke={C.ink} strokeWidth="2" opacity="0.6" />
    {/* headlights */}
    {[
      [24, 130, 13],
      [134, 128, 12],
    ].map(([cx, cy, r]) => (
      <g key={cx}>
        <circle cx={cx} cy={cy} r={r + 4} fill={C.silver} stroke={C.ink} strokeWidth="3.5" />
        <circle cx={cx} cy={cy} r={r - 2} fill={C.paperCard} stroke={C.ink} strokeWidth="2" />
        <circle cx={cx - 3} cy={cy - 3} r="3" fill="#FFFFFF" />
      </g>
    ))}
    {/* side chrome strip + door line + handle */}
    <path d="M150 142 L376 136" stroke={C.silverLight} strokeWidth="5" strokeLinecap="round" />
    <path d="M150 142 L376 136" stroke={C.ink} strokeWidth="1.5" opacity="0.5" />
    <line x1="252" y1="98" x2="252" y2="184" stroke={C.ink} strokeWidth="2.5" />
    <line x1="232" y1="118" x2="244" y2="118" stroke={C.silver} strokeWidth="4" strokeLinecap="round" />
    <line x1="306" y1="116" x2="318" y2="116" stroke={C.silver} strokeWidth="4" strokeLinecap="round" />
    {/* wheels */}
    {[
      [186, 188, 27, 31],
      [334, 180, 24, 28],
    ].map(([cx, cy, rx, ry]) => (
      <g key={cx}>
        <ellipse cx={cx} cy={cy - 4} rx={rx + 6} ry={ry + 2} fill={AUSTIN_BLUE_DARK} stroke={C.ink} strokeWidth="3" />
        <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill={C.ink} />
        <ellipse cx={cx} cy={cy} rx={rx * 0.5} ry={ry * 0.5} fill={C.silver} stroke={C.ink} strokeWidth="2.5" />
        <circle cx={cx} cy={cy} r="4" fill={C.ink} />
      </g>
    ))}
    {/* bumper */}
    <path d="M4 168 L152 166 L160 178 L8 182 C2 180 2 172 4 168 Z" fill={C.silverLight} stroke={C.ink} strokeWidth="4" strokeLinejoin="round" />
    {/* number plate */}
    <rect x="34" y="172" width="98" height="30" rx="4" fill="#FFFFFF" stroke={C.ink} strokeWidth="3.5" />
    <text x="83" y="195" textAnchor="middle" fontFamily={FONT_BODY} fontWeight={900} fontSize="21" letterSpacing="0.5" fill={C.ink}>
      DBA 599
    </text>
  </g>
);

/** Small display room (back wall, floor, blurred archive frames, rope barrier). Top-left origin; w x h. */
export const DisplayRoom: React.FC<P & { readonly w: number; readonly h: number; readonly gid: string }> = ({ w, h, gid, ...p }) => (
  <g transform={T(p)}>
    <defs>
      <clipPath id={`${gid}-room`}>
        <rect x="0" y="0" width={w} height={h} rx="10" />
      </clipPath>
    </defs>
    <g clipPath={`url(#${gid}-room)`}>
      <rect x="0" y="0" width={w} height={h} fill={C.paperDeep} />
      <rect x="0" y="0" width={w} height={h * 0.62} fill="#E6D9C0" />
      {/* wainscot */}
      <rect x="0" y={h * 0.5} width={w} height={h * 0.12} fill="#C9B48F" stroke={C.ink} strokeWidth="3" />
      {/* floor tiles in perspective */}
      <path d={`M0 ${h * 0.62} L${w} ${h * 0.62} L${w} ${h} L0 ${h} Z`} fill="#CDBFA4" />
      {Array.from({ length: 9 }).map((_, i) => (
        <line key={i} x1={(w / 8) * i} y1={h * 0.62} x2={(w / 8) * i * 1.3 - w * 0.15} y2={h} stroke={C.ink} strokeWidth="1.5" opacity="0.3" />
      ))}
      {[0.72, 0.84].map((t) => (
        <line key={t} x1="0" y1={h * t} x2={w} y2={h * t} stroke={C.ink} strokeWidth="1.5" opacity="0.3" />
      ))}
      {/* blurred archive frames */}
      {[0.08, 0.36, 0.66].map((t, i) => (
        <g key={t}>
          <rect x={w * t} y={h * 0.1} width={w * 0.24} height={h * 0.28} fill={WOOD} stroke={C.ink} strokeWidth="3.5" />
          <rect x={w * t + 7} y={h * 0.1 + 7} width={w * 0.24 - 14} height={h * 0.28 - 14} fill={i === 1 ? "#B9B2A3" : "#A9A397"} />
          <rect x={w * t + 7} y={h * 0.1 + 7} width={w * 0.24 - 14} height={h * 0.28 - 14} fill={`url(#${gid}-halftone)`} opacity="0.9" />
          <ellipse cx={w * t + w * 0.12} cy={h * 0.25} rx={w * 0.05} ry={h * 0.06} fill="#8E887C" opacity="0.6" />
        </g>
      ))}
    </g>
    <rect x="0" y="0" width={w} height={h} rx="10" fill="none" stroke={C.ink} strokeWidth={SW} />
  </g>
);

/** Brass stanchions + red rope. From (x0) to (x1) at ground y. */
export const RopeBarrier: React.FC<{ readonly x0: number; readonly x1: number; readonly y: number }> = ({ x0, x1, y }) => (
  <g>
    {[x0, (x0 + x1) / 2, x1].map((x) => (
      <g key={x}>
        <rect x={x - 4} y={y - 70} width="8" height="70" fill={C.gold} stroke={C.ink} strokeWidth="3" />
        <ellipse cx={x} cy={y} rx="16" ry="5" fill={C.gold} stroke={C.ink} strokeWidth="3" />
        <circle cx={x} cy={y - 72} r="7" fill={C.gold} stroke={C.ink} strokeWidth="3" />
      </g>
    ))}
    <path d={`M${x0} ${y - 62} Q${(x0 * 3 + x1) / 4} ${y - 36} ${(x0 + x1) / 2} ${y - 62} Q${(x0 + x1 * 3) / 4} ${y - 36} ${x1} ${y - 62}`} fill="none" stroke={C.ink} strokeWidth="9" />
    <path d={`M${x0} ${y - 62} Q${(x0 * 3 + x1) / 4} ${y - 36} ${(x0 + x1) / 2} ${y - 62} Q${(x0 + x1 * 3) / 4} ${y - 36} ${x1} ${y - 62}`} fill="none" stroke={C.terracotta} strokeWidth="5" />
  </g>
);

/* ================================================================== */
/* PINE GARDEN + STUPA (HT. Thích Đôn Hậu, 1905–1992)                  */
/* ================================================================== */

/** Pine tree (thông). Base centre; ~140 x 260. */
export const PineTree: React.FC<P & { readonly dark?: boolean }> = ({ dark = false, ...p }) => (
  <g transform={T(p)}>
    <path d="M-7 0 L-5 -150 L5 -150 L7 0 Z" fill={WOOD} stroke={C.ink} strokeWidth="3.5" />
    {[0, 1, 2, 3].map((i) => {
      const y = -70 - i * 46;
      const hw = 70 - i * 13;
      return (
        <g key={i}>
          <path
            d={`M${-hw} ${y} C${-hw * 0.6} ${y - 30} ${-hw * 0.2} ${y - 40} 0 ${y - 46} C${hw * 0.2} ${y - 40} ${hw * 0.6} ${y - 30} ${hw} ${y} C${hw * 0.5} ${y - 8} ${-hw * 0.5} ${y - 8} ${-hw} ${y} Z`}
            fill={dark ? C.leafDark : C.leaf}
            stroke={C.ink}
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
          {Array.from({ length: 5 }).map((_, k) => (
            <line key={k} x1={-hw * 0.7 + k * hw * 0.35} y1={y - 6} x2={-hw * 0.6 + k * hw * 0.3} y2={y - 20} stroke={C.leafDark} strokeWidth="2" opacity="0.8" />
          ))}
        </g>
      );
    })}
  </g>
);

/** Generic memorial stupa (mộ tháp). Base centre; ~120 x 220. */
export const Stupa: React.FC<P> = (p) => (
  <g transform={T(p)}>
    <ellipse cx="0" cy="3" rx="70" ry="8" fill={C.ink} opacity="0.18" />
    <rect x="-62" y="-22" width="124" height="22" fill={STONE} stroke={C.ink} strokeWidth="4" />
    <rect x="-46" y="-90" width="92" height="68" fill={C.paperShade} stroke={C.ink} strokeWidth="4" />
    <rect x="-20" y="-78" width="40" height="46" rx="3" fill={STONE_DARK} stroke={C.ink} strokeWidth="3" />
    <path d="M-56 -90 L56 -90 L46 -104 L-46 -104 Z" fill={C.indigoSoft} stroke={C.ink} strokeWidth="4" strokeLinejoin="round" />
    <rect x="-32" y="-140" width="64" height="36" fill={C.paperShade} stroke={C.ink} strokeWidth="4" />
    <path d="M-42 -140 L42 -140 L32 -152 L-32 -152 Z" fill={C.indigoSoft} stroke={C.ink} strokeWidth="4" strokeLinejoin="round" />
    <path d="M-20 -152 C-20 -176 20 -176 20 -152 Z" fill={C.paperShade} stroke={C.ink} strokeWidth="4" />
    <ellipse cx="0" cy="-184" rx="8" ry="10" fill={C.goldSoft} stroke={C.ink} strokeWidth="3" />
    <line x1="0" y1="-194" x2="0" y2="-214" stroke={C.ink} strokeWidth="4" strokeLinecap="round" />
  </g>
);

/* ================================================================== */
/* LEGEND / FOLK RUMOUR PANELS                                          */
/* ================================================================== */

/** Generic faceless figure (side-ish), no features. Base centre; ~60 x 170. */
const Figure: React.FC<{ readonly x: number; readonly y: number; readonly s?: number; readonly top: string; readonly bottom: string; readonly hair?: string; readonly long?: boolean; readonly flip?: boolean }> = ({
  x,
  y,
  s = 1,
  top,
  bottom,
  hair = "#3A3A3A",
  long = false,
  flip = false,
}) => (
  <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
    <path d="M-14 0 L-12 -60 L12 -60 L14 0 Z" fill={bottom} stroke={C.ink} strokeWidth="3.5" strokeLinejoin="round" />
    <line x1="0" y1="-56" x2="0" y2="0" stroke={C.ink} strokeWidth="2" opacity="0.5" />
    <path d={long ? "M-20 -58 C-22 -90 -16 -118 0 -120 C16 -118 22 -90 20 -40 L-20 -40 Z" : "M-18 -56 C-20 -90 -14 -118 0 -120 C14 -118 20 -90 18 -56 Z"} fill={top} stroke={C.ink} strokeWidth="3.5" strokeLinejoin="round" />
    <circle cx="0" cy="-136" r="17" fill="#EAD9C0" stroke={C.ink} strokeWidth="3.5" />
    <path d={long ? "M-18 -140 C-18 -160 18 -160 18 -140 C20 -120 16 -104 12 -98 L10 -130 C4 -140 -8 -140 -14 -132 Z" : "M-17 -138 C-18 -158 18 -158 17 -138 C10 -146 -10 -146 -17 -138 Z"} fill={hair} stroke={C.ink} strokeWidth="2.5" />
  </g>
);

/** Couple holding hands (generic, faceless). Base centre; ~150 x 160. */
export const Couple: React.FC<P & { readonly muted?: boolean }> = ({ muted = false, ...p }) => (
  <g transform={T(p)}>
    <ellipse cx="0" cy="3" rx="70" ry="8" fill={C.ink} opacity="0.15" />
    <Figure x={-32} y={0} top={muted ? "#7E8790" : C.river} bottom={muted ? "#5E6267" : C.indigo} />
    <Figure x={32} y={0} top={muted ? "#A9928A" : C.terracottaSoft} bottom={muted ? "#D7CFC2" : C.paperCard} long />
    {/* joined hands */}
    <path d="M-16 -88 C-6 -70 6 -70 16 -88" fill="none" stroke={C.ink} strokeWidth="11" strokeLinecap="round" />
    <path d="M-16 -88 C-6 -70 6 -70 16 -88" fill="none" stroke="#EAD9C0" strokeWidth="6" strokeLinecap="round" />
    <path d="M0 -150 c-6 -8 -16 -4 -12 4 l12 10 l12 -10 c4 -8 -6 -12 -12 -4 Z" fill={muted ? "#B9A29A" : C.phuong} stroke={C.ink} strokeWidth="2" />
  </g>
);

/** Red ribbon tape "Lời nguyền" across (x..x+w). */
export const CurseRibbon: React.FC<P & { readonly w: number; readonly label: string }> = ({ w, label, ...p }) => (
  <g transform={T(p)}>
    <path d={`M0 0 C${w * 0.25} -18 ${w * 0.5} 18 ${w * 0.75} -6 L${w} -14 L${w} 30 C${w * 0.75} 36 ${w * 0.5} 58 ${w * 0.25} 28 L0 44 Z`} fill={C.terracotta} stroke={C.ink} strokeWidth={SW} strokeLinejoin="round" />
    <path d={`M${w} -14 l26 -10 l-10 30 l10 30 l-26 -6`} fill="#7A2318" stroke={C.ink} strokeWidth="4" strokeLinejoin="round" />
    <text x={w / 2} y="22" textAnchor="middle" fontFamily={FONT_BODY} fontWeight={900} fontSize="28" fill={C.paper} fontStyle="italic">
      {label}
    </text>
  </g>
);

/** Cracked heart (lời đồn chia tay). Centre-top origin; ~170 x 150. */
export const CrackedHeart: React.FC<P> = (p) => (
  <g transform={T(p)}>
    <g transform="translate(-8 0) rotate(-8 0 70)">
      <path d="M0 26 C-14 -6 -70 -6 -76 34 C-80 70 -40 100 -4 136 L8 100 L-6 78 L10 56 L-4 38 Z" fill={C.phuong} stroke={C.ink} strokeWidth={SW} strokeLinejoin="round" />
      <path d="M-56 26 C-62 34 -62 46 -58 52" fill="none" stroke={C.paperCard} strokeWidth="6" strokeLinecap="round" />
    </g>
    <g transform="translate(10 4) rotate(8 0 70)">
      <path d="M0 26 C14 -6 70 -6 76 34 C80 70 40 100 4 136 L-6 100 L8 78 L-8 56 L6 38 Z" fill={C.terracottaSoft} stroke={C.ink} strokeWidth={SW} strokeLinejoin="round" />
    </g>
  </g>
);

/** Muted comic panel: couple on the bank of sông Hương at night (legend). Top-left origin; w x h. */
export const LegendPanel: React.FC<P & { readonly w: number; readonly h: number; readonly gid: string }> = ({ w, h, gid, ...p }) => (
  <g transform={T(p)}>
    <defs>
      <clipPath id={`${gid}-lp`}>
        <rect x="0" y="0" width={w} height={h} rx="8" />
      </clipPath>
    </defs>
    <g clipPath={`url(#${gid}-lp)`}>
      <rect x="0" y="0" width={w} height={h} fill="#8E93A3" />
      <rect x="0" y="0" width={w} height={h} fill={`url(#${gid}-halftone)`} opacity="0.8" />
      <circle cx={w * 0.8} cy={h * 0.2} r={h * 0.09} fill="#E4DCC8" stroke={C.ink} strokeWidth="3" />
      {/* far hill with a tiny 7-tier silhouette */}
      <path d={`M0 ${h * 0.55} C${w * 0.2} ${h * 0.42} ${w * 0.4} ${h * 0.44} ${w * 0.55} ${h * 0.5} C${w * 0.7} ${h * 0.56} ${w * 0.85} ${h * 0.5} ${w} ${h * 0.52} L${w} ${h * 0.6} L0 ${h * 0.6} Z`} fill="#6E7384" stroke={C.ink} strokeWidth="2.5" />
      {Array.from({ length: 7 }).map((_, i) => (
        <rect key={i} x={w * 0.2 - 8 + i * 0.9} y={h * 0.44 - i * 6} width={16 - i * 1.8} height="6" fill="#5A5F6E" stroke={C.ink} strokeWidth="1.2" />
      ))}
      <rect x="0" y={h * 0.6} width={w} height={h * 0.4} fill="#6F8590" />
      {Array.from({ length: 6 }).map((_, i) => (
        <path key={i} d={`M${(i * 71) % w} ${h * 0.68 + (i % 3) * 22} q14 -6 28 0 t28 0`} fill="none" stroke="#C7CCD0" strokeWidth="3" strokeLinecap="round" opacity="0.8" />
      ))}
      {/* bank */}
      <path d={`M0 ${h * 0.78} C${w * 0.2} ${h * 0.72} ${w * 0.45} ${h * 0.74} ${w * 0.6} ${h * 0.82} L${w * 0.6} ${h} L0 ${h} Z`} fill="#8B8678" stroke={C.ink} strokeWidth="3" />
      {[0.06, 0.12, 0.52].map((t) => (
        <path key={t} d={`M${w * t} ${h * 0.8} l-6 -30 M${w * t + 6} ${h * 0.8} l2 -36 M${w * t + 12} ${h * 0.8} l8 -28`} stroke="#4F5A48" strokeWidth="3" strokeLinecap="round" />
      ))}
      <Couple x={w * 0.32} y={h * 0.86} s={0.78} muted />
    </g>
    <rect x="0" y="0" width={w} height={h} rx="8" fill="none" stroke={C.ink} strokeWidth={SW} />
  </g>
);

/** Wedding blessing card (lễ hằng thuận): two rings + lotus. Top-left origin; ~260 x 200. */
export const BlessingCard: React.FC<P> = (p) => (
  <g transform={T(p)}>
    <rect x="0" y="0" width="260" height="200" rx="14" fill={C.paperCard} stroke={C.ink} strokeWidth={SW} />
    <rect x="10" y="10" width="240" height="180" rx="9" fill="none" stroke={C.gold} strokeWidth="3" strokeDasharray="8 5" />
    {/* rings */}
    <circle cx="110" cy="70" r="30" fill="none" stroke={C.ink} strokeWidth="12" />
    <circle cx="110" cy="70" r="30" fill="none" stroke={C.gold} strokeWidth="7" />
    <circle cx="150" cy="70" r="30" fill="none" stroke={C.ink} strokeWidth="12" />
    <circle cx="150" cy="70" r="30" fill="none" stroke={C.goldSoft} strokeWidth="7" />
    <path d="M136 44 a30 30 0 0 1 4 6" stroke={C.ink} strokeWidth="12" fill="none" />
    <path d="M136 44 a30 30 0 0 1 4 6" stroke={C.gold} strokeWidth="7" fill="none" />
    <path d="M150 34 l6 -12 l6 12 l-6 6 Z" fill="#E8F1F4" stroke={C.ink} strokeWidth="2.5" />
    {/* lotus */}
    <g transform="translate(130 160)">
      <path d="M-60 6 C-40 16 40 16 60 6" fill="none" stroke={C.leaf} strokeWidth="6" strokeLinecap="round" />
      <path d="M0 0 C-14 -16 -14 -40 0 -54 C14 -40 14 -16 0 0 Z" fill="#E4A398" stroke={C.ink} strokeWidth="3" />
      <path d="M-4 0 C-26 -8 -36 -28 -34 -44 C-18 -38 -8 -22 -4 0 Z" fill="#D98A7E" stroke={C.ink} strokeWidth="3" />
      <path d="M4 0 C26 -8 36 -28 34 -44 C18 -38 8 -22 4 0 Z" fill="#D98A7E" stroke={C.ink} strokeWidth="3" />
      <path d="M-6 2 C-34 4 -50 -8 -54 -20 C-36 -20 -18 -12 -6 2 Z" fill="#E4A398" stroke={C.ink} strokeWidth="3" />
      <path d="M6 2 C34 4 50 -8 54 -20 C36 -20 18 -12 6 2 Z" fill="#E4A398" stroke={C.ink} strokeWidth="3" />
    </g>
  </g>
);

/* ================================================================== */
/* SCENE 1 PROPS: hill Hà Khê, lord, legend old lady (ghost), plaque    */
/* ================================================================== */

/** Hà Khê hill with a faded (dashed) pagoda roof = "đã có chùa" (1555). Base centre; ~300 x 140. */
export const HaKheHill: React.FC<P & { readonly roof?: boolean }> = ({ roof = true, ...p }) => (
  <g transform={T(p)}>
    <path d="M-150 0 C-110 -60 -60 -96 0 -100 C60 -96 110 -60 150 0 Z" fill="#9AA98A" stroke={C.ink} strokeWidth={SW} strokeLinejoin="round" />
    <path d="M-120 -10 C-80 -50 -40 -70 10 -76" fill="none" stroke={C.leafDark} strokeWidth="3" opacity="0.6" />
    {[-90, -50, 60, 100].map((x, i) => (
      <circle key={x} cx={x} cy={-30 - (i % 2) * 14} r={14} fill={C.leaf} stroke={C.ink} strokeWidth="2.5" />
    ))}
    {roof ? (
      <g opacity="0.75">
        <path d="M-50 -108 C-36 -112 -30 -128 -20 -134 L20 -134 C30 -128 36 -112 50 -108 Z" fill={C.indigoSoft} fillOpacity="0.35" stroke={C.indigo} strokeWidth="3.5" strokeDasharray="8 5" />
        <rect x="-34" y="-108" width="68" height="20" fill="none" stroke={C.indigo} strokeWidth="3" strokeDasharray="6 5" />
      </g>
    ) : null}
  </g>
);

/** Generic lord figure (chúa) — faceless, robe + hat. Base centre; ~110 x 200. */
export const LordFigure: React.FC<P> = (p) => (
  <g transform={T(p)}>
    <ellipse cx="0" cy="3" rx="46" ry="7" fill={C.ink} opacity="0.18" />
    <path d="M-42 0 C-40 -60 -34 -110 -26 -130 L26 -130 C34 -110 40 -60 42 0 Z" fill={C.gold} stroke={C.ink} strokeWidth={SW} strokeLinejoin="round" />
    <path d="M-10 -130 L-20 0 M10 -130 L20 0" stroke={C.ink} strokeWidth="2" opacity="0.4" />
    <rect x="-30" y="-74" width="60" height="10" fill={C.terracotta} stroke={C.ink} strokeWidth="3" />
    <path d="M-26 -126 C-46 -112 -54 -90 -50 -70 L-34 -70" fill={C.gold} stroke={C.ink} strokeWidth="4" strokeLinejoin="round" />
    <circle cx="0" cy="-150" r="20" fill="#EAD9C0" stroke={C.ink} strokeWidth="4" />
    {/* hat with side wings (generic court hat) */}
    <path d="M-22 -160 C-22 -184 22 -184 22 -160 Z" fill={C.ink} />
    <rect x="-44" y="-170" width="88" height="7" rx="3" fill={C.ink} />
  </g>
);

/** Legend ghost: old lady in RED top + BLUE trousers dissolving into cloud/smoke. Base centre; ~170 x 220. */
export const LegendOldLady: React.FC<P> = (p) => (
  <g transform={T(p)}>
    <path d="M-80 -10 C-96 -30 -70 -50 -50 -40 C-50 -70 0 -76 10 -50 C30 -70 80 -60 74 -30 C100 -26 96 6 70 6 L-60 6 C-80 6 -90 0 -80 -10 Z" fill={C.paperCard} stroke={C.ink} strokeWidth="4" strokeLinejoin="round" opacity="0.92" />
    <g opacity="0.78">
      <path d="M-20 -34 L-16 -96 L16 -96 L20 -34 Z" fill={C.river} stroke={C.ink} strokeWidth="3.5" strokeDasharray="7 4" />
      <path d="M-26 -90 C-28 -130 -18 -156 0 -158 C18 -156 28 -130 26 -90 Z" fill={C.terracottaSoft} stroke={C.ink} strokeWidth="3.5" strokeDasharray="7 4" />
      <circle cx="0" cy="-174" r="17" fill="#EAD9C0" stroke={C.ink} strokeWidth="3.5" strokeDasharray="6 4" />
      <path d="M-15 -180 C-14 -196 14 -196 15 -180 C8 -186 -8 -186 -15 -180 Z" fill={C.silver} stroke={C.ink} strokeWidth="2.5" />
    </g>
    {[0, 1, 2].map((i) => (
      <path key={i} d={`M${50 + i * 16} ${-120 - i * 18} c10 -10 24 -6 22 6`} fill="none" stroke={C.silverDark} strokeWidth="4" strokeLinecap="round" opacity={0.8 - i * 0.2} />
    ))}
  </g>
);

/** Horizontal plaque (hoành phi). Top-left origin; w x 70. word1 can be struck through with replacement above. */
export const Plaque: React.FC<P & { readonly w: number; readonly word1: string; readonly word2: string; readonly strike?: string; readonly color?: string; readonly size?: number }> = ({
  w,
  word1,
  word2,
  strike,
  color = C.indigo,
  size = 32,
  ...p
}) => (
  <g transform={T(p)}>
    <rect x="0" y="0" width={w} height="70" rx="6" fill={color} stroke={C.ink} strokeWidth={SW} />
    <rect x="7" y="7" width={w - 14} height="56" rx="4" fill="none" stroke={C.goldSoft} strokeWidth="2.5" />
    <text x={w * 0.34} y={35 + size * 0.36} textAnchor="middle" fontFamily={FONT_BODY} fontWeight={900} fontSize={size} fill={C.goldSoft}>
      {word1}
    </text>
    <text x={w * 0.75} y={35 + size * 0.36} textAnchor="middle" fontFamily={FONT_BODY} fontWeight={900} fontSize={size} fill={C.goldSoft}>
      {word2}
    </text>
    {strike ? (
      <g>
        <line x1={w * 0.34 - 54} y1="50" x2={w * 0.34 + 54} y2="22" stroke={C.terracotta} strokeWidth="8" strokeLinecap="round" />
        <g transform={`rotate(-6 ${w * 0.34} -14)`}>
          <rect x={w * 0.34 - 52} y="-36" width="104" height="40" rx="6" fill={C.paperCard} stroke={C.terracotta} strokeWidth="4" />
          <text x={w * 0.34} y="-6" textAnchor="middle" fontFamily={FONT_BODY} fontWeight={900} fontSize="28" fill={C.terracotta}>
            {strike}
          </text>
        </g>
      </g>
    ) : null}
  </g>
);

/* ================================================================== */
/* SCENE 6: 7-point axis plan (river → pine garden)                     */
/* ================================================================== */

export const AXIS_POINTS: ReadonlyArray<{ n: number; label: string; sub: string }> = [
  { n: 1, label: "Bến sông · 4 trụ biểu", sub: "nghi môn ngoại, 15 bậc" },
  { n: 2, label: "Nền đình Hương Nguyện", sub: "1844 · sập 1904" },
  { n: 3, label: "Tháp Phước Duyên", sub: "7 tầng bát giác" },
  { n: 4, label: "Nhà chuông & nhà bia", sub: "chuông 1710 · bia 1715" },
  { n: 5, label: "Tam quan · lầu chuông", sub: "chuông Gia Long 1815" },
  { n: 6, label: "Điện Đại Hùng · Austin", sub: "xe DBA 599 · 1963" },
  { n: 7, label: "Vườn mộ tháp", sub: "HT. Thích Đôn Hậu" },
];

/**
 * Vertical plan of the pagoda axis, river at the BOTTOM (①) → pine garden at the TOP (⑦).
 * Top-left origin; local 440 x 900. Icons on the axis column (x≈70), labels to the right.
 */
export const AxisPlan: React.FC<P & { readonly gid: string; readonly w?: number }> = ({ gid, w = 470, ...p }) => {
  const step = 124;
  const yOf = (n: number) => 860 - (n - 1) * step - 40;
  const ax = 78;
  return (
    <g transform={T(p)}>
      <rect x="0" y="0" width={w} height="900" rx="16" fill={C.paperCard} stroke={C.ink} strokeWidth={SW} />
      <rect x="0" y="0" width={w} height="900" rx="16" fill={`url(#${gid}-halftone-lg)`} opacity="0.35" />
      {/* river band at the bottom */}
      <path d={`M4 862 L${w - 4} 862 L${w - 4} 884 Q${w - 4} 896 ${w - 16} 896 L16 896 Q4 896 4 884 Z`} fill={C.river} />
      <path d="M20 878 q12 -6 24 0 t24 0 M120 880 q12 -6 24 0 t24 0 M240 878 q12 -6 24 0 t24 0 M340 880 q12 -6 24 0 t24 0" fill="none" stroke={C.paperCard} strokeWidth="3" strokeLinecap="round" />
      {/* axis */}
      <line x1={ax} y1={yOf(7)} x2={ax} y2={862} stroke={C.indigo} strokeWidth="8" strokeLinecap="round" />
      <line x1={ax} y1={yOf(7)} x2={ax} y2={862} stroke={C.goldSoft} strokeWidth="3" strokeDasharray="10 8" />
      {AXIS_POINTS.map((pt) => {
        const y = yOf(pt.n);
        return (
          <g key={pt.n}>
            {/* mini icon */}
            <g transform={`translate(${ax} ${y})`}>
              {pt.n === 1 ? (
                <g>
                  {[-30, -10, 10, 30].map((x) => (
                    <rect key={x} x={x - 5} y="-22" width="10" height="34" fill={STONE} stroke={C.ink} strokeWidth="2.5" />
                  ))}
                </g>
              ) : null}
              {pt.n === 2 ? (
                <g>
                  <rect x="-34" y="-8" width="68" height="20" fill={STONE} stroke={C.ink} strokeWidth="3" />
                  <path d="M-30 -8 L-30 -34 L30 -34 L30 -8" fill="none" stroke={C.indigo} strokeWidth="3" strokeDasharray="5 4" />
                  <circle cx="0" cy="-44" r="8" fill="none" stroke={C.gold} strokeWidth="3" />
                </g>
              ) : null}
              {pt.n === 3 ? (
                <g>
                  {Array.from({ length: 7 }).map((_, i) => (
                    <rect key={i} x={-14 + i * 1.6} y={10 - (i + 1) * 9} width={28 - i * 3.2} height="9" fill={BRICK} stroke={C.ink} strokeWidth="1.8" />
                  ))}
                </g>
              ) : null}
              {pt.n === 4 ? (
                <g>
                  <path d="M-40 -10 l8 -14 l16 0 l8 14 l-8 14 l-16 0 Z" fill={BRONZE_LIGHT} stroke={C.ink} strokeWidth="2.5" />
                  <rect x="16" y="-22" width="26" height="28" fill={STONE} stroke={C.ink} strokeWidth="2.5" />
                  <rect x="-3" y="-28" width="6" height="40" fill={C.indigo} opacity="0.3" />
                </g>
              ) : null}
              {pt.n === 5 ? (
                <g>
                  <rect x="-26" y="-18" width="52" height="30" fill={C.paperShade} stroke={C.ink} strokeWidth="2.5" />
                  <path d="M-34 -18 L34 -18 L24 -32 L-24 -32 Z" fill={C.indigo} stroke={C.ink} strokeWidth="2.5" />
                  <path d="M-8 12 L-8 -4 A8 8 0 0 1 8 -4 L8 12 Z" fill={C.ink} />
                  <path d="M-46 -6 C-46 -16 -36 -16 -36 -6 Z" fill={C.gold} stroke={C.ink} strokeWidth="2" />
                </g>
              ) : null}
              {pt.n === 6 ? (
                <g>
                  <rect x="-34" y="-14" width="68" height="26" fill={C.paperShade} stroke={C.ink} strokeWidth="2.5" />
                  <path d="M-42 -14 L42 -14 L32 -30 L-32 -30 Z" fill={C.terracottaSoft} stroke={C.ink} strokeWidth="2.5" />
                  <rect x="18" y="2" width="22" height="10" rx="4" fill={AUSTIN_BLUE} stroke={C.ink} strokeWidth="2" />
                </g>
              ) : null}
              {pt.n === 7 ? (
                <g>
                  <path d="M-36 12 L-24 -24 L-12 12 Z M12 12 L24 -24 L36 12 Z" fill={C.leaf} stroke={C.ink} strokeWidth="2.5" />
                  <rect x="-6" y="-8" width="12" height="20" fill={C.paperShade} stroke={C.ink} strokeWidth="2" />
                  <path d="M-8 -8 L0 -20 L8 -8 Z" fill={C.indigoSoft} stroke={C.ink} strokeWidth="2" />
                </g>
              ) : null}
            </g>
            {/* number badge */}
            <circle cx={ax + 62} cy={y - 10} r="19" fill={pt.n === 3 ? C.gold : C.indigo} stroke={C.ink} strokeWidth="3.5" />
            <text x={ax + 62} y={y - 2} textAnchor="middle" fontFamily={FONT_BODY} fontWeight={900} fontSize="22" fill={pt.n === 3 ? C.ink : C.paper}>
              {pt.n}
            </text>
            <text x={ax + 90} y={y - 6} fontFamily={FONT_BODY} fontWeight={900} fontSize="22" fill={C.ink}>
              {pt.label}
            </text>
            <text x={ax + 90} y={y + 21} fontFamily={FONT_BODY} fontWeight={700} fontSize="18" fill={C.indigoSoft}>
              {pt.sub}
            </text>
          </g>
        );
      })}
      <text x={w - 20} y="36" textAnchor="end" fontFamily={FONT_BODY} fontWeight={900} fontSize="18" fill={C.terracotta}>
        ↑ vào trong
      </text>
    </g>
  );
};

/** Small Tết drum (trống hội) for the ep05 teaser. Centre; ~120 x 110. */
export const FestivalDrum: React.FC<P> = (p) => (
  <g transform={T(p)}>
    <ellipse cx="0" cy="-30" rx="54" ry="16" fill={C.goldSoft} stroke={C.ink} strokeWidth="4" />
    <path d="M-54 -30 L-50 30 C-40 44 40 44 50 30 L54 -30 C44 -14 -44 -14 -54 -30 Z" fill={C.terracotta} stroke={C.ink} strokeWidth="4" strokeLinejoin="round" />
    {[-36, -12, 12, 36].map((x) => (
      <circle key={x} cx={x} cy={x === -36 || x === 36 ? -10 : -6} r="3" fill={C.gold} stroke={C.ink} strokeWidth="1.5" />
    ))}
    <line x1="40" y1="-62" x2="70" y2="-92" stroke={WOOD} strokeWidth="7" strokeLinecap="round" />
    <line x1="-40" y1="-62" x2="-70" y2="-92" stroke={WOOD} strokeWidth="7" strokeLinecap="round" />
  </g>
);

/** Temple yard / hill terrace on Hà Khê (stone pavement + grass lip + retaining wall). Spans x0..x1 at y (top) with height h. */
export const TempleYard: React.FC<{ readonly y: number; readonly h?: number; readonly x0?: number; readonly x1?: number; readonly gid: string }> = ({ y, h = 56, x0 = 0, x1 = 984, gid }) => (
  <g>
    <rect x={x0} y={y} width={x1 - x0} height={h} fill={C.paperShade} stroke={C.ink} strokeWidth={SW} />
    <rect x={x0} y={y} width={x1 - x0} height={h} fill={`url(#${gid}-hatch)`} opacity="0.35" />
    {Array.from({ length: Math.ceil((x1 - x0) / 64) }).map((_, i) => (
      <line key={i} x1={x0 + i * 64 + (i % 2) * 20} y1={y + h * 0.45} x2={x0 + i * 64 + (i % 2) * 20} y2={y + h} stroke={C.ink} strokeWidth="2" opacity="0.35" />
    ))}
    <line x1={x0} y1={y + h * 0.45} x2={x1} y2={y + h * 0.45} stroke={C.ink} strokeWidth="2" opacity="0.35" />
    <path d={`M${x0} ${y + 4} L${x1} ${y + 4} L${x1} ${y - 10} L${x0} ${y - 10} Z`} fill={C.leaf} stroke={C.ink} strokeWidth="3.5" />
  </g>
);
