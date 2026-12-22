import React from "react";
import { At, Beat, BridgeSignboard, C, DashedArrow, DossierCard, Field, Hl, MascotAnchor, PanelSvg, RiverBridgeScene, SceneLayout } from "../../../shared";
import { WordChip } from "../art";
import { BEATS as B } from "../beats";

/** VO 17,3–29,6 s — Đợt sửa cầu 1991–1995 (xong 19/5/1995) gắn biển Tràng Tiền; lệch 1 vần Trường → Tràng. */
export const Ep02S03Bien1995: React.FC = () => (
  <SceneLayout
    kicker="TẬP 02 · NĂM 1995"
    badge="BIỂN KHUNG SẮT"
    titleSize={88}
    title={
      <>
        CÒN CHỮ TRÀNG
        <br />
        <Hl>TỪ MÔ RA?</Hl>
      </>
    }
  >
    <RiverBridgeScene
      gid="e02s3"
      variant="day"
      bridgeTopY={440}
      tall
      boat={{ x: 180, y: 1036, s: 0.78 }}
      clouds={[{ x: 660, y: 316, s: 0.8 }]}
      reflections={[{ x: 492, w: 900 }]}
      bridgeProps={{ paint: "lamxam", walkways: true }}
    />

    <Beat at={B.s3_repair} fx="left">
      <At x={34} y={32} rotate={-1}>
        <DossierCard id="e02s3-rep" w={470} title="ĐỢT ĐẠI TU CẦU" attach={["tape"]} padding="12px 22px 16px">
          <Field size={44} color={C.indigo}>
            1991{" "}
            <Beat inline at={B.s3_1995} fx="pop">
              <span style={{ color: C.terracotta }}>→ 1995</span>
            </Beat>
          </Field>
          <Beat inline at={B.s3_done} fx="fade">
            <Field size={30} color={C.indigoSoft}>
              Khánh thành: 19/5/1995
            </Field>
          </Beat>
        </DossierCard>
      </At>
    </Beat>

    <Beat at={B.s3_sign} fx="drop">
      <At x={534} y={30} rotate={1}>
        <BridgeSignboard id="e02s3-sign" variant="steel_frame" text="TRÀNG TIỀN" width={366} subtitle="Gắn lên năm 1995" />
      </At>
    </Beat>

    <Beat at={B.s3_van} fx="pop" origin={[190, 960]}>
      <At x={32} y={916} rotate={-1.5}>
        <WordChip head="TR" tail="ƯỜNG" tailColor={C.indigo} size={44} at={B.s3_van + 0.1} />
      </At>
    </Beat>

    <Beat at={B.s3_flip} fx="pop" origin={[470, 960]}>
      <PanelSvg>
        <DashedArrow from={[328, 956]} to={[398, 956]} bend={-12} color={C.terracotta} width={5} />
      </PanelSvg>
      <At x={406} y={916} rotate={1}>
        <WordChip head="TR" tail="ÀNG" tailColor={C.terracotta} bg={C.goldSoft} size={44} at={B.s3_flip + 0.1} />
      </At>
    </Beat>

    <Beat at={B.s3_q} fx="rise">
      <MascotAnchor id="e02s3-mascot" anchorMode="bottom_bust" dockY={1280} x={710} pose="surprised" height={300} flip />
    </Beat>
  </SceneLayout>
);

