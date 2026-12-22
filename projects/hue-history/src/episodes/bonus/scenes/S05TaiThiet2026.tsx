import React from "react";
import {
  At,
  Backdrop,
  Beat,
  Blueprint,
  C,
  CitationBadge,
  DashedArrow,
  DossierCard,
  ExplosionIcon,
  FONT_BODY,
  FONT_COMIC,
  Hl,
  MascotAnchor,
  PaintBrush,
  PanelSvg,
  Polaroid,
  SceneLayout,
  Scroll,
  SpeechBubble,
  Tag,
  TruongTienBridge,
  useReveal,
} from "../../../shared";
import { BEATS as B } from "../beats";

/**
 * VO 02:26–02:48 — 12/1946 đánh sập phía bờ bắc → 1953–1954 hậu duệ Eiffel tái thiết lần 2 cùng thợ Việt ·
 * 12/2023 bà Trương Thị Thanh Hương (gốc làng rèn Hiền Lương) đấu giá mua trọn hồ sơ 2 lần đại tu, bản vẽ dài 10 m, tặng Huế ·
 * 2026: sau hơn 30 năm màu ghi xám → sơn trả lại nhũ bạc 1939.
 */
const StripNo: React.FC<{ readonly n: string }> = ({ n }) => (
  <span
    style={{
      display: "inline-flex",
      width: 34,
      height: 34,
      borderRadius: "50%",
      background: C.ink,
      color: C.paper,
      fontFamily: FONT_BODY,
      fontWeight: 900,
      fontSize: 20,
      alignItems: "center",
      justifyContent: "center",
      marginRight: 8,
      verticalAlign: "middle",
    }}
  >
    {n}
  </span>
);

/**
 * Grey → silver repaint. In a still: the fixed 48/52 split. In the video: grey bridge first, then the silver
 * coat spreads from the right edge to the split while the brush rides the boundary (VO "sơn trả lại… nhũ bạc").
 */
const SilverRepaint: React.FC = () => {
  const p = Math.min(1, useReveal(B.s05_silver, "wipe", 1.4));
  const silverLeftPct = 100 - 52 * p; // silver covers [silverLeftPct%, 100%]
  const boundary = 216 + (768 * silverLeftPct) / 100;
  return (
    <>
      <div style={{ position: "absolute", left: 216, top: 696, width: 768, clipPath: `inset(0 ${100 - silverLeftPct}% 0 0)` }}>
        <TruongTienBridge width={768} id="e1s5-grey" paint="lamxam" balconies walkways />
      </div>
      {p > 0 ? (
        <div style={{ position: "absolute", left: 216, top: 696, width: 768, clipPath: `inset(0 0 0 ${silverLeftPct}%)` }}>
          <TruongTienBridge width={768} id="e1s5-silver" paint="silver" balconies walkways lights />
        </div>
      ) : null}
      {p > 0 ? (
        <PanelSvg>
          <PaintBrush x={boundary - 20} y={690} s={0.62} rotate={62} paint={C.silver} />
          {p >= 1
            ? [0, 1, 2].map((i) => <path key={i} d={`M${600 + i * 26} ${740 - i * 8} l10 -16`} stroke={C.gold} strokeWidth="4" strokeLinecap="round" />)
            : null}
        </PanelSvg>
      ) : null}
    </>
  );
};

