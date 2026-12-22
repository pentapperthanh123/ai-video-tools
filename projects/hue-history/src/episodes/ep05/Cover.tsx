import React from "react";
import { At, Backdrop, C, DossierCard, Field, Hl, MascotAnchor, PanelSvg, SceneLayout, SpeechBubble, Tag, Tint } from "../../shared";
import { MoiSticker, PhuXuanBridge } from "../../legacy/tap3/art";

/** Cover still for Tập 05 (micro): Vì sao “Cầu Mới” hơn 50 tuổi vẫn gọi là Mới? */
export const Ep05Cover: React.FC = () => (
  <SceneLayout
    kicker="TẬP 05"
    badge="CẦU PHÚ XUÂN"
    titleSize={74}
    title={
      <>
        <Tint>HƠN 50 TUỔI</Tint> VẪN GỌI
        <br />
        <Hl>“CẦU MỚI”?</Hl>
      </>
    }
  >
    <Backdrop gid="e05c" variant="day" horizon={720} boat={{ x: 185, y: 1110, s: 0.85 }} clouds={[{ x: 640, y: 60, s: 0.85 }, { x: 42, y: 248, s: 0.78 }]} reflections={[{ x: 492, w: 860 }]} />

    <At x={24} y={24} rotate={-2}>
      <DossierCard w={460} title="CẦU PHÚ XUÂN" attach={["clip"]} padding="12px 18px" shadow={C.indigo}>
        <Field k="Xây năm" size={32}>
          1970 → hơn 50 tuổi
        </Field>
      </DossierCard>
    </At>

    <At x={524} y={28} rotate={2}>
      <DossierCard w={360} title="DÂN GIAN GỌI" tabColor={C.goldSoft} attach={["pin"]} padding="10px 16px" shadow={C.terracotta}>
        <div style={{ fontSize: 32, fontWeight: 900, color: C.terracotta, lineHeight: 1.1 }}>“CẦU MỚI!”</div>
        <div style={{ fontSize: 19, fontWeight: 700, color: C.ink, marginTop: 4 }}>Mới hơn cầu phao 1968 &amp; Trường Tiền</div>
      </DossierCard>
    </At>

    <PanelSvg>
      <PhuXuanBridge x={-12} y={480} w={1008} spans={8} />
      <MoiSticker x={492} y={546} s={1.08} />
    </PanelSvg>

    <At x={36} y={760} rotate={-1}>
      <Tag size={26} color={C.goldSoft}>
        Dân gian quen miệng: “Cầu Mới!”
      </Tag>
    </At>

    <MascotAnchor id="e05c-mascot" anchorMode="bottom_bust" dockY={1280} x={736} pose="shrug_question" height={320} flip />
    <At x={386} y={1026}>
      <SpeechBubble id="e05c-bub" w={320} tail="right" size={30}>
        Hơn 50 tuổi mà mới mô?
      </SpeechBubble>
    </At>
  </SceneLayout>
);
