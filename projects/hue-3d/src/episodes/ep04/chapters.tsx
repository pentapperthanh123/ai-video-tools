// EP04 chapters 1-5: strict fact-lock disclaimers, Bờ Nam vs Bờ Bắc SVG diagram, News clipping card, Pin markers.
import React from "react";
import { INK } from "../../tokens";
import { body, box, drift, GOLD, Ink, News, PAPER, Pill, Pin, pop, Put, RED, Stamp, useT, W, win } from "../../sheet/kit";
import { TT, ttMid, ttX } from "../../three/sets/truongTien";
import { BEATS as B } from "./beats";
import { T_YEARS } from "./counts";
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

/** What each source year adds. Wording follows Tuổi Trẻ 6/8/2021 (sources.facts.json); the number of spans lost in 1946 is
 *  left out because the sources disagree. */
const PROOF = [
  { year: "1904", cause: "Bão Giáp Thìn", what: "Xô đổ 4 vài cầu" },
  { year: "1946", cause: "Thời chiến", what: "Thủy lôi đặt phía bờ bắc" },
  { year: "1968", cause: "Tết Mậu Thân", what: "Phá trụ số 3 · Sập nhịp số 4" },
] as const;

export const Chapter5: React.FC = () => {
  const t = useT(), { start, end } = CH.c5, stay = end + 0.5; // stays up to the last frame: the video stops here, with no outro
  if (t < start - 0.1 || t >= stay) return null;
  return (
    <>
      <Put x={W / 2 - 28} y={285} ay={0} o={win(t, start + 0.1, stay, 0.1, 0.14)} s={0.74 + 0.26 * pop(t, start + 0.1)} style={{ ...box(PAPER, INK, "16px 22px 14px"), width: 816 }}>
        <div style={{ ...body(38, RED), textAlign: "center" }}>3 LẦN SẬP</div>
        {PROOF.map((p, i) => (
          <div key={p.year} style={{ display: "flex", alignItems: "center", gap: 18, height: 58, borderTop: `3px solid ${INK}22`, opacity: win(t, B.c5_ba + 0.15 * i, stay + 1, 0.16) }}>
            <span style={{ ...body(38, RED), width: 92 }}>{p.year}</span>
            <span style={{ ...body(28, "#5a636e"), width: 206 }}>{p.cause}</span>
            <span style={{ ...body(30, INK), whiteSpace: "nowrap", opacity: win(t, T_YEARS[i], stay + 1, 0.16) }}>{p.what}</span>
          </div>
        ))}
        <div style={{ ...body(34, INK), background: GOLD, border: `4px solid ${INK}`, borderRadius: 12, textAlign: "center", padding: "5px 0", marginTop: 6, opacity: win(t, B.c5_bac, stay + 1, 0.16) }}>Đều nằm ở 4 nhịp phía bắc (tả ngạn)</div>
        <div style={{ ...body(22, "#5a636e"), textAlign: "center", marginTop: 6 }}>Theo báo Tuổi Trẻ, 6/8/2021</div>
      </Put>
      <Pill x={W / 2} y={722} at={B.c5_chieu} until={stay} size={34} bg={INK} fg={PAPER}>Chiều đánh số trụ? · Lý do thật sự?</Pill>
      <Stamp x={W / 2} y={846} at={B.c5_chua} until={stay} size={66} color={RED} r={-3}>CHƯA KHẲNG ĐỊNH</Stamp>
    </>
  );
};
