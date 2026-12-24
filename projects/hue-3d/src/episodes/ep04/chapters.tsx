// EP04 chapters 1-5: strict fact-lock disclaimers, Bờ Nam vs Bờ Bắc SVG diagram, News clipping card, Pin markers.
import React from "react";
import { INK } from "../../tokens";
import { body, box, drift, GOLD, Ink, News, PAPER, Pill, Pin, pop, Put, RED, Stamp, useT, W, win } from "../../sheet/kit";
import { TT, ttMid, ttX } from "../../three/sets/truongTien";
import { BEATS as B } from "./beats";
import { shotOf } from "./shots";
import { CH } from "./ui";

const Big: React.FC<{ at: number; until: number; y: number; size: number; color?: string; r?: number; children: React.ReactNode }> = ({ at, until, y, size, color = PAPER, r = 0, children }) => {
  const t = useT();
  if (t < at || t >= until) return null;
  return <Put x={W / 2} y={y} o={win(t, at, until, 0.06, 0.14)} s={0.58 + 0.42 * pop(t, at, 11, 220)} r={r + drift(t, 0.5, 2.2, y)}><Ink size={size} color={color}>{children}</Ink></Put>;
};

const SpanSplitCard: React.FC<{ at: number; until: number }> = ({ at, until }) => {
  const t = useT();
  if (t < at || t >= until) return null;
  return (
    <Put x={W / 2} y={485} o={win(t, at, until, 0.08, 0.14)} s={0.76 + 0.24 * pop(t, at)} style={{ ...box(PAPER, INK, "16px 24px 18px"), width: 860 }}>
      <div style={{ ...body(28, INK), textAlign: "center", marginBottom: 6 }}>SƠ ĐỒ MINH HỌA 6 NHỊP · BỜ NAM VÀ BỜ BẮC</div>
      <svg width={812} height={110} viewBox="0 0 812 110">
        <rect x={16} y={40} width={118} height={44} rx={8} fill="#2f8a4f" stroke={INK} strokeWidth={4} />
        <rect x={144} y={40} width={118} height={44} rx={8} fill="#2f8a4f" stroke={INK} strokeWidth={4} />
        <rect x={282} y={40} width={118} height={44} rx={8} fill="#e0533f" stroke={INK} strokeWidth={4} />
        <rect x={410} y={40} width={118} height={44} rx={8} fill="#e0533f" stroke={INK} strokeWidth={4} />
        <rect x={538} y={40} width={118} height={44} rx={8} fill="#e0533f" stroke={INK} strokeWidth={4} />
        <rect x={666} y={40} width={118} height={44} rx={8} fill="#e0533f" stroke={INK} strokeWidth={4} />
        <text x={139} y={26} textAnchor="middle" fontSize={22} fontWeight={800} fill="#2f8a4f">BỜ NAM (2 NHỊP)</text>
        <text x={533} y={26} textAnchor="middle" fontSize={22} fontWeight={800} fill="#e0533f">BỜ BẮC / TẢ NGẠN (4 NHỊP)</text>
        <text x={75} y={70} textAnchor="middle" fontSize={24} fontWeight={800} fill={PAPER}>1</text>
        <text x={203} y={70} textAnchor="middle" fontSize={24} fontWeight={800} fill={PAPER}>2</text>
        <text x={341} y={70} textAnchor="middle" fontSize={24} fontWeight={800} fill={PAPER}>3</text>
        <text x={469} y={70} textAnchor="middle" fontSize={24} fontWeight={800} fill={PAPER}>4</text>
        <text x={597} y={70} textAnchor="middle" fontSize={24} fontWeight={800} fill={PAPER}>5</text>
        <text x={725} y={70} textAnchor="middle" fontSize={24} fontWeight={800} fill={PAPER}>6</text>
      </svg>
    </Put>
  );
};

export const Chapter1: React.FC = () => {
  const t = useT(), end = CH.c1.end;
  if (t >= end + 0.3) return null;
  const cut1 = B.c1_nam - 0.15;
  return (
    <>
      <Big at={0.12} until={B.c1_ba} y={335} size={82} color={GOLD} r={-2}>6 NHỊP HƯƠNG GIANG</Big>
      <Stamp x={W / 2} y={405} at={B.c1_ba} until={cut1} size={104} color={RED} r={-4}>3 LẦN SẬP</Stamp>
      <Pill x={W / 2} y={555} at={B.c1_bac} until={cut1} size={38} bg={GOLD} fg={INK}>Đều trúng 4 nhịp bờ bắc (tả ngạn)</Pill>
      <SpanSplitCard at={B.c1_nam - 0.1} until={end} />
      <Pill x={W / 2} y={665} at={B.c1_hoi} until={end} size={38} bg={INK} fg={PAPER}>Trùng hợp, hay có lý do riêng?</Pill>
    </>
  );
};

