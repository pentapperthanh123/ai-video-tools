import React from "react";
import { At, Beat, BeatG, C, DashedArrow, DossierCard, Field, Hl, MascotAnchor, PanelSvg, RiverBridgeScene, SceneLayout, Stamp, Tag } from "../../../shared";
import { Clock23, IntactSpanFadeOut, MAIN, NorthZone, PierBlast } from "../art";
import { BEATS as B } from "../beats";

/**
 * VO — lần 3: Tết Mậu Thân 1968, lúc 23 giờ, trụ số 3 bị phá, nhịp số 4 sập theo.
 * Nguồn: lời kể nhân chứng trên Tuổi Trẻ (Kỳ 3), theo "Hồ sơ kiểm chứng" của kịch bản gốc Tập 2. Chiều đánh số
 * trụ/nhịp ngoài hiện trường chưa có tài liệu xác nhận, nên hình chỉ minh họa vị trí (ghi chú trên khung) và
 * chi tiết nguồn + chỗ lệch ngày nằm ở bình luận ghim.
 */
export const Ep04S05MauThan1968: React.FC = () => (
  <SceneLayout
    kicker="TẬP 04 · HỒ SƠ"
    badge="LẦN 3 / 3"
    titleSize={88}
    title={
      <>
        LẦN 3:
        <br />
        <Hl>TẾT MẬU THÂN</Hl>
      </>
    }
  >
    <RiverBridgeScene
      gid="e04s5"
      variant="night"
      bridgeTopY={MAIN.y}
      tall
      boat={false}
      clouds={[{ x: 540, y: 40, s: 0.8 }]}
      reflections={[{ x: 492, w: 900 }]}
      bridgeProps={{ paint: "silver", collapsedSpans: [4], balconies: true, lights: true }}
      bridgeUnderlay={<NorthZone g={MAIN} opacity={0.22} />}
      bridgeOverlay={
        <>
          <BeatG at={B.s5_gio} fx="pop" origin={[760, 180]}>
            <Clock23 x={768} y={140} r={62} />
          </BeatG>
          <BeatG at={B.s5_tru} fx="pop" origin={[MAIN.pier(3), MAIN.deck + 40]}>
            <PierBlast g={MAIN} i={3} />
            <DashedArrow from={[260, 916]} to={[MAIN.pier(3) - 16, MAIN.deck + 84]} bend={-16} color={C.goldSoft} width={4} />
          </BeatG>
          <BeatG at={B.s5_nhip} fx="pop" origin={[640, 920]}>
            <DashedArrow from={[620, 912]} to={[MAIN.spanC(4) + 10, MAIN.water + 10]} bend={16} color={C.terracottaSoft} width={4} />
          </BeatG>
        </>
      }
    />

    <IntactSpanFadeOut at={B.s5_sap} y={MAIN.y} width={MAIN.w} id="e04s5" balconies lights />

    <Beat at={B.s5_lan} fx="left">
      <At x={34} y={36} rotate={-1.5}>
        <DossierCard id="e04s5-card" w={450} title="LẦN 3" attach={["tape"]} padding="12px 22px 16px">
          <Beat inline at={B.s5_tet} fx="fade">
            <Field size={44} color={C.indigo}>
              TẾT MẬU THÂN
            </Field>
            <Field size={58} color={C.terracotta}>
              1968
            </Field>
            <Field size={22} color={C.indigoSoft}>
              THEO LỜI KỂ NHÂN CHỨNG
            </Field>
            <Field size={22} color={C.indigoSoft}>
              (BÁO TUỔI TRẺ)
            </Field>
          </Beat>
        </DossierCard>
      </At>
    </Beat>

    <Beat at={B.s5_tru} fx="pop" origin={[190, 930]}>
      <At x={90} y={910}>
        <Tag id="e04s5-tru" size={28} color={C.goldSoft}>
          TRỤ SỐ 3
        </Tag>
      </At>
    </Beat>

    <Beat at={B.s5_nhip} fx="pop" origin={[560, 930]}>
      <At x={470} y={910}>
        <Tag id="e04s5-nhip" size={28} color={C.terracottaSoft}>
          NHỊP SỐ 4
        </Tag>
      </At>
    </Beat>

    <Beat at={B.s5_nhip} fx="fade">
      <At x={90} y={966}>
        <Tag id="e04s5-minhhoa" size={19} color={C.paperCard}>
          VỊ TRÍ TRÊN HÌNH: MINH HỌA
        </Tag>
      </At>
    </Beat>

    <Beat at={B.s5_sap} fx="slam" origin={[420, 390]}>
      <At x={300} y={338}>
        <Stamp id="e04s5-st" text="SẬP!" size={78} rotate={-8} />
      </At>
    </Beat>

    <Beat at={B.s5_tru} fx="rise">
      <MascotAnchor id="e04s5-mascot" anchorMode="bottom_bust" dockY={1280} x={720} pose="surprised" height={295} flip />
    </Beat>
    <PanelSvg>{null}</PanelSvg>
  </SceneLayout>
);
