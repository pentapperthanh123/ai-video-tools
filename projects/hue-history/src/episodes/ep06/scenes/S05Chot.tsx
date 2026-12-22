import React from "react";
import { At, Backdrop, Beat, C, DashedArrow, DossierCard, FONT_BODY, FONT_COMIC, Hl, MascotAnchor, PanelSvg, SceneLayout, SpeechBubble, Tag } from "../../../shared";
import { BachHoRailSegment, DaVienRoadBridge, FlyingNameBoard, KeVanWoodBridge } from "../../../legacy/tap3/art";
import { BEATS as B } from "../beats";

/** S5 (ep06-s05-chot): Chốt 3 tên (Bạch Hổ đường sắt / Dã Viên đường bộ / Kim Long Kẻ Vạn) & mồi Tập 07 chặn nước mặn. */
export const Ep06S05Chot: React.FC = () => (
  <SceneLayout
    kicker="TẬP 06 · CHỐT"
    badge="3 CÂY CẦU · 3 TÊN ĐÚNG"
    titleSize={82}
    title={
      <>
        CHỐT LẠI <Hl>3 TÊN CẦU</Hl>
        <br />
        KHỎI NHẦM NỮA!
      </>
    }
  >
    <Backdrop gid="e06s5" variant="dusk" horizon={640} boat={{ x: 240, y: 1110, s: 0.96 }} clouds={[{ x: 46, y: 260, s: 0.78 }, { x: 430, y: 255, s: 0.72 }, { x: 740, y: 255, s: 0.8 }]} reflections={[{ x: 492, w: 920, color: C.goldSoft }]} />

    <Beat at={B.s5_chot} fx="drop">
      <At x={24} y={18}>
        <DossierCard w={866} title="BẢN ĐỒ ĐỊNH DANH 3 CÂY CẦU" attach={["clip"]} padding="10px 14px" shadow={C.indigo}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10 }}>
            <Beat inline at={B.s5_land} fx="pop">
              <div style={{ background: C.paper, border: `3px solid ${C.ink}`, borderRadius: 10, padding: "8px 10px" }}>
                <div style={{ fontFamily: FONT_BODY, fontSize: 16, fontWeight: 800, color: C.indigoSoft }}>Cầu đường sắt (1908)</div>
                <div style={{ fontFamily: FONT_COMIC, fontSize: 28, fontWeight: 800, color: C.indigo }}>BẠCH HỔ</div>
              </div>
            </Beat>
            <Beat inline at={B.s5_dv} fx="pop">
              <div style={{ background: C.paper, border: `3px solid ${C.ink}`, borderRadius: 10, padding: "8px 10px" }}>
                <div style={{ fontFamily: FONT_BODY, fontSize: 16, fontWeight: 800, color: C.indigoSoft }}>Cầu đường bộ (2012)</div>
                <div style={{ fontFamily: FONT_COMIC, fontSize: 28, fontWeight: 800, color: C.stampGreen }}>DÃ VIÊN</div>
              </div>
            </Beat>
            <Beat inline at={B.s5_kl} fx="pop">
              <div style={{ background: C.paper, border: `3px solid ${C.ink}`, borderRadius: 10, padding: "8px 10px" }}>
                <div style={{ fontFamily: FONT_BODY, fontSize: 16, fontWeight: 800, color: C.indigoSoft }}>Sông Kẻ Vạn (sau 1990)</div>
                <div style={{ fontFamily: FONT_COMIC, fontSize: 28, fontWeight: 800, color: C.terracotta }}>KIM LONG</div>
              </div>
            </Beat>
          </div>
        </DossierCard>
      </At>
    </Beat>

    <PanelSvg>
      <DaVienRoadBridge x={-12} y={400} w={1008} />
      <BachHoRailSegment x={-12} y={516} w={1008} n={5} train bikes />
      <DashedArrow from={[250, 360]} to={[250, 480]} bend={-10} color={C.indigo} />
      <DashedArrow from={[730, 360]} to={[730, 420]} bend={10} color={C.stampGreen} />
    </PanelSvg>
    <Beat at={B.s5_bh} fx="left">
      <PanelSvg>
        <FlyingNameBoard x={250} y={320} text="BẠCH HỔ" color={C.indigo} size={24} />
      </PanelSvg>
    </Beat>
    <Beat at={B.s5_dv} fx="right">
      <PanelSvg>
        <FlyingNameBoard x={730} y={320} text="DÃ VIÊN" color={C.stampGreen} size={24} />
      </PanelSvg>
    </Beat>
    <Beat at={B.s5_go} fx="fade">
      <PanelSvg>
        <KeVanWoodBridge x={630} y={760} s={1.1} label="KIM LONG" />
      </PanelSvg>
    </Beat>

    <Beat at={B.s5_next} fx="rise">
      <At x={24} y={718} rotate={-1}>
        <DossierCard w={530} title="TẬP 07 · SẮP RA" tabColor={C.terracottaSoft} attach={["tape"]} padding="12px 16px" shadow={C.terracotta}>
          <Beat inline at={B.s5_man} fx="pop">
            <div style={{ fontFamily: FONT_BODY, fontSize: 25, fontWeight: 900, color: C.ink }}>
              Cây cầu <span style={{ color: C.terracotta }}>“KIÊM NGHỀ”</span> chặn nước mặn ở Huế!
            </div>
          </Beat>
          <div style={{ marginTop: 8 }}>
            <Tag size={20} color={C.goldSoft}>
              Cầu – Đập Thảo Long · 15 khoang cống
            </Tag>
          </div>
        </DossierCard>
      </At>
      <At x={28} y={972} rotate={0.5}>
        <Tag size={21} color={C.paperCard}>
          Hẹn Tập 07: Đập ngăn mặn 571 m hạ lưu sông Hương!
        </Tag>
      </At>
    </Beat>

    <Beat at={B.s5_chot} fx="rise">
      <MascotAnchor id="e06s5-mascot" anchorMode="bottom_bust" dockY={1280} x={736} pose="pointing" height={300} flip />
    </Beat>
    <Beat at={B.s5_man} fx="pop" origin={[700, 1080]}>
      <At x={472} y={1028}>
        <SpeechBubble id="e06s5-bub" w={246} tail="right" size={24}>
          Tập 07 coi cầu chặn mặn!
        </SpeechBubble>
      </At>
    </Beat>
  </SceneLayout>
);
