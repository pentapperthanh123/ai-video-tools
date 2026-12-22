import React from "react";
import { Cloud, SKY, type BackdropVariant } from "../Backdrop";
import { PaperDefs } from "../Paper";
import { C, STROKE } from "../tokens";
import { STAGE_W, type HorizonLandmark } from "./spatialTypes";

export type CloudPlacement = {
  readonly x: number;
  readonly y: number;
  readonly s?: number;
};

export type SkyLayerProps = {
  readonly gid: string;
  readonly variant?: BackdropVariant;
  readonly horizonY: number;
  readonly clouds?: ReadonlyArray<CloudPlacement>;
  /** Safe margin (px) keeping clouds strictly above horizonY. Default 95. */
  readonly cloudSafeMargin?: number;
  /** Landmarks drawn along north-bank horizon. Note: exclude "thien_mu" for Trường Tiền scenes (Law 5). */
  readonly horizonLandmarks?: ReadonlyArray<HorizonLandmark>;
  /** Explicit landmarks prohibited for this geography/era (audited generically by QA). */
  readonly excludedLandmarks?: ReadonlyArray<HorizonLandmark>;
  /** Optional subtle distant birds in sky band. */
  readonly birds?: boolean;
  /** Panel height covered by canvas/SVG (defaults to 1280). */
  readonly stageHeight?: number;
};

export const DEFAULT_BRIDGE_LANDMARKS: readonly HorizonLandmark[] = ["ngu_binh", "ky_dai", "pho_hue", "treeline"];

const SKY_HILLS: Record<BackdropVariant, { far: string; near: string; town: string }> = {
  day: { far: "#B4BBC6", near: "#90A38B", town: "#B9A995" },
  dusk: { far: "#C5A8B0", near: "#888C7B", town: "#AE8F86" },
  night: { far: "#3C405D", near: "#2F3A42", town: "#363952" },
  storm: { far: "#7D8590", near: "#626E65", town: "#6C7179" },
  sepia: { far: "#C6B79E", near: "#A89E82", town: "#B8A68C" },
};

/**
 * North-bank horizon layer for Huế.
 * Law 5: Keeps Tháp Phước Duyên (~5 km upstream) OFF direct Trường Tiền views unless explicitly requested.
 */
export const HueHorizonLandmarks: React.FC<{
  readonly y: number;
  readonly variant?: BackdropVariant;
  readonly landmarks?: ReadonlyArray<HorizonLandmark>;
  readonly excludedLandmarks?: ReadonlyArray<HorizonLandmark>;
}> = ({ y, variant = "day", landmarks = DEFAULT_BRIDGE_LANDMARKS, excludedLandmarks = [] }) => {
  const pal = SKY_HILLS[variant];
  const has = (k: HorizonLandmark) => landmarks.includes(k);

  return (
    <g
      data-layer-type="horizon"
      data-landmarks={landmarks.join(",")}
      data-excluded-landmarks={excludedLandmarks.join(",")}
      opacity="0.92"
    >
      {/* Distant hills (Ngự Bình / Kim Phụng ridge) */}
      {has("ngu_binh") ? (
        <path
          d={`M0 ${y - 44} C140 ${y - 94} 280 ${y - 110} 430 ${y - 68} C560 ${y - 34} 670 ${y - 102} 810 ${y - 98} C900 ${y - 94} 950 ${y - 64} ${STAGE_W} ${y - 52} L${STAGE_W} ${y} L0 ${y} Z`}
          fill={pal.far}
          stroke={C.ink}
          strokeWidth={STROKE.hair}
          opacity="0.72"
        />
      ) : null}

      {/* Distant small Kỳ Đài (Flag Tower) far left */}
      {has("ky_dai") ? (
        <g transform={`translate(108 ${y}) scale(0.58)`} opacity="0.88">
          <path d="M-32 0 L-22 -26 L22 -26 L32 0 Z" fill="#9E978B" stroke={C.ink} strokeWidth="2.5" />
          <line x1="0" y1="-26" x2="0" y2="-112" stroke={C.ink} strokeWidth="3.5" />
          <path d="M0 -112 L42 -98 L0 -84 Z" fill={C.terracottaSoft} stroke={C.ink} strokeWidth="2.5" strokeLinejoin="round" />
        </g>
      ) : null}

      {/* Low Huế north-bank town roofs (mái ngói phố Bắc) */}
      {has("pho_hue") ? (
        <g opacity="0.86">
          {[
            [200, 38, 22],
            [246, 30, 18],
            [334, 42, 24],
            [384, 34, 20],
            [610, 40, 22],
            [656, 32, 18],
            [740, 44, 23],
          ].map(([hx, hw, hh], i) => (
            <g key={i} transform={`translate(${hx} ${y})`}>
              <rect x={-hw / 2} y={-hh + 6} width={hw} height={hh - 6} fill={C.paperDeep} stroke={C.ink} strokeWidth="1.6" />
              <path d={`M${-hw / 2 - 4} ${-hh + 8} L0 ${-hh - 6} L${hw / 2 + 4} ${-hh + 8} Z`} fill={pal.town} stroke={C.ink} strokeWidth="1.6" strokeLinejoin="round" />
            </g>
          ))}
        </g>
      ) : null}

      {/* Optional Tháp Phước Duyên — ONLY for Thiên Mụ episodes */}
      {has("thien_mu") ? (
        <g transform={`translate(330 ${y})`} opacity="0.82">
          <rect x="-18" y="-22" width="36" height="22" fill={C.terracottaSoft} stroke={C.ink} strokeWidth="2" />
          {Array.from({ length: 7 }).map((_, i) => {
            const w = 28 - i * 2.8;
            const ty = -22 - i * 13;
            return (
              <g key={i}>
                <rect x={-w / 2} y={ty - 11} width={w} height="11" fill="#A65E52" stroke={C.ink} strokeWidth="1.5" />
                <polygon points={`${-w / 2 - 3},${ty - 11} 0,${ty - 16} ${w / 2 + 3},${ty - 11}`} fill={C.indigoSoft} />
              </g>
            );
          })}
          <line x1="0" y1="-116" x2="0" y2="-130" stroke={C.ink} strokeWidth="2" />
        </g>
      ) : null}

      {/* Lush north-bank treeline (phượng / bàng silhouettes) */}
      {has("treeline") ? (
        <g>
          {Array.from({ length: 22 }).map((_, i) => {
            const cx = 14 + i * 46 + (i % 3) * 5;
            const r = 18 + (i % 4) * 5;
            return <circle key={i} cx={cx} cy={y - r * 0.48} r={r} fill={pal.near} stroke={C.ink} strokeWidth="1.8" opacity="0.92" />;
          })}
        </g>
      ) : null}
    </g>
  );
};

