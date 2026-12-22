import React from "react";
import { At, BridgeSignboard, Hl, MascotAnchor, NotEqual, PanelSvg, RiverBridgeScene, SceneLayout, SpeechBubble, Tint } from "../../shared";

/** Cover still for Tập 02 (micro): Trường Tiền hay Tràng Tiền — sao vẫn treo cả 2 tên? */
export const Ep02Cover: React.FC = () => (
  <SceneLayout
    kicker="TẬP 02"
    badge="CẦU TRƯỜNG TIỀN"
    titleSize={84}
    title={
      <>
        <Tint>TRƯỜNG TIỀN · TRÀNG TIỀN</Tint>
        <br />
        <Hl>SAO TREO 2 TÊN?</Hl>
      </>
    }
  >
    <RiverBridgeScene
      gid="e02c"
      variant="day"
      bridgeTopY={416}
      tall
      boat={{ x: 185, y: 1030, s: 0.82 }}
      clouds={[{ x: 676, y: 310, s: 0.84 }]}
      reflections={[{ x: 492, w: 900 }]}
      bridgeProps={{ paint: "silver", balconies: true, walkways: true }}
    />

    <At x={38} y={50} rotate={-1.5}>
      <BridgeSignboard id="e02c-s1" variant="concrete" text="TRƯỜNG TIỀN" width={346} subtitle="Bê tông (tên gốc)" check />
    </At>
    <At x={404} y={108}>
      <NotEqual size={72} />
    </At>
    <At x={498} y={34} rotate={1.5}>
      <BridgeSignboard id="e02c-s2" variant="steel_frame" text="TRÀNG TIỀN" width={368} subtitle="Khung sắt (1995)" />
    </At>

    <MascotAnchor id="e02c-mascot" anchorMode="bottom_bust" dockY={1280} x={688} pose="shrug_question" height={330} flip />
    <At x={346} y={1018}>
      <SpeechBubble id="e02c-bub" w={322} tail="right" size={34}>
        Một cầu hai biển?
      </SpeechBubble>
    </At>
    <PanelSvg>{null}</PanelSvg>
  </SceneLayout>
);

