import React from "react";
import { INK } from "../../tokens";
import {
  body,
  box,
  Dim,
  display,
  drift,
  GOLD,
  Ink,
  PAPER,
  Pill,
  Pin,
  pop,
  Put,
  RED,
  Stamp,
  TEAL,
  useT,
  W,
  win,
} from "../../sheet/kit";
import { NH } from "../../three/sets/nguyenHoang";
import { BEATS as B } from "./beats";
import { shotOf } from "./shots";
import { CH } from "./ui";

const Big: React.FC<{
  at: number;
  until: number;
  y: number;
  size: number;
  color?: string;
  r?: number;
  children: React.ReactNode;
}> = ({ at, until, y, size, color = PAPER, r = 0, children }) => {
  const t = useT();
  if (t < at || t >= until) return null;
  return (
    <Put x={W / 2} y={y} o={win(t, at, until, 0.06, 0.14)} s={0.58 + 0.42 * pop(t, at, 11, 220)} r={r + drift(t, 0.5, 2.2, y)}>
      <Ink size={size} color={color}>{children}</Ink>
    </Put>
  );
};

/** Dual scale comparison diagram matching Nguyễn Hoàng (380 m × 43 m) & Thuận An (2,36 km × 4 làn). */
const DualBridgeCard: React.FC<{ at: number; until: number }> = ({ at, until }) => {
  const t = useT();
  if (t < at || t >= until) return null;
  return (
    <Put x={W / 2} y={448} o={win(t, at, until, 0.1, 0.14)} s={0.76 + 0.24 * pop(t, at)} style={{ ...box(PAPER, INK, "16px 24px"), width: 850 }}>
      <div style={{ ...body(32, RED), textAlign: "center", marginBottom: 8 }}>HAI CÂY CẦU MỚI CỦA HUẾ</div>
      <svg width={790} height={134} viewBox="0 0 790 134" style={{ display: "block", margin: "0 auto" }}>
        <rect x={8} y={6} width={376} height={116} rx={12} fill="#fff2cc" stroke={INK} strokeWidth={4} />
        <text x={196} y={40} textAnchor="middle" style={{ ...display(24, INK) }}>NGUYỄN HOÀNG</text>
        <text x={196} y={74} textAnchor="middle" style={{ ...display(26, RED) }}>26/3/2025 · 64 LỌNG</text>
        <text x={196} y={104} textAnchor="middle" style={{ ...display(22, INK) }}>≈ 380 m × 43 m (6 làn)</text>

        <rect x={406} y={6} width={376} height={116} rx={12} fill="#d7f3f0" stroke={INK} strokeWidth={4} />
        <text x={594} y={40} textAnchor="middle" style={{ ...display(24, INK) }}>CỬA BIỂN THUẬN AN</text>
        <text x={594} y={74} textAnchor="middle" style={{ ...display(26, TEAL) }}>30/4/2026 · DÂY VĂNG</text>
        <text x={594} y={104} textAnchor="middle" style={{ ...display(22, INK) }}>≈ 2,36 km · 4 làn xe</text>
      </svg>
    </Put>
  );
};

export const Chapters: React.FC = () => {
  const t = useT();
  const cut1 = B.c1_bien;
  const cut2 = B.c2_6lan - 0.9;
  const cut3 = B.c3_64 - 0.7;
  const cut4 = B.c4_236 - 0.5;

  return (
    <>
      {t < CH.c1.end + 0.3 && (
        <>
          <Big at={0.12} until={cut1} y={335} size={92} color={GOLD} r={-2}>2 CẦU MỚI 2025–26</Big>
          <Pill x={W / 2} y={460} at={B.c1_long} until={cut1} size={36} bg={INK} fg={GOLD}>Nguyễn Hoàng · 64 lọng vàng</Pill>
          <Pill x={W / 2} y={330} at={cut1} until={CH.c1.end} size={38} bg={TEAL} fg={PAPER}>&amp; Cầu vượt cửa biển Thuận An</Pill>
        </>
      )}
      {t >= CH.c2.start - 0.1 && t < CH.c2.end + 0.3 && (
        <>
          <Pill x={W / 2} y={310} at={CH.c2.start + 0.1} until={cut2} size={38} bg={GOLD} fg={INK}>CẦU NGUYỄN HOÀNG · 26/3/2025</Pill>
          <Big at={B.c2_2025 - 0.2} until={cut2} y={445} size={96} color={PAPER} r={-2}>≈ 380 m × 43 m</Big>
          <Pill x={W / 2} y={320} at={cut2} until={CH.c2.end} size={40} bg={TEAL} fg={PAPER}>Mặt cầu 43 m · 6 làn xe</Pill>
          <Dim shot={shotOf("c2b")} at={B.c2_6lan - 0.4} until={CH.c2.end} a={[-22, NH.DECK + 0.6, -NH.W / 2]} b={[-22, NH.DECK + 0.6, NH.W / 2]} color="#dff0ff" width={7} />
          <Pin shot={shotOf("c2b")} at={B.c2_6lan - 0.3} until={CH.c2.end} world={[-22, NH.DECK + 0.6, 0]} size={32} bg={GOLD} lift={88}>6 LÀN · 43 m</Pin>
        </>
      )}
      {t >= CH.c3.start - 0.1 && t < CH.c3.end + 0.3 && (
        <>
          <Pill x={W / 2} y={315} at={CH.c3.start + 0.1} until={cut3} size={38} bg={PAPER} fg={INK}>Dáng vòm thép vàng độc đáo</Pill>
          <Big at={B.c3_hac - 0.4} until={cut3} y={440} size={86} color={GOLD} r={-2}>HẠC CHẦU THIÊN MỤ</Big>
          <Big at={cut3} until={CH.c3.end} y={355} size={104} color={GOLD} r={2}>64 LỌNG VÀNG</Big>
          <Pin shot={shotOf("c3b")} at={B.c3_64 - 0.2} until={CH.c3.end} world={[-16, NH.DECK + 6.5, NH.W / 2 + 0.95]} size={32} bg={GOLD} lift={88}>64 CÂY LỌNG</Pin>
        </>
      )}
      {t >= CH.c4.start - 0.1 && t < CH.c4.end + 0.3 && (
        <>
          <Pill x={W / 2} y={315} at={CH.c4.start + 0.1} until={cut4} size={38} bg={TEAL} fg={PAPER}>CỬA BIỂN THUẬN AN · DÂY VĂNG</Pill>
          <Pin shot={shotOf("c4a")} at={CH.c4.start + 0.25} until={cut4} world={[-78, 38, 0]} size={32} bg={GOLD} lift={56}>HAI TRỤ THÁP DÂY VĂNG</Pin>
          <Pill x={W / 2} y={310} at={cut4} until={CH.c4.end} size={36} bg={INK} fg={GOLD}>THÔNG XE KỸ THUẬT 30/4/2026</Pill>
          <Stamp x={W / 2} y={445} at={B.c4_236 - 0.2} until={CH.c4.end} size={80} color={RED} r={-3}>≈ 2,36 km · 4 LÀN</Stamp>
        </>
      )}
      {t >= CH.c5.start - 0.1 && (
        <>
          <DualBridgeCard at={CH.c5.start + 0.1} until={CH.c5.end + 0.5} />
        </>
      )}
    </>
  );
};
