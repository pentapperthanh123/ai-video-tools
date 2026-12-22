import React from "react";
import { At, Beat, C, DossierCard, Field, Hl, MascotAnchor, PanelSvg, RiverBridgeScene, SceneLayout, Tag } from "../../../shared";
import { SectionBlueprintCard } from "../art";
import { BEATS as B } from "../beats";

/** VO 6,9–16,2 s — Thiết kế 1900 rộng 6 m (lòng xe 4,5 m + 2 lề 0,75 m nằm gọn trong vòm). */
export const Ep03S02ThietKe1900: React.FC = () => (
  <SceneLayout
    kicker="TẬP 03 · NĂM 1900"
    badge="THIẾT KẾ GỐC"
    titleSize={86}
    title={
      <>
        THIẾT KẾ 1900
        <br />
        <Hl>RỘNG CHỈ 6 MÉT</Hl>
      </>
    }
  >
    <RiverBridgeScene
      gid="e03s2"
      variant="sepia"
      bridgeTopY={690}
      tall
      boat={{ x: 185, y: 1100, s: 0.76 }}
      clouds={[]}
      reflections={[{ x: 492, w: 900 }]}
      bridgeProps={{ paint: "grey", walkways: false }}
    />

    <Beat at={B.s2_year} fx="left">
      <At x={34} y={24} rotate={-1}>
        <DossierCard id="e03s2-card" w={470} title="THIẾT KẾ NĂM 1900" attach={["tape"]} padding="10px 20px 14px">
          <Beat inline at={B.s2_6m} fx="fade">
            <Field size={34} color={C.indigo}>
              Mặt cầu tổng: 6 m
            </Field>
          </Beat>
          <Beat inline at={B.s2_45} fx="pop">
            <Field size={30} color={C.terracotta}>
              Lòng xe 4,5 m + 2 lề 0,75 m
            </Field>
          </Beat>
        </DossierCard>
      </At>
    </Beat>

    <Beat at={B.s2_6m} fx="drop">
      <At x={34} y={226}>
        <SectionBlueprintCard id="e03s2-sec" variant="1900" title="MẶT CẮT NGANG · 1900" badge="GỌN TRONG VÒM" width={916} sectionWidth={620} />
      </At>
    </Beat>

    <Beat at={B.s2_in} fx="pop" origin={[730, 120]}>
      <At x={548} y={64}>
        <Tag id="e03s2-in" color={C.terracottaSoft} size={28}>
          CHEN GỌN TRONG VÒM
        </Tag>
      </At>
    </Beat>

    <Beat at={B.s2_075} fx="rise">
      <MascotAnchor id="e03s2-mascot" anchorMode="bottom_bust" dockY={1280} x={696} pose="magnifying_glass" height={305} flip pointerTarget={[492, 480]} />
    </Beat>
    <PanelSvg>{null}</PanelSvg>
  </SceneLayout>
);

