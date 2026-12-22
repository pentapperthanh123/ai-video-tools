import React from "react";
import { At, Backdrop, Beat, C, DashedArrow, Hl, MascotAnchor, PanelSvg, Polaroid, SceneLayout, SpeechBubble, Tag, TruongTienBridge } from "../../../shared";
import { MoiSticker, PhuXuanBridge, PontoonBridge } from "../../../legacy/tap3/art";
import { BEATS as B } from "../beats";

/** S4 (ep05-s04-moi-so-voi-ai): Chữ Mới dễ hiểu nhất là mới so với cầu phao tạm & ông anh Trường Tiền. */
export const Ep05S04MoiSoVoiAi: React.FC = () => (
  <SceneLayout
    kicker="TẬP 05 · HỒI 3"
    badge="SO SÁNH ĐỜI THỰC"
    titleSize={82}
    title={
      <>
        “MỚI” LÀ <Hl>SO VỚI AI?</Hl>
      </>
    }
  >
    <Backdrop gid="e05s4" variant="day" horizon={780} boat={{ x: 180, y: 1120, s: 0.78 }} clouds={[{ x: 450, y: 390, s: 0.7 }]} reflections={[{ x: 492, w: 840 }]} />

    <Beat at={B.s4_phao} fx="left">
      <At x={24} y={24}>
        <Polaroid w={410} h={194} caption="1. Cầu phao tạm (sau 1968)" kind="illustrated_reconstruction" rotate={-2}>
          <svg width="378" height="194" viewBox="0 0 378 194">
            <rect width="378" height="194" fill="#E3D3B4" />
            <rect y="106" width="378" height="88" fill={C.river} />
            <PontoonBridge x={-10} y={70} w={420} />
          </svg>
        </Polaroid>
      </At>
    </Beat>

    <Beat at={B.s4_tt} fx="right">
      <At x={476} y={24}>
        <Polaroid w={410} h={194} caption="2. Ông anh Trường Tiền (1900)" kind="illustrated_reconstruction" rotate={2}>
          <svg width="378" height="194" viewBox="0 0 378 194">
            <rect width="378" height="194" fill="#DCE8EA" />
            <rect y="120" width="378" height="74" fill={C.river} />
            <svg x="0" y="34" width="378" height="110" viewBox="0 0 1200 350">
              <TruongTienBridge width={1200} id="e05s4-tt" paint="silver" balconies={false} walkways={false} extendedBanks={false} />
            </svg>
          </svg>
        </Polaroid>
      </At>
    </Beat>

    <Beat at={B.s4_lon} fx="pop" origin={[680, 320]}>
      <At x={526} y={322} rotate={1}>
        <Tag size={22} color={C.terracottaSoft}>
          LỚN TUỔI HƠN NHIỀU!
        </Tag>
      </At>
    </Beat>

    <Beat at={B.s4_de} fx="left">
      <At x={28} y={322} rotate={-1}>
        <Tag size={22} color={C.goldSoft}>
          CÁCH HIỂU DỄ NHẤT
        </Tag>
      </At>
    </Beat>

    <PanelSvg>
      <DashedArrow from={[220, 380]} to={[430, 560]} bend={-20} color={C.indigo} />
      <DashedArrow from={[680, 380]} to={[560, 560]} bend={20} color={C.indigo} />
      <PhuXuanBridge x={-12} y={596} w={1008} spans={8} />
    </PanelSvg>
    <Beat at={B.s4_moi} fx="slam" origin={[492, 660]}>
      <PanelSvg>
        <MoiSticker x={492} y={660} s={0.96} />
      </PanelSvg>
    </Beat>

    <Beat at={B.s4_lon} fx="rise">
      <MascotAnchor id="e05s4-mascot" anchorMode="bottom_bust" dockY={1280} x={736} pose="pointing" height={300} flip />
    </Beat>
    <Beat at={B.s4_lon + 0.3} fx="pop" origin={[700, 1080]}>
      <At x={410} y={1026}>
        <SpeechBubble id="e05s4-bub" w={304} tail="right" size={24}>
          Mới hơn cầu phao & anh Trường Tiền!
        </SpeechBubble>
      </At>
    </Beat>
  </SceneLayout>
);
