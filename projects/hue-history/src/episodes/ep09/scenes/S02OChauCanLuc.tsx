import React from "react";
import { At, Backdrop, Beat, C, DashedArrow, DossierCard, FONT_BODY, FONT_COMIC, Hl, MascotAnchor, OpenBook, PanelSvg, SceneLayout, SpeechBubble, Stamp, Tag } from "../../../shared";
import { HaKheHill, PineTree, TempleYard } from "../../../legacy/tap4/art";
import { BEATS as B } from "../beats";

/** S2 (ep09-s02-o-chau-can-luc): Cuốn Ô châu cận lục năm 1555 đã ghi chép về ngôi chùa trên đồi Hà Khê. */
export const Ep09S02OChauCanLuc: React.FC = () => (
  <SceneLayout
    kicker="TẬP 09 · HỒI 1"
    badge="SỬ LIỆU 1555"
    titleSize={82}
    title={
      <>
        <Hl>Ô CHÂU CẬN LỤC</Hl>
        <br />
        GHI TỪ NĂM 1555!
      </>
    }
  >
    <Backdrop gid="e09s2" variant="sepia" horizon={760} boat={{ x: 205, y: 1125, s: 1.06 }} clouds={[{ x: 48, y: 400, s: 0.78 }, { x: 410, y: 390, s: 0.74 }, { x: 740, y: 400, s: 0.78 }]} reflections={[{ x: 492, w: 940 }]} />

    <Beat at={B.s2_book} fx="drop">
      <At x={24} y={24}>
        <DossierCard w={866} title="THƯ TỊCH CỔ XÁC NHẬN" attach={["clip"]} padding="12px 18px" shadow={C.indigo}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16 }}>
            <div>
              <div style={{ fontFamily: FONT_COMIC, fontSize: 38, fontWeight: 800, color: C.indigo }}>Ô CHÂU CẬN LỤC (Dương Văn An)</div>
              <Beat inline at={B.s2_already} fx="fade">
                <div style={{ fontFamily: FONT_BODY, fontSize: 22, fontWeight: 800, color: C.ink }}>Đã ghi chép về ngôi chùa trên đồi Hà Khê!</div>
              </Beat>
            </div>
            <Beat inline at={B.s2_1555} fx="pop">
              <div style={{ fontFamily: FONT_COMIC, fontSize: 44, fontWeight: 800, color: C.paperCard, background: C.terracotta, border: `4px solid ${C.ink}`, borderRadius: 12, padding: "6px 18px" }}>
                NĂM 1555
              </div>
            </Beat>
          </div>
        </DossierCard>
      </At>
    </Beat>

    <PanelSvg>
      <TempleYard gid="e09s2" y={730} h={100} />
      <PineTree x={900} y={736} s={1.08} dark />
      <HaKheHill x={680} y={750} s={1.65} roof />
      <OpenBook x={46} y={460} s={1.55} title="Ô CHÂU CẬN LỤC · 1555" rotate={-3} />
      <DashedArrow from={[320, 540]} to={[530, 640]} bend={-20} color={C.terracotta} />
    </PanelSvg>

    <Beat at={B.s2_already} fx="slam" origin={[230, 340]}>
      <At x={46} y={280}>
        <Stamp id="e09s2-ok" text="ĐÃ CÓ CHÙA!" color="green" size={38} rotate={-7} />
      </At>
      <At x={24} y={880} rotate={-1}>
        <Tag size={22} color={C.goldSoft}>
          Dương Văn An hoàn thành Ô châu cận lục năm 1555
        </Tag>
      </At>
      <At x={24} y={954} rotate={0.5}>
        <Tag size={20} color={C.paperCard}>
          Ghi rõ ngôi chùa trên đồi Hà Khê từ thế kỷ XVI
        </Tag>
      </At>
    </Beat>

    <Beat at={B.s2_before} fx="pop" origin={[492, 340]}>
      <At x={432} y={310} rotate={1}>
        <Tag size={22} color={C.goldSoft}>
          1555 ← 1601: có trước mấy chục năm!
        </Tag>
      </At>
    </Beat>

    <Beat at={B.s2_book} fx="rise">
      <MascotAnchor id="e09s2-mascot" anchorMode="bottom_bust" dockY={1280} x={736} pose="magnifying_glass" height={300} flip />
    </Beat>
    <Beat at={B.s2_before} fx="pop" origin={[700, 1080]}>
      <At x={442} y={1026}>
        <SpeechBubble id="e09s2-bub" w={274} tail="right" size={24}>
          Trước năm 1601 cả mấy chục năm!
        </SpeechBubble>
      </At>
    </Beat>
  </SceneLayout>
);
