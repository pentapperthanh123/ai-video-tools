import React from "react";
import { At, Backdrop, Beat, C, DashedArrow, DossierCard, FONT_BODY, FONT_COMIC, Hl, MascotAnchor, PanelSvg, Polaroid, SceneLayout, SpeechBubble, Stamp, Tag } from "../../../shared";
import { PhuocDuyenTower, PineTree, TempleYard } from "../../../legacy/tap4/art";
import { BEATS as B } from "../beats";

/** S2 (ep10-s02-tu-nhan): Tháp Phước Duyên xây năm 1844 — thuở đầu không mang tên ni mà là "Tháp Từ Nhân". */
export const Ep10S02TuNhan: React.FC = () => (
  <SceneLayout
    kicker="TẬP 10 · HỒI 1"
    badge="XÂY NĂM 1844"
    titleSize={64}
    title={
      <>
        THÁP PHƯỚC DUYÊN:
        <br />
        <Hl>TÊN GỐC “TỪ NHÂN”!</Hl>
      </>
    }
  >
    <Backdrop gid="e10s2" variant="sepia" horizon={760} boat={{ x: 205, y: 1125, s: 1.06 }} clouds={[{ x: 46, y: 270, s: 0.8 }, { x: 410, y: 255, s: 0.76 }, { x: 740, y: 265, s: 0.8 }]} reflections={[{ x: 492, w: 940 }]} />

    <Beat at={B.s2_photo} fx="left">
      <At x={24} y={24}>
        <Polaroid w={340} h={210} src="assets/archive/thien_mu_phuoc_duyen_2012.jpg" caption="Tháp Phước Duyên (2012)" credit="CC BY 2.0 · Wikimedia" rotate={-2} />
      </At>
    </Beat>

    <Beat at={B.s2_name} fx="right">
      <At x={410} y={24} rotate={1.5}>
        <DossierCard w={470} title="TÊN GỌI NGÀY NAY" attach={["clip"]} padding="12px 16px" shadow={C.indigo}>
          <div style={{ fontFamily: FONT_COMIC, fontSize: 34, fontWeight: 800, color: C.indigo }}>THÁP PHƯỚC DUYÊN</div>
          <Beat inline at={B.s2_year} fx="pop">
            <div style={{ fontFamily: FONT_BODY, fontSize: 22, fontWeight: 900, color: C.terracotta, marginTop: 4 }}>XÂY NĂM 1844 (triều Thiệu Trị)</div>
          </Beat>
          <Beat inline at={B.s2_not} fx="fade">
            <div style={{ fontFamily: FONT_BODY, fontSize: 19, fontWeight: 800, color: C.indigoSoft, marginTop: 4 }}>Thuở đầu KHÔNG mang tên ni!</div>
          </Beat>
        </DossierCard>
      </At>
    </Beat>

    <PanelSvg>
      <TempleYard gid="e10s2" y={730} h={100} />
      <PineTree x={78} y={736} s={1.06} />
      <PineTree x={896} y={736} s={1.06} dark />
      <PhuocDuyenTower x={240} y={750} s={0.9} gid="e10s2-pd" />
      <DashedArrow from={[620, 220]} to={[620, 420]} bend={10} color={C.terracotta} />
    </PanelSvg>

    <Beat at={B.s2_first} fx="left">
      <At x={460} y={390}>
        <Tag size={22} color={C.paperCard}>
          Tên thuở đầu trong sử triều Nguyễn:
        </Tag>
      </At>
    </Beat>

    <Beat at={B.s2_tunhan} fx="slam" origin={[640, 560]}>
      <At x={470} y={480}>
        <Stamp id="e10s2-tn" text="THÁP TỪ NHÂN!" color="green" size={40} rotate={-6} />
      </At>
      <At x={24} y={880} rotate={-1}>
        <Tag size={22} color={C.goldSoft}>
          Khởi dựng năm 1844 triều vua Thiệu Trị bên đồi Hà Khê
        </Tag>
      </At>
      <At x={24} y={954} rotate={0.5}>
        <Tag size={20} color={C.paperCard}>
          Sau đổi thành tháp Phước Duyên 7 tầng
        </Tag>
      </At>
    </Beat>

    <Beat at={B.s2_read} fx="rise">
      <MascotAnchor id="e10s2-mascot" anchorMode="bottom_bust" dockY={1280} x={736} pose="magnifying_glass" height={300} flip />
    </Beat>
    <Beat at={B.s2_tunhan} fx="pop" origin={[700, 1080]}>
      <At x={450} y={1026}>
        <SpeechBubble id="e10s2-bub" w={266} tail="right" size={24}>
          Tên đầu tiên là tháp Từ Nhân!
        </SpeechBubble>
      </At>
    </Beat>
  </SceneLayout>
);
