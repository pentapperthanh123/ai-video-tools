import React from "react";
import { At, Beat, BridgeSignboard, C, DashedArrow, Hl, MascotAnchor, NotEqual, PanelSvg, RiverBridgeScene, SceneLayout, Stamp, Tag } from "../../../shared";
import { bridgeGeo } from "../art";
import { BEATS as B } from "../beats";

const G = bridgeGeo(0, 430, 984);

/** VO 0–7,2 s — bảng bê tông ghi Trường Tiền, khung sắt ghi Tràng Tiền. Sao treo cả hai tên? */
export const Ep02S01Hook: React.FC = () => (
  <SceneLayout
    kicker="TẬP 02 · MỞ BÀI"
    badge="2 TẤM BIỂN"
    titleSize={88}
    title={
      <>
        MỘT CÂY CẦU
        <br />
        <Hl>SAO TREO 2 TÊN?</Hl>
      </>
    }
  >
    <RiverBridgeScene
      gid="e02s1"
      variant="day"
      bridgeTopY={430}
      tall
      boat={{ x: 205, y: 1030, s: 0.8 }}
      clouds={[{ x: 642, y: 314, s: 0.82 }]}
      reflections={[{ x: 492, w: 900 }]}
      bridgeProps={{ paint: "silver", balconies: true, walkways: true }}
    />

    <Beat at={B.s1_bridge} fx="rise">
      <PanelSvg>
        <DashedArrow from={[210, 896]} to={[G.spanC(2), G.deck + 8]} bend={-16} color={C.indigo} width={4} />
      </PanelSvg>
      <At x={46} y={884}>
        <Tag id="e02s1-br" size={28}>
          CÙNG 1 CÂY CẦU
        </Tag>
      </At>
    </Beat>

    <Beat at={B.s1_concrete} fx="left">
      <At x={34} y={48} rotate={-1.5}>
        <BridgeSignboard id="e02s1-c" variant="concrete" text="TRƯỜNG TIỀN" width={340} subtitle="Bảng bê tông" check />
      </At>
    </Beat>

    <Beat at={B.s1_steel} fx="right">
      <At x={392} y={108}>
        <NotEqual size={68} />
      </At>
      <At x={476} y={32} rotate={1.5}>
        <BridgeSignboard id="e02s1-s" variant="steel_frame" text="TRÀNG TIỀN" width={360} subtitle="Khung sắt" />
      </At>
    </Beat>

    <Beat at={B.s1_why} fx="rise">
      <MascotAnchor id="e02s1-mascot" anchorMode="bottom_bust" dockY={1280} x={694} pose="shrug_question" height={310} flip />
    </Beat>

    <Beat at={B.s1_both} fx="slam" origin={[230, 380]}>
      <At x={46} y={332}>
        <Stamp id="e02s1-st" text="2 TÊN?" size={68} rotate={-5} />
      </At>
    </Beat>
  </SceneLayout>
);

