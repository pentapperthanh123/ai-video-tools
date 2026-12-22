import React from "react";
import { Img, staticFile } from "remotion";
import { GrainOverlay } from "./Paper";
import { Beat } from "./Reveal";
import { C, FONT_BODY, FONT_COMIC, RADIUS, STROKE, hardShadow } from "./tokens";

/* ------------------------------------------------------------------ */
/* DISTRESSED STAMP                                                    */
/* ------------------------------------------------------------------ */

export const STAMPS = {
  KHONG_PHAI_GOC: "KHÔNG PHẢI GỐC!",
  TRAT_LAT: "TRẬT LẤT!",
  LOAI: "LOẠI",
  TIN_DON: "TIN ĐỒN!",
  TRUYEN_MIENG: "TRUYỀN MIỆNG",
  BAO_VAT: "BẢO VẬT QUỐC GIA",
  TRUNG_THAU: "TRÚNG THẦU",
  CHINH_CHU: "CHÍNH CHỦ",
  SAI: "SAI!",
  CAN_XAC_MINH: "CẦN XÁC MINH",
} as const;

type StampProps = {
  readonly text: string;
  readonly color?: "red" | "green" | "indigo" | "gold";
  readonly size?: number; // font size
  readonly rotate?: number;
  readonly sub?: string; // small second line (e.g. date)
  readonly id: string; // unique per scene
  readonly parentId?: string;
  readonly style?: React.CSSProperties;
};

const STAMP_COLORS = { red: C.terracotta, green: C.stampGreen, indigo: C.indigo, gold: "#9C7420" };

/** Rubber stamp with double border, worn ink speckles and rough edges. */
export const Stamp: React.FC<StampProps> = ({ text, color = "red", size = 64, rotate = -8, sub, id, parentId, style }) => {
  const col = STAMP_COLORS[color];
  const w = Math.round(text.length * size * 0.66 + size * 1.2);
  const h = Math.round(size * (sub ? 2.45 : 1.95));
  return (
    <svg data-layer-type="ui_pill" data-id={id} data-parent-id={parentId} width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ rotate: `${rotate}deg`, overflow: "visible", ...style }}>
      <defs>
        <filter id={`${id}-wear`} x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.55" numOctaves="2" seed="4" result="n" />
          <feColorMatrix in="n" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  2.6 0 0 0 -0.95" result="a" />
          <feComponentTransfer in="a">
            <feFuncA type="discrete" tableValues="0 1 1 1 1 1 1" />
          </feComponentTransfer>
        </filter>
        <filter id={`${id}-edge`} x="-5%" y="-10%" width="110%" height="120%">
          <feTurbulence type="fractalNoise" baseFrequency="0.08" numOctaves="2" seed="9" result="t" />
          <feDisplacementMap in="SourceGraphic" in2="t" scale="4" />
        </filter>
        <mask id={`${id}-mask`}>
          <rect width={w} height={h} fill="#fff" filter={`url(#${id}-wear)`} />
        </mask>
      </defs>
      <g mask={`url(#${id}-mask)`} filter={`url(#${id}-edge)`}>
        <rect x="4" y="4" width={w - 8} height={h - 8} rx="14" fill={C.paperCard} fillOpacity="0.6" stroke={col} strokeWidth={size * 0.13} />
        <rect x={size * 0.2} y={size * 0.2} width={w - size * 0.4} height={h - size * 0.4} rx="9" fill="none" stroke={col} strokeWidth={size * 0.045} />
        <text
          x={w / 2}
          y={sub ? h * 0.56 : h * 0.73}
          textAnchor="middle"
          fontFamily={FONT_BODY}
          fontWeight={900}
          fontSize={size}
          letterSpacing={size * 0.03}
          fill={col}
        >
          {text}
        </text>
        {sub ? (
          <text x={w / 2} y={h * 0.84} textAnchor="middle" fontFamily={FONT_BODY} fontWeight={800} fontSize={size * 0.36} fill={col}>
            {sub}
          </text>
        ) : null}
      </g>
    </svg>
  );
};

/* ------------------------------------------------------------------ */
/* ATTACHMENTS: paper clip, push pin, tape                             */
/* ------------------------------------------------------------------ */

