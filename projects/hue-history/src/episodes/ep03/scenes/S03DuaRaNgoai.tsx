import React from "react";
import { At, Beat, C, DossierCard, Field, Hl, MascotAnchor, PanelSvg, RiverBridgeScene, SceneLayout, Tag } from "../../../shared";
import { SectionBlueprintCard } from "../art";
import { BEATS as B } from "../beats";

/** VO 16,2–25,5 s — Đợt 1937–1939 (29 tháng) dời 2 lối đi bộ ra ngoài vòm, mỗi lối 1,95 m. */
export const Ep03S03DuaRaNgoai: React.FC = () => (
  <SceneLayout
    kicker="TẬP 03 · 1937–1939"
    badge="29 THÁNG"
    titleSize={84}
    title={
      <>
        ĐẠI TU 1937–1939
        <br />
        <Hl>DỜI RA NGOÀI VÒM</Hl>
      </>
    }
  >
    <RiverBridgeScene
      gid="e03s3"
      variant="day"
      bridgeTopY={690}
      tall
      boat={{ x: 205, y: 1100, s: 0.76 }}
      clouds={[]}
      reflections={[{ x: 492, w: 900 }]}
      bridgeProps={{ paint: "silver", walkways: true, balconies: true }}
    />

    <Beat at={B.s3_3739} fx="left">
      <At x={34} y={24} rotate={-1}>
        <DossierCard id="e03s3-card" w={470} title="ĐẠI TRÙNG TU" attach={["clip"]} padding="10px 20px 14px">
          <Field size={38} color={C.indigo}>
            1937 → 1939
          </Field>
          <Beat inline at={B.s3_29m} fx="pop">
            <Field size={30} color={C.terracotta}>
              Kéo dài 29 tháng
            </Field>
          </Beat>
        </DossierCard>
      </At>
    </Beat>

    <Beat at={B.s3_out} fx="drop">
      <At x={34} y={224}>
        <SectionBlueprintCard id="e03s3-sec" variant="1939" title="MẶT CẮT NGANG · 1939" badge="BUNG 2 HÀNH LANG" width={916} sectionWidth={620} />
      </At>
    </Beat>

    <Beat at={B.s3_195} fx="pop" origin={[710, 120]}>
      <At x={538} y={62}>
        <Tag id="e03s3-195" color={C.goldSoft} size={28}>
          1,95 m × 2 NGOÀI VÒM
        </Tag>
      </At>
      <MascotAnchor id="e03s3-mascot" anchorMode="bottom_bust" dockY={1280} x={696} pose="pointing" height={305} flip pointerTarget={[340, 480]} />
    </Beat>
    <PanelSvg>{null}</PanelSvg>
  </SceneLayout>
);

