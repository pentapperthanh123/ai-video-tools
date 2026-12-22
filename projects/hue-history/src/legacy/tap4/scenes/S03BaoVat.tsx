import React from "react";
import {
  At,
  Backdrop,
  BalanceScale,
  C,
  DashedArrow,
  DossierCard,
  FONT_BODY,
  Field,
  Hl,
  Mascot,
  PanelSvg,
  PaperDefs,
  SceneLayout,
  SoundRings,
  SpeechBubble,
  Stamp,
  STAMPS,
  Tag,
} from "../../../shared";
import { DaiHongChung, GiaLongBellTower, SteleTurtle, TempleYard } from "../art";

/**
 * VO 01:44–02:34 — 2 Bảo vật Quốc gia thời chúa Nguyễn Phúc Chu:
 * ① Bia "Ngự kiến Thiên Mụ tự" 1715 (QĐ 88/QĐ-TTg 15/1/2020), rùa đá dài 2,24 m, 1.250 chữ Hán, ấn 9 chữ đè lên 天姥;
 * ② Đại Hồng Chung 1710 (QĐ 2599/QĐ-TTg 30/12/2013), DSVH: cao 2,40 m, miệng 1,40 m, 3.285 cân ≈ 1.985,8 kg (≠ 3.285 kg);
 * không còn đánh — tiếng chuông thật là chuông Gia Long 1815 ở lầu chuông cạnh cổng.
 */
