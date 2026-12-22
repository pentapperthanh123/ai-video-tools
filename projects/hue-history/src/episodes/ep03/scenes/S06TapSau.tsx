import React from "react";
import { At, Beat, C, DashedArrow, DossierCard, Field, Hl, MascotAnchor, PanelSvg, RiverBridgeScene, SceneLayout, SpeechBubble, Stamp, Tag } from "../../../shared";
import { BEATS as B } from "../beats";

/** VO 46,7–52,5 s — Tập sau: vì sao 3 lần sập đều rơi vào nửa bờ bắc? */
export const Ep03S06TapSau: React.FC = () => (
  <SceneLayout
    kicker="TẬP 03 · HẸN TẬP SAU"
    badge="TẬP 04"
    titleSize={84}
    title={
      <>
        TẬP SAU · 3 LẦN SẬP
        <br />
        <Hl>CÙNG BỜ BẮC?</Hl>
      </>
    }
  >
    <RiverBridgeScene
      gid="e03s6"
      variant="dusk"
      bridgeTopY={430}
      tall
      boat={{ x: 185, y: 1030, s: 0.8 }}
      clouds={[{ x: 640, y: 244, s: 0.82 }, { x: 160, y: 388, s: 0.78 }]}
      reflections={[{ x: 492, w: 900, color: C.goldSoft }]}
      bridgeProps={{ paint: "silver", lights: true, balconies: true, walkways: true, highlightSpans: [3, 4, 5, 6] }}
    />

    <Beat at={B.s6_north} fx="left">
      <At x={34} y={36} rotate={-1}>
        <DossierCard id="e03s6-card" w={540} title="HỒ SƠ TẬP 04" tabColor={C.terracottaSoft} attach={["clip"]} padding="14px 22px 18px">
          <Field size={38} color={C.indigo}>
            3 lần cầu Trường Tiền sập
          </Field>
          <Field size={34} color={C.terracotta}>
            → Đều rơi vào nửa bờ bắc!
          </Field>
        </DossierCard>
      </At>
    </Beat>

    <Beat at={B.s6_next} fx="slam" origin={[710, 120]}>
      <At x={588} y={68}>
        <Stamp id="e03s6-st" text="3 LẦN SẬP!" size={48} rotate={4} />
      </At>
    </Beat>

    <Beat at={B.s6_north} fx="drop">
      <At x={36} y={302}>
        <Tag id="e03s6-yrs" color={C.paperCard} size={26}>
          1904 · 1946 · 1968
        </Tag>
      </At>
      <PanelSvg>
        <DashedArrow from={[680, 440]} to={[680, 520]} bend={0} color={C.terracotta} width={5} />
      </PanelSvg>
      <At x={534} y={376}>
        <Tag id="e03s6-nb" color={C.goldSoft} size={28}>
          NỬA BỜ BẮC (TẢ NGẠN)
        </Tag>
      </At>
    </Beat>

    <Beat at={B.s6_watch} fx="rise">
      <MascotAnchor id="e03s6-mascot" anchorMode="bottom_bust" dockY={1280} x={706} pose="pointing" height={310} flip pointerTarget={[640, 560]} />
      <At x={346} y={1024}>
        <SpeechBubble id="e03s6-bub" w={322} tail="right" size={34}>
          Nhớ ghé coi nha!
        </SpeechBubble>
      </At>
    </Beat>
  </SceneLayout>
);

