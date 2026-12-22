import React from "react";
import { type BackdropVariant, RiverWater, Sampan } from "../Backdrop";
import { TruongTienBridge, type TruongTienBridgeProps } from "../heritage/TruongTienBridge";
import { C, STROKE } from "../tokens";
import { SkyLayer, type CloudPlacement, DEFAULT_BRIDGE_LANDMARKS } from "./SkyLayer";
import { BRIDGE_MIN_HEIGHT_RATIO, STAGE_H, STAGE_W, type BridgeType, type HorizonLandmark } from "./spatialTypes";

export type SideGeo = {
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly k: number;
  readonly spanL: (n: number) => number;
  readonly spanR: (n: number) => number;
  readonly spanC: (n: number) => number;
  readonly pier: (i: number) => number;
  readonly archTop: number;
  readonly deck: number;
  readonly water: number;
  readonly bottom: number;
};

export const sideBridgeGeo = (bridgeTopY: number, tall = true): SideGeo => {
  const x = 0;
  const w = STAGE_W;
  const k = w / 1200;
  const archRise = tall ? 92 : 52;
  const waterLocal = tall ? 310 : 262;
  const botLocal = tall ? 575 : 430;
  return {
    x,
    y: bridgeTopY,
    w,
    k,
    spanL: (n) => x + (60 + (n - 1) * 180) * k,
    spanR: (n) => x + (60 + n * 180) * k,
    spanC: (n) => x + (60 + (n - 0.5) * 180) * k,
    pier: (i) => x + (60 + i * 180) * k,
    archTop: bridgeTopY + (200 - archRise) * k,
    deck: bridgeTopY + 200 * k,
    water: bridgeTopY + waterLocal * k,
    bottom: bridgeTopY + botLocal * k,
  };
};

export const OBL_BRIDGE = { x0: 66, yF: 720, Ls: 136, Hs: 120, dx: 52, dy: -136 } as const;
const OBL_PANELS = 8;
export const oblArchY = (deck: number, t: number) => deck - OBL_BRIDGE.Hs * Math.pow(Math.sin(Math.PI * t), 0.72);
export const oblFrontApex = (n: number): [number, number] => [OBL_BRIDGE.x0 + (n - 0.5) * OBL_BRIDGE.Ls, OBL_BRIDGE.yF - OBL_BRIDGE.Hs];
export const oblBackApex = (n: number): [number, number] => [OBL_BRIDGE.x0 + OBL_BRIDGE.dx + (n - 0.5) * OBL_BRIDGE.Ls, OBL_BRIDGE.yF + OBL_BRIDGE.dy - OBL_BRIDGE.Hs];

const oblChord = (x: number, deck: number) => {
  const pts: string[] = [];
  for (let i = 0; i <= 32; i++) {
    const t = i / 32;
    pts.push(`${(x + t * OBL_BRIDGE.Ls).toFixed(1)} ${oblArchY(deck, t).toFixed(1)}`);
  }
  return `M${pts.join(" L")}`;
};

