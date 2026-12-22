import React from "react";
import { C, FONT_BODY, STROKE } from "../tokens";

/**
 * Cầu Trường Tiền — schematic cross-section (illustrated_reconstruction, not to exact scale).
 * Numbers come ONLY from the episode scripts:
 *  1900: lane 4,5 m + 2 × sidewalk 0,75 m = 6 m, all INSIDE the two arch trusses.
 *  1939: lane 5,6 m + 2 × curb 0,3 m (6,2 m between trusses) + 2 × walkway 1,95 m OUTSIDE; piers +0,6 m/side → 10 bao lơn.
 *  1995: 2 added steel pipes → lane 6,2 m → 5,4 m; 10 balconies cut.
 *  2017: 10 half-hexagon balconies restored (7 m × 1,25 m each); lane stays 5,4 m.
 * Drawn at 40 px / m. Trusses are shown as U-frames (posts + knee braces); no overhead bracing is drawn.
 */
export type SectionVariant = "1900" | "1939" | "1995" | "2017";

const M = 40;
const CX = 450;
const DECK = 300;

const Dim: React.FC<{ readonly x1: number; readonly x2: number; readonly y: number; readonly label: string; readonly color?: string; readonly up?: boolean }> = ({
  x1,
  x2,
  y,
  label,
  color = C.indigo,
  up = false,
}) => (
  <g>
    <line x1={x1} y1={y} x2={x2} y2={y} stroke={color} strokeWidth="3" />
    <line x1={x1} y1={y - 10} x2={x1} y2={y + 10} stroke={color} strokeWidth="3" />
    <line x1={x2} y1={y - 10} x2={x2} y2={y + 10} stroke={color} strokeWidth="3" />
    <path d={`M${x1} ${y} l12 -6 v12 Z M${x2} ${y} l-12 -6 v12 Z`} fill={color} />
    <rect x={(x1 + x2) / 2 - label.length * 7.6 - 8} y={up ? y - 42 : y + 8} width={label.length * 15.2 + 16} height="32" rx="7" fill={C.paperCard} stroke={color} strokeWidth="2.5" />
    <text x={(x1 + x2) / 2} y={up ? y - 18 : y + 32} textAnchor="middle" fontFamily={FONT_BODY} fontWeight={900} fontSize="23" fill={color}>
      {label}
    </text>
  </g>
);

const TrussPost: React.FC<{ readonly x: number; readonly color: string; readonly dir: 1 | -1 }> = ({ x, color, dir }) => (
  <g>
    {/* I-section post (arch truss cut) */}
    <rect x={x - 11} y={DECK - 196} width="22" height="196" fill={color} stroke={C.ink} strokeWidth={STROKE.mid} />
    <rect x={x - 20} y={DECK - 204} width="40" height="14" rx="3" fill={color} stroke={C.ink} strokeWidth="3.5" />
    <line x1={x} y1={DECK - 190} x2={x} y2={DECK - 4} stroke={C.ink} strokeWidth="2" opacity="0.4" />
    {/* knee brace to floor beam (U-frame) */}
    <path d={`M${x + dir * 11} ${DECK - 70} L${x + dir * 50} ${DECK - 4}`} stroke={C.ink} strokeWidth="9" strokeLinecap="round" />
    <path d={`M${x + dir * 11} ${DECK - 70} L${x + dir * 50} ${DECK - 4}`} stroke={color} strokeWidth="4.5" strokeLinecap="round" />
  </g>
);

