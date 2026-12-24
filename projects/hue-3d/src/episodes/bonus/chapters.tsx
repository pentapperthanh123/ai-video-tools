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
import { TT } from "../../three/sets/truongTien";
import { BEATS as B } from "./beats";
import { shotOf } from "./shots";
import { CH } from "./ui";

const Big: React.FC<{ at: number; until: number; y: number; size: number; color?: string; r?: number; children: React.ReactNode }> = ({ at, until, y, size, color = PAPER, r = 0, children }) => {
  const t = useT();
  if (t < at || t >= until) return null;
  return <Put x={W / 2} y={y} o={win(t, at, until, 0.06, 0.14)} s={0.58 + 0.42 * pop(t, at, 11, 220)} r={r + drift(t, 0.5, 2.2, y)}><Ink size={size} color={color}>{children}</Ink></Put>;
};

const TenderWinnerCard: React.FC<{ at: number; until: number }> = ({ at, until }) => {
  const t = useT();
  if (t < at || t >= until) return null;
  return (
    <Put x={W / 2} y={425} o={win(t, at, until, 0.08, 0.14)} s={0.7 + 0.3 * pop(t, at, 12, 200)} style={{ ...box(PAPER, INK, "16px 24px"), width: 820 }}>
      <div style={{ ...body(26, INK), textAlign: "center", letterSpacing: 1 }}>CÔNG BÁO ĐÔNG DƯƠNG · NGÀY 5/11/1897</div>
      <div style={{ marginTop: 10, background: "#E6F6F2", border: `4px solid ${TEAL}`, borderRadius: 12, padding: "12px 18px", textAlign: "center" }}>
        <div style={{ ...display(38, TEAL) }}>TRÚNG THẦU: SCHNEIDER &amp; LETELLIER</div>
        <div style={{ ...body(28, INK), marginTop: 4 }}>Xét 5 hồ sơ dự thầu cầu sắt ở Huế</div>
      </div>
    </Put>
  );
};

const LoserEiffelCard: React.FC<{ at: number; until: number }> = ({ at, until }) => {
  const t = useT();
  if (t < at || t >= until) return null;
  const tsActive = t >= B.c3_ts - 0.3;
  return (
    <Put x={W / 2} y={435} o={win(t, at, until, 0.08, 0.14)} s={0.7 + 0.3 * pop(t, at, 12, 200)} style={{ ...box(PAPER, INK, "16px 24px"), width: 820 }}>
      <div style={{ ...body(26, RED), textAlign: "center", letterSpacing: 1 }}>HỒ SƠ CỦA EIFFEL (TÊN LÚC ĐÓ: LEVALLOIS-PERRET)</div>
      <svg viewBox="0 0 760 124" style={{ width: "100%", height: "auto", marginTop: 8 }}>
        <rect x={12} y={12} width={332} height={96} rx={12} fill="#FCE4E4" stroke={RED} strokeWidth={4} />
        <text x={178} y={50} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" fontWeight={900} fontSize={32} fill={RED}>TRƯỢT THẦU 1897</text>
        <text x={178} y={84} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" fontWeight={800} fontSize={23} fill={INK}>Nhận 2.000 franc giữ bản vẽ</text>
        <rect x={372} y={12} width={376} height={96} rx={12} fill={tsActive ? GOLD : "#FFF7DF"} stroke={INK} strokeWidth={4} />
        <text x={560} y={48} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" fontWeight={800} fontSize={22} fill={INK}>TS. TRẦN ĐÌNH HẰNG:</text>
        <text x={560} y={84} textAnchor="middle" fontFamily="Be Vietnam Pro, sans-serif" fontWeight={900} fontSize={23} fill={INK}>Bản vẽ cổ trên mạng = bản trượt!</text>
      </svg>
    </Put>
  );
};

const RolesSummaryCard: React.FC<{ at: number; until: number }> = ({ at, until }) => {
  const t = useT();
  if (t < at || t >= until) return null;
  return (
    <Put x={W / 2} y={435} o={win(t, at, until, 0.08, 0.14)} s={0.7 + 0.3 * pop(t, at, 12, 200)} style={{ ...box(PAPER, INK, "16px 24px"), width: 830 }}>
      <div style={{ ...display(34, RED), textAlign: "center" }}>CHỐT LẠI HỒ SƠ LỊCH SỬ</div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12, marginTop: 10, textAlign: "center" }}>
        <div style={{ background: "#E6F6F2", border: `3px solid ${TEAL}`, borderRadius: 10, padding: "10px 8px" }}>
          <div style={{ ...body(22, TEAL) }}>KHAI SINH 1897</div>
          <div style={{ ...body(24, INK), marginTop: 4 }}>Schneider &amp; Letellier</div>
        </div>
        <div style={{ background: "#FFF3D1", border: `3px solid ${INK}`, borderRadius: 10, padding: "10px 8px" }}>
          <div style={{ ...body(22, RED) }}>THAY ÁO 1937</div>
          <div style={{ ...body(24, INK), marginTop: 4 }}>Hậu duệ Eiffel</div>
        </div>
        <div style={{ background: GOLD, border: `3px solid ${INK}`, borderRadius: 10, padding: "10px 8px" }}>
          <div style={{ ...body(22, INK) }}>DỰNG LẠI</div>
          <div style={{ ...body(24, INK), marginTop: 4 }}>Thợ Huế (29 tháng)</div>
        </div>
      </div>
    </Put>
  );
};