export const PaperClip: React.FC<{ readonly style?: React.CSSProperties }> = ({ style }) => (
  <svg width="44" height="96" viewBox="0 0 44 96" style={{ position: "absolute", ...style }}>
    <path
      d="M14 30 L14 78 C14 90 32 90 32 78 L32 16 C32 2 8 2 8 16 L8 70 C8 76 20 76 20 70 L20 26"
      fill="none"
      stroke={C.ink}
      strokeWidth="8"
      strokeLinecap="round"
    />
    <path
      d="M14 30 L14 78 C14 90 32 90 32 78 L32 16 C32 2 8 2 8 16 L8 70 C8 76 20 76 20 70 L20 26"
      fill="none"
      stroke={C.silver}
      strokeWidth="4"
      strokeLinecap="round"
    />
  </svg>
);

export const PushPin: React.FC<{ readonly color?: string; readonly style?: React.CSSProperties }> = ({ color = C.terracotta, style }) => (
  <svg width="46" height="52" viewBox="0 0 46 52" style={{ position: "absolute", ...style }}>
    <ellipse cx="25" cy="46" rx="10" ry="4" fill={C.ink} opacity="0.25" />
    <line x1="23" y1="30" x2="25" y2="46" stroke={C.ink} strokeWidth="3.5" strokeLinecap="round" />
    <circle cx="23" cy="20" r="15" fill={color} stroke={C.ink} strokeWidth="4" />
    <circle cx="18" cy="15" r="4.5" fill="#fff" opacity="0.7" />
  </svg>
);

export const Tape: React.FC<{ readonly w?: number; readonly rotate?: number; readonly style?: React.CSSProperties }> = ({ w = 110, rotate = -12, style }) => (
  <div
    style={{
      position: "absolute",
      width: w,
      height: 34,
      background: C.tape,
      border: `2px solid rgba(30,30,30,0.35)`,
      rotate: `${rotate}deg`,
      clipPath: "polygon(3% 0, 97% 4%, 100% 50%, 96% 100%, 2% 96%, 0 50%)",
      zIndex: 5,
      ...style,
    }}
  />
);

/* ------------------------------------------------------------------ */
/* DOSSIER CARD                                                        */
/* ------------------------------------------------------------------ */

export type Attach = "clip" | "pin" | "tape" | "tapeCorners";

type DossierProps = {
  readonly id?: string;
  readonly w: number;
  readonly title?: string; // folder tab text
  readonly tabColor?: string;
  readonly attach?: readonly Attach[];
  readonly bg?: string;
  readonly shadow?: string;
  readonly padding?: string;
  readonly children: React.ReactNode;
  readonly style?: React.CSSProperties;
};

/** Archive file card: folder tab + paper + hard shadow + clip/pin/tape. */
export const DossierCard: React.FC<DossierProps> = ({
  id,
  w,
  title,
  tabColor = C.gold,
  attach = ["clip"],
  bg = C.paperCard,
  shadow = C.indigo,
  padding = "18px 22px",
  children,
  style,
}) => (
  <div data-layer-type="ui_card" data-id={id} style={{ position: "relative", width: w, ...style }}>
    {title ? (
      <div
        data-layer-type="ui_pill"
        data-parent-id={id}
        style={{
          display: "inline-block",
          marginLeft: 22,
          backgroundColor: tabColor,
          border: `${STROKE.mid}px solid ${C.ink}`,
          borderBottom: "none",
          borderRadius: "12px 12px 0 0",
          padding: "4px 16px 2px",
          fontFamily: FONT_BODY,
          fontWeight: 900,
          fontSize: 22,
          letterSpacing: 1,
          color: C.ink,
          position: "relative",
          top: 2,
        }}
      >
        {title}
      </div>
    ) : null}
    <div
      style={{
        position: "relative",
        backgroundColor: bg,
        border: `${STROKE.mid}px solid ${C.ink}`,
        borderRadius: RADIUS.card,
        boxShadow: hardShadow(shadow, 8),
        padding,
        paddingRight: attach.includes("clip") ? 58 : undefined,
        fontFamily: FONT_BODY,
        overflow: "visible",
      }}
    >
      <div style={{ position: "absolute", inset: 0, borderRadius: RADIUS.card, overflow: "hidden", pointerEvents: "none" }}>
        <GrainOverlay opacity={0.7} seed={8} />
      </div>
      <div data-card-body="true" style={{ position: "relative" }}>{children}</div>
    </div>
    {attach.includes("clip") ? <PaperClip style={{ right: 12, top: title ? -10 : -44, zIndex: 6 }} /> : null}
    {attach.includes("pin") ? <PushPin style={{ right: 18, top: title ? -8 : -22, zIndex: 6 }} /> : null}
    {attach.includes("tape") ? (
      title ? <Tape w={96} style={{ right: -34, top: 18 }} rotate={38} /> : <Tape style={{ left: w / 2 - 55, top: -16 }} rotate={-4} />
    ) : null}
    {attach.includes("tapeCorners") ? (
      <>
        {title ? <Tape w={92} rotate={38} style={{ left: -30, bottom: 4 }} /> : <Tape w={92} rotate={-38} style={{ left: -26, top: -6 }} />}
        <Tape w={92} rotate={38} style={{ right: -26, top: title ? 30 : -6 }} />
      </>
    ) : null}
  </div>
);

