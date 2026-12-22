import React from "react";
import { At, Beat, C, DossierCard, Field, Hl, MascotAnchor, PanelSvg, RiverBridgeScene, SceneLayout, Stamp, Tag } from "../../../shared";
import { SectionBlueprintCard } from "../art";
import { BEATS as B } from "../beats";

/** VO 25,5–32,7 s — Lòng xe mở rộng 5,6 m: người đi ngoài, xe chạy trong. */
export const Ep03S04LongXe: React.FC = () => (
  <SceneLayout
    kicker="TẬP 03 · TÁCH LUỒNG"
    badge="5,6 m LÒNG XE"
    titleSize={84}
    title={
      <>
        NGƯỜI ĐI NGOÀI
        <br />
        <Hl>XE CHẠY TRONG</Hl>
      </>
    }
  >
    <RiverBridgeScene
      gid="e03s4"
      variant="day"
      bridgeTopY={690}
      tall
      boat={{ x: 205, y: 1100, s: 0.76 }}
      clouds={[]}
      reflections={[{ x: 492, w: 900 }]}
      bridgeProps={{ paint: "silver", walkways: true, balconies: true }}
    />

    <Beat at={B.s4_mid} fx="left">
      <At x={34} y={24} rotate={-1}>
        <DossierCard id="e03s4-card" w={470} title="PHẦN GIỮA TRONG VÒM" attach={["tape"]} padding="10px 20px 14px">
          <Field size={34} color={C.indigo}>
            Giải phóng hoàn toàn cho xe
          </Field>
          <Field size={30} color={C.terracotta}>
            Lòng xe 4,5 m → 5,6 m
          </Field>
        </DossierCard>
      </At>
    </Beat>

    <Beat at={B.s4_mid} fx="drop">
      <At x={34} y={226}>
        <SectionBlueprintCard id="e03s4-sec" variant="1939" title="TÁCH LUỒNG GIAO THÔNG" badge="XE 5,6 m" width={916} sectionWidth={620} />
      </At>
    </Beat>

    <Beat at={B.s4_56} fx="slam" origin={[710, 100]}>
      <At x={524} y={42}>
        <Stamp id="e03s4-st" text="LÒNG XE 5,6 m!" size={42} rotate={4} />
      </At>
    </Beat>

    <Beat at={B.s4_people} fx="pop" origin={[190, 730]}>
      <At x={34} y={692}>
        <Tag id="e03s4-ppl" color={C.goldSoft} size={24}>
          NGƯỜI ĐI NGOÀI (1,95 m)
        </Tag>
      </At>
    </Beat>

    <Beat at={B.s4_car} fx="pop" origin={[560, 730]}>
      <At x={462} y={692}>
        <Tag id="e03s4-car" color={C.terracottaSoft} size={24}>
          XE CHẠY TRONG (5,6 m)
        </Tag>
      </At>
      <MascotAnchor id="e03s4-mascot" anchorMode="bottom_bust" dockY={1280} x={696} pose="pointing" height={305} flip pointerTarget={[492, 500]} />
    </Beat>
    <PanelSvg>{null}</PanelSvg>
  </SceneLayout>
);

