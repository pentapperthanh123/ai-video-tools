import React from "react";
import { AutoFitText } from "@core/layout/AutoFitText";
import { CONCRETE, FACE, STEEL } from "../../episodes/ep02/set";
import { display, GOLD, OnBoard, PAPER, pj, pop, RED, W } from "../../sheet/kit";
import { clamp01, type ShotSpec, type V3 } from "../../three/spec";
import { FONT_BODY, FONT_DISPLAY, INK } from "../../tokens";
import type { OutroHighlight, OutroHighlightTone } from "./types";

/** Keeps the final 2 words together with NBSP so Vietnamese teaser questions never leave a single orphan word. */
export const preventOrphan = (text: string): string => {
  const words = text.trim().split(/\s+/);
  if (words.length <= 3) return text.trim();
  const tail = words.splice(-2).join("\u00A0");
  return `${words.join(" ")} ${tail}`;
};

const H = (W * 16) / 9;

const TONE_STYLE: Readonly<Record<OutroHighlightTone, { bg: string; fg: string; accent: string; line: string }>> = {
  stone: { bg: "#3b322b", fg: PAPER, accent: GOLD, line: GOLD },
  steel: { bg: "#1c55a8", fg: PAPER, accent: "#ffd23a", line: "#8fd3ff" },
  gold: { bg: GOLD, fg: INK, accent: RED, line: GOLD },
  red: { bg: RED, fg: PAPER, accent: GOLD, line: "#ff9a76" },
};

/** Tier 1 (y: 15%–34%): floating episode tab anchored top-left over a clean left-aligned teaser question card. */
export const NextEpisodeCard: React.FC<{
  readonly label: string;
  readonly question: string;
  readonly t: number;
  readonly leftPx: number;
  readonly topPx: number;
  readonly widthPx: number;
  readonly heightPx: number;
}> = ({ label, question, t, leftPx, topPx, widthPx, heightPx }) => {
  const enter = pop(t, 0.0, 14, 185, 0.72);
  const padX = 32;
  const padTop = 34;
  const padBot = 22;
  const textW = Math.max(120, widthPx - padX * 2);
  const textH = Math.max(80, heightPx - padTop - padBot);
  return (
    <div
      data-outro-tier="next-card"
      style={{
        position: "absolute",
        left: leftPx,
        top: topPx,
        width: widthPx,
        opacity: clamp01(enter * 1.4),
        transform: `translateY(${(1 - enter) * -32}px)`,
      }}
    >
      {/* Question Card */}
      <div
        style={{
          position: "relative",
          width: widthPx,
          height: heightPx,
          background: PAPER,
          border: `6px solid ${INK}`,
          borderRadius: 24,
          boxShadow: `10px 11px 0 ${INK}`,
          boxSizing: "border-box",
          overflow: "hidden",
        }}
      >
        {/* Subtle left accent bar linking the tab visually down the card */}
        <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 12, background: RED }} />
        <div style={{ position: "relative", left: padX + 4, top: padTop, width: textW - 4, height: textH }}>
          <AutoFitText
            text={preventOrphan(question)}
            width={textW - 4}
            height={textH}
            fontFamily={FONT_DISPLAY}
            fontWeight={800}
            color={INK}
            align="left"
            valign="center"
            lineHeight={1.12}
            minPx={32}
            maxPx={62}
            maxLines={3}
          />
        </div>
      </div>

      {/* Floating Episode Tab on Top-Left Edge */}
      <div
        style={{
          position: "absolute",
          left: 24,
          top: -32,
          background: RED,
          color: PAPER,
          border: `5px solid ${INK}`,
          borderRadius: 14,
          padding: "5px 22px 3px",
          boxShadow: `5px 5px 0 ${INK}`,
          ...display(38, PAPER),
          letterSpacing: 1.5,
          transform: `scale(${0.86 + 0.14 * pop(t, 0.04, 12, 220)})`,
          transformOrigin: "0% 100%",
        }}
      >
        {label}
      </div>
    </div>
  );
};

