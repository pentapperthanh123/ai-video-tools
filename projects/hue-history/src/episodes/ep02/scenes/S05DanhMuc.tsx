import React from "react";
import { At, Beat, BridgeSignboard, C, DossierCard, Field, Hl, MascotAnchor, NotEqual, PanelSvg, RiverBridgeScene, SceneLayout, Stamp, Tag } from "../../../shared";
import { Marker } from "../art";
import { BEATS as B } from "../beats";

/** VO 40,1–55,9 s — Báo Tuổi Trẻ 18/7/2026: gỡ tên Tràng Tiền không nằm trong danh mục sửa chữa; mồi Tập 03. */
export const Ep02S05DanhMuc: React.FC = () => (
  <SceneLayout
    kicker="TẬP 02 · CHỐT"
    badge="TUỔI TRẺ · 18/7/2026"
    titleSize={82}
    title={
      <>
        SƠN MỚI RỒI
        <br />
        <Hl>CHƯA GỠ BIỂN?</Hl>
      </>
    }
  >
    <RiverBridgeScene
      gid="e02s5"
      variant="dusk"
      bridgeTopY={416}
      tall
      boat={{ x: 185, y: 760, s: 0.7 }}
      clouds={[{ x: 640, y: 48, s: 0.8 }, { x: 280, y: 344, s: 0.78 }]}
      reflections={[{ x: 492, w: 900, color: C.goldSoft }]}
      bridgeProps={{ paint: "silver", lights: true, balconies: true, walkways: true }}
    />

    <Beat at={B.s5_news} fx="left">
      <At x={34} y={28} rotate={-1}>
        <DossierCard id="e02s5-news" w={560} title="BÁO TUỔI TRẺ · 18/7/2026" attach={["clip"]} padding="12px 22px 16px">
          <Field size={34} color={C.indigo}>
            Gỡ chữ “Tràng Tiền”:
          </Field>
          <div style={{ fontSize: 32, fontWeight: 800, color: C.ink, lineHeight: 1.25, marginTop: 4 }}>
            <Marker at={B.s5_list}>không nằm trong danh mục</Marker> sửa chữa đợt này.
          </div>
        </DossierCard>
      </At>
    </Beat>

    <Beat at={B.s5_stamp} fx="slam" origin={[730, 160]}>
      <At x={560} y={248}>
        <Stamp id="e02s5-st" text="NGOÀI DANH MỤC" size={38} rotate={4} />
      </At>
    </Beat>

    <Beat at={B.s5_paint} fx="pop" origin={[160, 270]}>
      <At x={36} y={258}>
        <Tag id="e02s5-paint" color={C.goldSoft} size={24}>
          SƠN MỚI ✓
        </Tag>
      </At>
    </Beat>

    <Beat at={B.s5_two} fx="pop" origin={[340, 270]}>
      <At x={252} y={258}>
        <Tag id="e02s5-two" color={C.terracottaSoft} size={24}>
          TÊN VẪN HAI
        </Tag>
      </At>
    </Beat>

    <Beat at={B.s5_q} fx="drop">
      <At x={34} y={918} rotate={-1}>
        <BridgeSignboard id="e02s5-c" variant="concrete" text="TRƯỜNG TIỀN" width={274} subtitle="Bảng bê tông" />
      </At>
      <At x={324} y={960}>
        <NotEqual size={60} />
      </At>
      <At x={398} y={904} rotate={1}>
        <BridgeSignboard id="e02s5-s" variant="steel_frame" text="TRÀNG TIỀN" width={292} subtitle="Khung sắt" />
      </At>
    </Beat>

    <Beat at={B.s5_next} fx="rise">
      <At x={34} y={824}>
        <Tag id="e02s5-next" color={C.terracottaSoft} size={26}>
          TẬP 03: LỐI ĐI BỘ NGOÀI VÒM THÉP →
        </Tag>
      </At>
      <MascotAnchor id="e02s5-mascot" anchorMode="bottom_bust" dockY={1280} x={728} pose="pointing" height={295} flip pointerTarget={[360, 990]} />
    </Beat>
    <PanelSvg>{null}</PanelSvg>
  </SceneLayout>
);

