import React from "react";
import { PaperDefs } from "./Paper";
import { C, STROKE } from "./tokens";

/**
 * VISUAL LAYERS 1 (background) + 2 (midground) in PANEL coordinates (984 x 1280).
 * Compose freely: <Backdrop/> gives sky + Hue skyline + river + embankments in one go,
 * or use the exported pieces (Cloud, HueSkyline, RiverWater, Embankment, PhuongTree,
 * StreetLamp, Sampan) inside your own <svg>.
 */
export type BackdropVariant = "day" | "dusk" | "night" | "storm" | "sepia";

export const SKY: Record<BackdropVariant, [string, string]> = {
  day: ["#DCE8EA", "#F3EEE2"],
  dusk: ["#C9B6C9", "#F2D3A6"],
  night: ["#2B2D42", "#4A4D6B"],
  storm: ["#6F7480", "#B9B5AA"],
  sepia: ["#E3D3B4", "#F3E9D6"],
};

export const WATER: Record<BackdropVariant, [string, string]> = {
  day: [C.riverLight, C.river],
  dusk: ["#9AA9B3", C.river],
  night: ["#3A5560", C.riverDark],
  storm: ["#6E8288", "#3F5459"],
  sepia: ["#B9B09A", "#8C8571"],
};

/** Hand-drawn cumulus cloud (ink outline + paper fill + halftone belly). */
export const Cloud: React.FC<{ readonly x: number; readonly y: number; readonly s?: number; readonly fill?: string; readonly hid?: string }> = ({
  x,
  y,
  s = 1,
  fill = C.paperCard,
  hid,
}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path
      d="M10 62 C-6 60 -4 34 18 36 C16 14 46 6 58 24 C66 4 100 2 108 26 C128 18 150 32 142 52 C160 56 158 78 136 78 L22 78 C8 78 2 66 10 62 Z"
      fill={fill}
      stroke={C.ink}
      strokeWidth={STROKE.mid}
      strokeLinejoin="round"
    />
    {hid ? <path d="M22 78 L136 78 C150 76 154 64 146 60 C120 70 60 72 14 66 C10 72 14 78 22 78 Z" fill={`url(#${hid}-halftone)`} /> : null}
    <path d="M40 40 C46 34 54 34 58 38" fill="none" stroke={C.ink} strokeWidth="2.5" strokeLinecap="round" opacity="0.6" />
  </g>
);

