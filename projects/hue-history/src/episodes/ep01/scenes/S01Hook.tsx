import React from "react";
import { At, Beat, BeatG, C, DossierCard, FONT_COMIC, Hl, MascotAnchor, PanelSvg, RiverBridgeScene, SceneLayout, Stamp } from "../../../shared";
import { HERO_TOP_Y, Marker, NumBadge, SIDE_ARCH_TOP, spanCx } from "../art";
import { BEATS as B } from "../beats";

/** VO 0–7,7 s — ca dao "sáu vài, mười hai nhịp" vs mắt thường chỉ đếm được 6 nhịp. */
export const Ep01S01Hook: React.FC = () => (
  <SceneLayout
    kicker="TẬP 01 · MỞ BÀI"
    badge="CA DAO XỨ HUẾ"
    titleSize={90}
    title={
      <>
        6 VÀI 12 NHỊP
        <br />
        <Hl>ĐẾM ĐÂU RA?</Hl>
      </>
    }
  >
    <RiverBridgeScene
      gid="e01s1"
      variant="day"
      bridgeTopY={HERO_TOP_Y}
      tall
      boat={{ x: 210, y: 1030, s: 0.8 }}
      clouds={[
        { x: 648, y: 44, s: 0.9 },
        { x: 740, y: 196, s: 0.8 },
      ]}
      reflections={[{ x: 492, w: 900 }]}
      bridgeProps={{ paint: "silver", balconies: true, walkways: true }}
    />

    {/* L4: the ca dao card */}
    <Beat at={B.s1_quote} fx="left">
      <At x={34} y={26} rotate={-1}>
        <DossierCard id="e01s1-cadao" w={560} title="CA DAO" attach={["tape"]} padding="12px 22px 14px">
          <div style={{ fontFamily: FONT_COMIC, fontWeight: 800, fontSize: 44, lineHeight: 1.16, color: C.ink }}>
            “Cầu Trường Tiền sáu vài,
            <br />
            <Marker at={B.s1_12}>mười hai nhịp</Marker>”
          </div>
        </DossierCard>
      </At>
    </Beat>

    {/* L4: count 1…6 pop over the 6 arches */}
    <PanelSvg>
      {[1, 2, 3, 4, 5, 6].map((n) => (
        <BeatG key={n} at={B.s1_count + (n - 1) * 0.1} fx="pop" origin={[spanCx(n), SIDE_ARCH_TOP - 46]}>
          <NumBadge x={spanCx(n)} y={SIDE_ARCH_TOP - 46} n={n} r={28} fill={C.paperCard} color={C.indigo} />
        </BeatG>
      ))}
    </PanelSvg>

    {/* hero hit */}
    <Beat at={B.s1_six} fx="slam" origin={[300, 340]}>
      <At x={46} y={282}>
        <Stamp id="e01s1-st" text="CHỈ THẤY 6?" size={68} rotate={-4} />
      </At>
    </Beat>

    {/* L5: grounded bottom_bust narrator at panel bottom border */}
    <Beat at={B.s1_look} fx="rise">
      <MascotAnchor id="e01s1-mascot" anchorMode="bottom_bust" dockY={1280} x={688} pose="shrug_question" height={310} flip pointerTarget={[492, SIDE_ARCH_TOP]} />
    </Beat>
  </SceneLayout>
);
