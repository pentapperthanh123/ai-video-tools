import React from "react";
import { INK } from "../../tokens";
import {
  body,
  box,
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
import { TM } from "../../three/sets/thienMu";
import { BEATS as B } from "./beats";
import { shotOf } from "./shots";
import { CH } from "./ui";

const Big: React.FC<{ at: number; until: number; y: number; size: number; color?: string; r?: number; children: React.ReactNode }> = ({ at, until, y, size, color = PAPER, r = 0, children }) => {
  const t = useT();
  if (t < at || t >= until) return null;
  return <Put x={W / 2} y={y} o={win(t, at, until, 0.06, 0.14)} s={0.58 + 0.42 * pop(t, at, 11, 220)} r={r + drift(t, 0.5, 2.2, y)}><Ink size={size} color={color}>{children}</Ink></Put>;
};

const RumorSplitCard: React.FC<{ at: number; until: number }> = ({ at, until }) => {
  const t = useT();
  if (t < at || t >= until) return null;
  return (
    <Put x={W / 2} y={425} o={win(t, at, until, 0.08, 0.14)} s={0.7 + 0.3 * pop(t, at, 12, 200)} style={{ ...box(PAPER, INK, "16px 24px"), width: 820 }}>
      <div style={{ ...body(28, INK), textAlign: "center", letterSpacing: 1 }}>NHÀ NGHIÊN CỨU HỒ VĨNH</div>
      <svg viewBox="0 0 760 112" style={{ width: "100%", height: "auto", marginTop: 8 }}>
        <rect x={16} y={14} width={320} height={84} rx={12} fill="#FFF3D1" stroke={INK} strokeWidth={4} />
        <text x={176} y={48} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" fontWeight={700} fontSize={21} fill={INK}>TRUYỀN MIỆNG LÂU NGÀY</text>
        <text x={176} y={81} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" fontWeight={900} fontSize={24} fill={INK}>Nghe mãi thành quen</text>
        <text x={380} y={70} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" fontWeight={900} fontSize={40} fill={RED}>≠</text>
        <rect x={424} y={14} width={320} height={84} rx={12} fill="#FCE4E4" stroke={RED} strokeWidth={4} />
        <text x={584} y={48} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" fontWeight={700} fontSize={21} fill={RED}>KHÔNG CÓ THẬT</text>
        <text x={584} y={81} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" fontWeight={900} fontSize={24} fill={RED}>Chỉ là tin đồn dân gian</text>
      </svg>
    </Put>
  );
};

const BlessingRingsCard: React.FC<{ at: number; until: number }> = ({ at, until }) => {
  const t = useT();
  if (t < at || t >= until) return null;
  return (
    <Put x={W / 2} y={435} o={win(t, at, until, 0.08, 0.14)} s={0.7 + 0.3 * pop(t, at, 12, 200)} style={{ ...box(PAPER, INK, "16px 24px"), width: 800 }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 22 }}>
        <svg viewBox="0 0 132 90" style={{ width: 122, height: 84, flexShrink: 0 }}>
          <circle cx={48} cy={45} r={28} fill="none" stroke={GOLD} strokeWidth={9} />
          <circle cx={48} cy={45} r={28} fill="none" stroke={INK} strokeWidth={3} />
          <circle cx={84} cy={45} r={28} fill="none" stroke={TEAL} strokeWidth={9} />
          <circle cx={84} cy={45} r={28} fill="none" stroke={INK} strokeWidth={3} />
        </svg>
        <div>
          <div style={{ ...display(36, TEAL) }}>NGHI LỄ CƯỚI PHẬT GIÁO</div>
          <div style={{ ...body(28, INK), marginTop: 4 }}>Chúc phúc đôi lứa gắn bó, thuận hòa</div>
        </div>
      </div>
    </Put>
  );
};

const TwoBellsCompareCard: React.FC<{ at: number; until: number }> = ({ at, until }) => {
  const t = useT();
  if (t < at || t >= until) return null;
  const bell1815Lit = t >= B.c4_1815 - 0.3;
  return (
    <Put x={W / 2} y={420} o={win(t, at, until, 0.08, 0.14)} s={0.7 + 0.3 * pop(t, at, 12, 200)} style={{ ...box(PAPER, INK, "16px 24px"), width: 820 }}>
      <div style={{ ...body(28, INK), textAlign: "center", letterSpacing: 1 }}>PHÂN BIỆT HAI QUẢ CHUÔNG TẠI THIÊN MỤ</div>
      <svg viewBox="0 0 760 120" style={{ width: "100%", height: "auto", marginTop: 8 }}>
        <rect x={16} y={14} width={320} height={90} rx={12} fill={!bell1815Lit ? GOLD : "#EFE6D0"} stroke={INK} strokeWidth={4} />
        <text x={176} y={50} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" fontWeight={900} fontSize={32} fill={INK}>1710</text>
        <text x={176} y={84} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" fontWeight={700} fontSize={22} fill={INK}>Đại Hồng Chung</text>
        <text x={380} y={70} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" fontWeight={900} fontSize={38} fill={RED}>≠</text>
        <rect x={424} y={14} width={320} height={90} rx={12} fill={bell1815Lit ? GOLD : "#E7F6F5"} stroke={bell1815Lit ? INK : TEAL} strokeWidth={4} />
        <text x={584} y={50} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" fontWeight={900} fontSize={32} fill={INK}>1815</text>
        <text x={584} y={84} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" fontWeight={700} fontSize={22} fill={INK}>Quả chuông thỉnh riêng</text>
      </svg>
    </Put>
  );
};

