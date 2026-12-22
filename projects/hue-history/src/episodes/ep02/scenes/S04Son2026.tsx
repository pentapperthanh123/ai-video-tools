import React from "react";
import { At, Beat, BeatG, C, DossierCard, Field, Hl, MascotAnchor, PanelSvg, RiverBridgeScene, SceneLayout, Tag } from "../../../shared";
import { Glint, NightClock, NoCarSign, SilverStroke, SilverSwatch, bridgeGeo } from "../art";
import { BEATS as B } from "../beats";

const G = bridgeGeo(0, 440, 984);

/** VO 29,6–40,1 s — 1/6/2026 sửa mới, cấm xe 21h–5h sáng, trả màu sơn nhũ bạc nguyên bản. */
export const Ep02S04Son2026: React.FC = () => (
  <SceneLayout
    kicker="TẬP 02 · NĂM 2026"
    badge="THI CÔNG ĐÊM"
    titleSize={88}
    title={
      <>
        SỬA CẦU 2026
        <br />
        <Hl>TRẢ MÀU GÌ?</Hl>
      </>
    }
  >
    <RiverBridgeScene
      gid="e02s4"
      variant="night"
      bridgeTopY={440}
      tall
      boat={false}
      clouds={[{ x: 380, y: 296, s: 0.8 }]}
      reflections={[{ x: 492, w: 900, color: C.silverLight }]}
      bridgeProps={{ paint: "silver", lights: true, balconies: true, walkways: true }}
    />

    <Beat at={B.s4_date} fx="left">
      <At x={34} y={32} rotate={-1}>
        <DossierCard id="e02s4-card" w={470} title="ĐỢT SỬA CHỮA 2026" tabColor={C.goldSoft} attach={["clip"]} padding="12px 22px 16px">
          <Field size={42} color={C.indigo}>
            Khởi công 1/6/2026
          </Field>
          <Beat inline at={B.s4_nocar} fx="fade">
            <Field size={30} color={C.terracotta}>
              Cấm xe ban đêm: 21h → 5h sáng
            </Field>
          </Beat>
        </DossierCard>
      </At>
    </Beat>

    <PanelSvg>
      <BeatG at={B.s4_nocar} fx="pop" origin={[615, 130]}>
        <NoCarSign x={556} y={62} s={0.95} />
      </BeatG>
      <BeatG at={B.s4_clock} fx="pop" origin={[790, 120]}>
        <NightClock gid="e02s4-clk" x={718} y={34} s={0.95} />
      </BeatG>
      <BeatG at={B.s4_paint} fx="wipe">
        <SilverStroke g={G} from={1} to={6} />
      </BeatG>
      <BeatG at={B.s4_orig} fx="pop" origin={[492, 540]}>
        <Glint x={240} y={534} s={0.9} />
        <Glint x={540} y={524} s={1.05} />
        <Glint x={790} y={538} s={0.85} />
      </BeatG>
    </PanelSvg>

    <Beat at={B.s4_clock} fx="pop" origin={[780, 236]}>
      <At x={644} y={222}>
        <Tag id="e02s4-hrs" color={C.goldSoft} size={26}>
          21h{" "}
          <Beat inline at={B.s4_5h} fx="fade">
            <span>→ 5h</span>
          </Beat>
        </Tag>
      </At>
    </Beat>

    <Beat at={B.s4_orig} fx="rise">
      <At x={38} y={916} rotate={-1}>
        <div
          data-layer-type="ui_card"
          data-id="e02s4-swatch"
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 16,
            background: C.paperCard,
            border: `5px solid ${C.ink}`,
            borderRadius: 16,
            boxShadow: `7px 7px 0 ${C.indigo}`,
            padding: "10px 20px",
          }}
        >
          <SilverSwatch w={84} h={46} />
          <div style={{ fontWeight: 900, fontSize: 30, color: C.indigo, whiteSpace: "nowrap" }}>NHŨ BẠC NGUYÊN BẢN</div>
        </div>
      </At>
    </Beat>

    <Beat at={B.s4_repair} fx="rise">
      <MascotAnchor id="e02s4-mascot" anchorMode="bottom_bust" dockY={1280} x={706} pose="pointing" height={305} flip pointerTarget={[492, 560]} />
    </Beat>
  </SceneLayout>
);

