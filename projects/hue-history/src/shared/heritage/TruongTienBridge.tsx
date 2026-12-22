import React from "react";
import { C, FONT_BODY, STROKE } from "../tokens";

/**
 * Cầu Trường Tiền — side elevation, comic/toon 2D.
 * LOCKED FACTS: 6 spans (nhịp) × 2 arch trusses each = 12 "vài/vày" (front truss + back truss drawn),
 * comb-like ("vành lược") curved top chord with verticals AND diagonal bracing, 5 river piers + 2 abutments.
 * Span numbering 1..6 runs left → right; by series convention the SOUTH bank (Lê Lợi) is on the LEFT,
 * so the NORTH half (Kinh thành / Đông Ba side) is spans 4–6 on the RIGHT.
 *
 * Law 1 invariant: left & right approach decks and masonry abutments extend across x=-24..1224
 * so the bridge spans 100% of stage width with >= 4px overlap onto abutment bearings.
 */
export type BridgePaint = "silver" | "grey" | "lamxam" | "rust";

const PAINT: Record<BridgePaint, { main: string; light: string; dark: string }> = {
  silver: { main: C.silver, light: "#E4E8EC", dark: C.silverDark },
  grey: { main: "#8D9196", light: "#B3B6BA", dark: "#5E6267" },
  lamxam: { main: C.lamXam, light: "#97A6B6", dark: "#4B5A6B" },
  rust: { main: "#8E5B3E", light: "#B07B58", dark: "#5E3A27" },
};

export type TruongTienBridgeProps = {
  readonly width: number;
  readonly paint?: BridgePaint;
  readonly missingSpans?: readonly number[]; // 1-based: not drawn (gap)
  readonly collapsedSpans?: readonly number[]; // 1-based: drawn falling into water
  readonly highlightSpans?: readonly number[]; // 1-based: red dashed outline
  readonly crackSpans?: ReadonlyArray<{ span: number; label?: string }>;
  readonly balconies?: boolean; // 10 bao lơn (5 visible on the near side)
  readonly walkways?: boolean; // 1939 outside walkways + railing
  readonly scaffold?: readonly number[]; // spans with scaffolding
  readonly numbers?: boolean; // span/pier numbers
  readonly bankLabels?: boolean; // "BỜ NAM" / "BỜ BẮC"
  readonly lights?: boolean;
  readonly flatDeckSpans?: readonly number[]; // temporary flat (no arch) replacement spans
  /** Connects abutments to full-width shore approaches (default true per Law 1). */
  readonly fullWidth?: boolean;
  /** Draws stone masonry abutments & approach banks (default true per Law 1). */
  readonly showAbutments?: boolean;
  /** Adds tall pier reflections + full shore banks for stage scenes (viewBox height 445 vs 330 compact). */
  readonly extendedBanks?: boolean;
  /** Optional proportional bank street lamps & foliage at abutment roads (Law 1 scale: lamp ~0.42x arch rise). */
  readonly shoreDetails?: boolean;
  /** Taller hero bridge proportions (bold H=82 comb trusses, tall piers & reflections so hero band >= 360px / 28% stage). */
  readonly tall?: boolean;
  readonly id: string;
};

const X0 = 60;
const L = 180;
const DECK = 200;
const BASE_H = 52;
const PANELS = 10;

const archYAt = (t: number, h: number) => DECK - h * Math.pow(Math.sin(Math.PI * t), 0.72);

const archPathWithH = (x: number, h: number, dx = 0, dy = 0) => {
  const pts: string[] = [];
  for (let i = 0; i <= 40; i++) {
    const t = i / 40;
    pts.push(`${(x + t * L + dx).toFixed(1)} ${(archYAt(t, h) + dy).toFixed(1)}`);
  }
  return `M${pts.join(" L")}`;
};

