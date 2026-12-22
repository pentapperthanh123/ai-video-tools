import React from "react";
import {
  At,
  Backdrop,
  C,
  DashedArrow,
  DossierCard,
  Field,
  Hl,
  Mascot,
  PanelSvg,
  Polaroid,
  SceneLayout,
  SpeechBubble,
  Stamp,
  Tag,
  TimelineStrip,
  TruongTienBridge,
} from "../../../shared";
import { HalfHexBalcony, LedRow, NightClock, SprayNozzle, bridgeGeo } from "../art";

/**
 * VO 02:48–03:10 — 2002 đèn đổi màu; 10/2017 trả lại 10 ban công nửa lục giác (7 m × 1,25 m, mẫu thời Bảo Đại),
 * hứa trả tên gốc; 6/2026 bảo trì đêm 21h–5h: bắn cát tẩy gỉ, thay đinh tán, 4 lớp sơn; 20/8/2026 xong 12/12 vòm nhũ bạc.
 */
const BR = { x: 22, y: 470, w: 940 };
const g = bridgeGeo(BR.x, BR.y, BR.w);

export const Ep02S05HoiSinh2026: React.FC = () => (
  <SceneLayout
    kicker="TẬP 02 · HỒI 5"
    badge="2002 · 2017 · 2026"
    titleSize={84}
    title={
      <>
        2026: <Hl>12/12 VÒM</Hl>
        <br />
        <span style={{ color: C.silverDark }}>NHŨ BẠC</span> TRỞ LẠI
      </>
    }
  >
    <Backdrop gid="e2s5" variant="night" horizon={g.water + 8} reflections={[{ x: 480, w: 760, color: C.silverLight }]} boat={{ x: 600, y: 1150, s: 0.75 }} clouds={[{ x: 700, y: 330, s: 0.6 }]} />

    {/* timeline */}
    <At x={16} y={18}>
      <div style={{ background: C.paperCard, border: `5px solid ${C.ink}`, borderRadius: 16, boxShadow: `8px 8px 0 ${C.gold}`, padding: "2px 10px 6px" }}>
        <TimelineStrip
          w={840}
          size={26}
          active={[3]}
          items={[
            { year: "2002", label: "Đèn đổi màu" },
            { year: "10/2017", label: "Trả lại 10 bao lơn" },
            { year: "6/2026", label: "Thi công đêm" },
            { year: "20/8/2026", label: "Xong 12/12 vòm" },
          ]}
        />
      </div>
    </At>

    {/* 2017 balconies */}
    <At x={14} y={136} rotate={-1}>
      <DossierCard w={440} title="10/2017" tabColor={C.goldSoft} attach={["pin"]} padding="8px 14px">
        <Field size={21}>Khôi phục 10 ban công nửa lục giác</Field>
        <svg width="400" height="150" viewBox="-10 -6 350 150">
          <HalfHexBalcony x={0} y={0} />
        </svg>
        <Field size={17} color={C.indigoSoft}>
          theo mẫu thời Bảo Đại · hồi đó cũng hứa trả lại tên gốc
        </Field>
      </DossierCard>
    </At>

    {/* 2026 night works */}
    <At x={470} y={140} rotate={1}>
      <DossierCard w={404} title="6/2026 · BẢO TRÌ ĐÊM" tabColor={C.silver} attach={["pin"]} padding="8px 14px 8px 176px" shadow={C.terracotta}>
        <Field size={24} color={C.terracotta}>
          21h → 5h sáng
        </Field>
        <Field size={18}>· bắn cát tẩy gỉ</Field>
        <Field size={18}>· thay đinh tán</Field>
        <Field size={18}>· phun 4 lớp sơn mới</Field>
      </DossierCard>
    </At>
    <PanelSvg>
      <NightClock x={488} y={194} s={0.86} gid="e2s5" />
    </PanelSvg>

    {/* L3: silver bridge, lights, 10 balconies back */}
    <At x={BR.x} y={BR.y}>
      <TruongTienBridge width={BR.w} id="e2s5-br" paint="silver" balconies walkways lights />
    </At>
    <PanelSvg>
      <SprayNozzle x={g.spanC(6) - 170} y={g.archTop - 70} s={0.7} />
      <LedRow x={g.spanC(1) - 110} y={g.archTop - 66} s={0.9} />
      <DashedArrow from={[330, 418]} to={[g.pier(2), g.deck + 2]} bend={-16} color={C.gold} width={4} />
    </PanelSvg>
    <At x={24} y={g.archTop - 120}>
      <Tag size={20} color={C.paperCard}>2002: đèn đổi màu</Tag>
    </At>
    <At x={g.spanL(3) + 20} y={g.water + 22}>
      <Stamp id="e2s5-nb" text="12/12 VÒM NHŨ BẠC" size={38} rotate={-4} color="green" />
    </At>

    <At x={g.spanL(3) + 70} y={g.water + 106}>
      <Tag size={20} color={C.paperCard} rotate={-2}>
        20/8/2026 · đúng màu nhũ bạc nguyên bản
      </Tag>
    </At>

    {/* archival photo: 2024, grey paint before the repaint */}
    <At x={30} y={g.bottom + 36}>
      <Polaroid w={330} h={170} src="assets/archive/truong_tien_2024_grey.jpg" caption="2024: còn áo xám" credit="Ảnh: Chainwit. · CC BY 4.0 · Wikimedia Commons" kind="archival_photo" rotate={-3} />
    </At>
    <PanelSvg>
      <DashedArrow from={[220, g.bottom + 30]} to={[g.spanC(2) - 10, g.deck + 14]} bend={20} color={C.silverLight} width={4} />
    </PanelSvg>

    {/* L5 */}
    <At x={720} y={g.bottom + 120}>
      <Mascot pose="pointing" height={220} flip />
    </At>
    <At x={420} y={g.bottom + 150}>
      <SpeechBubble w={260} tail="right" size={26}>
        Bạc lấp lánh lại rồi nè!
      </SpeechBubble>
    </At>
  </SceneLayout>
);