const renderAccented = (label: string, accent: string | undefined, accentColor: string): React.ReactNode => {
  if (!accent) return label;
  const idx = label.indexOf(accent);
  if (idx < 0) return label;
  return (
    <>
      {label.slice(0, idx)}
      <span
        style={{
          color: accentColor,
          textDecoration: "underline",
          textDecorationThickness: 4,
          textUnderlineOffset: 5,
        }}
      >
        {accent}
      </span>
      {label.slice(idx + accent.length)}
    </>
  );
};

/** 3D → 2D SVG callout lines and crisp non-occluding micro-chips synced every frame to the camera. */
export const CalloutOverlay: React.FC<{
  readonly shot: ShotSpec;
  readonly t: number;
  readonly highlights: readonly OutroHighlight[];
  readonly anchors: Readonly<Record<string, V3>>;
  readonly minX: number;
  readonly maxX: number;
  readonly minY: number;
  readonly maxY: number;
}> = ({ shot, t, highlights, anchors, minX, maxX, minY, maxY }) => {
  if (highlights.length === 0) return null;
  const lineProg = clamp01((t - 0.24) / 0.34);
  const chipPop = pop(t, 0.36, 13, 210, 0.7);
  const items = highlights
    .map((h) => {
      const world = anchors[h.targetId];
      if (!world) return null;
      const p = pj(shot, t, world);
      if (!p.on) return null;
      const lx = Math.max(minX + 120, Math.min(maxX - 120, p.x + h.offsetPx[0]));
      const ly = Math.max(minY + 36, Math.min(maxY - 36, p.y + h.offsetPx[1]));
      return { h, p, lx, ly };
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);

  if (items.length === 0) return null;

  return (
    <>
      <svg viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0, width: W, height: H, pointerEvents: "none" }}>
        {items.map(({ h, p, lx, ly }) => {
          const st = TONE_STYLE[h.tone] ?? TONE_STYLE.gold;
          const dx = lx - p.x;
          const dy = ly - p.y;
          const len = Math.max(1, Math.hypot(dx, dy));
          return (
            <g key={h.id}>
              {/* Outer dark ink stroke for clean contrast over glowing trusses */}
              <line
                x1={p.x}
                y1={p.y}
                x2={lx}
                y2={ly}
                stroke={INK}
                strokeWidth={9}
                strokeLinecap="round"
                strokeDasharray={len}
                strokeDashoffset={len * (1 - lineProg)}
                opacity={lineProg > 0.01 ? 0.9 : 0}
              />
              <line
                x1={p.x}
                y1={p.y}
                x2={lx}
                y2={ly}
                stroke={st.line}
                strokeWidth={4.5}
                strokeLinecap="round"
                strokeDasharray={len}
                strokeDashoffset={len * (1 - lineProg)}
                opacity={lineProg > 0.01 ? 1 : 0}
              />
              {/* Pulsing target anchor dot */}
              <circle cx={p.x} cy={p.y} r={12 * clamp01(lineProg * 1.4)} fill="none" stroke={st.line} strokeWidth={3} opacity={0.7} />
              <circle cx={p.x} cy={p.y} r={7 * clamp01(lineProg * 1.5)} fill={st.line} stroke={INK} strokeWidth={3} />
            </g>
          );
        })}
      </svg>

      {items.map(({ h, lx, ly }) => {
        const st = TONE_STYLE[h.tone] ?? TONE_STYLE.gold;
        return (
          <div
            key={h.id}
            style={{
              position: "absolute",
              left: lx,
              top: ly,
              transform: `translate(-50%, -50%) scale(${0.7 + 0.3 * chipPop})`,
              opacity: clamp01(chipPop * 1.5),
              background: st.bg,
              color: st.fg,
              border: `4.5px solid ${INK}`,
              borderRadius: 14,
              padding: "6px 18px 5px",
              boxShadow: `5px 6px 0 ${INK}`,
              whiteSpace: "nowrap",
              ...display(33, st.fg),
              letterSpacing: 0.6,
            }}
          >
            {renderAccented(h.label, h.accent, st.accent)}
          </div>
        );
      })}
    </>
  );
};

