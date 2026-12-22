import React from "react";
import { At, Backdrop, Beat, C, DashedArrow, DossierCard, FONT_BODY, FONT_COMIC, Hl, MascotAnchor, PanelSvg, Polaroid, SceneLayout, SpeechBubble, Tag } from "../../../shared";
import { AustinA95, DaiHongChung, HuongNguyenGhost, PhuocDuyenTower, PineTree, SteleTurtle, TempleYard } from "../../../legacy/tap4/art";
import { BEATS as B } from "../beats";

/** S5 (ep10-s05-tap-sau): Tháp vẫn đứng đó, đình chỉ còn cái tên; Tập 11: chuông 3.285 cân, bia 1715 & xe xanh DBA 599. */
export const Ep10S05TapSau: React.FC = () => (
  <SceneLayout
    kicker="TẬP 10 · CHỐT"
    badge="CHỈ CÒN TÊN & TẬP 11"
    titleSize={80}
    title={
      <>
        THÁP CÒN ĐÂY, <Hl>ĐÌNH CHỈ CÒN TÊN!</Hl>
      </>
    }
  >
    <Backdrop gid="e10s5" variant="dusk" horizon={650} boat={{ x: 205, y: 1125, s: 1.06 }} clouds={[{ x: 48, y: 260, s: 0.8 }, { x: 410, y: 245, s: 0.74 }, { x: 740, y: 240, s: 0.8 }]} reflections={[{ x: 492, w: 940, color: C.goldSoft }]} />

    <PanelSvg>
      <TempleYard gid="e10s5" y={590} h={90} />
      <PineTree x={72} y={596} s={1.0} />
      <PineTree x={910} y={596} s={0.98} dark />
      <PhuocDuyenTower x={240} y={610} s={0.78} gid="e10s5-pd" />
      <HuongNguyenGhost x={690} y={590} s={0.92} wind={false} />
      <DashedArrow from={[580, 320]} to={[640, 400]} bend={-16} color={C.gold} />
    </PanelSvg>

    <Beat at={B.s5_tower} fx="left">
      <At x={24} y={24} rotate={-1}>
        <Tag size={21} color={C.goldSoft}>
          Tháp Phước Duyên vẫn đứng vững
        </Tag>
      </At>
    </Beat>

    <Beat at={B.s5_name} fx="right">
      <At x={534} y={24} rotate={1}>
        <DossierCard w={424} attach={["pin"]} padding="10px 14px">
          <div style={{ fontFamily: FONT_COMIC, fontSize: 30, fontWeight: 800, color: C.terracotta }}>ĐÌNH HƯƠNG NGUYỆN</div>
          <Beat inline at={B.s5_here} fx="fade">
            <div style={{ fontFamily: FONT_BODY, fontSize: 19, fontWeight: 800, color: C.ink }}>Chỉ còn lại cái tên nơi khoảng sân trước tháp</div>
          </Beat>
        </DossierCard>
      </At>
    </Beat>

    <Beat at={B.s5_next} fx="rise">
      <At x={24} y={688} rotate={-1}>
        <DossierCard w={492} title="TẬP 11 · SẮP RA" tabColor={C.terracottaSoft} attach={["tape"]} padding="8px 12px" shadow={C.terracotta}>
          <div style={{ display: "flex", gap: 10 }}>
            <Beat inline at={B.s5_bvqg} fx="pop">
              <Polaroid w={222} h={118} caption="Chuông 1710 & Bia 1715" kind="illustrated_reconstruction" rotate={-1}>
                <svg width="194" height="114" viewBox="-120 -260 320 270">
                  <rect x="-120" y="-260" width="320" height="270" fill="#E3D3B4" />
                  <DaiHongChung x={-20} y={0} s={0.85} />
                  <SteleTurtle x={120} y={0} s={0.5} gid="e10s5-st" />
                </svg>
              </Polaroid>
            </Beat>
            <Beat inline at={B.s5_car} fx="pop">
              <Polaroid w={222} h={118} caption="Xe Austin xanh DBA 599" kind="illustrated_reconstruction" rotate={1}>
                <svg width="194" height="114" viewBox="-200 -180 400 200">
                  <rect x="-200" y="-180" width="400" height="200" fill="#DCE8EA" />
                  <AustinA95 x={0} y={0} s={0.95} />
                </svg>
              </Polaroid>
            </Beat>
          </div>
          <Beat inline at={B.s5_plate} fx="fade">
            <div style={{ fontFamily: FONT_BODY, fontSize: 19, fontWeight: 900, color: C.indigo, marginTop: 6 }}>
              Chuông 3.285 cân (≠ kg) · Di vật DBA 599!
            </div>
          </Beat>
        </DossierCard>
      </At>
      <At x={24} y={1014} rotate={0.5}>
        <Tag size={20} color={C.goldSoft}>
          Hẹn Tập 11: Chuông 1710 &amp; Bia 1715!
        </Tag>
      </At>
      <At x={544} y={700} rotate={1}>
        <DossierCard w={412} title="DẤU TÍCH TRƯỚC SÂN CHÙA" tabColor={C.goldSoft} attach={["pin"]} padding="10px 14px" shadow={C.indigo}>
          <div style={{ fontFamily: FONT_BODY, fontSize: 20, fontWeight: 900, color: C.ink, lineHeight: 1.28 }}>
            Bão Thìn 1904 đánh sập ngôi đình Hương Nguyện — nay chỉ còn nền đá &amp; cái tên!
          </div>
        </DossierCard>
      </At>
      <At x={544} y={880} rotate={-1}>
        <Tag size={20} color={C.paperCard}>
          Tập 11: Chuông 1710 &amp; Xe xanh!
        </Tag>
      </At>
    </Beat>

    <Beat at={B.s5_next} fx="rise">
      <MascotAnchor id="e10s5-mascot" anchorMode="bottom_bust" dockY={1280} x={736} pose="pointing" height={300} flip />
    </Beat>
    <Beat at={B.s5_plate} fx="pop" origin={[700, 1080]}>
      <At x={526} y={1026}>
        <SpeechBubble id="e10s5-bub" w={194} tail="right" size={22}>
          Tập 11 soi 2 Bảo vật Quốc gia!
        </SpeechBubble>
      </At>
    </Beat>
  </SceneLayout>
);
