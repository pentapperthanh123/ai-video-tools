import React from "react";
import { At, Backdrop, Beat, C, DossierCard, FONT_BODY, FONT_COMIC, Hl, MascotAnchor, Polaroid, SceneLayout, SpeechBubble, Tag } from "../../../shared";
import { HuongNguyenGhost, PhuocDuyenTower } from "../../../legacy/tap4/art";
import { BEATS as B } from "../beats";

/** S5 (ep09-s05-tap-sau): Gọn lại: 1555 có chùa · 1601 dựng lại · 1862 đổi tên; Tập sau soi Tháp Phước Duyên & đình 1904. */
export const Ep09S05TapSau: React.FC = () => (
  <SceneLayout
    kicker="TẬP 09 · CHỐT"
    badge="3 MỐC LỊCH SỬ & TẬP 10"
    titleSize={64}
    title={
      <>
        GỌN LẠI: <Hl>1555 → 1601 → 1862</Hl>
        <br />
        &amp; NGÔI ĐÌNH BIẾN MẤT
      </>
    }
  >
    <Backdrop gid="e09s5" variant="dusk" horizon={640} boat={{ x: 205, y: 1125, s: 1.06 }} clouds={[{ x: 48, y: 310, s: 0.8 }, { x: 410, y: 300, s: 0.74 }, { x: 740, y: 310, s: 0.8 }]} reflections={[{ x: 492, w: 940, color: C.goldSoft }]} />

    <Beat at={B.s5_summary} fx="drop">
      <At x={24} y={24}>
        <DossierCard w={866} title="CHỐT 3 MỐC LỚN" attach={["clip"]} padding="12px 16px" shadow={C.indigo}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10 }}>
            <div style={{ background: C.paper, border: `3px solid ${C.ink}`, borderRadius: 10, padding: "8px 10px" }}>
              <div style={{ fontFamily: FONT_COMIC, fontSize: 32, fontWeight: 800, color: C.terracotta }}>1555</div>
              <div style={{ fontFamily: FONT_BODY, fontSize: 18, fontWeight: 800, color: C.ink }}>Ô châu cận lục ghi đã có chùa</div>
            </div>
            <div style={{ background: C.paper, border: `3px solid ${C.ink}`, borderRadius: 10, padding: "8px 10px" }}>
              <div style={{ fontFamily: FONT_COMIC, fontSize: 32, fontWeight: 800, color: C.indigo }}>1601</div>
              <div style={{ fontFamily: FONT_BODY, fontSize: 18, fontWeight: 800, color: C.ink }}>Chúa Nguyễn Hoàng dựng lại</div>
            </div>
            <div style={{ background: C.paper, border: `3px solid ${C.ink}`, borderRadius: 10, padding: "8px 10px" }}>
              <div style={{ fontFamily: FONT_COMIC, fontSize: 32, fontWeight: 800, color: C.stampGreen }}>1862</div>
              <div style={{ fontFamily: FONT_BODY, fontSize: 18, fontWeight: 800, color: C.ink }}>Vua Tự Đức đổi tên Linh Mụ</div>
            </div>
          </div>
        </DossierCard>
      </At>
    </Beat>

    <Beat at={B.s5_next} fx="rise">
      <At x={24} y={420} rotate={-1}>
        <DossierCard w={560} title="TẬP 10 · SẮP RA" tabColor={C.terracottaSoft} attach={["tape"]} padding="14px 16px" shadow={C.terracotta}>
          <div style={{ display: "flex", gap: 14, alignItems: "center" }}>
            <Beat inline at={B.s5_tower} fx="pop">
              <Polaroid w={170} h={176} caption="Tháp 7 tầng & Đình 1904" kind="illustrated_reconstruction" rotate={-2}>
                <svg width="144" height="176" viewBox="-200 -660 460 680">
                  <rect x="-200" y="-660" width="460" height="680" fill="#E3D3B4" />
                  <PhuocDuyenTower x={-40} y={0} gid="e09s5-pd" lock={false} />
                  <HuongNguyenGhost x={150} y={0} s={0.9} />
                </svg>
              </Polaroid>
            </Beat>
            <div style={{ flex: 1 }}>
              <div style={{ fontFamily: FONT_COMIC, fontSize: 32, fontWeight: 800, color: C.terracotta }}>THÁP PHƯỚC DUYÊN 7 TẦNG</div>
              <div style={{ fontFamily: FONT_BODY, fontSize: 20, fontWeight: 800, color: C.indigo, marginTop: 6 }}>
                Và ngôi đình Hương Nguyện “biến mất” năm 1904!
              </div>
            </div>
          </div>
        </DossierCard>
      </At>
      <At x={608} y={420} rotate={1.5}>
        <DossierCard w={352} title="BÍ ẨN ĐÓN XEM" tabColor={C.goldSoft} attach={["pin"]} padding="12px 14px" shadow={C.indigo}>
          <div style={{ fontFamily: FONT_COMIC, fontSize: 28, fontWeight: 800, color: C.indigo }}>BÊN TRONG THÁP</div>
          <div style={{ fontFamily: FONT_BODY, fontSize: 20, fontWeight: 900, color: C.ink, marginTop: 4 }}>
            Cầu thang xoắn ốc 7 tầng &amp; bánh xe Pháp luân trên mái đình!
          </div>
        </DossierCard>
      </At>
      <At x={24} y={770} rotate={0.5}>
        <Tag size={22} color={C.goldSoft}>
          Đón xem Tập 10: Bão 1904 &amp; Pháp luân trên mái đình!
        </Tag>
      </At>
      <At x={24} y={880} rotate={-1}>
        <Tag size={22} color={C.paperCard}>
          Hẹn Tập 10: Giải mã cầu thang xoắn tháp Phước Duyên!
        </Tag>
      </At>
      <At x={24} y={954} rotate={0.5}>
        <Tag size={20} color={C.goldSoft}>
          Kiến trúc 7 tầng · 21 m &amp; bí ẩn đình Hương Nguyện
        </Tag>
      </At>
    </Beat>

    <Beat at={B.s5_next} fx="rise">
      <MascotAnchor id="e09s5-mascot" anchorMode="bottom_bust" dockY={1280} x={736} pose="pointing" height={300} flip />
    </Beat>
    <Beat at={B.s5_tower} fx="pop" origin={[700, 1080]}>
      <At x={460} y={1026}>
        <SpeechBubble id="e09s5-bub" w={256} tail="right" size={24}>
          Tập 10 soi tháp 7 tầng!
        </SpeechBubble>
      </At>
    </Beat>
  </SceneLayout>
);