const Truss: React.FC<{ readonly x: number; readonly back?: boolean; readonly paint: BridgePaint; readonly archH: number }> = ({ x, back = false, paint, archH }) => {
  const p = PAINT[paint];
  const dx = back ? 9 : 0;
  const dy = back ? -7 : 0;
  const stroke = back ? C.indigoSoft : C.ink;
  const lw = back ? 2.2 : 3;
  const members: React.ReactNode[] = [];
  for (let i = 1; i < PANELS; i++) {
    const t = i / PANELS;
    const px = x + t * L + dx;
    const top = archYAt(t, archH) + dy;
    members.push(<line key={`v${i}`} x1={px} y1={DECK + dy} x2={px} y2={top} stroke={back ? p.dark : p.main} strokeWidth={back ? 3 : 4.5} />);
    members.push(<line key={`vo${i}`} x1={px} y1={DECK + dy} x2={px} y2={top} stroke={stroke} strokeWidth={lw * 0.45} opacity="0.7" />);
  }
  for (let i = 0; i < PANELS; i++) {
    const t0 = i / PANELS;
    const t1 = (i + 1) / PANELS;
    const left = i < PANELS / 2;
    const xa = x + (left ? t0 : t1) * L + dx;
    const xb = x + (left ? t1 : t0) * L + dx;
    const ya = archYAt(left ? t0 : t1, archH) + dy;
    members.push(<line key={`d${i}`} x1={xa} y1={ya} x2={xb} y2={DECK + dy} stroke={back ? p.dark : p.main} strokeWidth={back ? 2.4 : 3.4} />);
    members.push(<line key={`do${i}`} x1={xa} y1={ya} x2={xb} y2={DECK + dy} stroke={stroke} strokeWidth={lw * 0.4} opacity="0.65" />);
  }
  return (
    <g opacity={back ? 0.9 : 1}>
      {members}
      <path d={archPathWithH(x, archH, dx, dy)} fill="none" stroke={stroke} strokeWidth={back ? 10 : 14} strokeLinecap="round" />
      <path d={archPathWithH(x, archH, dx, dy)} fill="none" stroke={back ? p.dark : p.main} strokeWidth={back ? 5.5 : 8.5} strokeLinecap="round" />
      {!back ? <path d={archPathWithH(x, archH, 0, -2)} fill="none" stroke={p.light} strokeWidth="2.5" strokeLinecap="round" opacity="0.9" /> : null}
      {!back
        ? Array.from({ length: 19 }).map((_, i) => {
            const t = (i + 0.5) / 19;
            return <circle key={i} cx={x + t * L} cy={archYAt(t, archH) + 1} r="1.3" fill={C.ink} opacity="0.55" />;
          })
        : null}
    </g>
  );
};