/** Tiny typed line inside dossier cards. */
export const Field: React.FC<{ readonly k?: string; readonly children: React.ReactNode; readonly size?: number; readonly color?: string }> = ({
  k,
  children,
  size = 30,
  color = C.ink,
}) => (
  <div style={{ fontSize: size, fontWeight: 800, lineHeight: 1.2, color }}>
    {k ? <span style={{ fontWeight: 700, color: C.indigoSoft, fontSize: size * 0.72, marginRight: 8 }}>{k}</span> : null}
    {children}
  </div>
);

/* ------------------------------------------------------------------ */
/* POLAROID (archival photo or illustrated reconstruction)             */
/* ------------------------------------------------------------------ */

type PolaroidProps = {
  readonly w: number;
  readonly h: number; // image area height
  readonly src?: string; // path under public/, e.g. "assets/cards/eiffel_1889.png"
  readonly caption: string;
  readonly credit?: string; // short attribution (author · licence) — REQUIRED for archival photos
  readonly kind?: "archival_photo" | "illustrated_reconstruction";
  readonly rotate?: number;
  readonly children?: React.ReactNode; // fallback illustration (SVG) when no src
  readonly style?: React.CSSProperties;
};

export const Polaroid: React.FC<PolaroidProps> = ({ w, h, src, caption, credit, kind = "archival_photo", rotate = -3, children, style }) => {
  const compact = w < 240;
  const pad = compact ? 8 : 12;
  const archival = kind === "archival_photo";
  const badge = compact ? (archival ? "TƯ LIỆU" : "DỰNG LẠI") : archival ? "ẢNH TƯ LIỆU" : "MINH HỌA DỰNG LẠI";
  return (
    <div
      style={{
        position: "relative",
        width: w,
        backgroundColor: "#FFFDF7",
        border: `${STROKE.mid}px solid ${C.ink}`,
        borderRadius: 6,
        padding: `${pad}px ${pad}px 0`,
        boxShadow: hardShadow(C.ink, compact ? 6 : 8),
        rotate: `${rotate}deg`,
        boxSizing: "border-box",
        ...style,
      }}
    >
      <Tape w={compact ? 64 : 96} rotate={-6} style={{ left: w / 2 - (compact ? 32 : 48), top: compact ? -14 : -18, height: compact ? 24 : 34 }} />
      <div style={{ position: "relative", width: w - pad * 2 - 8, height: h, overflow: "hidden", border: `3px solid ${C.ink}`, backgroundColor: C.paperShade }}>
        {src ? (
          <Img
            src={staticFile(src)}
            style={{ width: "100%", height: "100%", objectFit: "cover", filter: "grayscale(0.3) sepia(0.35) contrast(1.1)" }}
          />
        ) : (
          children
        )}
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundImage: `radial-gradient(rgba(30,30,30,0.2) 1.1px, transparent 1.5px)`,
            backgroundSize: "6px 6px",
            mixBlendMode: "multiply",
            pointerEvents: "none",
          }}
        />
        <div
          style={{
            position: "absolute",
            left: 4,
            bottom: 4,
            backgroundColor: archival ? C.indigo : C.terracotta,
            color: C.paper,
            fontFamily: FONT_BODY,
            fontWeight: 800,
            fontSize: compact ? 11 : 14,
            letterSpacing: 0.5,
            padding: compact ? "1px 5px" : "3px 8px",
            borderRadius: 4,
            border: `2px solid ${C.ink}`,
          }}
        >
          {badge}
        </div>
      </div>
      <div style={{ fontFamily: FONT_COMIC, fontWeight: 800, fontSize: compact ? 18 : 26, lineHeight: 1.1, color: C.ink, padding: compact ? "5px 0 1px" : "8px 2px 2px", textAlign: "center" }}>
        {caption}
      </div>
      <div style={{ fontFamily: FONT_BODY, fontWeight: 600, fontSize: compact ? 11 : 13, color: C.indigoSoft, textAlign: "center", padding: compact ? "0 0 5px" : "0 0 8px", minHeight: 8, lineHeight: 1.15 }}>
        {credit ?? ""}
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* DASHED ARROW (use inside <PanelSvg> / any svg)                      */
/* ------------------------------------------------------------------ */

