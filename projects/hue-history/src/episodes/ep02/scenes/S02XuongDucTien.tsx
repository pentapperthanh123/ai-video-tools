import React from "react";
import { At, Beat, BeatG, C, DashedArrow, DossierCard, Field, Hl, MascotAnchor, PanelSvg, RiverBridgeScene, SceneLayout, Tag } from "../../../shared";
import { Coin, Marker, MintFurnace, bridgeGeo } from "../art";
import { BEATS as B } from "../beats";

const G = bridgeGeo(0, 440, 984);

/** VO 7,2–17,3 s — Trường Tiền ← xưởng đúc tiền (1775–1776) ở bờ bắc. */
export const Ep02S02XuongDucTien: React.FC = () => (
  <SceneLayout
    kicker="TẬP 02 · NGUỒN GỐC"
    badge="1775 – 1776"
    titleSize={88}
    title={
      <>
        TRƯỜNG TIỀN
        <br />
        <Hl>GỐC TỪ MÔ RA?</Hl>
      </>
    }
  >
    <RiverBridgeScene
      gid="e02s2"
      variant="sepia"
      bridgeTopY={440}
      tall
      boat={{ x: 220, y: 1030, s: 0.78 }}
      clouds={[{ x: 470, y: 394, s: 0.78 }, { x: 740, y: 404, s: 0.78 }, { x: 180, y: 428, s: 0.78 }]}
      reflections={[{ x: 492, w: 900 }]}
      bridgeProps={{ paint: "grey", walkways: true }}
    />

    <Beat at={B.s2_name} fx="left">
      <At x={34} y={30} rotate={-1.5}>
        <DossierCard id="e02s2-card" w={474} title="TÊN GỐC" attach={["clip"]} padding="12px 22px 16px">
          <Field size={46} color={C.indigo}>
            TRƯỜNG TIỀN
          </Field>
          <Beat inline at={B.s2_term} fx="fade">
            <Field size={30} color={C.terracotta}>
              = <Marker at={B.s2_term}>xưởng đúc tiền</Marker>
            </Field>
          </Beat>
        </DossierCard>
      </At>
    </Beat>

    <Beat at={B.s2_1775} fx="left">
      <At x={36} y={248} rotate={1}>
        <DossierCard id="e02s2-time" w={410} title="THỜI ĐIỂM LẬP XƯỞNG" tabColor={C.goldSoft} attach={["tape"]} padding="10px 20px 14px">
          <Field size={34} color={C.indigo}>
            Cuối năm 1775
          </Field>
          <Beat inline at={B.s2_1776} fx="pop">
            <Field size={34} color={C.terracotta}>
              → Đầu năm 1776
            </Field>
          </Beat>
        </DossierCard>
      </At>
    </Beat>

    <Beat at={B.s2_mint} fx="pop" origin={[730, 210]}>
      <At x={548} y={36} rotate={1}>
        <div
          data-layer-type="ui_card"
          data-id="e02s2-mint"
          style={{
            background: C.paperCard,
            border: `4px solid ${C.ink}`,
            borderRadius: 16,
            padding: "10px 14px",
            boxShadow: `6px 6px 0 ${C.indigo}`,
          }}
        >
          <svg width={368} height={246} viewBox="-6 -46 376 286" style={{ overflow: "visible" }}>
            <MintFurnace x={0} y={0} s={1.08} />
            <Coin x={316} y={48} r={24} tilt={-8} />
            <Coin x={342} y={108} r={20} tilt={12} />
          </svg>
        </div>
      </At>
      <At x={568} y={322}>
        <Tag id="e02s2-mint-tag" color={C.goldSoft} size={24}>
          XƯỞNG ĐÚC XU ĐỒNG CỔ
        </Tag>
      </At>
    </Beat>

    <PanelSvg>
      <BeatG at={B.s2_north} fx="fade">
        <DashedArrow from={[580, 916]} to={[G.spanC(5), G.water - 36]} bend={-22} color={C.paperCard} width={4} />
      </BeatG>
    </PanelSvg>

    <Beat at={B.s2_north} fx="rise">
      <At x={410} y={910}>
        <Tag id="e02s2-north" color={C.goldSoft} size={28}>
          LẬP Ở BỜ BẮC (TẢ NGẠN)
        </Tag>
      </At>
    </Beat>

    <Beat at={B.s2_mint} fx="rise">
      <MascotAnchor id="e02s2-mascot" anchorMode="bottom_bust" dockY={1280} x={706} pose="magnifying_glass" height={305} flip pointerTarget={[710, 220]} />
    </Beat>
  </SceneLayout>
);

