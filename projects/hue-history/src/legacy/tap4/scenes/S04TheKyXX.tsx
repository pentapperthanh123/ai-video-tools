import React from "react";
import {
  At,
  Backdrop,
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
  SpeechBubble,
  Tag,
} from "../../../shared";
import { AustinA95, DisplayRoom, PineTree, RopeBarrier, Stupa, TempleYard } from "../art";

/**
 * VO 02:34–03:06 — qua điện Đại Hùng, phòng nhỏ > 9 m² cạnh chánh điện giữ xe Austin A95 Westminster xanh dương, biển DBA 599
 * (xe của phật tử Trần Quang Thuận) — 11/6/1963 chở HT. Thích Quảng Đức từ chùa Ấn Quang (Sài Gòn); 1964 tiến cúng, đưa ra Huế;
 * 2026 vẫn được lau chùi; xá lợi trái tim 5/2025 cung thỉnh tại Việt Nam Quốc Tự (TP.HCM); vườn thông, mộ tháp HT. Thích Đôn Hậu (1905–1992).
 * Respectful: car + dates only, no fire imagery.
 */
export const Ep04S04TheKyXX: React.FC = () => (
  <SceneLayout
    kicker="TẬP 04 · HỒI 4"
    badge="1963 · 1964 · 2026"
    titleSize={84}
    title={
      <>
        LỚP 4: DẤU TÍCH
        <br />
        <Hl bg={C.silverLight}>THẾ KỶ XX</Hl>
      </>
    }
  >
    <Backdrop gid="e4s4" horizon={1000} boat={{ x: 520, y: 1180, s: 0.7 }} clouds={[{ x: 640, y: 560, s: 0.6 }]} reflections={[{ x: 760, w: 220 }]} />
    <PanelSvg>
      <PaperDefs id="e4s4y" />
      {/* pine garden behind, stupa */}
      <PineTree x={720} y={960} s={1.05} dark />
      <PineTree x={940} y={960} s={1.2} />
      <PineTree x={830} y={960} s={0.9} />
      <TempleYard y={940} h={60} gid="e4s4y" />
      <Stupa x={812} y={948} s={0.9} />
      {/* display room beside the main hall */}
      <DisplayRoom x={24} y={292} w={610} h={430} gid="e4s4" />
      <AustinA95 x={62} y={420} s={1.38} />
      <RopeBarrier x0={60} x1={600} y={760} />
      {/* main hall roof edge (điện Đại Hùng) above the room */}
      <path d="M0 292 L0 262 C40 254 60 236 80 222 L580 222 C600 236 620 254 660 262 L660 292 Z" fill={C.terracottaSoft} stroke={C.ink} strokeWidth="5" strokeLinejoin="round" />
      {Array.from({ length: 22 }).map((_, i) => (
        <line key={i} x1={30 + i * 28} y1={226} x2={22 + i * 28.6} y2={290} stroke={C.ink} strokeWidth="2" opacity="0.35" />
      ))}
      <DashedArrow from={[664, 430]} to={[614, 470]} bend={-10} color={C.indigo} />
      <DashedArrow from={[760, 640]} to={[800, 740]} bend={-14} color={C.leafDark} />
    </PanelSvg>

    {/* top info card */}
    <At x={18} y={16} rotate={-1}>
      <DossierCard w={620} title="AUSTIN A95 WESTMINSTER" tabColor={C.silverLight} attach={["clip"]} padding="10px 16px" shadow={C.indigo}>
        <Field k="Màu xanh dương · biển" size={24}>
          DBA 599
        </Field>
        <Field k="11/6/1963" size={22}>
          chở HT. Thích Quảng Đức
        </Field>
        <Field size={17} color={C.indigoSoft}>
          từ chùa Ấn Quang (Sài Gòn)
        </Field>
        <Field size={17} color={C.indigoSoft}>
          xe của phật tử Trần Quang Thuận
        </Field>
      </DossierCard>
    </At>
    <At x={360} y={240} rotate={-2}>
      <Tag size={17} color={C.goldSoft}>phòng cạnh điện Đại Hùng</Tag>
    </At>

    {/* right column */}
    <At x={660} y={18} rotate={2}>
      <DossierCard w={220} title="1964" tabColor={C.goldSoft} attach={["clip"]} padding="8px 12px">
        <div style={{ fontFamily: FONT_BODY, fontSize: 19, fontWeight: 800, lineHeight: 1.15 }}>tiến cúng, đưa xe ra chùa Thiên Mụ</div>
      </DossierCard>
    </At>
    <At x={660} y={190} rotate={-1}>
      <DossierCard w={220} title="5/2025" tabColor={C.silverLight} attach={["tape"]} padding="8px 12px" shadow={C.silverDark}>
        <div style={{ fontFamily: FONT_BODY, fontSize: 17, fontWeight: 800, lineHeight: 1.15 }}>Xá lợi trái tim cung thỉnh tại Việt Nam Quốc Tự (TP.HCM)</div>
      </DossierCard>
    </At>
    <At x={662} y={410} rotate={1}>
      <Tag size={17}>Phòng &gt; 9 m²</Tag>
    </At>
    <At x={662} y={470} rotate={-1}>
      <Tag size={17} color={C.paperCard}>2026: vẫn lau chùi</Tag>
    </At>
    <At x={644} y={548} rotate={-2}>
      <DossierCard w={236} attach={[]} padding="6px 12px" shadow={C.leafDark}>
        <div style={{ fontFamily: FONT_BODY, fontSize: 18, fontWeight: 900, lineHeight: 1.1 }}>Mộ tháp HT. Thích Đôn Hậu</div>
        <div style={{ fontFamily: FONT_BODY, fontSize: 16, fontWeight: 700, color: C.indigoSoft }}>1905–1992 · vườn thông sau chùa</div>
      </DossierCard>
    </At>

    {/* mascot */}
    <At x={330} y={772}>
      <Mascot pose="neutral" height={206} />
    </At>
    <At x={40} y={800}>
      <SpeechBubble w={270} tail="right" size={22}>
        Xe ni ở chùa từ 1964 nghen.
      </SpeechBubble>
    </At>
  </SceneLayout>
);