export const Chapter2: React.FC = () => {
  const t = useT(), { start, end } = CH.c2;
  if (t < start - 0.1 || t >= end + 0.3) return null;
  const cut2 = B.c2_minhhoa - 0.15;
  return (
    <>
      <Pill x={W / 2} y={310} at={start + 0.12} until={cut2} size={40} bg="#2d4c73" fg={PAPER}>BÃO GIÁP THÌN · 11/9/1904</Pill>
      <Big at={B.c2_cuon} until={cut2} y={445} size={110} color={GOLD} r={-2}>CUỐN 4 VÀI</Big>
      <Pill x={W / 2} y={325} at={cut2} until={end} size={36} bg={PAPER} fg={INK}>Tư liệu ghi mất 4 vài · Không quy ra số nhịp</Pill>
      <Pin shot={shotOf("c2b")} at={B.c2_minhhoa} until={end} world={[ttMid(4), TT.DECK + 2, 0]} size={34} bg={GOLD} lift={72}>MINH HỌA BỜ BẮC</Pin>
    </>
  );
};

const CORAL_TEXT = "#ff9b7a";
export const Chapter3: React.FC = () => {
  const t = useT(), { start, end } = CH.c3;
  if (t < start - 0.1 || t >= end + 0.3) return null;
  return (
    <>
      <Big at={start + 0.12} until={B.c3_bac - 0.15} y={365} size={136} color={CORAL_TEXT} r={2}>1946</Big>
      <Pill x={W / 2} y={495} at={B.c3_no} until={B.c3_bac - 0.15} size={38} bg={RED} fg={PAPER}>Bom mìn nổ · Nửa bờ bắc</Pill>
      <Pill x={W / 2} y={330} at={B.c3_bac - 0.15} until={end} size={36} bg={GOLD} fg={INK}>Hơn 40 năm sau · Vẫn trúng nửa bờ bắc</Pill>
      <Pin shot={shotOf("c3b")} at={B.c3_bac} until={end} world={[ttMid(4), TT.DECK + 2.5, 0]} size={34} bg={RED} fg={PAPER} lift={70}>HÌNH MINH HỌA</Pin>
    </>
  );
};

export const Chapter4: React.FC = () => {
  const t = useT(), { start, end } = CH.c4;
  if (t < start - 0.1 || t >= end + 0.3) return null;
  const cut4 = B.c4_tuoitre - 0.15;
  return (
    <>
      <Pill x={W / 2} y={310} at={start + 0.12} until={cut4} size={38} bg={RED} fg={PAPER}>TẾT MẬU THÂN · ĐÊM 7/2/1968</Pill>
      <Put x={W / 2} y={470} o={win(t, B.c4_vne - 0.2, cut4, 0.1, 0.14)} s={0.74 + 0.26 * pop(t, B.c4_vne)}>
        <News w={820} head="VNEXPRESS" date="28/10/2017">
          <div style={{ ...body(32, INK) }}>Ghi nhận biến cố vào đêm 7/2/1968 tại cầu Trường Tiền.</div>
        </News>
      </Put>
      <Put x={W / 2} y={430} o={win(t, cut4, end, 0.1, 0.14)} s={0.74 + 0.26 * pop(t, cut4)}>
        <News w={820} head="BÁO TUỔI TRẺ · KỲ 3" date="23:00">
          <div style={{ ...body(32, RED) }}>Lời kể nhân chứng:</div>
          <div style={{ ...body(34, INK), marginTop: 4 }}>Trụ số 3 bị phá · Nhịp số 4 sập theo</div>
        </News>
      </Put>
      <Pin shot={shotOf("c4b")} at={B.c4_tru3} until={end} world={[ttX(3), TT.DECK + 2, 0]} size={32} bg={GOLD} lift={68} dx={-45}>TRỤ 3? (MINH HỌA)</Pin>
      <Pin shot={shotOf("c4b")} at={B.c4_nhip4} until={end} world={[ttMid(4), TT.DECK + 3, 0]} size={32} bg={RED} fg={PAPER} lift={92} dx={55}>NHỊP 4? (MINH HỌA)</Pin>
    </>
  );
};

export const Chapter5: React.FC = () => {
  const t = useT(), { start, end } = CH.c5;
  if (t < start - 0.1 || t >= end + 0.5) return null;
  return (
    <>
      <Put x={W / 2} y={385} o={win(t, start + 0.1, end + 0.5, 0.1, 0.14)} s={0.74 + 0.26 * pop(t, start + 0.1)} style={{ ...box(PAPER, INK, "18px 26px"), width: 840, textAlign: "center" }}>
        <div style={{ ...body(40, RED) }}>1904 · 1946 · 1968</div>
        <div style={{ ...body(32, INK), marginTop: 6 }}>Cùng rơi trúng 4 nhịp phía bờ bắc</div>
      </Put>
      <Stamp x={W / 2} y={590} at={B.c5_chua} until={end + 0.5} size={72} color={RED} r={-3}>CHƯA KHẲNG ĐỊNH</Stamp>
    </>
  );
};
