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

const WeightScaleCard: React.FC<{ at: number; until: number }> = ({ at, until }) => {
  const t = useT();
  if (t < at || t >= until) return null;
  return (
    <Put x={W / 2} y={435} o={win(t, at, until, 0.08, 0.14)} s={0.7 + 0.3 * pop(t, at, 12, 200)} style={{ ...box(PAPER, INK, "16px 24px"), width: 820 }}>
      <div style={{ ...body(28, INK), textAlign: "center", letterSpacing: 1 }}>SÁCH XƯA GHI “3.285 CÂN” — KHÔNG PHẢI kg!</div>
      <svg viewBox="0 0 760 124" style={{ width: "100%", height: "auto", marginTop: 8 }}>
        <rect x={16} y={14} width={300} height={92} rx={12} fill="#FCE4E4" stroke={RED} strokeWidth={4} />
        <text x={166} y={48} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" fontWeight={700} fontSize={21} fill={RED}>HIỂU NHẦM PHỔ BIẾN</text>
        <text x={166} y={84} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" fontWeight={900} fontSize={34} fill={RED}>3.285 kg</text>
        <line x1={82} y1={74} x2={250} y2={74} stroke={RED} strokeWidth={5} />
        <text x={380} y={74} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" fontWeight={900} fontSize={44} fill={INK}>≠</text>
        <rect x={436} y={14} width={308} height={92} rx={12} fill={GOLD} stroke={INK} strokeWidth={4} />
        <text x={590} y={48} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" fontWeight={700} fontSize={21} fill={INK}>3.285 CÂN XƯA</text>
        <text x={590} y={84} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" fontWeight={900} fontSize={32} fill={INK}>≈ 1.985,8 kg</text>
      </svg>
    </Put>
  );
};

const BellDimsCard: React.FC<{ at: number; until: number }> = ({ at, until }) => {
  const t = useT();
  if (t < at || t >= until) return null;
  return (
    <Put x={W / 2} y={435} o={win(t, at, until, 0.08, 0.14)} s={0.7 + 0.3 * pop(t, at, 12, 200)} style={{ ...box(PAPER, INK, "16px 24px"), width: 800 }}>
      <div style={{ ...body(28, INK), textAlign: "center", letterSpacing: 1 }}>ĐẠI HỒNG CHUNG · ĐÚC NĂM 1710</div>
      <svg viewBox="0 0 740 162" style={{ width: "100%", height: "auto", marginTop: 8 }}>
        <path d="M 165 30 C 130 30, 118 88, 102 126 L 238 126 C 222 88, 210 30, 175 30 Z" fill={GOLD} stroke={INK} strokeWidth={5} />
        <circle cx={170} cy={22} r={10} fill={RED} stroke={INK} strokeWidth={4} />
        <line x1={274} y1={22} x2={274} y2={126} stroke={TEAL} strokeWidth={4} />
        <line x1={262} y1={22} x2={286} y2={22} stroke={TEAL} strokeWidth={4} />
        <line x1={262} y1={126} x2={286} y2={126} stroke={TEAL} strokeWidth={4} />
        <text x={298} y={82} fontFamily="Be Vietnam Pro, sans-serif" fontWeight={900} fontSize={32} fill={TEAL}>Cao 240 cm</text>
        <line x1={102} y1={144} x2={238} y2={144} stroke={RED} strokeWidth={4} />
        <text x={298} y={136} fontFamily="Be Vietnam Pro, sans-serif" fontWeight={900} fontSize={30} fill={RED}>Miệng rộng 140 cm</text>
      </svg>
    </Put>
  );
};

const SteleDimsCard: React.FC<{ at: number; until: number }> = ({ at, until }) => {
  const t = useT();
  if (t < at || t >= until) return null;
  const sealOn = t >= B.c3_an - 0.3;
  return (
    <Put x={W / 2} y={445} o={win(t, at, until, 0.08, 0.14)} s={0.7 + 0.3 * pop(t, at, 12, 200)} style={{ ...box(PAPER, INK, "16px 24px"), width: 820 }}>
      <div style={{ ...body(28, INK), textAlign: "center", letterSpacing: 1 }}>BIA NGỰ KIẾN THIÊN MỤ TỰ (1715)</div>
      <svg viewBox="0 0 760 162" style={{ width: "100%", height: "auto", marginTop: 8 }}>
        <rect x={30} y={14} width={120} height={122} rx={18} fill="#E6DEC8" stroke={INK} strokeWidth={5} />
        <text x={90} y={48} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" fontWeight={900} fontSize={22} fill={INK}>1.250</text>
        <text x={90} y={72} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" fontWeight={700} fontSize={17} fill={INK}>chữ Hán</text>
        {sealOn && (
          <g>
            <rect x={44} y={84} width={92} height={34} rx={6} fill={RED} stroke={INK} strokeWidth={3} />
            <text x={90} y={107} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" fontWeight={900} fontSize={15} fill={PAPER}>ẤN 9 CHỮ</text>
          </g>
        )}
        <ellipse cx={90} cy={146} rx={76} ry={12} fill="#C5BBA2" stroke={INK} strokeWidth={4} />
        <rect x={182} y={14} width={560} height={126} rx={12} fill="#FFF7DF" stroke={INK} strokeWidth={4} />
        <text x={206} y={50} fontFamily="Be Vietnam Pro, sans-serif" fontWeight={900} fontSize={25} fill={TEAL}>Thân bia: 3,89 × 1,68 × 0,25 m</text>
        <text x={206} y={86} fontFamily="Be Vietnam Pro, sans-serif" fontWeight={800} fontSize={23} fill={INK}>Rùa đá đội bia: dài 2,24 m</text>
        <text x={206} y={120} fontFamily="Be Vietnam Pro, sans-serif" fontWeight={800} fontSize={21} fill={sealOn ? RED : "#6E5A3A"}>
          {sealOn ? "Con ấn 9 chữ đóng đè chữ “Thiên Mụ”" : "Dựng năm 1715 · Khắc 1.250 chữ Hán"}
        </text>
      </svg>
    </Put>
  );
};

