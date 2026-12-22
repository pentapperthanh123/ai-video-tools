import React from "react";
import { At, Backdrop, Beat, C, DossierCard, FONT_BODY, FONT_COMIC, Hl, MascotAnchor, PanelSvg, SceneLayout, SpeechBubble, Stamp, Tag } from "../../../shared";
import { MoiSticker, PhuXuanBridge } from "../../../legacy/tap3/art";
import { BEATS as B } from "../beats";

/** S5 (ep05-s05-ten-quen-mieng): Tên đã quen miệng; ai đặt từ năm mô chưa rõ ([CẦN XÁC MINH]); mồi Tập 06. */
export const Ep05S05TenQuenMieng: React.FC = () => (
  <SceneLayout
    kicker="TẬP 05 · CHỐT"
    badge="CHỜ TÀI LIỆU & MỒI TẬP 06"
    titleSize={82}
    title={
      <>
        QUEN MIỆNG THÀNH
        <br />
        <Hl>“CẦU MỚI”</Hl> HOÀI
      </>
    }
  >
    <Backdrop gid="e05s5" variant="dusk" horizon={640} boat={{ x: 240, y: 1130, s: 1.06 }} clouds={[{ x: 46, y: 345, s: 0.84 }, { x: 410, y: 355, s: 0.78 }, { x: 740, y: 335, s: 0.84 }]} reflections={[{ x: 492, w: 940, color: C.goldSoft }]} />

    <Beat at={B.s5_ai} fx="left">
      <At x={24} y={20} rotate={-1}>
        <DossierCard w={460} title="CHƯA RÕ NGUỒN" attach={["clip"]} padding="12px 16px" shadow={C.terracotta}>
          <div style={{ fontFamily: FONT_COMIC, fontSize: 30, fontWeight: 800, color: C.indigo }}>AI ĐẶT TÊN? TỪ NĂM MÔ?</div>
          <div style={{ fontFamily: FONT_BODY, fontSize: 20, fontWeight: 700, color: C.ink, marginTop: 4 }}>Chưa có tài liệu gốc xác nhận mốc đặt tên dân gian</div>
        </DossierCard>
      </At>
    </Beat>

    <Beat at={B.s5_tl} fx="slam" origin={[200, 300]}>
      <At x={42} y={266}>
        <Stamp id="e05s5-cxm" text="CẦN XÁC MINH" color="red" size={26} rotate={-6} />
      </At>
    </Beat>

    <Beat at={B.s5_quen} fx="pop" origin={[680, 260]}>
      <At x={536} y={230}>
        <SpeechBubble id="e05s5-q" w={310} tail="bottom-left" size={26}>
          “Qua Cầu Mới nghen!”
        </SpeechBubble>
      </At>
    </Beat>

    <PanelSvg>
      <PhuXuanBridge x={-12} y={490} w={1008} spans={8} />
    </PanelSvg>
    <Beat at={B.s5_van} fx="slam" origin={[492, 550]}>
      <PanelSvg>
        <MoiSticker x={492} y={550} s={0.95} />
      </PanelSvg>
    </Beat>

    <Beat at={B.s5_tuoi} fx="pop" origin={[720, 140]}>
      <At x={508} y={24} rotate={1.5}>
        <DossierCard w={450} title="BIỆT DANH QUEN MIỆNG" tabColor={C.goldSoft} attach={["tape"]} padding="10px 14px" shadow={C.indigo}>
          <div style={{ fontSize: 23, fontWeight: 900, color: C.ink, lineHeight: 1.25 }}>
            Cầu thêm tuổi mấy vẫn quen gọi <span style={{ color: C.terracotta }}>“Cầu Mới”</span>!
          </div>
        </DossierCard>
      </At>
    </Beat>

    <Beat at={B.s5_next} fx="rise">
      <At x={24} y={716} rotate={-1}>
        <DossierCard w={530} title="TẬP 06 · SẮP RA" tabColor={C.terracottaSoft} attach={["tape"]} padding="12px 16px" shadow={C.terracotta}>
          <div style={{ fontFamily: FONT_BODY, fontSize: 22, fontWeight: 900, color: C.ink }}>Cú tráo tên lịch sử trên sông Hương:</div>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 8, flexWrap: "wrap" }}>
            <Beat inline at={B.s5_bh} fx="pop">
              <Tag size={22} color={C.goldSoft}>
                BẠCH HỔ
              </Tag>
            </Beat>
            <Beat inline at={B.s5_dv} fx="pop">
              <Tag size={22} color={C.silverLight}>
                ⇄ DÃ VIÊN
              </Tag>
            </Beat>
            <Beat inline at={B.s5_kl} fx="pop">
              <Tag size={22} color="#B9CDB4">
                + CẦU KIM LONG
              </Tag>
            </Beat>
          </div>
        </DossierCard>
      </At>
      <At x={24} y={392} rotate={-1}>
        <Tag size={21} color={C.paperCard}>
          Tên gọi quen miệng suốt hơn nửa thế kỷ
        </Tag>
      </At>
      <At x={24} y={1024} rotate={0.5}>
        <Tag size={21} color={C.goldSoft}>
          Đón xem Tập 06: Giải mã tên 3 cây cầu!
        </Tag>
      </At>
    </Beat>

    <Beat at={B.s5_next} fx="rise">
      <MascotAnchor id="e05s5-mascot" anchorMode="bottom_bust" dockY={1280} x={736} pose="pointing" height={300} flip />
    </Beat>
    <Beat at={B.s5_kl} fx="pop" origin={[700, 1080]}>
      <At x={560} y={1028}>
        <SpeechBubble id="e05s5-bub" w={172} tail="right" size={24}>
          Tập 06 soi tiếp!
        </SpeechBubble>
      </At>
    </Beat>
  </SceneLayout>
);
