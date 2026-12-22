import React from "react";
import {
  At,
  Backdrop,
  C,
  Cloud,
  DossierCard,
  FONT_BODY,
  FONT_COMIC,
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
import { BlessingCard, GiaLongBellTower, LegendPanel, TempleYard } from "../art";

/**
 * VO 03:06–03:54 — "lời nguyền chia tay" = truyện dân gian truyền miệng (đôi trai gái bên sông Hương);
 * NNC Hồ Vĩnh: chuyện đồn thổi, không có thật; sư thầy: (1) giữ chốn thanh tịnh xưa, (2) chùa từng làm lễ hằng thuận;
 * 108 tiếng chuông (chuông 1815) lúc 19h30 & 3h30, 60 phút/lượt — "Bách bát hồng thanh tiêu bách kết".
 */
const KHO = [
  [24, 396],
  [118, 362],
  [214, 384],
  [36, 486],
  [140, 470],
  [240, 494],
  [330, 430],
  [372, 520],
] as const;

export const Ep04S05LoiNguyen108: React.FC = () => (
  <SceneLayout
    kicker="TẬP 04 · HỒI 5"
    badge="TIN ĐỒN vs. SỰ THẬT"
    titleSize={80}
    title={
      <>
        <span style={{ fontSize: 68 }}>GIẢI MÃ “LỜI NGUYỀN”</span>
        <br />
        <Hl>108 TIẾNG CHUÔNG</Hl>
      </>
    }
  >
    <Backdrop gid="e4s5" variant="dusk" horizon={980} reflections={[{ x: 344, w: 300, color: C.goldSoft }]} boat={{ x: 640, y: 1170, s: 0.7 }} clouds={[]} />
    <PanelSvg>
      <PaperDefs id="e4s5y" />
      {/* bell rings spreading over the river */}
      <SoundRings x={357} y={742} s={2.3} rings={4} />
      <SoundRings x={357} y={742} s={1.2} rings={3} color={C.goldSoft} />
      <TempleYard y={914} h={66} gid="e4s5y" />
      <GiaLongBellTower x={344} y={924} s={0.95} lit />
      {/* 8 small clouds (bát khổ) blown away */}
      {KHO.map(([x, y], i) => (
        <g key={i} opacity={0.85}>
          <Cloud x={x} y={y} s={0.36} hid="e4s5" fill="#7E7A94" />
          <path d={`M${x + 62} ${y + 18} l18 -4 M${x + 60} ${y + 26} l22 0`} stroke={C.paperCard} strokeWidth="3" strokeLinecap="round" />
        </g>
      ))}
    </PanelSvg>

    {/* legend panel (muted) + TRUYỀN MIỆNG */}
    <PanelSvg>
      <LegendPanel x={18} y={20} w={430} h={262} gid="e4s5" />
    </PanelSvg>
    <At x={140} y={200}>
      <Stamp id="e4s5-tm" text={STAMPS.TRUYEN_MIENG} size={34} rotate={-8} />
    </At>
    <At x={18} y={298} rotate={-1}>
      <Tag size={19} color={C.paperCard}>Truyền thuyết dân gian: không có thật</Tag>
    </At>

    {/* researcher + 2 practical reasons */}
    <At x={474} y={20} rotate={1}>
      <DossierCard w={404} title="NNC HỒ VĨNH" attach={["clip"]} padding="8px 14px">
        <div style={{ fontFamily: FONT_COMIC, fontSize: 27, fontWeight: 800, lineHeight: 1.1, color: C.indigo }}>“Câu chuyện dân gian đồn thổi”</div>
        <div style={{ fontFamily: FONT_BODY, fontSize: 19, fontWeight: 900, color: C.terracotta }}>→ không có thật</div>
      </DossierCard>
    </At>
    <At x={474} y={192} rotate={-1}>
      <DossierCard w={404} attach={["pin"]} padding="8px 14px" shadow={C.silverDark}>
        <div style={{ fontFamily: FONT_BODY, fontSize: 21, fontWeight: 900, lineHeight: 1.12 }}>① Giữ chốn thanh tịnh xưa</div>
        <div style={{ fontFamily: FONT_BODY, fontSize: 16, fontWeight: 700, color: C.indigoSoft }}>khuôn viên xưa vắng vẻ, rậm rạp</div>
      </DossierCard>
    </At>
    <At x={474} y={296} rotate={1} w={404}>
      <DossierCard w={404} attach={[]} padding="8px 12px" shadow={C.stampGreen}>
        <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
          <svg width={132} height={102} viewBox="0 0 260 200" style={{ flexShrink: 0 }}>
            <BlessingCard x={0} y={0} />
          </svg>
          <div>
            <div style={{ fontFamily: FONT_BODY, fontSize: 21, fontWeight: 900, lineHeight: 1.12 }}>② Chùa từng làm</div>
            <div style={{ fontFamily: FONT_BODY, fontSize: 25, fontWeight: 900, color: C.stampGreen, lineHeight: 1.1 }}>LỄ HẰNG THUẬN</div>
            <div style={{ fontFamily: FONT_BODY, fontSize: 16, fontWeight: 700, color: C.indigoSoft, lineHeight: 1.15 }}>chúc phúc đôi trai gái
              <br />
              trước khi cưới</div>
          </div>
        </div>
      </DossierCard>
    </At>

    {/* 108 counter + times */}
    <At x={560} y={500} rotate={-1} w={318}>
      <div style={{ background: C.indigo, border: `5px solid ${C.ink}`, borderRadius: 16, boxShadow: `7px 7px 0 ${C.gold}`, padding: "8px 14px", textAlign: "center" }}>
        <div style={{ fontFamily: FONT_BODY, fontSize: 17, fontWeight: 800, color: C.goldSoft, letterSpacing: 1 }}>CHUÔNG GIA LONG (1815)</div>
        <div style={{ fontFamily: FONT_BODY, fontSize: 56, fontWeight: 900, color: C.gold, lineHeight: 1, letterSpacing: 2 }}>01 → 108</div>
        <div style={{ fontFamily: FONT_BODY, fontSize: 18, fontWeight: 800, color: C.paper }}>tiếng chuông mỗi lượt</div>
      </div>
    </At>
    <At x={560} y={690} rotate={1}>
      <Tag size={21} color={C.goldSoft}>19:30 tối · 03:30 sáng</Tag>
    </At>
    <At x={600} y={752} rotate={-1}>
      <Tag size={21} color={C.paperCard}>60 phút / lượt</Tag>
    </At>
    <At x={492} y={838} w={386}>
      <div style={{ fontFamily: FONT_COMIC, fontSize: 22, fontWeight: 800, lineHeight: 1.1, background: C.paperCard, border: `3px solid ${C.ink}`, borderRadius: 10, padding: "6px 10px", boxShadow: `4px 4px 0 ${C.ink}` }}>
        “Bách bát hồng thanh tiêu bách kết”
        <div style={{ fontFamily: FONT_BODY, fontSize: 14, fontWeight: 700, color: C.indigoSoft }}>câu thơ khắc trên bia · 108 tiếng chuông tiêu trăm nỗi oan kết</div>
      </div>
    </At>

    <At x={300} y={548} rotate={-3}>
      <Tag size={15} color={C.paperCard}>8 mây “bát khổ” tan</Tag>
    </At>

    {/* mascot */}
    <At x={22} y={724}>
      <Mascot pose="shrug_question" height={206} />
    </At>
    <At x={22} y={584}>
      <SpeechBubble w={236} tail="bottom-left" size={22}>
        Lời nguyền chi mô, nghe chuông nè!
      </SpeechBubble>
    </At>
  </SceneLayout>
);