export const DashedArrow: React.FC<{
  readonly from: [number, number];
  readonly to: [number, number];
  readonly bend?: number; // perpendicular offset of the control point (px)
  readonly color?: string;
  readonly width?: number;
  readonly dash?: string;
  readonly head?: boolean;
}> = ({ from, to, bend = 40, color = C.ink, width = 5, dash = "14 10", head = true }) => {
  const [x1, y1] = from;
  const [x2, y2] = to;
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2;
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const cx = mx - (dy / len) * bend;
  const cy = my + (dx / len) * bend;
  // head direction = tangent at end (control -> end)
  const ang = Math.atan2(y2 - cy, x2 - cx);
  const hl = 22;
  const p1 = [x2 - hl * Math.cos(ang - 0.45), y2 - hl * Math.sin(ang - 0.45)];
  const p2 = [x2 - hl * Math.cos(ang + 0.45), y2 - hl * Math.sin(ang + 0.45)];
  return (
    <g>
      <path d={`M${x1} ${y1} Q${cx} ${cy} ${x2} ${y2}`} fill="none" stroke={C.paperCard} strokeWidth={width + 5} strokeLinecap="round" opacity="0.85" />
      <path d={`M${x1} ${y1} Q${cx} ${cy} ${x2} ${y2}`} fill="none" stroke={color} strokeWidth={width} strokeDasharray={dash} strokeLinecap="round" />
      <circle cx={x1} cy={y1} r={width + 2} fill={color} stroke={C.paperCard} strokeWidth="2" />
      {head ? <path d={`M${x2} ${y2} L${p1[0]} ${p1[1]} L${p2[0]} ${p2[1]} Z`} fill={color} stroke={C.ink} strokeWidth="2.5" strokeLinejoin="round" /> : null}
    </g>
  );
};

/* ------------------------------------------------------------------ */
/* SPEECH BUBBLE                                                       */
/* ------------------------------------------------------------------ */

