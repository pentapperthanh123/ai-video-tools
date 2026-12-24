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
import { T_TIERS } from "./counts";
import { shotOf } from "./shots";
import { CH } from "./ui";

const Big: React.FC<{ at: number; until: number; y: number; size: number; color?: string; r?: number; children: React.ReactNode }> = ({ at, until, y, size, color = PAPER, r = 0, children }) => {
  const t = useT();
  if (t < at || t >= until) return null;
  return <Put x={W / 2} y={y} o={win(t, at, until, 0.06, 0.14)} s={0.58 + 0.42 * pop(t, at, 11, 220)} r={r + drift(t, 0.5, 2.2, y)}><Ink size={size} color={color}>{children}</Ink></Put>;
};

const NameSwitchCard: React.FC<{ at: number; until: number }> = ({ at, until }) => {
  const t = useT();
  if (t < at || t >= until) return null;
  return (
    <Put x={W / 2} y={425} o={win(t, at, until, 0.08, 0.14)} s={0.7 + 0.3 * pop(t, at, 12, 200)} style={{ ...box(PAPER, INK, "16px 24px"), width: 820 }}>
      <div style={{ ...body(28, INK), textAlign: "center", letterSpacing: 1 }}>TÊN NGỌN THÁP XÂY NĂM 1844</div>
      <svg viewBox="0 0 760 112" style={{ width: "100%", height: "auto", marginTop: 8 }}>
        <rect x={16} y={14} width={290} height={84} rx={12} fill="#EFE6D0" stroke={INK} strokeWidth={4} />
        <text x={161} y={48} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" fontWeight={700} fontSize={21} fill="#6E5A3A">TÊN BAN ĐẦU</text>
        <text x={161} y={81} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" fontWeight={900} fontSize={32} fill={INK}>TỪ NHÂN</text>
        <path d="M 326 56 L 424 56" stroke={RED} strokeWidth={6} strokeLinecap="round" />
        <path d="M 406 42 L 428 56 L 406 70" fill="none" stroke={RED} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
        <rect x={448} y={14} width={296} height={84} rx={12} fill={GOLD} stroke={INK} strokeWidth={4} />
        <text x={596} y={48} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" fontWeight={700} fontSize={21} fill={INK}>TÊN GỌI HIỆN NAY</text>
        <text x={596} y={81} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" fontWeight={900} fontSize={30} fill={INK}>PHƯỚC DUYÊN</text>
      </svg>
    </Put>
  );
};

const OctagonTowerCard: React.FC<{ at: number; until: number }> = ({ at, until }) => {
  const t = useT();
  if (t < at || t >= until) return null;
  const activeCount = T_TIERS.filter((ts) => t >= ts).length;
  const spiralActive = t >= B.c3_xoan - 0.5;
  return (
    <Put x={W / 2} y={455} o={win(t, at, until, 0.08, 0.14)} s={0.7 + 0.3 * pop(t, at, 12, 200)} style={{ ...box(PAPER, INK, "16px 24px"), width: 810 }}>
      <div style={{ ...body(28, INK), textAlign: "center", letterSpacing: 1 }}>KIẾN TRÚC BÁT GIÁC · 7 TẦNG · 21 m</div>
      <svg viewBox="0 0 760 198" style={{ width: "100%", height: "auto", marginTop: 8 }}>
        {[0, 1, 2, 3, 4, 5, 6].map((idx) => {
          const w = 230 - idx * 24;
          const x = 210 - w / 2;
          const y = 166 - idx * 21;
          const lit = idx < activeCount;
          return (
            <g key={idx}>
              <rect x={x} y={y} width={w} height={17} rx={3} fill={lit ? GOLD : "#E7DFCA"} stroke={INK} strokeWidth={3} />
              <line x1={x - 10} y1={y} x2={x + w + 10} y2={y} stroke={INK} strokeWidth={3} strokeLinecap="round" />
            </g>
          );
        })}
        <polygon points="196,40 210,16 224,40" fill={RED} stroke={INK} strokeWidth={3} />
        <line x1={372} y1={24} x2={372} y2={182} stroke={TEAL} strokeWidth={4} />
        <line x1={360} y1={24} x2={384} y2={24} stroke={TEAL} strokeWidth={4} />
        <line x1={360} y1={182} x2={384} y2={182} stroke={TEAL} strokeWidth={4} />
        <text x={392} y={111} fontFamily="Be Vietnam Pro, sans-serif" fontWeight={900} fontSize={30} fill={TEAL}>21 m</text>
        <g transform="translate(590,72)">
          <polygon points="0,-46 32,-32 46,0 32,32 0,46 -32,32 -46,0 -32,-32" fill="#FFF3D1" stroke={INK} strokeWidth={4} />
          <path d="M 0,0 C 10,-8 18,6 6,16 C -10,24 -26,8 -18,-14 C -8,-30 22,-28 28,-4" fill="none" stroke={spiralActive ? RED : INK} strokeWidth={4} strokeLinecap="round" />
          <text x={0} y={76} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" fontWeight={800} fontSize={22} fill={spiralActive ? RED : INK}>
            {spiralActive ? "Thang xoắn ốc bên trong" : "Mặt cắt hình bát giác"}
          </text>
        </g>
      </svg>
    </Put>
  );
};

