import React from "react";
import { At, Backdrop, Beat, C, DashedArrow, DossierCard, FONT_BODY, FONT_COMIC, Hl, MascotAnchor, PanelSvg, Polaroid, SceneLayout, SpeechBubble, Tag } from "../../../shared";
import { ThuanAnBridge } from "../../../legacy/tap3/art";
import { PhuocDuyenTower } from "../../../legacy/tap4/art";
import { BEATS as B } from "../beats";

/** S6 (ep08-s06-tap-sau): Cầu 4 làn nối liền 2 bờ cát; Tập sau mở chuỗi Chùa Thiên Mụ (có trước 1601? Linh Mụ?). */
export const Ep08S06TapSau: React.FC = () => (
  <SceneLayout
    kicker="TẬP 08 · CHỐT"
    badge="4 LÀN XE & TẬP 09"
    titleSize={82}
    title={
      <>
        NỐI LIỀN <Hl>2 BỜ CÁT</Hl>
        <br />
        &amp; SANG CHÙA THIÊN MỤ!
      </>
    }
  >
    <Backdrop gid="e08s6" variant="dusk" horizon={600} boat={{ x: 210, y: 1125, s: 1.08 }} clouds={[{ x: 46, y: 255, s: 0.86 }, { x: 420, y: 245, s: 0.82 }, { x: 740, y: 255, s: 0.86 }]} reflections={[{ x: 492, w: 940, color: C.goldSoft }]} />

    <Beat at={B.s6_lanes} fx="drop">
      <At x={24} y={24}>
        <DossierCard w={866} title="CẦU VƯỢT CỬA BIỂN THUẬN AN" attach={["clip"]} padding="12px 18px" shadow={C.indigo}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div style={{ fontFamily: FONT_COMIC, fontSize: 38, fontWeight: 800, color: C.indigo }}>4 LÀN XE CHẠY THẲNG</div>
            <Beat inline at={B.s6_join} fx="pop">
              <div style={{ fontFamily: FONT_BODY, fontSize: 21, fontWeight: 900, color: C.ink, background: C.goldSoft, border: `3px solid ${C.ink}`, borderRadius: 10, padding: "6px 14px" }}>
                Nối liền 2 bờ cát Hải Dương ⇄ Thuận An
              </div>
            </Beat>
          </div>
        </DossierCard>
      </At>
    </Beat>

    <PanelSvg>
      <ThuanAnBridge x={-12} y={325} s={1.16} piers={14} />
    </PanelSvg>
    <Beat at={B.s6_join} fx="wipe" box={[60, 545, 864, 60]} wipeSec={0.6}>
      <PanelSvg>
        <DashedArrow from={[80, 575]} to={[900, 575]} bend={0} color={C.gold} />
      </PanelSvg>
    </Beat>

    <Beat at={B.s6_join} fx="pop" origin={[240, 240]}>
      <At x={28} y={214} rotate={-1}>
        <Tag size={22} color={C.paperCard}>
          Khép lại hành trình các cây cầu sông Hương &amp; cửa biển!
        </Tag>
      </At>
    </Beat>

    <Beat at={B.s6_next} fx="rise">
      <At x={24} y={660} rotate={-1}>
        <DossierCard w={524} title="TẬP 09 · CHUỖI CHÙA THIÊN MỤ" tabColor={C.terracottaSoft} attach={["tape"]} padding="14px 16px" shadow={C.terracotta}>
          <div style={{ display: "flex", gap: 14, alignItems: "center" }}>
            <Beat inline at={B.s6_tm} fx="pop">
              <Polaroid w={170} h={146} caption="Đồi Hà Khê" kind="illustrated_reconstruction" rotate={-2}>
                <svg width="144" height="146" viewBox="-160 -660 320 680">
                  <rect x="-160" y="-660" width="320" height="680" fill="#E3D3B4" />
                  <PhuocDuyenTower x={0} y={0} gid="e08s6-pd" lock={false} />
                </svg>
              </Polaroid>
            </Beat>
            <div style={{ flex: 1 }}>
              <Beat inline at={B.s6_1601} fx="fade">
                <div style={{ fontFamily: FONT_COMIC, fontSize: 28, fontWeight: 800, color: C.terracotta }}>CÓ TRƯỚC 1601?</div>
              </Beat>
              <Beat inline at={B.s6_linh} fx="pop">
                <div style={{ fontFamily: FONT_BODY, fontSize: 21, fontWeight: 900, color: C.indigo, marginTop: 6 }}>Và vì răng lại có tên “LINH MỤ”?</div>
              </Beat>
            </div>
          </div>
        </DossierCard>
      </At>
      <At x={24} y={992} rotate={0.5}>
        <Tag size={20} color={C.goldSoft}>
          Hẹn Tập 09: Giải mã Thiên Mụ!
        </Tag>
      </At>
      <At x={576} y={700} rotate={1}>
        <DossierCard w={374} title="MỞ CHUỖI DI SẢN MỚI" tabColor={C.goldSoft} attach={["pin"]} padding="10px 14px" shadow={C.indigo}>
          <div style={{ fontFamily: FONT_BODY, fontSize: 20, fontWeight: 900, color: C.ink, lineHeight: 1.28 }}>
            Đồi Hà Khê · Ô châu cận lục 1555 · Mốc 1601 &amp; 1862!
          </div>
        </DossierCard>
      </At>
      <At x={576} y={880} rotate={-1}>
        <Tag size={20} color={C.paperCard}>
          Bí ẩn ngôi chùa bên sông Hương
        </Tag>
      </At>
    </Beat>

    <Beat at={B.s6_next} fx="rise">
      <MascotAnchor id="e08s6-mascot" anchorMode="bottom_bust" dockY={1280} x={736} pose="pointing" height={300} flip />
    </Beat>
    <Beat at={B.s6_linh} fx="pop" origin={[700, 1080]}>
      <At x={460} y={1026}>
        <SpeechBubble id="e08s6-bub" w={256} tail="right" size={24}>
          Tập 09 lên chùa Thiên Mụ!
        </SpeechBubble>
      </At>
    </Beat>
  </SceneLayout>
);