const Pier: React.FC<{ readonly x: number; readonly abutment?: boolean; readonly balcony?: boolean; readonly botY?: number; readonly waterY: number }> = ({
  x,
  abutment = false,
  balcony = false,
  botY = 322,
  waterY,
}) => {
  const wTop = abutment ? 50 : 30;
  const wBot = abutment ? 60 : 40;
  const courses = Math.max(5, Math.floor((botY - (DECK + 34)) / 22));
  return (
    <g>
      <path d={`M${x - wTop / 2} ${DECK + 14} L${x + wTop / 2} ${DECK + 14} L${x + wBot / 2} ${botY} L${x - wBot / 2} ${botY} Z`} fill="#C9BBA6" stroke={C.ink} strokeWidth={STROKE.mid} strokeLinejoin="round" />
      <path d={`M${x + 2} ${DECK + 14} L${x + wTop / 2} ${DECK + 14} L${x + wBot / 2} ${botY} L${x + 4} ${botY} Z`} fill="#A8987F" />
      {Array.from({ length: courses }).map((_, i) => {
        const y = DECK + 34 + i * 22;
        return <line key={y} x1={x - wTop / 2 - i * 0.6} y1={y} x2={x + wTop / 2 + i * 0.6} y2={y} stroke={C.ink} strokeWidth="1.8" opacity="0.45" />;
      })}
      {/* water ripple collar at waterY */}
      <path d={`M${x - wBot / 2 - 4} ${waterY + 2} q10 -4 20 0 t20 0`} fill="none" stroke={C.paperCard} strokeWidth="3.2" strokeLinecap="round" opacity="0.85" />
      <rect x={x - wTop / 2 - 6} y={DECK + 12} width={wTop + 12} height={9} fill="#DCD0BC" stroke={C.ink} strokeWidth="3" />
      {balcony ? (
        <g>
          <path d={`M${x - 34} ${DECK - 2} L${x + 34} ${DECK - 2} L${x + 24} ${DECK + 16} L${x - 24} ${DECK + 16} Z`} fill={C.paperCard} stroke={C.ink} strokeWidth="3.5" strokeLinejoin="round" />
          <path d={`M${x - 34} ${DECK - 2} L${x - 34} ${DECK - 20} L${x + 34} ${DECK - 20} L${x + 34} ${DECK - 2}`} fill="none" stroke={C.ink} strokeWidth="3" />
          {[-24, -12, 0, 12, 24].map((o) => (
            <line key={o} x1={x + o} y1={DECK - 20} x2={x + o} y2={DECK - 2} stroke={C.ink} strokeWidth="2" />
          ))}
        </g>
      ) : null}
    </g>
  );
};

/** Approach road + solid masonry embankment extending off-stage (Law 1: x<=0 and x>=1200). */
const ShoreAbutment: React.FC<{
  readonly side: "left" | "right";
  readonly paint: BridgePaint;
  readonly botY: number;
  readonly walkways: boolean;
  readonly lights: boolean;
  readonly details: boolean;
  readonly archH: number;
}> = ({ side, paint, botY, walkways, lights, details, archH }) => {
  const isLeft = side === "left";
  const p = PAINT[paint];
  const rx0 = isLeft ? -30 : X0 + 6 * L - 6;
  const rx1 = isLeft ? X0 + 6 : 1230;
  const wallX = isLeft ? X0 : X0 + 6 * L;
  const outerX = isLeft ? -30 : 1230;
  const dir = isLeft ? 1 : -1;
  const lampX = isLeft ? 28 : 1172;
  const treeX = isLeft ? 8 : 1192;
  // Lamp height calibrated to 0.42x arch rise (Law 1 scale invariance)
  const lampH = Math.round(archH * 0.42);

  return (
    <g>
      <path
        d={`M${outerX} ${DECK + 14} L${wallX - dir * 8} ${DECK + 14} L${wallX - dir * 2} ${botY} L${outerX} ${botY} Z`}
        fill="#BBAE98"
        stroke={C.ink}
        strokeWidth={STROKE.mid}
        strokeLinejoin="round"
      />
      {[1, 2, 3, 4, 5, 6].map((r) => (
        <line
          key={r}
          x1={Math.min(outerX, wallX - dir * 6)}
          y1={DECK + 14 + r * 28}
          x2={Math.max(outerX, wallX - dir * 6)}
          y2={DECK + 14 + r * 28}
          stroke={C.ink}
          strokeWidth="1.8"
          opacity="0.32"
        />
      ))}
      <rect x={Math.min(outerX, wallX - dir * 24)} y={DECK - 8} width={Math.abs(wallX - outerX - dir * 24)} height={10} fill={C.leaf} stroke={C.ink} strokeWidth="2.5" />
      {details ? (
        <g>
          <g transform={`translate(${treeX} ${DECK - 8})`}>
            <rect x="-4" y="-22" width="8" height="22" fill="#6B4A36" stroke={C.ink} strokeWidth="2" />
            <circle cx="0" cy="-32" r="19" fill={C.leaf} stroke={C.ink} strokeWidth="2.5" />
            <circle cx="-6" cy="-35" r="3" fill={C.phuong} />
            <circle cx="5" cy="-30" r="3.5" fill={C.phuong} />
            <circle cx="1" cy="-40" r="3" fill={C.phuong} />
          </g>
          <g transform={`translate(${lampX} ${DECK - 2})`}>
            {lights ? <circle cx="0" cy={-lampH} r="9" fill={C.goldSoft} opacity="0.55" /> : null}
            <line x1="0" y1="0" x2="0" y2={-lampH + 4} stroke={C.indigo} strokeWidth="3.5" />
            <rect x="-4" y={-lampH - 3} width="8" height="7" fill={lights ? C.goldSoft : C.paperCard} stroke={C.ink} strokeWidth="2" />
          </g>
        </g>
      ) : null}
      <rect x={rx0} y={DECK} width={rx1 - rx0} height={14} fill={p.dark} stroke={C.ink} strokeWidth={STROKE.mid} />
      {walkways ? (
        <g>
          <line x1={rx0} y1={DECK - 10} x2={rx1} y2={DECK - 10} stroke={C.ink} strokeWidth="3" />
          {Array.from({ length: 8 }).map((_, k) => (
            <line key={k} x1={rx0 + 8 + k * 10} y1={DECK - 10} x2={rx0 + 8 + k * 10} y2={DECK} stroke={C.ink} strokeWidth="1.6" opacity="0.8" />
          ))}
        </g>
      ) : null}
    </g>
  );
};

