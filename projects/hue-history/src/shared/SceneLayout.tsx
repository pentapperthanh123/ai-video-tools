import React from "react";
import { AbsoluteFill } from "remotion";
import { GrainOverlay, PaperBackground } from "./Paper";
import { PanelSizeProvider } from "./Reveal";
import { C, FONT_BODY, LAYOUT, RADIUS, STROKE, hardShadow } from "./tokens";

/**
 * Locked 9:16 frame used by EVERY cover and scene of the series.
 *
 *  y=140  ┌──────── title box (420px ≈ 21.9%) ────────┐
 *  y=560  └───────────────────────────────────────────┘
 *         gap 40px (2.1%)  ← never larger than 5%
 *  y=600  ┌──────── main illustration panel ──────────┐
 *         │ 984 x 1280 (66.7%) — children are laid    │
 *         │ out in PANEL coordinates (0..984, 0..1280) │
 *  y=1880 └───────────────────────────────────────────┘
 */
export type SceneLayoutProps = {
  readonly kicker: string; // e.g. "TẬP 01 · HỒI 2"
  readonly badge?: string; // e.g. "1897–1900"
  readonly title: React.ReactNode; // big headline (use <Hl> for highlight boxes)
  readonly subtitle?: React.ReactNode;
  readonly titleAlign?: "left" | "center";
  readonly titleSize?: number;
  readonly panelBg?: string;
  readonly showSafeZones?: boolean;
  readonly children: React.ReactNode;
};

/** Highlight box for keywords inside titles. */
export const Hl: React.FC<{
  readonly children: React.ReactNode;
  readonly bg?: string;
  readonly color?: string;
  readonly rotate?: number;
}> = ({ children, bg = C.gold, color = C.ink, rotate = -1.5 }) => (
  <span
    style={{
      display: "inline-block",
      backgroundColor: bg,
      color,
      border: `${STROKE.mid}px solid ${C.ink}`,
      borderRadius: RADIUS.chip,
      padding: "0 18px 4px",
      boxShadow: hardShadow(C.ink, 6),
      rotate: `${rotate}deg`,
      lineHeight: 1.12,
    }}
  >
    {children}
  </span>
);

/** Colored word inside a title (no box). */
export const Tint: React.FC<{ readonly children: React.ReactNode; readonly color?: string }> = ({
  children,
  color = C.terracotta,
}) => <span style={{ color }}>{children}</span>;

export const ChannelMark: React.FC = () => (
  <svg width="74" height="74" viewBox="0 0 74 74">
    <circle cx="37" cy="37" r="33" fill={C.indigo} stroke={C.ink} strokeWidth="4" />
    {/* mini non la + river wave = channel logo */}
    <path d="M14 38 L37 16 L60 38 Z" fill={C.goldSoft} stroke={C.ink} strokeWidth="3.5" strokeLinejoin="round" />
    <path d="M14 50 Q22 44 30 50 T46 50 T62 50" fill="none" stroke={C.riverLight} strokeWidth="4" strokeLinecap="round" />
  </svg>
);

