import React from "react";
import { At, Beat, C, DossierCard, Field, Hl, MascotAnchor, PanelSvg, RiverBridgeScene, SceneLayout, Stamp, Tag } from "../../../shared";
import { SectionBlueprintCard } from "../art";
import { BEATS as B } from "../beats";

/** VO 0–6,9 s — Đi bộ qua cầu Trường Tiền là đi ngoài vòm thép. Răng không nằm trong lòng cầu? */
export const Ep03S01Hook: React.FC = () => (
  <SceneLayout
    kicker="TẬP 03 · MỞ BÀI"
    badge="LỐI ĐI BỘ"
    titleSize={86}
    title={
      <>
        LỐI ĐI BỘ CẦU
        <br />
        <Hl>SAO NGOÀI VÒM?</Hl>
      </>
    }
  >
    <RiverBridgeScene
      gid="e03s1"
      variant="day"
      bridgeTopY={660}
      tall
      boat={{ x: 205, y: 1090, s: 0.78 }}
      clouds={[]}
      reflections={[{ x: 492, w: 900 }]}
      bridgeProps={{ paint: "silver", walkways: true, balconies: true }}
    />

    <Beat at={B.s1_walk} fx="left">
      <At x={34} y={24} rotate={-1}>
        <DossierCard id="e03s1-card" w={490} title="QUAN SÁT THỰC TẾ" attach={["clip"]} padding="10px 20px 14px">
          <Field size={34} color={C.indigo}>
            Người đi bộ qua cầu
          </Field>
          <Field size={32} color={C.terracotta}>
            → Treo ngoài hai giàn vòm thép
          </Field>
        </DossierCard>
      </At>
    </Beat>

    <Beat at={B.s1_out} fx="drop">
      <At x={34} y={224}>
        <SectionBlueprintCard id="e03s1-sec" variant="1939" title="MẶT CẮT · HÀNH LANG NGOÀI" badge="NGOÀI VÒM" width={916} sectionWidth={620} />
      </At>
    </Beat>

    <Beat at={B.s1_inside} fx="slam" origin={[720, 120]}>
      <At x={540} y={48}>
        <Stamp id="e03s1-st" text="NGOÀI VÒM?" size={48} rotate={4} />
      </At>
    </Beat>

    <Beat at={B.s1_q} fx="rise">
      <At x={36} y={718}>
        <Tag id="e03s1-q" color={C.goldSoft} size={26}>
          VÌ SAO KHÔNG NẰM TRONG LÒNG?
        </Tag>
      </At>
      <MascotAnchor id="e03s1-mascot" anchorMode="bottom_bust" dockY={1280} x={694} pose="shrug_question" height={305} flip />
    </Beat>
    <PanelSvg>{null}</PanelSvg>
  </SceneLayout>
);