export const ObliqueArchTruss: React.FC<{
  readonly x: number;
  readonly deck: number;
  readonly main?: string;
  readonly edge?: string;
  readonly w?: number;
}> = ({ x, deck, main = C.silver, edge = C.ink, w = 1 }) => {
  const m: React.ReactNode[] = [];
  for (let i = 1; i < OBL_PANELS; i++) {
    const t = i / OBL_PANELS;
    const px = x + t * OBL_BRIDGE.Ls;
    m.push(<line key={`v${i}`} x1={px} y1={deck} x2={px} y2={oblArchY(deck, t)} stroke={edge} strokeWidth={4.6 * w} />);
    m.push(<line key={`vi${i}`} x1={px} y1={deck} x2={px} y2={oblArchY(deck, t)} stroke={main} strokeWidth={2.2 * w} />);
  }
  for (let i = 0; i < OBL_PANELS; i++) {
    const left = i < OBL_PANELS / 2;
    const ta = (left ? i : i + 1) / OBL_PANELS;
    const tb = (left ? i + 1 : i) / OBL_PANELS;
    m.push(<line key={`d${i}`} x1={x + ta * OBL_BRIDGE.Ls} y1={oblArchY(deck, ta)} x2={x + tb * OBL_BRIDGE.Ls} y2={deck} stroke={edge} strokeWidth={3.8 * w} />);
    m.push(<line key={`di${i}`} x1={x + ta * OBL_BRIDGE.Ls} y1={oblArchY(deck, ta)} x2={x + tb * OBL_BRIDGE.Ls} y2={deck} stroke={main} strokeWidth={1.6 * w} />);
  }
  return (
    <g>
      {m}
      <path d={oblChord(x, deck)} fill="none" stroke={edge} strokeWidth={13 * w} strokeLinecap="round" />
      <path d={oblChord(x, deck)} fill="none" stroke={main} strokeWidth={7.5 * w} strokeLinecap="round" />
      <path d={oblChord(x, deck - 2)} fill="none" stroke="#FFFFFF" strokeWidth={1.8 * w} strokeLinecap="round" opacity="0.55" />
    </g>
  );
};

export const ObliqueArchRow: React.FC<{ readonly row: "front" | "back"; readonly only?: readonly number[] }> = ({ row, only }) => {
  const front = row === "front";
  const deck = front ? OBL_BRIDGE.yF : OBL_BRIDGE.yF + OBL_BRIDGE.dy;
  const ox = front ? 0 : OBL_BRIDGE.dx;
  const spans = only ?? [1, 2, 3, 4, 5, 6];
  return (
    <g>
      {spans.map((n) => (
        <ObliqueArchTruss
          key={n}
          x={OBL_BRIDGE.x0 + ox + (n - 1) * OBL_BRIDGE.Ls}
          deck={deck}
          main={front ? C.terracottaSoft : "#6D7196"}
          edge={front ? C.ink : C.indigo}
          w={front ? 1.05 : 0.9}
        />
      ))}
    </g>
  );
};

export const ObliqueArchGlow: React.FC<{ readonly n: number; readonly row?: "front" | "back" }> = ({ n, row = "front" }) => {
  const front = row === "front";
  const x = OBL_BRIDGE.x0 + (front ? 0 : OBL_BRIDGE.dx) + (n - 1) * OBL_BRIDGE.Ls;
  const deck = front ? OBL_BRIDGE.yF : OBL_BRIDGE.yF + OBL_BRIDGE.dy;
  return <path d={oblChord(x, deck)} fill="none" stroke={C.goldSoft} strokeWidth="30" strokeLinecap="round" opacity="0.75" />;
};