export const SceneLayout: React.FC<SceneLayoutProps> = ({
  kicker,
  badge,
  title,
  subtitle,
  titleAlign = "left",
  titleSize = 84,
  panelBg = C.paperDeep,
  showSafeZones = false,
  children,
}) => {
  const { marginX, titleTop, titleH, panelTop, panelW, panelH } = LAYOUT;
  return (
    <AbsoluteFill style={{ fontFamily: FONT_BODY, color: C.ink }}>
      <PaperBackground />

      {/* TITLE BOX */}
      <div
        data-layer-type="header_box"
        style={{
          position: "absolute",
          left: marginX,
          top: titleTop,
          width: panelW,
          height: titleH,
          boxSizing: "border-box",
          backgroundColor: C.paperCard,
          border: `${STROKE.main}px solid ${C.ink}`,
          borderRadius: RADIUS.box,
          boxShadow: hardShadow(C.indigo),
          padding: "22px 34px 26px",
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
        }}
      >
        <GrainOverlay opacity={0.6} seed={3} />
        <div style={{ display: "flex", alignItems: "center", gap: 14, position: "relative" }}>
          <span
            style={{
              backgroundColor: C.indigo,
              color: C.paper,
              fontWeight: 800,
              fontSize: 26,
              letterSpacing: 1.5,
              padding: "6px 14px",
              borderRadius: 8,
              border: `3px solid ${C.ink}`,
            }}
          >
            {kicker}
          </span>
          {badge ? (
            <span
              style={{
                color: C.terracotta,
                fontWeight: 800,
                fontSize: 28,
                letterSpacing: 1,
              }}
            >
              {badge}
            </span>
          ) : null}
          <div style={{ flex: 1 }} />
          <ChannelMark />
        </div>
        <div
          style={{
            position: "relative",
            flex: 1,
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            textAlign: titleAlign,
            alignItems: titleAlign === "center" ? "center" : "flex-start",
            gap: 10,
          }}
        >
          <div
            style={{
              fontSize: titleSize,
              fontWeight: 900,
              lineHeight: 1.08,
              letterSpacing: -1,
              color: C.indigo,
            }}
          >
            {title}
          </div>
          {subtitle ? (
            <div style={{ fontSize: 34, fontWeight: 700, color: C.indigoSoft, lineHeight: 1.25 }}>{subtitle}</div>
          ) : null}
        </div>
      </div>

      {/* MAIN PANEL */}
      <div
        style={{
          position: "absolute",
          left: marginX,
          top: panelTop,
          width: panelW,
          height: panelH,
          boxSizing: "border-box",
          border: `${STROKE.main}px solid ${C.ink}`,
          borderRadius: RADIUS.box,
          boxShadow: hardShadow(C.ink),
          backgroundColor: panelBg,
          overflow: "hidden",
        }}
      >
        {/* inner content uses panel coords; border eats 5px, so offset -5 to keep 0..984 mapping */}
        <div data-panel-root="true" style={{ position: "absolute", left: -STROKE.main, top: -STROKE.main, width: panelW, height: panelH }}>
          <PanelSizeProvider w={panelW} h={panelH}>
            {children}
          </PanelSizeProvider>
        </div>
      </div>

      {showSafeZones ? (
        <AbsoluteFill style={{ pointerEvents: "none" }}>
          <div style={{ position: "absolute", left: 930, top: 880, width: 150, height: 720, background: "rgba(255,0,0,0.25)" }} />
          <div style={{ position: "absolute", left: 0, top: 1600, width: 1080, height: 320, background: "rgba(255,0,0,0.18)" }} />
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};

/** Absolute box in PANEL coordinates. */
export const At: React.FC<{
  readonly x: number;
  readonly y: number;
  readonly w?: number;
  readonly h?: number;
  readonly rotate?: number;
  readonly z?: number;
  readonly children: React.ReactNode;
  readonly style?: React.CSSProperties;
}> = ({ x, y, w, h, rotate = 0, z, children, style }) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top: y,
      width: w,
      height: h,
      rotate: rotate ? `${rotate}deg` : undefined,
      zIndex: z,
      ...style,
    }}
  >
    {children}
  </div>
);

/** Full-panel SVG layer (viewBox 0 0 984 1280) for illustrations and arrows. */
export const PanelSvg: React.FC<{ readonly children: React.ReactNode; readonly z?: number }> = ({ children, z }) => (
  <svg
    width={LAYOUT.panelW}
    height={LAYOUT.panelH}
    viewBox={`0 0 ${LAYOUT.panelW} ${LAYOUT.panelH}`}
    style={{ position: "absolute", left: 0, top: 0, zIndex: z, overflow: "visible" }}
  >
    {children}
  </svg>
);