/** 3D-mapped Vietnamese lettering directly on the bridge-end dual nameplates (ep01 outro preset). */
const U = 200;
const midCol: React.CSSProperties = { display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" };

export const DualNameplateText3D: React.FC<{ readonly shot: ShotSpec }> = ({ shot }) => {
  const edge = "4px 5px 0 rgba(36,23,38,0.88)";
  const line = (size: number, color = "#ffd63f"): React.CSSProperties => ({ ...display(size, color), lineHeight: 1.04, textShadow: edge });
  return (
    <>
      <OnBoard shot={shot} face={FACE.concrete(1)} w={(CONCRETE.w - 0.5) * U} h={(CONCRETE.h - 0.5) * U} style={midCol}>
        <div style={{ ...line(74), letterSpacing: 12 }}>CẦU</div>
        <div style={{ ...line(88, "#fff0a0"), marginTop: -4, whiteSpace: "nowrap" }}>
          TR<span style={{ color: "#ff7a59", textDecoration: "underline", textDecorationThickness: 7 }}>ƯỞ</span>NG TIỀN
        </div>
        <div style={{ ...line(38), marginTop: 14 }}>KHÔI PHỤC 1991 - 1995</div>
        <div style={{ ...line(38), marginTop: 2 }}>DÀI 402,60 M</div>
      </OnBoard>
      <OnBoard shot={shot} face={FACE.steel(1)} w={STEEL.w * U} h={STEEL.h * U} style={{ ...midCol, justifyContent: "flex-start", paddingTop: 44 }}>
        <div style={{ fontFamily: FONT_BODY, fontWeight: 800, fontSize: 33, lineHeight: 1.18, color: "#f7fafc", textShadow: "2px 3px 0 rgba(36,23,38,0.9)" }}>CẦU</div>
        <div style={{ fontFamily: FONT_BODY, fontWeight: 800, fontSize: 36, lineHeight: 1.18, color: "#ffe27a", textShadow: "2px 3px 0 rgba(36,23,38,0.9)", whiteSpace: "nowrap" }}>
          TR<span style={{ color: "#ff7a59", textDecoration: "underline", textDecorationThickness: 3.5 }}>À</span>NG TIỀN
        </div>
        <div style={{ fontFamily: FONT_BODY, fontWeight: 800, fontSize: 25, lineHeight: 1.2, color: "#f7fafc", marginTop: 16, textShadow: "2px 3px 0 rgba(36,23,38,0.9)" }}>C.TY CẦU 1</div>
        <div style={{ fontFamily: FONT_BODY, fontWeight: 800, fontSize: 25, lineHeight: 1.2, color: "#f7fafc", textShadow: "2px 3px 0 rgba(36,23,38,0.9)" }}>THĂNG LONG</div>
        <div style={{ width: 84, height: 4, background: "#f7fafc", boxShadow: `2px 3px 0 ${INK}`, margin: "16px 0 12px" }} />
        <div style={{ fontFamily: FONT_BODY, fontWeight: 700, fontSize: 22, color: "#f7fafc", textShadow: "2px 2px 0 rgba(36,23,38,0.85)" }}>Khôi phục:</div>
        <div style={{ fontFamily: FONT_BODY, fontWeight: 800, fontSize: 30, color: "#f7fafc", textShadow: "2px 3px 0 rgba(36,23,38,0.9)" }}>1991-1995</div>
        <svg width={82} height={38} viewBox="0 0 96 44" style={{ marginTop: 10 }}>
          <g fill="none" stroke={INK} strokeWidth={7} transform="translate(2 3)"><path d="M48 40C36 28 36 14 48 4C60 14 60 28 48 40ZM44 38C28 38 18 28 14 14C28 16 38 24 44 38ZM52 38C68 38 78 28 82 14C68 16 58 24 52 38Z" /></g>
          <g fill="#f7fafc" stroke="#8b98a5" strokeWidth={2}><path d="M48 40C36 28 36 14 48 4C60 14 60 28 48 40ZM44 38C28 38 18 28 14 14C28 16 38 24 44 38ZM52 38C68 38 78 28 82 14C68 16 58 24 52 38Z" /></g>
        </svg>
      </OnBoard>
    </>
  );
};