export const Ep01S05TaiThiet2026: React.FC = () => (
  <SceneLayout
    kicker="TẬP 01 · HỒI 5"
    badge="1946 → 2026"
    titleSize={84}
    title={
      <>
        SẬP, HỒI HƯƠNG
        <br />
        & TRỞ LẠI <Hl bg={C.silver}>NHŨ BẠC</Hl>
      </>
    }
  >
    <Backdrop gid="e1s5" variant="day" horizon={850} reflections={[{ x: 560, w: 620, color: C.silverLight }]} boat={{ x: 160, y: 1150, s: 0.7, flip: true }} />

    {/* STRIP 1: 1946 → 1953–1954 */}
    <Beat at={B.s05_strip1} fx="drop">
    <At x={16} y={14}>
      <DossierCard w={866} attach={["clip"]} padding="8px 12px" shadow={C.terracotta} bg="#EFE2C4">
        <div style={{ fontFamily: FONT_BODY, fontSize: 22, fontWeight: 900, color: C.terracotta }}>
          <StripNo n="1" />
          12/1946: ĐÁNH SẬP PHÍA BỜ BẮC → 1953–1954: TÁI THIẾT
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 4 }}>
          <div style={{ position: "relative", width: 430, overflow: "hidden", borderRadius: 8 }}>
            <TruongTienBridge width={430} id="e1s5-46" paint="grey" balconies={false} highlightSpans={[4, 5, 6]} bankLabels extendedBanks={false} />
            <div style={{ position: "absolute", left: 0, top: 0 }}>
              <Beat inline at={B.s05_boom} fx="slam" origin={[340, 40]}>
                <svg width={430} height={130} viewBox="0 0 430 130">
                  <ExplosionIcon x={300} y={-6} s={0.62} />
                </svg>
              </Beat>
            </div>
          </div>
          <Beat inline at={B.s05_rebuild - 0.3} fx="wipe" wipeSec={0.4}>
            <svg width={60} height={60} viewBox="0 0 60 60">
              <DashedArrow from={[4, 30]} to={[56, 30]} bend={0} color={C.terracotta} />
            </svg>
          </Beat>
          <Beat inline at={B.s05_rebuild} fx="right">
            <svg width={250} height={120} viewBox="0 0 250 120">
              <Blueprint x={2} y={2} w={244} h={114} title="TÁI THIẾT 1953–1954" />
            </svg>
            <div style={{ fontFamily: FONT_BODY, fontSize: 18, fontWeight: 800, color: C.ink, lineHeight: 1.15, width: 270 }}>
              hậu duệ hãng Eiffel quay lại, cùng nhiều thợ Việt Nam
            </div>
          </Beat>
        </div>
        <Beat inline at={B.s05_boom + 0.8} fx="fade">
          <div style={{ fontFamily: FONT_BODY, fontSize: 16, fontWeight: 700, color: C.indigoSoft, marginTop: 2 }}>
            Số nhịp sập năm 1946: các nguồn ghi 2 hoặc 3 nhịp, đều ở nửa bờ Bắc (kể ở Tập 2)
          </div>
        </Beat>
      </DossierCard>
    </At>
    </Beat>

    {/* STRIP 2: 12/2023 — dossier returns home, 10 m drawing */}
    <Beat at={B.s05_strip2} fx="left">
    <At x={16} y={318}>
      <DossierCard w={866} attach={["pin"]} padding="8px 12px" shadow={C.river}>
        <div style={{ fontFamily: FONT_BODY, fontSize: 22, fontWeight: 900, color: C.indigo }}>
          <StripNo n="2" />
          12/2023: HỒ SƠ 2 LẦN ĐẠI TU HỒI HƯƠNG
        </div>
        <Beat inline at={B.s05_scroll} fx="wipe" wipeSec={1.1}>
        <svg width={836} height={110} viewBox="0 0 836 110" style={{ display: "block" }}>
          <Scroll x={0} y={6} w={836} h={84} paper="#3E6C8C" />
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <path key={i} d={`M${40 + i * 128} 70 Q${104 + i * 128} 26 ${168 + i * 128} 70`} fill="none" stroke="#E7F2F8" strokeWidth="3" />
          ))}
          <line x1="40" y1="70" x2="808" y2="70" stroke="#E7F2F8" strokeWidth="3" />
          <path d="M30 100 L806 100 M30 92 L30 108 M806 92 L806 108" stroke={C.terracotta} strokeWidth="4" />
          <rect x="360" y="86" width="116" height="24" rx="6" fill={C.terracotta} stroke={C.ink} strokeWidth="3" />
          <text x="418" y="104" textAnchor="middle" fontFamily={FONT_BODY} fontWeight={900} fontSize="18" fill={C.paper}>
            dài 10 m
          </text>
        </svg>
        </Beat>
        <div style={{ display: "flex", gap: 12, alignItems: "center", marginTop: 4 }}>
          <div style={{ flex: 1 }}>
            <Beat inline at={B.s05_huong} fx="fade">
              <CitationBadge
                id="b-s05-huong"
                entityId="truong_thi_thanh_huong"
                tabLabel=""
                attach={[]}
                width={650}
                bg={C.paper}
                highlightNote="Đấu giá mua trọn hồ sơ 2 lần đại tu tặng VICAS Huế"
              />
            </Beat>
          </div>
          <Beat inline at={B.s05_vicas} fx="pop">
            <Tag size={20} color={C.goldSoft}>
              VICAS Huế
            </Tag>
          </Beat>
        </div>
      </DossierCard>
    </At>
    </Beat>

    {/* STRIP 3: 2026 grey → silver */}
    <Beat at={B.s05_grey} fx="pop" origin={[125, 690]}>
    <At x={22} y={622} rotate={-2}>
      <Polaroid w={206} h={128} src="assets/archive/truong_tien_2024_grey.jpg" caption="Màu ghi xám, 2024" credit="Chainwit. · CC BY 4.0" />
    </At>
    </Beat>
    <Beat at={B.s05_grey - 0.9} fx="right">
    <At x={258} y={630}>
      <Tag size={21}>
        <StripNo n="3" />
        6–9/2026: trở về <b style={{ color: C.indigo }}>NHŨ BẠC</b>
      </Tag>
    </At>
    </Beat>
    <Beat at={B.s05_grey} fx="fade">
      <SilverRepaint />
      <At x={300} y={812} rotate={-3}>
        <Tag size={18} color={C.silverDark}>GHI XÁM</Tag>
      </At>
    </Beat>
    <Beat at={B.s05_silver + 1.0} fx="pop" origin={[760, 830]}>
      <At x={700} y={812} rotate={2}>
        <Tag size={18} color={C.silverLight}>NHŨ BẠC</Tag>
      </At>
    </Beat>
    <Beat at={B.s05_grey + 0.4} fx="rise">
    <At x={26} y={872}>
      <div style={{ fontFamily: FONT_COMIC, fontSize: 26, fontWeight: 800, color: C.indigo, background: C.paperCard, border: `4px solid ${C.ink}`, borderRadius: 10, padding: "2px 12px", boxShadow: `5px 5px 0 ${C.ink}` }}>
        hơn 30 năm ghi xám → nhũ bạc như 1939
      </div>
    </At>
    </Beat>

    {/* L5 */}
    <Beat at={B.s05_mascot - 0.5} fx="rise">
      <MascotAnchor id="b-s05-mascot" anchorMode="bottom_bust" dockY={1280} x={752} pose="neutral" height={280} />
    </Beat>
    <Beat at={B.s05_mascot} fx="pop" origin={[740, 1080]}>
      <At x={548} y={1030}>
        <SpeechBubble w={188} tail="right" size={22}>
          Sáng rỡ lại rồi nghen!
        </SpeechBubble>
      </At>
    </Beat>
  </SceneLayout>
);
