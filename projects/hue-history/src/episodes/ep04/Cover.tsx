import React from "react";
import { At, C, DossierCard, Field, Hl, MascotAnchor, PanelSvg, RiverBridgeScene, SceneLayout, SpeechBubble, Stamp, Tint } from "../../shared";
import { HitMark, MAIN, NorthZone, ZoneBracket } from "./art";

/** Cover still for Tập 04 (micro): Vì sao 3 lần sập đều rơi vào nửa bờ bắc? */
export const Ep04Cover: React.FC = () => (
  <SceneLayout
    kicker="TẬP 04"
    badge="CẦU TRƯỜNG TIỀN"
    titleSize={84}
    title={
      <>
        <Tint>3 LẦN SẬP CẦU</Tint>
        <br />
        <Hl>CÙNG BỜ BẮC?</Hl>
      </>
    }
  >
    <RiverBridgeScene
      gid="e04c"
      variant="dusk"
      bridgeTopY={MAIN.y}
      tall
      boat={{ x: 200, y: 1060, s: 0.78 }}
      clouds={[{ x: 640, y: 318, s: 0.9 }, { x: 520, y: 424, s: 0.86 }]}
      reflections={[{ x: 492, w: 900, color: C.goldSoft }]}
      bridgeProps={{ paint: "silver", lights: true, balconies: true }}
      bridgeUnderlay={<NorthZone g={MAIN} />}
      bridgeOverlay={
        <>
          <ZoneBracket g={MAIN} label="4 NHỊP BỜ BẮC" />
          {[500, 660, 820].map((x) => (
            <HitMark key={x} x={x} y={MAIN.archTop + 34} s={0.9} />
          ))}
        </>
      }
    />

    <At x={34} y={36} rotate={-1.5}>
      <DossierCard id="e04c-card" w={520} title="3 BIẾN CỐ LỊCH SỬ" tabColor={C.terracottaSoft} attach={["tape"]} padding="14px 22px 18px">
        <Field size={40} color={C.indigo}>
          1904 · 1946 · 1968
        </Field>
        <Field size={32} color={C.terracotta}>
          → Lần mô cũng trúng bờ bắc!
        </Field>
      </DossierCard>
    </At>

    <At x={46} y={248}>
      <div
        data-layer-type="ui_card"
        data-id="e04c-tags"
        style={{ display: "inline-flex", gap: 10, background: C.goldSoft, border: `4px solid ${C.ink}`, borderRadius: 12, padding: "6px 16px", fontWeight: 900, fontSize: 26, color: C.ink, boxShadow: `5px 5px 0 ${C.ink}` }}
      >
        TRÙNG HỢP HAY CÓ LÝ DO?
      </div>
    </At>

    <At x={582} y={42} rotate={-1}>
      <div
        data-layer-type="ui_card"
        data-id="e04c-yrs"
        style={{ background: C.paperCard, border: `4px solid ${C.ink}`, borderRadius: 12, padding: "6px 14px", fontWeight: 900, fontSize: 22, color: C.indigo, boxShadow: `5px 5px 0 ${C.terracotta}`, whiteSpace: "nowrap" }}
      >
        BÃO · BOM MÌN · MẬU THÂN
      </div>
    </At>

    <At x={582} y={136} rotate={1.5}>
      <div
        data-layer-type="ui_card"
        data-id="e04c-ta"
        style={{ background: C.paperCard, border: `4px solid ${C.ink}`, borderRadius: 12, padding: "6px 14px", fontWeight: 900, fontSize: 24, color: C.terracotta, boxShadow: `5px 5px 0 ${C.indigo}`, whiteSpace: "nowrap" }}
      >
        4 NHỊP TẢ NGẠN (3–6)
      </div>
    </At>

    <At x={46} y={330}>
      <Stamp id="e04c-st" text="CHUNG 1 NỬA?" size={52} rotate={-5} />
    </At>

    <MascotAnchor id="e04c-mascot" anchorMode="bottom_bust" dockY={1280} x={688} pose="shrug_question" height={325} flip pointerTarget={[640, MAIN.archTop + 40]} />
    <At x={338} y={1020}>
      <SpeechBubble id="e04c-bub" w={332} tail="right" size={32}>
        Trùng hợp hay sao?
      </SpeechBubble>
    </At>
    <PanelSvg>{null}</PanelSvg>
  </SceneLayout>
);