export const Ep04S03BaoVat: React.FC = () => (
  <SceneLayout
    kicker="TẬP 04 · HỒI 3"
    badge="1710 · 1715 · 1815"
    titleSize={80}
    title={
      <>
        LỚP 3: <Hl>2 BẢO VẬT</Hl>
        <br />
        <span style={{ fontSize: 70 }}>
          chuông cổ <span style={{ color: C.terracotta }}>KHÔNG ĐÁNH!</span>
        </span>
      </>
    }
  >
    <Backdrop gid="e4s3" horizon={990} boat={{ x: 520, y: 1180, s: 0.7 }} clouds={[{ x: 280, y: 590, s: 0.5 }]} />
    <PanelSvg>
      <PaperDefs id="e4s3y" />
      <defs>
        <clipPath id="e4s3-zoom">
          <circle cx="126" cy="360" r="96" />
        </clipPath>
      </defs>
      <TempleYard y={920} h={70} gid="e4s3y" />
      {/* split divider */}
      <line x1="492" y1="200" x2="492" y2="990" stroke={C.ink} strokeWidth="9" strokeDasharray="18 12" />
      <line x1="492" y1="200" x2="492" y2="990" stroke={C.gold} strokeWidth="4" strokeDasharray="18 12" />

      {/* LEFT: stele 1715 on its turtle */}
      <SteleTurtle x={344} y={934} s={0.74} gid="e4s3-st" />
      {/* zoom loupe on the seal over 天姥 */}
      <circle cx="126" cy="360" r="104" fill={C.paperCard} stroke={C.ink} strokeWidth="8" />
      <g clipPath="url(#e4s3-zoom)">
        <rect x="20" y="250" width="220" height="220" fill={C.paperShade} />
        <SteleTurtle x={126} y={368 + 408 * 1.75} s={1.75} gid="e4s3-zm" sealOpacity={0.62} />
      </g>
      <circle cx="126" cy="360" r="96" fill="none" stroke={C.gold} strokeWidth="5" />
      <DashedArrow from={[326, 606]} to={[206, 430]} bend={-20} color={C.terracotta} />

      {/* RIGHT: Đại Hồng Chung 1710, hung still + dimensions */}
      <DaiHongChung x={708} y={900} s={1} dims hung />
      <BalanceScale x={526} y={218} s={1.05} left="3.285 kg" right="3.285 cân" tilt={-6} />
      <line x1="530" y1="326" x2="620" y2="302" stroke={C.terracotta} strokeWidth="7" strokeLinecap="round" />
    </PanelSvg>

    {/* LEFT cards */}
    <At x={16} y={18} rotate={-1}>
      <DossierCard w={460} title="① BIA ĐÁ 1715" attach={["clip"]} padding="10px 14px">
        <div style={{ fontFamily: FONT_BODY, fontSize: 25, fontWeight: 900, color: C.indigo, lineHeight: 1.1 }}>“Ngự kiến Thiên Mụ tự”</div>
        <Field k="QĐ 88/QĐ-TTg" size={21}>
          15/1/2020
        </Field>
        <Field size={17}>1.250 chữ Hán · chúa Nguyễn Phúc Chu soạn</Field>
        <Field size={17} color={C.indigoSoft}>
          Hồ sơ DSVH: bia cao 3,89 m · rùa dài 2,24 m
        </Field>
      </DossierCard>
    </At>
    <At x={12} y={470} rotate={-2}>
      <Tag size={16} color={C.paperCard}>
        Ấn 9 chữ đè lên <span style={{ fontFamily: "'Noto Serif CJK SC','SimSun','Microsoft YaHei',serif" }}>天姥</span>
      </Tag>
    </At>

    {/* LEFT: the bell that actually rings — Gia Long 1815, gate bell tower */}
    <At x={266} y={252} rotate={2}>
      <DossierCard w={220} title="1815" tabColor={C.goldSoft} attach={["pin"]} padding="4px 8px" shadow={C.gold}>
        <svg width={204} height={176} viewBox="0 0 204 176" style={{ display: "block" }}>
          <SoundRings x={108} y={90} s={0.72} rings={3} />
          <GiaLongBellTower x={102} y={170} s={0.48} />
        </svg>
        <div style={{ fontFamily: FONT_BODY, fontSize: 17, fontWeight: 900, lineHeight: 1.1, textAlign: "center", color: C.terracotta }}>Tiếng chuông thật =</div>
        <div style={{ fontFamily: FONT_BODY, fontSize: 18, fontWeight: 900, lineHeight: 1.1, textAlign: "center" }}>chuông Gia Long (1815)</div>
        <div style={{ fontFamily: FONT_BODY, fontSize: 15, fontWeight: 700, color: C.indigoSoft, textAlign: "center", lineHeight: 1.1 }}>lầu chuông cạnh cổng</div>
      </DossierCard>
    </At>

    {/* RIGHT cards */}
    <At x={506} y={18} rotate={1}>
      <DossierCard w={372} title="② ĐẠI HỒNG CHUNG" tabColor={C.goldSoft} attach={["clip"]} padding="10px 14px" shadow={C.terracotta}>
        <Field k="Đúc" size={22}>
          1710
        </Field>
        <Field k="QĐ 2599/QĐ-TTg" size={20}>
          30/12/2013
        </Field>
        <Field size={17} color={C.indigoSoft}>
          Hồ sơ DSVH (Cục Di sản văn hóa)
        </Field>
      </DossierCard>
    </At>
    <At x={512} y={394} rotate={-1}>
      <div style={{ fontFamily: FONT_BODY, fontSize: 23, fontWeight: 900, color: C.paper, background: C.stampGreen, border: `4px solid ${C.ink}`, borderRadius: 12, padding: "4px 12px", boxShadow: `5px 5px 0 ${C.ink}` }}>
        3.285 cân ≈ 1.985,8 kg
      </div>
    </At>
    <At x={752} y={226} rotate={3}>
      <Tag size={16} color={C.terracottaSoft}>≠ 3.285 kg!</Tag>
    </At>
    <At x={506} y={470} z={2}>
      <Stamp id="e4s3-kd" text="KHÔNG ĐÁNH NỮA!" size={30} rotate={-6} />
    </At>
    <At x={724} y={838} rotate={2}>
      <Tag size={15} color={C.paperCard}>TĨNH LẶNG</Tag>
    </At>
    <At x={512} y={540} rotate={0}>
      <Stamp id="e4s3-bv" text={STAMPS.BAO_VAT} size={18} rotate={-3} color="gold" />
    </At>
    <At x={250} y={210} rotate={0}>
      <Stamp id="e4s3-bv2" text={STAMPS.BAO_VAT} size={16} rotate={3} color="gold" />
    </At>

    {/* mascot */}
    <At x={28} y={660}>
      <Mascot pose="surprised" height={196} />
    </At>
    <At x={18} y={540}>
      <SpeechBubble w={230} tail="bottom-left" size={23}>
        Chuông ni hông đánh nữa hè!
      </SpeechBubble>
    </At>
  </SceneLayout>
);