const Bell108Card: React.FC<{ at: number; until: number }> = ({ at, until }) => {
  const t = useT();
  if (t < at || t >= until) return null;
  const calm = t >= B.c5_yen - 0.3;
  return (
    <Put x={W / 2} y={425} o={win(t, at, until, 0.08, 0.14)} s={0.7 + 0.3 * pop(t, at, 12, 200)} style={{ ...box(PAPER, INK, "16px 24px"), width: 800 }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 22 }}>
        <svg viewBox="0 0 110 100" style={{ width: 98, height: 90, flexShrink: 0 }}>
          <circle cx={55} cy={50} r={42} fill="none" stroke={GOLD} strokeWidth={4} strokeDasharray="8 6" />
          <circle cx={55} cy={50} r={30} fill="none" stroke={TEAL} strokeWidth={4} />
          <path d="M 42 36 C 36 36, 33 52, 29 66 L 81 66 C 77 52, 74 36, 68 36 Z" fill={GOLD} stroke={INK} strokeWidth={4} />
        </svg>
        <div>
          <div style={{ ...display(42, RED) }}>THỈNH ĐỦ 108 TIẾNG</div>
          <div style={{ ...body(28, INK), marginTop: 4 }}>
            {calm ? "Cứ yên tâm nắm tay nhau nghe tiếng chuông ngân" : "Âm vang trầm ấm khắp đồi Hà Khê"}
          </div>
        </div>
      </div>
    </Put>
  );
};

export const Chapters: React.FC = () => {
  const t = useT();
  const cut1 = B.c1_chia - 0.15;
  const cut2 = B.c2_truyen - 0.2;
  const cut3 = B.c3_chuc - 0.2;
  const cut4 = B.c4_1815 - 0.3;

  return (
    <>
      {t < CH.c1.end + 0.3 && (
        <>
          <Big at={0.12} until={cut1} y={335} size={74} color={GOLD} r={-2}>CHIA TAY Ở THIÊN MỤ?</Big>
          <Pill x={W / 2} y={455} at={0.8} until={cut1} size={36} bg={INK} fg={PAPER}>Lời đồn khiến nhiều đôi ngại ghé</Pill>
          <Stamp x={W / 2} y={420} at={cut1} until={CH.c1.end} size={84} color={RED} r={-4}>TIN ĐỒN HAY THẬT?</Stamp>
        </>
      )}
      {t >= CH.c2.start - 0.1 && t < CH.c2.end + 0.3 && (
        <>
          <Pill x={W / 2} y={325} at={CH.c2.start + 0.1} until={cut2} size={36} bg={INK} fg={GOLD}>THEO NHÀ NGHIÊN CỨU HỒ VĨNH</Pill>
          <Pill x={W / 2} y={445} at={B.c2_don - 0.3} until={cut2} size={38} bg={RED} fg={PAPER}>Chỉ là tin đồn dân gian!</Pill>
          <RumorSplitCard at={cut2} until={CH.c2.end} />
        </>
      )}
      {t >= CH.c3.start - 0.1 && t < CH.c3.end + 0.3 && (
        <>
          <Stamp x={W / 2} y={395} at={CH.c3.start + 0.1} until={cut3} size={82} color={TEAL} r={-3}>LỄ HẰNG THUẬN</Stamp>
          <Pill x={W / 2} y={530} at={B.c3_cuoi} until={cut3} size={36} bg={PAPER} fg={INK}>Chính chùa từng tổ chức cưới chúc phúc</Pill>
          <BlessingRingsCard at={cut3} until={CH.c3.end} />
        </>
      )}
      {t >= CH.c4.start - 0.1 && t < CH.c4.end + 0.3 && (
        <>
          <TwoBellsCompareCard at={CH.c4.start + 0.1} until={CH.c4.end} />
          <Pin shot={shotOf("c4b")} at={cut4} until={CH.c4.end} world={[TM.BELL[0], TM.HILL_Y + 4.8, TM.BELL[2]]} size={32} bg={GOLD} lift={88}>CHUÔNG 1815</Pin>
        </>
      )}
      {t >= CH.c5.start - 0.1 && (
        <>
          <Bell108Card at={CH.c5.start + 0.1} until={CH.c5.end + 0.5} />
        </>
      )}
    </>
  );
};