/** Full-width 3/4 oblique bridge with continuous left/right road approaches & abutments (Law 1). */
export const FullWidthObliqueBridge: React.FC = () => {
  const { x0, yF, Ls, dx, dy } = OBL_BRIDGE;
  const yB = yF + dy;
  const xEnd = x0 + 6 * Ls;

  return (
    <g data-bridge-id="oblique-br" data-left-abutment={-24} data-right-abutment-end={STAGE_W + 24}>
      {/* Left bank abutment & shoreline retaining wall (x = -24 .. x0) */}
      <path d={`M-24 ${yB} L${x0 + dx} ${yB} L${x0} ${yF} L-24 ${yF} Z`} fill={C.paperShade} stroke={C.ink} strokeWidth={STROKE.mid} strokeLinejoin="round" />
      <path d={`M-24 ${yF} L${x0 + 4} ${yF} L${x0 + 4} ${yF + 110} L-24 ${yF + 124} Z`} fill="#BBAE98" stroke={C.ink} strokeWidth={STROKE.mid} strokeLinejoin="round" />
      <path d={`M-24 ${yB - 14} L${x0 + dx - 8} ${yB - 14} L${x0 + dx - 8} ${yB} L-24 ${yB} Z`} fill={C.leaf} stroke={C.ink} strokeWidth="2.5" />
      {/* proportional lamp on left approach */}
      <g transform={`translate(28 ${yB - 4})`}>
        <line x1="0" y1="0" x2="0" y2="-32" stroke={C.indigo} strokeWidth="4" />
        <rect x="-5" y="-38" width="10" height="8" fill={C.paperCard} stroke={C.ink} strokeWidth="2" />
      </g>

      {/* Right bank abutment & shoreline retaining wall (xEnd .. 1008) */}
      <path d={`M${xEnd - 4} ${yF} L1008 ${yF} L1008 ${yB} L${xEnd + dx - 4} ${yB} Z`} fill={C.paperShade} stroke={C.ink} strokeWidth={STROKE.mid} strokeLinejoin="round" />
      <path d={`M${xEnd - 2} ${yF} L1008 ${yF} L1008 ${yF + 124} L${xEnd - 2} ${yF + 110} Z`} fill="#A8987F" stroke={C.ink} strokeWidth={STROKE.mid} strokeLinejoin="round" />
      <path d={`M${xEnd + dx + 6} ${yB - 14} L1008 ${yB - 14} L1008 ${yB} L${xEnd + dx + 6} ${yB} Z`} fill={C.leaf} stroke={C.ink} strokeWidth="2.5" />
      {/* proportional lamp on right approach */}
      <g transform={`translate(958 ${yB - 4})`}>
        <line x1="0" y1="0" x2="0" y2="-32" stroke={C.indigo} strokeWidth="4" />
        <rect x="-5" y="-38" width="10" height="8" fill={C.paperCard} stroke={C.ink} strokeWidth="2" />
      </g>

      {/* back row (6 vày phía sau) */}
      {[1, 2, 3, 4, 5, 6].map((n) => (
        <ObliqueArchTruss key={`b${n}`} x={x0 + dx + (n - 1) * Ls} deck={yB} main={C.silverDark} edge={C.indigoSoft} w={0.85} />
      ))}

      {/* road lane dashed line continuous across approaches & bridge */}
      <path d={`M-20 ${yF + dy * 0.5} L1004 ${yF + dy * 0.5}`} stroke={C.paperCard} strokeWidth="4.5" strokeDasharray="20 14" opacity="0.7" />

      {/* bridge deck plane */}
      <path d={`M${x0} ${yF} L${xEnd} ${yF} L${xEnd + dx} ${yB} L${x0 + dx} ${yB} Z`} fill={C.paperShade} stroke={C.ink} strokeWidth={STROKE.mid} strokeLinejoin="round" />
      {Array.from({ length: 13 }).map((_, i) => {
        const x = x0 + (i * Ls) / 2;
        return <line key={`fb${i}`} x1={x} y1={yF} x2={x + dx} y2={yB} stroke={C.ink} strokeWidth="1.6" opacity="0.35" />;
      })}
      <path d={`M${x0 + dx * 0.5} ${yF + dy * 0.5} L${xEnd + dx * 0.5} ${yF + dy * 0.5}`} stroke={C.paperCard} strokeWidth="5" strokeDasharray="22 16" />
      <path d={`M${x0 + dx * 0.12} ${yF + dy * 0.12} L${xEnd + dx * 0.12} ${yF + dy * 0.12} M${x0 + dx * 0.88} ${yF + dy * 0.88} L${xEnd + dx * 0.88} ${yF + dy * 0.88}`} stroke={C.ink} strokeWidth="2.5" opacity="0.5" />
      <rect x={x0} y={yF} width={6 * Ls} height={16} fill={C.silver} stroke={C.ink} strokeWidth={STROKE.mid} />

      {/* piers + abutments + water reflections */}
      {[0, 1, 2, 3, 4, 5, 6].map((i) => {
        const px = x0 + i * Ls;
        const w = i === 0 || i === 6 ? 42 : 28;
        return (
          <g key={`p${i}`}>
            <path d={`M${px - w / 2} ${yF + 16} L${px + w / 2} ${yF + 16} L${px + w / 2 + 6} ${yF + 106} L${px - w / 2 - 6} ${yF + 106} Z`} fill="#C9BBA6" stroke={C.ink} strokeWidth="3.5" strokeLinejoin="round" />
            <path d={`M${px + 2} ${yF + 16} L${px + w / 2} ${yF + 16} L${px + w / 2 + 6} ${yF + 106} L${px + 4} ${yF + 106} Z`} fill="#A8987F" />
            <path d={`M${px - w / 2 - 10} ${yF + 108} q14 -5 28 0 t28 0`} fill="none" stroke={C.paperCard} strokeWidth="3.5" strokeLinecap="round" opacity="0.85" />
            <line x1={px - w / 2} y1={yF + 124} x2={px + w / 2} y2={yF + 124} stroke={C.silverLight} strokeWidth="6" strokeDasharray="10 6" opacity="0.38" />
          </g>
        );
      })}

      {/* front row (6 vày phía trước) */}
      {[1, 2, 3, 4, 5, 6].map((n) => (
        <ObliqueArchTruss key={`f${n}`} x={x0 + (n - 1) * Ls} deck={yF} />
      ))}
    </g>
  );
};