const PlateDbaCard: React.FC<{ at: number; until: number }> = ({ at, until }) => {
  const t = useT();
  if (t < at || t >= until) return null;
  return (
    <Put x={W / 2} y={435} o={win(t, at, until, 0.08, 0.14)} s={0.7 + 0.3 * pop(t, at, 12, 200)} style={{ ...box(PAPER, INK, "16px 24px"), width: 800 }}>
      <div style={{ ...body(28, TEAL), textAlign: "center" }}>AUSTIN A95 WESTMINSTER · MÀU XANH NHẠT</div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 22, marginTop: 12 }}>
        <div style={{ background: INK, color: GOLD, border: `5px solid ${INK}`, borderRadius: 12, padding: "10px 24px", ...display(46, GOLD), letterSpacing: 3, whiteSpace: "nowrap" }}>DBA 599</div>
        <div style={{ ...body(27, INK), lineHeight: 1.4 }}>
          <div>• 1963: gắn sự kiện lịch sử</div>
          <div>• 1964: đưa về Huế</div>
        </div>
      </div>
    </Put>
  );
};

export const Chapters: React.FC = () => {
  const t = useT();
  const cut1 = B.c1_sai - 0.1;
  const cut1b = B.c1_can - 0.25;
  const cut2 = B.c2_2013 - 0.3;
  const cut3a = B.c3_size - 0.2;
  const cut3c = B.c3_2020 - 0.2;
  const cut4 = B.c4_dba - 0.3;

  return (
    <>
      {t < CH.c1.end + 0.3 && (
        <>
          <Big at={0.12} until={cut1} y={345} size={74} color={GOLD} r={-2}>CHUÔNG NẶNG 3.285 kg?</Big>
          <Stamp x={W / 2} y={420} at={cut1} until={cut1b} size={86} color={RED} r={-4}>SAI ĐƠN VỊ!</Stamp>
          <WeightScaleCard at={cut1b} until={CH.c1.end} />
        </>
      )}
      {t >= CH.c2.start - 0.1 && t < CH.c2.end + 0.3 && (
        <>
          <BellDimsCard at={CH.c2.start + 0.1} until={cut2} />
          <Pill x={W / 2} y={325} at={cut2} until={CH.c2.end} size={40} bg={GOLD} fg={INK}>BẢO VẬT QUỐC GIA</Pill>
          <Pill x={W / 2} y={445} at={B.c2_2013 + 0.15} until={CH.c2.end} size={36} bg={INK} fg={PAPER}>QĐ 2599/QĐ-TTg · 30/12/2013</Pill>
        </>
      )}
      {t >= CH.c3.start - 0.1 && t < CH.c3.end + 0.3 && (
        <>
          <Pill x={W / 2} y={320} at={CH.c3.start + 0.1} until={cut3a} size={38} bg={INK} fg={GOLD}>BIA NGỰ KIẾN THIÊN MỤ TỰ · 1715</Pill>
          <Pill x={W / 2} y={435} at={B.c3_bia + 0.6} until={cut3a} size={36} bg={PAPER} fg={INK}>Dựng trên lưng rùa đá dài 2,24 m</Pill>
          <SteleDimsCard at={cut3a} until={cut3c} />
          <Pin shot={shotOf("c3b")} at={B.c3_an - 0.2} until={cut3c} world={[TM.STELE[0], TM.HILL_Y + 4.8, TM.STELE[2]]} size={30} bg={RED} fg={PAPER} lift={88}>CON ẤN 9 CHỮ</Pin>
          <Pill x={W / 2} y={325} at={cut3c} until={CH.c3.end} size={40} bg={GOLD} fg={INK}>BẢO VẬT QUỐC GIA · 15/1/2020</Pill>
          <Pill x={W / 2} y={445} at={B.c3_2020 + 0.25} until={CH.c3.end} size={36} bg={INK} fg={PAPER}>QĐ 88/QĐ-TTg</Pill>
        </>
      )}
      {t >= CH.c4.start - 0.1 && t < CH.c4.end + 0.3 && (
        <>
          <Pill x={W / 2} y={315} at={CH.c4.start + 0.1} until={cut4} size={38} bg={INK} fg={GOLD}>Ô TÔ CỔ XANH NHẠT Ở SÂN CHÙA</Pill>
          <Pill x={W / 2} y={435} at={B.c4_xe - 0.5} until={cut4} size={38} bg={TEAL} fg={PAPER}>Austin A95 Westminster</Pill>
          <PlateDbaCard at={cut4} until={CH.c4.end} />
        </>
      )}
      {t >= CH.c5.start - 0.1 && (
        <>
          <Pill x={W / 2} y={325} at={CH.c5.start + 0.1} until={CH.c5.end + 0.5} size={38} bg={INK} fg={GOLD}>TỪ CHUÔNG ĐỒNG ĐẾN XE CỔ</Pill>
          <Pill x={W / 2} y={445} at={CH.c5.start + 0.6} until={CH.c5.end + 0.5} size={36} bg={TEAL} fg={PAPER}>3 di vật gắn liền lịch sử Thiên Mụ</Pill>
        </>
      )}
    </>
  );
};
