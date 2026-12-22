import React from "react";
import { At, Beat, BeatG, C, DossierCard, ExplosionIcon, Field, Hl, MascotAnchor, PanelSvg, RiverBridgeScene, SceneLayout, Stamp, Tag } from "../../../shared";
import { MAIN, NorthZone, SmokeVeil, ZoneBracket } from "../art";
import { BEATS as B } from "../beats";

/** VO — lần 2: năm 1946, bom mìn nổ, cầu sập, lại đúng nửa bờ bắc. */
export const Ep04S04Bom1946: React.FC = () => (
  <SceneLayout
    kicker="TẬP 04 · HỒ SƠ"
    badge="LẦN 2 / 3"
    titleSize={92}
    title={
      <>
        LẦN 2:
        <br />
        <Hl>BOM MÌN</Hl>
      </>
    }
  >
    <RiverBridgeScene
      gid="e04s4"
      variant="sepia"
      bridgeTopY={MAIN.y}
      tall
      boat={false}
      clouds={[{ x: 76, y: 460, s: 0.76 }, { x: 270, y: 456, s: 0.78 }]}
      reflections={[{ x: 492, w: 900 }]}
      bridgeProps={{ paint: "grey", walkways: true }}
      bridgeUnderlay={
        <BeatG at={B.s4_nua} fx="fade">
          <NorthZone g={MAIN} opacity={0.24} />
        </BeatG>
      }
      bridgeOverlay={
        <>
          <BeatG at={B.s4_bom} fx="fade">
            <SmokeVeil g={MAIN} />
          </BeatG>
          <BeatG at={B.s4_bom} fx="pop" origin={[640, 480]}>
            <ExplosionIcon x={548} y={390} s={1.04} />
          </BeatG>
          <BeatG at={B.s4_nua} fx="drop">
            <ZoneBracket g={MAIN} label="LẠI ĐÚNG NỬA NI" />
          </BeatG>
        </>
      }
    />

    <Beat at={B.s4_lan} fx="left">
      <At x={34} y={36} rotate={-1.5}>
        <DossierCard id="e04s4-card" w={430} title="LẦN 2" attach={["tape"]} padding="12px 22px 16px">
          <Beat inline at={B.s4_nam} fx="pop">
            <Field size={62} color={C.terracotta}>
              1946
            </Field>
          </Beat>
          <Beat inline at={B.s4_bom} fx="fade">
            <Field size={44} color={C.indigo}>
              BOM MÌN NỔ
            </Field>
          </Beat>
        </DossierCard>
      </At>
    </Beat>

    <Beat at={B.s4_sap} fx="slam" origin={[200, 360]}>
      <At x={40} y={318}>
        <Stamp id="e04s4-st" text="CẦU SẬP" size={62} rotate={-7} />
      </At>
    </Beat>

    <Beat at={B.s4_nua} fx="right">
      <At x={516} y={42} rotate={1}>
        <DossierCard id="e04s4-loc" w={418} title="PHẠM VI SẬP" tabColor={C.goldSoft} attach={["clip"]} padding="12px 20px 14px">
          <Field size={34} color={C.indigo}>
            Tả ngạn · nửa bờ bắc
          </Field>
          <Field size={28} color={C.terracotta}>
            Cắt đường qua cầu
          </Field>
        </DossierCard>
      </At>
      <At x={516} y={248}>
        <Tag id="e04s4-loc2" color={C.terracottaSoft} size={24}>
          LẦN 2 · CÙNG VÙNG BỜ BẮC
        </Tag>
      </At>
      <At x={516} y={322}>
        <Tag id="e04s4-tl" color={C.paperCard} size={24}>
          KHÁNG CHIẾN CHỐNG PHÁP
        </Tag>
      </At>
    </Beat>

    <Beat at={B.s4_bom} fx="rise">
      <MascotAnchor id="e04s4-mascot" anchorMode="bottom_bust" dockY={1280} x={706} pose="surprised" height={305} flip />
    </Beat>
    <PanelSvg>{null}</PanelSvg>
  </SceneLayout>
);
