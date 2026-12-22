import React from "react";
import { At, C, FONT_BODY, Hl, MascotAnchor, PanelSvg, RiverBridgeScene, SceneLayout, SpeechBubble, Tint } from "../../shared";
import { HERO_TOP_Y, NumBadge, SIDE_ARCH_TOP, spanCx } from "./art";

/** Cover still for Tập 01 (micro): 6 vài 12 nhịp — đếm đâu ra? */
export const Ep01Cover: React.FC = () => (
  <SceneLayout
    kicker="TẬP 01"
    badge="CẦU TRƯỜNG TIỀN"
    titleSize={92}
    title={
      <>
        <Tint>6 VÀI · 12 NHỊP</Tint>
        <br />
        <Hl>ĐẾM ĐÂU RA?</Hl>
      </>
    }
  >
    <RiverBridgeScene
      gid="e01c"
      variant="day"
      bridgeTopY={HERO_TOP_Y}
      tall
      boat={{ x: 185, y: 1030, s: 0.85 }}
      clouds={[
        { x: 696, y: 48, s: 0.86 },
        { x: 748, y: 204, s: 0.78 },
      ]}
      reflections={[{ x: 492, w: 900 }]}
      bridgeProps={{ paint: "silver", balconies: true, walkways: true }}
      bridgeOverlay={
        <>
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <NumBadge key={n} x={spanCx(n)} y={SIDE_ARCH_TOP - 46} n={n} r={30} />
          ))}
        </>
      }
    />

    {/* "6 × 2 = 12" hook equation */}
    <At x={42} y={56} rotate={-2}>
      <div
        data-layer-type="ui_card"
        data-id="e01c-eq"
        style={{
          background: C.paperCard,
          border: `6px solid ${C.ink}`,
          borderRadius: 20,
          boxShadow: `10px 10px 0 ${C.terracotta}`,
          padding: "16px 34px",
          fontFamily: FONT_BODY,
          fontWeight: 900,
          fontSize: 96,
          lineHeight: 1,
          color: C.indigo,
        }}
      >
        6 × 2 = <span style={{ color: C.terracotta }}>12</span>
      </div>
    </At>

    {/* Mascot bottom_bust anchored flush at bottom stage edge */}
    <MascotAnchor id="e01c-mascot" anchorMode="bottom_bust" dockY={1280} x={690} pose="shrug_question" height={340} flip pointerTarget={[492, SIDE_ARCH_TOP]} />

    <At x={312} y={1020}>
      <SpeechBubble id="e01c-bub" w={356} tail="right" size={36}>
        Nhịp hay vày nè?
      </SpeechBubble>
    </At>
    <PanelSvg>{null}</PanelSvg>
  </SceneLayout>
);
