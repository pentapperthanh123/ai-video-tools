import React from "react";
import { At, Beat, C, DossierCard, Field, Hl, MascotAnchor, PanelSvg, RiverBridgeScene, SceneLayout, Tag } from "../../../shared";
import { HalfHexBalcony, SectionBlueprintCard } from "../art";
import { BEATS as B } from "../beats";

/** VO 32,7–46,7 s — 10 bao lơn: cắt bỏ năm 1995, làm lại từ 8/2017 dạng nửa lục giác 1,25 m (hoa văn thời Bảo Đại). */
export const Ep03S05BaoLon: React.FC = () => (
  <SceneLayout
    kicker="TẬP 03 · 10 BAO LƠN"
    badge="1995 → 8/2017"
    titleSize={84}
    title={
      <>
        10 BAO LƠN
        <br />
        <Hl>NỬA LỤC GIÁC</Hl>
      </>
    }
  >
    <RiverBridgeScene
      gid="e03s5"
      variant="day"
      bridgeTopY={690}
      tall
      boat={{ x: 205, y: 1100, s: 0.76 }}
      clouds={[]}
      reflections={[{ x: 492, w: 900 }]}
      bridgeProps={{ paint: "silver", walkways: true, balconies: true }}
    />

    <Beat at={B.s5_cut} fx="left">
      <At x={34} y={24} rotate={-1}>
        <DossierCard id="e03s5-cut" w={440} title="NĂM 1995" tabColor={C.terracottaSoft} attach={["tape"]} padding="10px 20px 14px">
          <Field size={34} color={C.terracotta}>
            Cắt bỏ cả 10 bao lơn
          </Field>
        </DossierCard>
      </At>
    </Beat>

    <Beat at={B.s5_2017} fx="right">
      <At x={502} y={24} rotate={1}>
        <DossierCard id="e03s5-2017" w={448} title="TỪ THÁNG 8/2017" tabColor={C.goldSoft} attach={["clip"]} padding="10px 20px 14px">
          <Field size={34} color={C.indigo}>
            Phục hồi: rộng 1,25 m
          </Field>
        </DossierCard>
      </At>
    </Beat>

    <Beat at={B.s5_10} fx="drop">
      <At x={34} y={208}>
        <SectionBlueprintCard id="e03s5-sec" variant="2017" title="MẶT CẮT NGANG · 2017" badge="10 BAO LƠN" width={916} sectionWidth={600} />
      </At>
    </Beat>

    <Beat at={B.s5_hex} fx="pop" origin={[230, 740]}>
      <At x={34} y={664}>
        <div
          data-layer-type="ui_card"
          data-id="e03s5-hex"
          style={{
            background: C.paperCard,
            border: `4px solid ${C.ink}`,
            borderRadius: 16,
            padding: "8px 16px",
            boxShadow: `6px 6px 0 ${C.indigo}`,
          }}
        >
          <div style={{ fontWeight: 900, fontSize: 22, color: C.indigo, marginBottom: 4 }}>MẶT BẰNG NỬA LỤC GIÁC</div>
          <svg width={320} height={148} viewBox="-6 -6 344 168" style={{ overflow: "visible" }}>
            <HalfHexBalcony x={0} y={0} s={1} />
          </svg>
        </div>
      </At>
    </Beat>

    <Beat at={B.s5_baodai} fx="rise">
      <At x={414} y={718}>
        <Tag id="e03s5-bd" color={C.goldSoft} size={26}>
          HOA VĂN THỜI BẢO ĐẠI
        </Tag>
      </At>
      <MascotAnchor id="e03s5-mascot" anchorMode="bottom_bust" dockY={1280} x={706} pose="magnifying_glass" height={300} flip pointerTarget={[240, 750]} />
    </Beat>
    <PanelSvg>{null}</PanelSvg>
  </SceneLayout>
);