export const SpeechBubble: React.FC<{
  readonly id?: string;
  readonly w: number;
  readonly tail?: "left" | "right" | "bottom-left" | "bottom-right" | "top-left" | "top-right";
  readonly size?: number;
  readonly bg?: string;
  readonly shout?: boolean;
  readonly children: React.ReactNode;
  readonly style?: React.CSSProperties;
}> = ({ id, w, tail = "bottom-left", size = 34, bg = "#FFFFFF", shout = false, children, style }) => {
  const tailStyle: Record<string, React.CSSProperties> = {
    left: { left: -34, top: "40%" },
    right: { right: -34, top: "40%", transform: "scaleX(-1)" },
    "bottom-left": { left: 34, bottom: -36, transform: "rotate(-90deg)" },
    "bottom-right": { right: 34, bottom: -36, transform: "rotate(-90deg) scaleY(-1)" },
    "top-left": { left: 34, top: -36, transform: "rotate(90deg) scaleY(-1)" },
    "top-right": { right: 34, top: -36, transform: "rotate(90deg)" },
  };
  return (
    <div data-layer-type="ui_card" data-id={id} style={{ position: "relative", width: w, ...style }}>
      <div
        data-card-body="true"
        style={{
          backgroundColor: bg,
          border: `${STROKE.main}px solid ${C.ink}`,
          borderRadius: shout ? 10 : 30,
          boxShadow: hardShadow(C.ink, 6),
          padding: "12px 22px 14px",
          fontFamily: FONT_COMIC,
          fontWeight: 800,
          fontSize: size,
          lineHeight: 1.12,
          color: C.ink,
          textAlign: "center",
        }}
      >
        {children}
      </div>
      <svg width="44" height="40" viewBox="0 0 44 40" style={{ position: "absolute", ...tailStyle[tail] }}>
        <path d="M44 6 L2 20 L44 34" fill={bg} stroke={C.ink} strokeWidth={STROKE.main} strokeLinejoin="round" />
        <rect x="40" y="9" width="8" height="22" fill={bg} />
      </svg>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* TIMELINE STRIP                                                      */
/* ------------------------------------------------------------------ */

export const TimelineStrip: React.FC<{
  readonly w: number;
  /** `at`: optional absolute episode second (beat sheet) at which this milestone pops in the video. */
  readonly items: ReadonlyArray<{ year: string; label?: string; at?: number }>;
  readonly active?: readonly number[];
  readonly size?: number;
}> = ({ w, items, active = [], size = 26 }) => (
  <div style={{ position: "relative", width: w, height: items.some((it) => it.label) ? size * 4.4 : size * 3.4, fontFamily: FONT_BODY }}>
    <div style={{ position: "absolute", left: 10, right: 10, top: size * 0.9, height: 10, backgroundColor: C.indigo, border: `3px solid ${C.ink}`, borderRadius: 6 }} />
    <div style={{ position: "absolute", inset: 0, display: "flex", justifyContent: "space-between" }}>
      {items.map((it, i) => {
        const on = active.includes(i);
        return (
          <Beat inline key={it.year + i} at={it.at} fx="pop">
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", width: w / items.length }}>
            <div
              style={{
                width: size * 1.1,
                height: size * 1.1,
                borderRadius: "50%",
                marginTop: size * 0.4,
                flexShrink: 0,
                backgroundColor: on ? C.gold : C.paperCard,
                border: `${STROKE.mid}px solid ${C.ink}`,
                boxSizing: "border-box",
              }}
            />
            <div style={{ fontWeight: 900, fontSize: size, color: on ? C.terracotta : C.indigo, marginTop: 4 }}>{it.year}</div>
            {it.label ? <div style={{ fontWeight: 700, fontSize: size * 0.62, color: C.indigoSoft, textAlign: "center", lineHeight: 1.1 }}>{it.label}</div> : null}
          </div>
          </Beat>
        );
      })}
    </div>
  </div>
);

/* ------------------------------------------------------------------ */
/* SIGNS & SYMBOLS                                                     */
/* ------------------------------------------------------------------ */

/** Big comic "≠" sign. */
export const NotEqual: React.FC<{ readonly size?: number; readonly color?: string }> = ({ size = 160, color = C.terracotta }) => (
  <svg width={size} height={size} viewBox="0 0 160 160">
    <circle cx="80" cy="80" r="72" fill={C.paperCard} stroke={C.ink} strokeWidth="7" />
    <rect x="34" y="52" width="92" height="18" rx="5" fill={color} stroke={C.ink} strokeWidth="5" />
    <rect x="34" y="90" width="92" height="18" rx="5" fill={color} stroke={C.ink} strokeWidth="5" />
    <rect x="72" y="22" width="18" height="116" rx="5" fill={color} stroke={C.ink} strokeWidth="5" transform="rotate(28 80 80)" />
  </svg>
);

/** Luggage-tag label tied with a string to a target (draw the string with DashedArrow if needed). */
export const Tag: React.FC<{
  readonly id?: string;
  readonly parentId?: string;
  readonly children: React.ReactNode;
  readonly color?: string;
  readonly size?: number;
  readonly rotate?: number;
  readonly style?: React.CSSProperties;
}> = ({ id, parentId, children, color = C.paperCard, size = 26, rotate = 0, style }) => (
  <div
    data-layer-type="ui_pill"
    data-id={id}
    data-parent-id={parentId}
    style={{
      position: "relative",
      display: "inline-flex",
      alignItems: "center",
      gap: 10,
      backgroundColor: color,
      border: `${STROKE.mid}px solid ${C.ink}`,
      borderRadius: "8px 18px 18px 8px",
      padding: "6px 18px 6px 12px",
      boxShadow: hardShadow(C.ink, 5),
      fontFamily: FONT_BODY,
      fontWeight: 900,
      fontSize: size,
      color: C.ink,
      rotate: `${rotate}deg`,
      whiteSpace: "nowrap",
      ...style,
    }}
  >
    <span style={{ width: 12, height: 12, borderRadius: "50%", border: `3px solid ${C.ink}`, backgroundColor: C.paper, flexShrink: 0 }} />
    {children}
  </div>
);