export const TruongTienBridge: React.FC<TruongTienBridgeProps> = ({
  width,
  paint = "silver",
  missingSpans = [],
  collapsedSpans = [],
  highlightSpans = [],
  crackSpans = [],
  balconies = true,
  walkways = true,
  scaffold = [],
  numbers = false,
  bankLabels = false,
  lights = false,
  flatDeckSpans = [],
  fullWidth = true,
  showAbutments = true,
  extendedBanks = true,
  shoreDetails = true,
  tall = false,
  id,
}) => {
  const p = PAINT[paint];
  const archH = tall ? 92 : BASE_H;
  const waterY = tall ? 310 : 262;
  const vbH = tall ? 590 : extendedBanks ? 445 : 330;
  const botY = tall ? 570 : extendedBanks ? 430 : 322;
  const height = (width / 1200) * vbH;
  const spanX = (n: number) => X0 + (n - 1) * L;
  const intact = (n: number) => !missingSpans.includes(n) && !collapsedSpans.includes(n);

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 1200 ${vbH}`}
      style={{ overflow: fullWidth ? "visible" : "hidden" }}
      data-bridge-id={id}
      data-left-abutment={fullWidth && showAbutments ? -30 : X0 - 25}
      data-right-abutment-end={fullWidth && showAbutments ? 1230 : X0 + 6 * L + 25}
    >
      <defs>
        <pattern id={`${id}-ht`} width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(30)">
          <circle cx="3.5" cy="3.5" r="1.3" fill={C.ink} opacity="0.25" />
        </pattern>
        <linearGradient id={`${id}-submerge`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={C.riverDark} stopOpacity="0" />
          <stop offset="0.55" stopColor={C.riverDark} stopOpacity="0.35" />
          <stop offset="1" stopColor={C.river} stopOpacity="0.92" />
        </linearGradient>
      </defs>

      {extendedBanks ? (
        <g opacity="0.3">
          {[1, 2, 3, 4, 5, 6].filter(intact).map((n) => (
            <path
              key={`ref${n}`}
              d={`M${spanX(n) + 18} ${waterY + 20} Q${spanX(n) + L / 2} ${waterY + 62} ${spanX(n) + L - 18} ${waterY + 20}`}
              fill="none"
              stroke={p.light}
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray="16 10"
            />
          ))}
        </g>
      ) : null}

      {fullWidth && showAbutments ? (
        <>
          <ShoreAbutment side="left" paint={paint} botY={botY} walkways={walkways} lights={lights} details={shoreDetails} archH={archH} />
          <ShoreAbutment side="right" paint={paint} botY={botY} walkways={walkways} lights={lights} details={shoreDetails} archH={archH} />
        </>
      ) : null}

      {[1, 2, 3, 4, 5, 6].filter((n) => intact(n) && !flatDeckSpans.includes(n)).map((n) => (
        <Truss key={`b${n}`} x={spanX(n)} back paint={paint} archH={archH} />
      ))}
      {[1, 2, 3, 4, 5, 6].filter(intact).map((n) => (
        <g key={`deck${n}`}>
          <rect x={spanX(n)} y={DECK} width={L} height={14} fill={p.main} stroke={C.ink} strokeWidth={STROKE.mid} />
          <rect x={spanX(n)} y={DECK + 8} width={L} height={6} fill={`url(#${id}-ht)`} />
        </g>
      ))}
      <Pier x={X0} abutment botY={botY} waterY={waterY} />
      <Pier x={X0 + 6 * L} abutment botY={botY} waterY={waterY} />
      {[1, 2, 3, 4, 5].map((i) => (
        <Pier key={i} x={X0 + i * L} balcony={balconies} botY={botY} waterY={waterY} />
      ))}
      {extendedBanks ? (
        <rect x={X0 - 40} y={waterY + 30} width={6 * L + 80} height={Math.max(40, botY - waterY - 22)} fill={`url(#${id}-submerge)`} pointerEvents="none" />
      ) : null}
      {[1, 2, 3, 4, 5, 6].filter((n) => intact(n) && !flatDeckSpans.includes(n)).map((n) => (
        <Truss key={`f${n}`} x={spanX(n)} paint={paint} archH={archH} />
      ))}
      {flatDeckSpans.map((n) => (
        <g key={`flat${n}`}>
          <rect x={spanX(n)} y={DECK - 22} width={L} height={22} fill="#8D7A64" stroke={C.ink} strokeWidth={STROKE.mid} />
          {Array.from({ length: 9 }).map((_, k) => (
            <line key={k} x1={spanX(n) + k * 20 + 10} y1={DECK - 22} x2={spanX(n) + k * 20 + 20} y2={DECK} stroke={C.ink} strokeWidth="2" opacity="0.5" />
          ))}
        </g>
      ))}
      {walkways
        ? [1, 2, 3, 4, 5, 6].filter(intact).map((n) => (
            <g key={`rail${n}`}>
              <line x1={spanX(n)} y1={DECK - 10} x2={spanX(n) + L} y2={DECK - 10} stroke={C.ink} strokeWidth="3" />
              {Array.from({ length: 18 }).map((_, k) => (
                <line key={k} x1={spanX(n) + 5 + k * 10} y1={DECK - 10} x2={spanX(n) + 5 + k * 10} y2={DECK} stroke={C.ink} strokeWidth="1.6" opacity="0.8" />
              ))}
            </g>
          ))
        : null}
      {collapsedSpans.map((n) => (
        <g key={`col${n}`} transform={`rotate(${n % 2 ? 14 : -14} ${spanX(n) + (n % 2 ? 0 : L)} ${DECK})`}>
          <rect x={spanX(n)} y={DECK} width={L} height={14} fill={p.main} stroke={C.ink} strokeWidth={STROKE.mid} />
          <Truss x={spanX(n)} paint={paint} archH={archH} />
          <path d={`M${spanX(n) + 20} ${waterY + 6} q20 -14 40 0 t40 0 t40 0 t40 0`} fill="none" stroke={C.paperCard} strokeWidth="5" strokeLinecap="round" />
        </g>
      ))}
      {missingSpans.map((n) => (
        <g key={`miss${n}`}>
          <rect x={spanX(n) + 6} y={DECK - archH - 6} width={L - 12} height={archH + 22} fill="none" stroke={C.terracotta} strokeWidth="4" strokeDasharray="12 9" />
        </g>
      ))}
      {highlightSpans.map((n) => (
        <rect key={`hl${n}`} x={spanX(n) + 2} y={DECK - archH - 12} width={L - 4} height={archH + 30} rx="10" fill="none" stroke={C.terracotta} strokeWidth="5" strokeDasharray="14 8" />
      ))}
      {crackSpans.map(({ span, label }) => {
        const cx = spanX(span) + L / 2;
        return (
          <g key={`cr${span}`}>
            <path d={`M${cx - 6} ${DECK - archH - 4} l10 18 l-12 14 l14 16 l-10 14 l12 18 l-8 16`} fill="none" stroke={C.terracotta} strokeWidth="6" strokeLinejoin="round" strokeLinecap="round" />
            {label ? (
              <g>
                <rect x={cx - 40} y={DECK - archH - 46} width="80" height="32" rx="7" fill={C.terracotta} stroke={C.ink} strokeWidth="3" />
                <text x={cx} y={DECK - archH - 22} textAnchor="middle" fontFamily={FONT_BODY} fontWeight={900} fontSize="22" fill={C.paper}>
                  {label}
                </text>
              </g>
            ) : null}
          </g>
        );
      })}
      {scaffold.map((n) => (
        <g key={`sc${n}`} opacity="0.95">
          {Array.from({ length: 7 }).map((_, k) => (
            <line key={`sv${k}`} x1={spanX(n) + 12 + k * 26} y1={DECK - 70} x2={spanX(n) + 12 + k * 26} y2={waterY + 10} stroke="#8A6A45" strokeWidth="4" />
          ))}
          {[DECK - 64, DECK - 34, DECK + 30, waterY - 8].map((y) => (
            <line key={`sh${y}`} x1={spanX(n) + 6} y1={y} x2={spanX(n) + L - 6} y2={y} stroke="#8A6A45" strokeWidth="4" />
          ))}
          {Array.from({ length: 6 }).map((_, k) => (
            <line key={`sd${k}`} x1={spanX(n) + 12 + k * 26} y1={DECK + 30} x2={spanX(n) + 38 + k * 26} y2={waterY - 8} stroke="#8A6A45" strokeWidth="3" />
          ))}
        </g>
      ))}
      {lights
        ? [1, 2, 3, 4, 5, 6].filter(intact).map((n) =>
            Array.from({ length: 9 }).map((_, k) => {
              const t = (k + 1) / 10;
              return <circle key={`l${n}-${k}`} cx={spanX(n) + t * L} cy={archYAt(t, archH) - 4} r="4" fill={C.goldSoft} stroke={C.ink} strokeWidth="1.2" />;
            }),
          )
        : null}
      {numbers ? (
        <g fontFamily={FONT_BODY} fontWeight={900}>
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <g key={`n${n}`}>
              <circle cx={spanX(n) + L / 2} cy={DECK + 40} r="17" fill={C.paperCard} stroke={C.ink} strokeWidth="3" />
              <text x={spanX(n) + L / 2} y={DECK + 47} textAnchor="middle" fontSize="20" fill={C.indigo}>
                {n}
              </text>
            </g>
          ))}
          {[1, 2, 3, 4, 5].map((i) => (
            <g key={`t${i}`}>
              <rect x={X0 + i * L - 18} y={waterY + 14} width="36" height="26" rx="5" fill={C.indigo} stroke={C.ink} strokeWidth="2.5" />
              <text x={X0 + i * L} y={waterY + 33} textAnchor="middle" fontSize="16" fill={C.paper}>
                T{i}
              </text>
            </g>
          ))}
        </g>
      ) : null}
      {bankLabels ? (
        <g fontFamily={FONT_BODY} fontWeight={900} fontSize="22">
          <text x={X0 - 30} y={DECK - 70} fill={C.indigo}>BỜ NAM</text>
          <text x={X0 + 6 * L + 30} y={DECK - 70} textAnchor="end" fill={C.indigo}>BỜ BẮC</text>
        </g>
      ) : null}
    </svg>
  );
};