/** Faded Hue horizon: Ngu Binh hill, distant Truong Son ridge, Ky Dai flag tower, low roofs, trees (Thien Mu excluded by default per Law 5). */
export const HueSkyline: React.FC<{ readonly y: number; readonly variant?: BackdropVariant; readonly opacity?: number; readonly includeThienMu?: boolean }> = ({
  y,
  variant = "day",
  opacity = 0.55,
  includeThienMu = false,
}) => {
  const far = variant === "night" ? "#3E4160" : "#9FA9B8";
  const near = variant === "night" ? "#34364F" : "#7D8798";
  return (
    <g opacity={opacity}>
      {/* distant ridge */}
      <path
        d={`M0 ${y - 40} C80 ${y - 90} 150 ${y - 70} 220 ${y - 100} C300 ${y - 140} 360 ${y - 80} 430 ${y - 95} C520 ${y - 115} 600 ${y - 60} 700 ${y - 85} C800 ${y - 110} 900 ${y - 70} 984 ${y - 90} L984 ${y} L0 ${y} Z`}
        fill={far}
        stroke={C.ink}
        strokeWidth="2"
        strokeOpacity="0.35"
      />
      {/* Ngu Binh — the flat-topped "screen" hill */}
      <path
        d={`M560 ${y} C600 ${y - 60} 640 ${y - 92} 690 ${y - 96} L760 ${y - 96} C810 ${y - 92} 850 ${y - 50} 880 ${y} Z`}
        fill={near}
        stroke={C.ink}
        strokeWidth="2.5"
        strokeOpacity="0.5"
      />
      {/* Ky Dai flag tower */}
      <g transform={`translate(120 ${y})`}>
        <path d="M-40 0 L-34 -26 L34 -26 L40 0 Z" fill={near} stroke={C.ink} strokeWidth="2" strokeOpacity="0.5" />
        <path d="M-26 -26 L-22 -44 L22 -44 L26 -26 Z" fill={near} stroke={C.ink} strokeWidth="2" strokeOpacity="0.5" />
        <line x1="0" y1="-44" x2="0" y2="-120" stroke={C.ink} strokeWidth="3" strokeOpacity="0.6" />
        <path d="M0 -118 L34 -110 L0 -100 Z" fill={C.terracottaSoft} opacity="0.8" />
      </g>
      {/* Thien Mu (Phuoc Duyen) — ONLY when explicitly requested (Law 5) */}
      {includeThienMu ? (
        <g transform={`translate(330 ${y})`}>
          {Array.from({ length: 7 }).map((_, i) => {
            const w = 30 - i * 3;
            const h = 15 - i * 0.6;
            const base = -i * 15.5;
            return (
              <g key={i}>
                <rect x={-w / 2} y={base - h} width={w} height={h} fill={near} stroke={C.ink} strokeWidth="1.6" strokeOpacity="0.55" />
                <path d={`M${-w / 2 - 6} ${base - h} L${w / 2 + 6} ${base - h} L${w / 2} ${base - h - 3} L${-w / 2} ${base - h - 3} Z`} fill={far} stroke={C.ink} strokeWidth="1.2" strokeOpacity="0.55" />
              </g>
            );
          })}
          <line x1="0" y1={-112} x2="0" y2={-128} stroke={C.ink} strokeWidth="2.5" strokeOpacity="0.6" />
        </g>
      ) : null}
      {/* tree line */}
      {Array.from({ length: 18 }).map((_, i) => {
        const tx = 10 + i * 56 + (i % 3) * 9;
        const r = 14 + (i % 4) * 4;
        return <circle key={i} cx={tx} cy={y - r * 0.55} r={r} fill={variant === "night" ? "#2F3A3A" : "#8C9A82"} stroke={C.ink} strokeWidth="1.5" strokeOpacity="0.4" />;
      })}
    </g>
  );
};

