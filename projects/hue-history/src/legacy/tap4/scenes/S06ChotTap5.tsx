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
import { AxisPlan, FestivalDrum } from "../art";

/**
 * VO 03:54–04:12 — ~1–1,2 triệu lượt khách/năm · phường Kim Long, TP. Huế · miễn phí vé ·
 * "đã từng dắt người thương lên đây mà vẫn yên ổn?" · Tập 5: vật Thủ Lễ vs. vật làng Sình (Tết Đinh Mùi 2027).
 * Visual: whole axis shrunk into a 7-point vertical plan.
 */
export const Ep04S06ChotTap5: React.FC = () => (
  <SceneLayout
    kicker="TẬP 04 · CHỐT"
    badge="HẸN TẬP 05"
    titleSize={80}
    title={
      <>
        TRỤC CHÙA 7 ĐIỂM
        <br />& <Hl>HẸN TẬP 5!</Hl>
      </>
    }
  >
    <Backdrop gid="e4s6" horizon={990} boat={{ x: 700, y: 1170, s: 0.75 }} clouds={[{ x: 520, y: 650, s: 0.55 }]} />
    <PanelSvg>
      <PaperDefs id="e4s6p" />
      <AxisPlan x={16} y={22} s={1} w={470} gid="e4s6p" />
    </PanelSvg>
    <At x={40} y={6} rotate={-2}>
      <Tag size={20} color={C.goldSoft}>TRỤC CHÙA · 7 ĐIỂM</Tag>
    </At>

    {/* stats */}
    <At x={500} y={22} rotate={1}>
      <DossierCard w={382} title="THĂM CHÙA" attach={["clip"]} padding="10px 16px">
        <div style={{ fontFamily: FONT_BODY, fontSize: 30, fontWeight: 900, color: C.indigo, lineHeight: 1.05 }}>~1–1,2 triệu</div>
        <div style={{ fontFamily: FONT_BODY, fontSize: 18, fontWeight: 700, color: C.indigoSoft }}>lượt khách mỗi năm</div>
        <Field k="Địa chỉ mới" size={20}>
          P. Kim Long, TP. Huế
        </Field>
        <Field k="Vé" size={22}>
          <span style={{ color: C.stampGreen }}>miễn phí tham quan</span>
        </Field>
      </DossierCard>
    </At>

    {/* comment CTA */}
    <At x={500} y={262} rotate={-1}>
      <DossierCard w={372} attach={["tape"]} padding="10px 16px" shadow={C.terracotta}>
        <div style={{ fontFamily: FONT_BODY, fontSize: 24, fontWeight: 900, lineHeight: 1.15, color: C.indigo }}>Bạn đã đi cùng người thương chưa?</div>
        <div style={{ fontFamily: FONT_BODY, fontSize: 18, fontWeight: 700, color: C.indigoSoft, marginTop: 4 }}>Kể chuyện lạ về Thiên Mụ ở bình luận nha!</div>
      </DossierCard>
    </At>

    {/* ep05 teaser */}
    <At x={506} y={448} rotate={2} w={362}>
      <div style={{ position: "relative", background: C.terracotta, border: `5px solid ${C.ink}`, borderRadius: 16, boxShadow: `8px 8px 0 ${C.ink}`, padding: "12px 14px 14px 132px", minHeight: 132 }}>
        <svg width={124} height={124} viewBox="-75 -105 150 150" style={{ position: "absolute", left: 4, top: 10 }}>
          <FestivalDrum x={0} y={6} s={0.82} />
        </svg>
        <div style={{ fontFamily: FONT_BODY, fontSize: 14, fontWeight: 900, color: C.goldSoft, letterSpacing: 0, whiteSpace: "nowrap" }}>TẬP 5 · TẾT ĐINH MÙI 2027</div>
        <div style={{ fontFamily: FONT_BODY, fontSize: 27, fontWeight: 900, color: C.paper, lineHeight: 1.1, marginTop: 4 }}>Vật Thủ Lễ vs. vật làng Sình</div>
      </div>
    </At>

    {/* mascot points down to the comments */}
    <At x={612} y={722}>
      <Mascot pose="pointing" height={230} />
    </At>
    <At x={506} y={650}>
      <SpeechBubble w={230} tail="bottom-right" size={24}>
        Kể tụi mình nghe nghen!
      </SpeechBubble>
    </At>
    <PanelSvg>
      <DashedArrow from={[560, 790]} to={[520, 960]} bend={20} color={C.terracotta} />
    </PanelSvg>
  </SceneLayout>
);