export type RiverBridgeSceneProps = {
  readonly gid: string;
  readonly bridgeType?: BridgeType;
  readonly perspective?: "side" | "oblique";
  readonly spanCount?: number;
  readonly showAbutments?: boolean;
  readonly fullWidth?: boolean;
  readonly horizonLandmarks?: ReadonlyArray<HorizonLandmark>;
  readonly excludedLandmarks?: ReadonlyArray<HorizonLandmark>;
  readonly birds?: boolean;
  /** Ratio of stage height below shoreline (default 0.36). Overridden if bridgeTopY is specified. */
  readonly waterHeightRatio?: number;
  /** Optional explicit top Y of TruongTienBridge SVG (for exact alignment with overlays). */
  readonly bridgeTopY?: number;
  readonly tall?: boolean;
  readonly variant?: BackdropVariant;
  readonly bridgeProps?: Omit<TruongTienBridgeProps, "width" | "id" | "fullWidth" | "showAbutments" | "tall">;
  readonly boat?: boolean | { x: number; y: number; s?: number; flip?: boolean };
  readonly clouds?: ReadonlyArray<CloudPlacement>;
  readonly cloudSafeMargin?: number;
  readonly reflections?: ReadonlyArray<{ x: number; w: number; color?: string }>;
  /** SVG children rendered INSIDE the panel SVG behind cards/mascot (overlays glued to the bridge). */
  readonly bridgeUnderlay?: React.ReactNode;
  readonly bridgeOverlay?: React.ReactNode;
};

/**
 * Unified root Scene Layer combining SkyLayer + Horizon + RiverWater + full-width Bridge System (Laws 1, 3, 4, 5, 7).
 */