/**
 * Shared sky background + strictly horizon-clamped clouds + geographical horizon.
 * Law 3 & 5: Clouds are guaranteed to stay inside y <= horizonY - cloudSafeMargin.
 */
export const SkyLayer: React.FC<SkyLayerProps> = ({
  gid,
  variant = "day",
  horizonY,
  clouds = [],
  cloudSafeMargin = 95,
  horizonLandmarks = DEFAULT_BRIDGE_LANDMARKS,
  excludedLandmarks = [],
  birds = true,
  stageHeight = 1280,
}) => {
  const [s0, s1] = SKY[variant];
  const cloudFill = variant === "night" ? "#5A5D7A" : variant === "storm" ? "#8E929C" : C.paperCard;
  const maxCloudBottomY = horizonY - cloudSafeMargin;

  return (
    <g data-layer-type="sky_bg" data-horizon-y={horizonY}>
      <PaperDefs id={gid} />
      <defs>
        <linearGradient id={`${gid}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={s0} />
          <stop offset="1" stopColor={s1} />
        </linearGradient>
      </defs>
      <rect width={STAGE_W} height={stageHeight} fill={`url(#${gid}-sky)`} />
      <rect width={STAGE_W} height={stageHeight} fill="#000" filter={`url(#${gid}-grain)`} />
      <rect width={STAGE_W} height={horizonY} fill={`url(#${gid}-halftone-lg)`} opacity="0.45" />
      {variant === "storm" ? (
        <g opacity="0.46">
          {Array.from({ length: 26 }).map((_, i) => (
            <line key={i} x1={i * 40} y1={0} x2={i * 40 - 120} y2={horizonY} stroke={C.indigo} strokeWidth="3" strokeDasharray="30 22" />
          ))}
        </g>
      ) : null}
      {clouds.map((c, i) => {
        const sc = c.s ?? 1;
        const cloudH = 74 * sc;
        const cloudW = 190 * sc;
        // Clamp cloud strictly into sky band above horizon
        const safeY = Math.max(8, Math.min(c.y, maxCloudBottomY - cloudH));
        return (
          <g
            key={i}
            data-layer-type="cloud"
            data-id={`${gid}-cloud-${i}`}
            data-x={c.x}
            data-y={safeY}
            data-w={Math.round(cloudW)}
            data-h={Math.round(cloudH)}
          >
            <Cloud x={c.x} y={safeY} s={sc} hid={gid} fill={cloudFill} />
          </g>
        );
      })}
      {birds ? (
        <g opacity="0.55" fill="none" stroke={C.indigo} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <path d={`M${STAGE_W * 0.72} ${Math.max(40, horizonY - 210)} q8 -9 16 0 q8 -9 16 0`} />
          <path d={`M${STAGE_W * 0.77} ${Math.max(58, horizonY - 184)} q6 -7 12 0 q6 -7 12 0`} />
        </g>
      ) : null}
      <HueHorizonLandmarks y={horizonY} variant={variant} landmarks={horizonLandmarks} excludedLandmarks={excludedLandmarks} />
    </g>
  );
};