export const Chapters: React.FC = () => {
  const t = useT();
  const cut1 = B.c1_sai - 0.15;
  const cut2 = B.c2_win - 0.4;
  const cut3 = B.c3_rot - 0.2;
  const cut4 = B.c4_bac - 0.3;

  return (
    <>
      {t < CH.c1.end + 0.3 && (
        <>
          <Big at={0.12} until={cut1} y={335} size={82} color={GOLD} r={-2}>EIFFEL XÂY TỪ ĐẦU?</Big>
          <Pill x={W / 2} y={455} at={0.8} until={cut1} size={36} bg={INK} fg={PAPER}>Mở hồ sơ đấu thầu thời Pháp xem lại</Pill>
          <Stamp x={W / 2} y={420} at={cut1} until={CH.c1.end} size={90} color={RED} r={-4}>KHÔNG ĐÚNG!</Stamp>
        </>
      )}
      {t >= CH.c2.start - 0.1 && t < CH.c2.end + 0.3 && (
        <>
          <Pill x={W / 2} y={325} at={CH.c2.start + 0.1} until={cut2} size={38} bg={INK} fg={GOLD}>THÁNG 10/1897 · XÉT 5 HỒ SƠ</Pill>
          <Pill x={W / 2} y={445} at={B.c2_5hs} until={cut2} size={36} bg={PAPER} fg={INK}>Đấu thầu cầu sắt ở Huế</Pill>
          <TenderWinnerCard at={cut2} until={CH.c2.end} />
          <Pin shot={shotOf("c2b")} at={B.c2_win} until={CH.c2.end} world={[-8, 5.1, -2]} size={30} bg={TEAL} fg={PAPER} lift={88}>TRÚNG THẦU</Pin>
        </>
      )}
      {t >= CH.c3.start - 0.1 && t < CH.c3.end + 0.3 && (
        <>
          <Pill x={W / 2} y={325} at={CH.c3.start + 0.1} until={cut3} size={38} bg={INK} fg={GOLD}>EIFFEL ĐÂU TRONG CUỘC ĐẤU THẦU?</Pill>
          <Pill x={W / 2} y={445} at={CH.c3.start + 0.7} until={cut3} size={36} bg={RED} fg={PAPER}>Tên lúc đó: Levallois-Perret</Pill>
          <LoserEiffelCard at={cut3} until={CH.c3.end} />
          <Pin shot={shotOf("c3a")} at={cut3} until={B.c3_ts - 0.2} world={[0, 5.1, -2]} size={30} bg={RED} fg={PAPER} lift={88}>BẢN TRƯỢT THẦU</Pin>
        </>
      )}
      {t >= CH.c4.start - 0.1 && t < CH.c4.end + 0.3 && (
        <>
          <Pill x={W / 2} y={320} at={CH.c4.start + 0.1} until={cut4} size={38} bg={GOLD} fg={INK}>NĂM 1937 · LẤY LẠI TÊN EIFFEL</Pill>
          <Big at={CH.c4.start + 0.8} until={cut4} y={455} size={86} color={PAPER} r={-2}>ĐẠI TU 29 THÁNG</Big>
          <Pill x={W / 2} y={325} at={cut4} until={CH.c4.end} size={38} bg={INK} fg={GOLD}>CÙNG THỢ HUẾ CẢI TẠO</Pill>
          <Pill x={W / 2} y={445} at={cut4 + 0.3} until={CH.c4.end} size={36} bg={TEAL} fg={PAPER}>2 lối đi bộ ngoài vòm · Sơn nhũ bạc</Pill>
          <Pin shot={shotOf("c4b")} at={B.c4_bac} until={CH.c4.end} world={[60, TT.DECK + 0.55, 4.9]} size={30} bg={GOLD} lift={88}>SƠN NHŨ BẠC · 2 LỐI NGOÀI</Pin>
        </>
      )}
      {t >= CH.c5.start - 0.1 && (
        <>
          <RolesSummaryCard at={CH.c5.start + 0.1} until={CH.c5.end + 0.5} />
        </>
      )}
    </>
  );
};