export const RiverBridgeScene: React.FC<RiverBridgeSceneProps> = ({
  gid,
  bridgeType = "truong_tien",
  perspective = "side",
  spanCount = 6,
  showAbutments = true,
  fullWidth = true,
  horizonLandmarks = DEFAULT_BRIDGE_LANDMARKS,
  excludedLandmarks,
  birds = true,
  waterHeightRatio = 0.36,
  bridgeTopY,
  tall = true,
  variant = "day",
  bridgeProps,
  boat = false,
  clouds = [],
  cloudSafeMargin = 95,
  reflections = [{ x: STAGE_W / 2, w: 880 }],
  bridgeUnderlay,
  bridgeOverlay,
}) => {
  if (!fullWidth || !showAbutments) {
    throw new Error(`RiverBridgeScene CRITICAL [Law 1]: Bridges across rivers must set fullWidth=true and showAbutments=true.`);
  }
  if (spanCount !== 6 && bridgeType === "truong_tien") {
    throw new Error(`RiverBridgeScene CRITICAL [Law 5]: Cau Truong Tien must have 6 spans (received ${spanCount}).`);
  }

  const isOblique = perspective === "oblique" || bridgeType === "truong_tien_oblique";
  const k = STAGE_W / 1200;
  const waterOffset = tall ? 310 * k : 262 * k;

  let resolvedHorizonY: number;
  let resolvedBridgeTopY: number;
  let bridgeSystemTop: number;
  let bridgeSystemBottom: number;

  if (isOblique) {
    resolvedHorizonY = OBL_BRIDGE.yF + OBL_BRIDGE.dy; // 584
    resolvedBridgeTopY = OBL_BRIDGE.yF + OBL_BRIDGE.dy - OBL_BRIDGE.Hs; // 464
    bridgeSystemTop = OBL_BRIDGE.yF + OBL_BRIDGE.dy - OBL_BRIDGE.Hs; // 464
    bridgeSystemBottom = OBL_BRIDGE.yF + 130; // 850 (height = 386px >= 28% stage)
  } else {
    resolvedBridgeTopY = bridgeTopY ?? Math.round(STAGE_H * (1 - waterHeightRatio) - waterOffset);
    resolvedHorizonY = Math.round(resolvedBridgeTopY + waterOffset);
    const geo = sideBridgeGeo(resolvedBridgeTopY, tall);
    bridgeSystemTop = Math.round(geo.archTop);
    bridgeSystemBottom = Math.round(geo.bottom);
  }

  const bridgeSystemHeight = Math.max(0, bridgeSystemBottom - bridgeSystemTop);
  const boatCfg = typeof boat === "object" ? boat : { x: 640, y: Math.min(1110, resolvedHorizonY + 140), s: 0.78, flip: false };

  return (
    <svg
      width={STAGE_W}
      height={STAGE_H}
      viewBox={`0 0 ${STAGE_W} ${STAGE_H}`}
      style={{ position: "absolute", left: 0, top: 0 }}
      data-scene-gid={gid}
      data-bridge-min-ratio={BRIDGE_MIN_HEIGHT_RATIO}
    >
      <SkyLayer
        gid={gid}
        variant={variant}
        horizonY={resolvedHorizonY}
        clouds={clouds}
        cloudSafeMargin={cloudSafeMargin}
        horizonLandmarks={horizonLandmarks}
        excludedLandmarks={excludedLandmarks ?? (bridgeType.startsWith("truong_tien") ? ["thien_mu"] : [])}
        birds={birds}
      />

      <g data-layer-type="river" data-river-y={resolvedHorizonY} data-river-bottom={STAGE_H}>
        <RiverWater top={resolvedHorizonY} bottom={STAGE_H} variant={variant} gid={gid} reflections={reflections} />
      </g>

      {boat ? <Sampan x={boatCfg.x} y={boatCfg.y} s={boatCfg.s} flip={boatCfg.flip} /> : null}

      {bridgeUnderlay}

      <g
        data-layer-type="bridge_system"
        data-id={`${gid}-bridge-system`}
        data-bridge-type={bridgeType}
        data-perspective={perspective}
        data-left-abutment={0}
        data-right-abutment-end={STAGE_W}
        data-stage-width={STAGE_W}
        data-bridge-top={bridgeSystemTop}
        data-bridge-bottom={bridgeSystemBottom}
        data-bridge-height={bridgeSystemHeight}
        data-horizon-y={resolvedHorizonY}
        data-x={0}
        data-y={bridgeSystemTop}
        data-w={STAGE_W}
        data-h={bridgeSystemHeight}
      >
        {isOblique ? (
          <FullWidthObliqueBridge />
        ) : (
          <g transform={`translate(0 ${resolvedBridgeTopY})`}>
            <TruongTienBridge width={STAGE_W} id={`${gid}-br`} fullWidth showAbutments extendedBanks tall={tall} {...bridgeProps} />
          </g>
        )}
      </g>

      {bridgeOverlay}
    </svg>
  );
};