export const BridgeSection: React.FC<{ readonly variant: SectionVariant; readonly width: number; readonly paint?: string; readonly showTitle?: boolean }> = ({
  variant,
  width,
  paint,
  showTitle = true,
}) => {
  const is1900 = variant === "1900";
  const inner = is1900 ? 6 : 6.2; // between trusses (m)
  const xl = CX - (inner * M) / 2;
  const xr = CX + (inner * M) / 2;
  const walk = is1900 ? 0 : 1.95 * M;
  const color = paint ?? (variant === "1995" ? C.lamXam : variant === "1900" ? "#8D9196" : C.silver);
  const balcony = variant === "1939" || variant === "2017";
  const pierHalf = (is1900 ? 3.6 : 3.6 + 0.6) * M;
  const h = (width / 900) * 560;
  return (
    <svg width={width} height={h} viewBox="0 0 900 560">
      {showTitle ? (
        <text x="20" y="28" fontFamily={FONT_BODY} fontWeight={900} fontSize="26" fill={C.indigo}>
          MẶT CẮT NGANG · {variant}
        </text>
      ) : null}
      {/* pier */}
      <path d={`M${CX - pierHalf} ${DECK + 34} L${CX + pierHalf} ${DECK + 34} L${CX + pierHalf - 16} 520 L${CX - pierHalf + 16} 520 Z`} fill="#C9BBA6" stroke={C.ink} strokeWidth={STROKE.mid} strokeLinejoin="round" />
      <path d={`M${CX} ${DECK + 34} L${CX + pierHalf} ${DECK + 34} L${CX + pierHalf - 16} 520 L${CX} 520 Z`} fill="#A8987F" />
      {[DECK + 70, DECK + 110, DECK + 150, DECK + 190].map((y) => (
        <line key={y} x1={CX - pierHalf + 8} y1={y} x2={CX + pierHalf - 8} y2={y} stroke={C.ink} strokeWidth="2" opacity="0.45" />
      ))}
      {!is1900 ? (
        <>
          <path d={`M${CX - pierHalf} ${DECK + 34} l${0.6 * M} 0 l0 60 l${-0.6 * M} 0 Z`} fill={C.goldSoft} stroke={C.ink} strokeWidth="3" opacity={variant === "1995" ? 0.35 : 1} />
          <path d={`M${CX + pierHalf} ${DECK + 34} l${-0.6 * M} 0 l0 60 l${0.6 * M} 0 Z`} fill={C.goldSoft} stroke={C.ink} strokeWidth="3" opacity={variant === "1995" ? 0.35 : 1} />
        </>
      ) : null}
      {/* floor beam + deck */}
      <rect x={xl - 14 - walk} y={DECK} width={xr - xl + 28 + walk * 2} height="34" fill={C.indigo} stroke={C.ink} strokeWidth={STROKE.mid} />
      {/* lane surface */}
      {is1900 ? (
        <>
          <rect x={xl + 0.75 * M} y={DECK - 10} width={4.5 * M} height="10" fill="#3B3E57" stroke={C.ink} strokeWidth="3" />
          <rect x={xl} y={DECK - 18} width={0.75 * M} height="18" fill={C.goldSoft} stroke={C.ink} strokeWidth="3" />
          <rect x={xr - 0.75 * M} y={DECK - 18} width={0.75 * M} height="18" fill={C.goldSoft} stroke={C.ink} strokeWidth="3" />
        </>
      ) : (
        <>
          <rect x={xl + 0.3 * M} y={DECK - 10} width={5.6 * M} height="10" fill="#3B3E57" stroke={C.ink} strokeWidth="3" />
          <rect x={xl} y={DECK - 20} width={0.3 * M} height="20" fill={C.gold} stroke={C.ink} strokeWidth="3" />
          <rect x={xr - 0.3 * M} y={DECK - 20} width={0.3 * M} height="20" fill={C.gold} stroke={C.ink} strokeWidth="3" />
          {/* outside walkways on brackets */}
          {[-1, 1].map((s) => {
            const x0 = s < 0 ? xl - 14 - walk : xr + 14;
            return (
              <g key={s}>
                <rect x={x0} y={DECK - 14} width={walk} height="14" fill={C.goldSoft} stroke={C.ink} strokeWidth="3" />
                <path d={`M${s < 0 ? x0 : x0 + walk} ${DECK + 34} L${s < 0 ? x0 + walk : x0} ${DECK + 34} L${s < 0 ? x0 + walk : x0} ${DECK + 70} Z`} fill={color} stroke={C.ink} strokeWidth="3" />
                {/* railing */}
                <line x1={s < 0 ? x0 + 4 : x0 + walk - 4} y1={DECK - 14} x2={s < 0 ? x0 + 4 : x0 + walk - 4} y2={DECK - 70} stroke={C.ink} strokeWidth="5" />
                <line x1={s < 0 ? x0 + 4 : x0 + walk - 4} y1={DECK - 70} x2={s < 0 ? x0 + 30 : x0 + walk - 30} y2={DECK - 70} stroke={C.ink} strokeWidth="4" />
              </g>
            );
          })}
          {variant === "1995" || variant === "2017" ? (
            <>
              {/* two added steel pipes eating the lane: 6,2 m → 5,4 m */}
              <circle cx={xl + 0.3 * M + 8} cy={DECK - 22} r="12" fill={C.lamXam} stroke={C.ink} strokeWidth="3.5" />
              <circle cx={xr - 0.3 * M - 8} cy={DECK - 22} r="12" fill={C.lamXam} stroke={C.ink} strokeWidth="3.5" />
            </>
          ) : null}
        </>
      )}
      <TrussPost x={xl - 6} color={color} dir={1} />
      <TrussPost x={xr + 6} color={color} dir={-1} />
      {/* balconies (half-hexagon) seen in section at pier */}
      {balcony ? (
        <>
          <path d={`M${CX - pierHalf} ${DECK + 34} l-28 -18 l0 -36`} fill="none" stroke={C.terracotta} strokeWidth="4" strokeDasharray="8 6" />
          <path d={`M${CX + pierHalf} ${DECK + 34} l28 -18 l0 -36`} fill="none" stroke={C.terracotta} strokeWidth="4" strokeDasharray="8 6" />
        </>
      ) : null}
      {/* dimensions */}
      {is1900 ? (
        <>
          <Dim x1={xl} x2={xr} y={DECK - 218} label="6 m (TRONG VÒM)" color={C.terracotta} up />
          <Dim x1={xl + 0.75 * M} x2={xr - 0.75 * M} y={DECK - 120} label="4,5 m" />
          <text x={xl + 15} y={DECK - 30} textAnchor="middle" fontFamily={FONT_BODY} fontWeight={900} fontSize="18" fill={C.indigo}>0,75</text>
          <text x={xr - 15} y={DECK - 30} textAnchor="middle" fontFamily={FONT_BODY} fontWeight={900} fontSize="18" fill={C.indigo}>0,75</text>
        </>
      ) : (
        <>
          <Dim x1={xl + 0.3 * M} x2={xr - 0.3 * M} y={DECK - 120} label={variant === "1939" ? "XE 5,6 m" : "XE 5,4 m"} color={variant === "1939" ? C.stampGreen : C.terracotta} />
          <Dim x1={xl - 14 - walk} x2={xl - 14} y={DECK - 100} label="1,95" up />
          <Dim x1={xr + 14} x2={xr + 14 + walk} y={DECK - 100} label="1,95" up />
          <Dim x1={xl} x2={xr} y={DECK - 218} label="6,2 m GIỮA 2 VÒM" up />
          <text x={xl + 6} y={DECK - 28} textAnchor="middle" fontFamily={FONT_BODY} fontWeight={900} fontSize="16" fill={C.indigo}>0,3</text>
          <text x={xr - 6} y={DECK - 28} textAnchor="middle" fontFamily={FONT_BODY} fontWeight={900} fontSize="16" fill={C.indigo}>0,3</text>
          <text x={CX - pierHalf + 12} y={DECK + 120} textAnchor="middle" fontFamily={FONT_BODY} fontWeight={900} fontSize="18" fill={variant === "1995" ? C.silverDark : C.terracotta}>
            +0,6
          </text>
          <text x={CX + pierHalf - 12} y={DECK + 120} textAnchor="middle" fontFamily={FONT_BODY} fontWeight={900} fontSize="18" fill={variant === "1995" ? C.silverDark : C.terracotta}>
            +0,6
          </text>
        </>
      )}
      <text x="880" y="548" textAnchor="end" fontFamily={FONT_BODY} fontWeight={700} fontSize="16" fill={C.indigoSoft}>
        Sơ đồ minh họa · không đúng tỷ lệ tuyệt đối
      </text>
    </svg>
  );
};
