import React from "react";
import { At, BridgeSection, C, Hl, MascotAnchor, PanelSvg, RiverBridgeScene, SceneLayout, SpeechBubble, Tag, Tint, hardShadow } from "../../shared";

/** Cover still for Tập 03 (micro): Vì sao 2 lối đi bộ treo ngoài vòm thép? */
export const Ep03Cover: React.FC = () => (
  <SceneLayout
    kicker="TẬP 03"
    badge="CẦU TRƯỜNG TIỀN"
    titleSize={84}
    title={
      <>
        <Tint>LỐI ĐI 1,95 m</Tint>
        <br />
        <Hl>SAO NGOÀI VÒM?</Hl>
      </>
    }
  >
    <RiverBridgeScene
      gid="e03c"
      variant="day"
      bridgeTopY={660}
      tall
      boat={{ x: 200, y: 1090, s: 0.78 }}
      clouds={[]}
      reflections={[{ x: 492, w: 900 }]}
      bridgeProps={{ paint: "silver", walkways: true, balconies: true }}
    />

    <At x={34} y={28} rotate={-1}>
      <div
        data-layer-type="ui_card"
        data-id="e03c-sec"
        style={{
          width: 916,
          background: C.paperCard,
          border: `5px solid ${C.ink}`,
          borderRadius: 20,
          boxShadow: hardShadow(C.terracotta, 10),
          padding: "10px 18px",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 4 }}>
          <span style={{ fontWeight: 900, fontSize: 24, color: C.indigo }}>MẶT CẮT NGANG · TỪ ĐỢT 1937–1939</span>
          <Tag id="e03c-tag" color={C.goldSoft} size={22}>
            LỐI ĐI 1,95 m NGOÀI VÒM
          </Tag>
        </div>
        <div style={{ display: "flex", justifyContent: "center" }}>
          <BridgeSection variant="1939" width={760} showTitle={false} />
        </div>
      </div>
    </At>

    <MascotAnchor id="e03c-mascot" anchorMode="bottom_bust" dockY={1280} x={688} pose="shrug_question" height={315} flip pointerTarget={[492, 760]} />
    <At x={320} y={1026}>
      <SpeechBubble id="e03c-bub" w={348} tail="right" size={32}>
        Người ngoài, xe trong!
      </SpeechBubble>
    </At>
    <PanelSvg>{null}</PanelSvg>
  </SceneLayout>
);