const PhapLuanCard: React.FC<{ at: number; until: number; subtitle: string }> = ({ at, until, subtitle }) => {
  const t = useT();
  if (t < at || t >= until) return null;
  return (
    <Put x={W / 2} y={420} o={win(t, at, until, 0.08, 0.14)} s={0.7 + 0.3 * pop(t, at, 12, 200)} style={{ ...box(PAPER, INK, "14px 24px"), width: 780 }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 22 }}>
        <svg viewBox="0 0 100 100" style={{ width: 92, height: 92, flexShrink: 0 }}>
          <circle cx={50} cy={50} r={36} fill={GOLD} stroke={INK} strokeWidth={6} />
          <circle cx={50} cy={50} r={10} fill={PAPER} stroke={INK} strokeWidth={4} />
          {[0, 45, 90, 135].map((deg) => (
            <line
              key={deg}
              x1={50 - 34 * Math.cos((deg * Math.PI) / 180)}
              y1={50 - 34 * Math.sin((deg * Math.PI) / 180)}
              x2={50 + 34 * Math.cos((deg * Math.PI) / 180)}
              y2={50 + 34 * Math.sin((deg * Math.PI) / 180)}
              stroke={INK}
              strokeWidth={5}
            />
          ))}
        </svg>
        <div>
          <div style={{ ...display(38, RED) }}>ĐÌNH HƯƠNG NGUYỆN</div>
          <div style={{ ...body(28, INK), marginTop: 4 }}>{subtitle}</div>
        </div>
      </div>
    </Put>
  );
};

export const Chapters: React.FC = () => {
  const t = useT();
  const cut1 = B.c1_dinh - 0.15;
  const cut2 = B.c2_pd - 0.25;
  const cut4 = B.c4_sap - 0.15;

  return (
    <>
      {t < CH.c1.end + 0.3 && (
        <>
          <Big at={0.12} until={cut1} y={335} size={114} color={GOLD} r={-2}>THÁP 7 TẦNG</Big>
          <Pill x={W / 2} y={470} at={B.c1_thap} until={cut1} size={36} bg={INK} fg={PAPER}>Sừng sững bên sông Hương</Pill>
          <PhapLuanCard at={cut1} until={CH.c1.end} subtitle="Ngôi đình gắn bánh xe phía sau tháp?" />
          <Pin shot={shotOf("c1b")} at={cut1} until={CH.c1.end} world={[0, TM.HILL_Y + 8.5, -28]} size={32} bg={GOLD} lift={88}>BÁNH XE PHÁP LUÂN</Pin>
        </>
      )}
      {t >= CH.c2.start - 0.1 && t < CH.c2.end + 0.3 && (
        <>
          <Pill x={W / 2} y={310} at={CH.c2.start + 0.1} until={cut2} size={38} bg={INK} fg={GOLD}>XÂY NĂM 1844 · TRIỀU NGUYỄN</Pill>
          <Big at={B.c2_tunhan - 0.6} until={cut2} y={445} size={92} color={GOLD} r={2}>TÊN ĐẦU: TỪ NHÂN</Big>
          <NameSwitchCard at={cut2} until={CH.c2.end} />
        </>
      )}
      {t >= CH.c3.start - 0.1 && t < CH.c3.end + 0.3 && (
        <OctagonTowerCard at={CH.c3.start + 0.1} until={CH.c3.end} />
      )}
      {t >= CH.c4.start - 0.1 && t < CH.c4.end + 0.3 && (
        <>
          <PhapLuanCard at={CH.c4.start + 0.1} until={cut4} subtitle="Trên mái đặt bánh xe Pháp luân" />
          <Stamp x={W / 2} y={415} at={cut4} until={CH.c4.end} size={90} color={RED} r={-4}>SẬP BÃO 1904!</Stamp>
          <Pill x={W / 2} y={555} at={B.c4_sap + 0.35} until={CH.c4.end} size={36} bg={INK} fg={GOLD}>Để lại khoảng sân sau lưng tháp</Pill>
        </>
      )}
      {t >= CH.c5.start - 0.1 && (
        <>
          <Pill x={W / 2} y={325} at={CH.c5.start + 0.1} until={CH.c5.end + 0.5} size={38} bg={INK} fg={GOLD}>DIỆN MẠO HÔM NAY</Pill>
          <Pill x={W / 2} y={445} at={B.c5_chot} until={CH.c5.end + 0.5} size={36} bg={TEAL} fg={PAPER}>Chỉ còn tháp 7 tầng sừng sững</Pill>
        </>
      )}
    </>
  );
};