/** River body from `top` to `bottom` with perspective wave strokes + reflections. */
export const RiverWater: React.FC<{
  readonly top: number;
  readonly bottom?: number;
  readonly variant?: BackdropVariant;
  readonly gid: string;
  readonly reflections?: ReadonlyArray<{ x: number; w: number; color?: string }>;
}> = ({ top, bottom = 1280, variant = "day", gid, reflections = [] }) => {
  const [a, b] = WATER[variant];
  const rows = 9;
  return (
    <g>
      <defs>
        <linearGradient id={`${gid}-water`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={a} />
          <stop offset="1" stopColor={b} />
        </linearGradient>
      </defs>
      <rect x="0" y={top} width="984" height={bottom - top} fill={`url(#${gid}-water)`} />
      <rect x="0" y={top} width="984" height={bottom - top} fill={`url(#${gid}-halftone)`} opacity="0.55" />
      {/* bank line */}
      <line x1="0" y1={top} x2="984" y2={top} stroke={C.ink} strokeWidth={STROKE.mid} />
      {reflections.map((r, i) => (
        <g key={i} opacity="0.45">
          {Array.from({ length: 6 }).map((_, k) => (
            <line
              key={k}
              x1={r.x - r.w / 2 + k * 6}
              x2={r.x + r.w / 2 - k * 6}
              y1={top + 18 + k * 16}
              y2={top + 18 + k * 16}
              stroke={r.color ?? C.silverLight}
              strokeWidth={6 - k * 0.7}
              strokeLinecap="round"
              strokeDasharray={`${18 - k * 2} ${8 + k * 3}`}
            />
          ))}
        </g>
      ))}
      {Array.from({ length: rows }).map((_, r) => {
        const t = r / (rows - 1);
        const yy = top + 22 + t * t * (bottom - top - 40);
        const len = 22 + t * 46;
        const gap = 70 + t * 90;
        const count = Math.ceil(984 / gap) + 1;
        return (
          <g key={r}>
            {Array.from({ length: count }).map((__, k) => {
              const xx = ((k * gap + r * 37) % (984 + gap)) - gap / 2;
              return (
                <path
                  key={k}
                  d={`M${xx} ${yy} q${len / 4} ${-5 - t * 4} ${len / 2} 0 t${len / 2} 0`}
                  fill="none"
                  stroke={variant === "night" ? "#9FB6BD" : C.paperCard}
                  strokeWidth={2 + t * 2.5}
                  strokeLinecap="round"
                  opacity={0.75}
                />
              );
            })}
          </g>
        );
      })}
    </g>
  );
};

/** Flame tree (phượng vĩ) with red blossom dots. */
export const PhuongTree: React.FC<{ readonly x: number; readonly y: number; readonly s?: number; readonly flip?: boolean }> = ({ x, y, s = 1, flip = false }) => (
  <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
    <path d="M-8 0 C-6 -40 -10 -70 -2 -110 L8 -110 C6 -70 10 -40 12 0 Z" fill="#6B4A36" stroke={C.ink} strokeWidth={STROKE.mid} strokeLinejoin="round" />
    <path d="M2 -95 C20 -110 40 -112 58 -120" fill="none" stroke={C.ink} strokeWidth="6" strokeLinecap="round" />
    <path d="M0 -90 C-20 -104 -36 -110 -60 -112" fill="none" stroke={C.ink} strokeWidth="6" strokeLinecap="round" />
    <path
      d="M-110 -118 C-120 -150 -80 -176 -50 -166 C-36 -196 10 -200 26 -176 C52 -196 104 -180 100 -150 C128 -144 124 -108 96 -106 C80 -92 40 -96 30 -104 C10 -92 -30 -94 -44 -104 C-70 -94 -112 -98 -110 -118 Z"
      fill={C.leaf}
      stroke={C.ink}
      strokeWidth={STROKE.mid}
      strokeLinejoin="round"
    />
    <path d="M-100 -116 C-60 -108 40 -110 92 -114 C96 -104 70 -100 40 -104 C10 -96 -40 -98 -100 -116 Z" fill={C.leafDark} opacity="0.7" />
    {[
      [-84, -134], [-62, -150], [-40, -128], [-20, -160], [4, -140], [20, -172], [36, -132], [58, -156], [78, -136], [92, -122], [-6, -118], [-70, -118], [48, -116], [-30, -176], [70, -170],
    ].map(([cx, cy], i) => (
      <circle key={i} cx={cx} cy={cy} r={6 + (i % 3)} fill={C.phuong} stroke={C.ink} strokeWidth="2" />
    ))}
  </g>
);

/** Hue riverside lamp post (lantern head). */
export const StreetLamp: React.FC<{ readonly x: number; readonly y: number; readonly s?: number; readonly lit?: boolean }> = ({ x, y, s = 1, lit = false }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {lit ? <circle cx="0" cy="-128" r="34" fill={C.goldSoft} opacity="0.45" /> : null}
    <rect x="-9" y="-12" width="18" height="12" fill={C.indigo} stroke={C.ink} strokeWidth="3" />
    <rect x="-4" y="-112" width="8" height="100" fill={C.indigo} stroke={C.ink} strokeWidth="3" />
    <path d="M-16 -112 L16 -112 L12 -140 L-12 -140 Z" fill={lit ? C.goldSoft : C.paperCard} stroke={C.ink} strokeWidth="3.5" strokeLinejoin="round" />
    <path d="M-20 -140 L20 -140 L0 -156 Z" fill={C.indigo} stroke={C.ink} strokeWidth="3.5" strokeLinejoin="round" />
  </g>
);

/** Sampan (thuyền nan) with bamboo canopy (mui) and a rower. */
export const Sampan: React.FC<{ readonly x: number; readonly y: number; readonly s?: number; readonly flip?: boolean }> = ({ x, y, s = 1, flip = false }) => (
  <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
    <path d="M-120 -10 C-90 18 90 18 130 -16 L110 4 C60 26 -70 26 -104 6 Z" fill="#6B4A36" stroke={C.ink} strokeWidth={STROKE.mid} strokeLinejoin="round" />
    <path d="M-120 -10 C-60 4 60 4 130 -16" fill="none" stroke={C.ink} strokeWidth="3" />
    {/* bamboo canopy */}
    <path d="M-60 -6 C-56 -56 34 -56 40 -6 Z" fill="#B58A55" stroke={C.ink} strokeWidth={STROKE.mid} strokeLinejoin="round" />
    {[-44, -28, -12, 4, 20].map((xx) => (
      <path key={xx} d={`M${xx} -6 C${xx + 2} -30 ${xx + 4} -42 ${xx + 6} -46`} fill="none" stroke={C.ink} strokeWidth="2" opacity="0.6" />
    ))}
    {/* rower with non la */}
    <line x1="86" y1="-8" x2="86" y2="-44" stroke={C.ink} strokeWidth="9" strokeLinecap="round" />
    <path d="M66 -44 L86 -64 L106 -44 Z" fill={C.goldSoft} stroke={C.ink} strokeWidth="3.5" strokeLinejoin="round" />
    <line x1="96" y1="-30" x2="150" y2="24" stroke={C.ink} strokeWidth="4" strokeLinecap="round" />
    <path d="M60 22 C80 18 100 26 120 22" fill="none" stroke={C.paperCard} strokeWidth="3" strokeLinecap="round" opacity="0.8" />
  </g>
);

/** Stone embankment wedge at the bottom-left or bottom-right corner with grass lip. */
export const Embankment: React.FC<{
  readonly side: "left" | "right";
  readonly top: number;
  readonly width?: number;
  readonly gid: string;
}> = ({ side, top, width = 300, gid }) => {
  const x0 = side === "left" ? 0 : 984;
  const dir = side === "left" ? 1 : -1;
  const xTop = x0 + dir * width;
  const xBot = x0 + dir * (width + 90);
  const blocks: React.ReactNode[] = [];
  for (let r = 0; r < 7; r++) {
    const yy = top + 34 + r * 30;
    const off = (r % 2) * 26;
    for (let k = 0; k < 9; k++) {
      const bx = x0 + dir * (off + k * 52);
      blocks.push(<line key={`${r}-${k}`} x1={bx} y1={yy} x2={bx} y2={yy + 30} stroke={C.ink} strokeWidth="2" opacity="0.35" />);
    }
    blocks.push(<line key={`h${r}`} x1={x0} y1={yy} x2={x0 + dir * (width + 20 + r * 12)} y2={yy} stroke={C.ink} strokeWidth="2" opacity="0.35" />);
  }
  return (
    <g>
      <defs>
        <clipPath id={`${gid}-emb-${side}`}>
          <path d={`M${x0} ${top} L${xTop} ${top} L${xBot} 1280 L${x0} 1280 Z`} />
        </clipPath>
      </defs>
      <path d={`M${x0} ${top} L${xTop} ${top} L${xBot} 1280 L${x0} 1280 Z`} fill="#BBAE98" stroke={C.ink} strokeWidth={STROKE.main} strokeLinejoin="round" />
      <g clipPath={`url(#${gid}-emb-${side})`}>
        {blocks}
        <rect x={Math.min(x0, xBot)} y={top} width={width + 90} height={1280 - top} fill={`url(#${gid}-hatch)`} opacity="0.35" />
      </g>
      {/* grass lip */}
      <path
        d={`M${x0} ${top + 4} L${xTop} ${top + 4} L${xTop + dir * 8} ${top - 18} L${x0} ${top - 18} Z`}
        fill={C.leaf}
        stroke={C.ink}
        strokeWidth={STROKE.mid}
        strokeLinejoin="round"
      />
    </g>
  );
};

export type BackdropProps = {
  readonly gid: string; // unique id prefix per scene (avoids SVG id clashes)
  readonly variant?: BackdropVariant;
  readonly horizon?: number;
  readonly skyline?: boolean;
  readonly river?: boolean;
  readonly embankments?: "both" | "left" | "right" | "none";
  readonly trees?: boolean;
  readonly lamps?: boolean;
  readonly boat?: boolean | { x: number; y: number; s?: number; flip?: boolean };
  readonly clouds?: ReadonlyArray<{ x: number; y: number; s?: number }>;
  readonly reflections?: ReadonlyArray<{ x: number; w: number; color?: string }>;
};

/** Sky + skyline + river. Detached foreground embankments default off per Law 1. */
export const Backdrop: React.FC<BackdropProps> = ({
  gid,
  variant = "day",
  horizon = 760,
  skyline = true,
  river = true,
  embankments = "none",
  trees = false,
  lamps = false,
  boat = true,
  clouds = [],
  reflections = [],
}) => {
  const [s0, s1] = SKY[variant];
  const embTop = 1110;
  const boatCfg = typeof boat === "object" ? boat : { x: 620, y: 1060, s: 0.9, flip: false };
  return (
    <svg width={984} height={1280} viewBox="0 0 984 1280" style={{ position: "absolute", left: 0, top: 0 }}>
      <PaperDefs id={gid} />
      <defs>
        <linearGradient id={`${gid}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={s0} />
          <stop offset="1" stopColor={s1} />
        </linearGradient>
      </defs>
      <rect width="984" height="1280" fill={`url(#${gid}-sky)`} />
      <rect width="984" height="1280" fill="#000" filter={`url(#${gid}-grain)`} />
      <rect width="984" height={horizon} fill={`url(#${gid}-halftone-lg)`} opacity="0.5" />
      {variant === "storm" ? (
        <g opacity="0.5">
          {Array.from({ length: 26 }).map((_, i) => (
            <line key={i} x1={i * 40} y1={0} x2={i * 40 - 120} y2={horizon} stroke={C.indigo} strokeWidth="3" strokeDasharray="30 22" />
          ))}
        </g>
      ) : null}
      {clouds.map((c, i) => (
        <Cloud key={i} x={c.x} y={c.y} s={c.s} hid={gid} fill={variant === "night" ? "#5A5D7A" : variant === "storm" ? "#8E929C" : C.paperCard} />
      ))}
      {skyline ? <HueSkyline y={horizon} variant={variant} /> : null}
      {river ? <RiverWater top={horizon} variant={variant} gid={gid} reflections={reflections} /> : (
        <rect x="0" y={horizon} width="984" height={1280 - horizon} fill={C.paperShade} stroke={C.ink} strokeWidth={STROKE.mid} />
      )}
      {river && boat ? <Sampan x={boatCfg.x} y={boatCfg.y} s={boatCfg.s} flip={boatCfg.flip} /> : null}
      {embankments === "both" || embankments === "left" ? <Embankment side="left" top={embTop} width={250} gid={gid} /> : null}
      {embankments === "both" || embankments === "right" ? <Embankment side="right" top={embTop} width={250} gid={gid} /> : null}
      {trees && (embankments === "both" || embankments === "left") ? <PhuongTree x={120} y={embTop - 10} s={0.95} /> : null}
      {trees && (embankments === "both" || embankments === "right") ? <PhuongTree x={880} y={embTop - 10} s={0.85} flip /> : null}
      {lamps && (embankments === "both" || embankments === "left") ? <StreetLamp x={232} y={embTop - 12} s={0.8} lit={variant === "night" || variant === "dusk"} /> : null}
      {lamps && (embankments === "both" || embankments === "right") ? <StreetLamp x={760} y={embTop - 12} s={0.8} lit={variant === "night" || variant === "dusk"} /> : null}
    </svg>
  );
};
