import React from "react";
import { At, Backdrop, Beat, C, DossierCard, FONT_BODY, FONT_COMIC, Hl, MascotAnchor, PanelSvg, SceneLayout, SpeechBubble, Stamp } from "../../../shared";
import { DimH, MoiSticker, PhuXuanBridge } from "../../../legacy/tap3/art";
import { BEATS as B } from "../beats";

/** S2 (ep05-s02-ho-so): Dài 374,65 m, rộng 17 m — số đo rõ ràng, chỉ cái tên là trẻ hoài. */
export const Ep05S02HoSo: React.FC = () => (
  <SceneLayout
    kicker="TẬP 05 · HỒI 1"
    badge="THÔNG SỐ KỸ THUẬT"
    titleSize={84}
    title={
      <>
        SỐ ĐO <Hl>RÕ RÀNG</Hl>,
        <br />
        CHỈ TÊN TRẺ HOÀI
      </>
    }
  >
    <Backdrop gid="e05s2" variant="day" horizon={760} boat={{ x: 180, y: 1120, s: 0.78 }} clouds={[{ x: 760, y: 310, s: 0.72 }]} reflections={[{ x: 492, w: 840 }]} />

    <Beat at={B.s2_hs} fx="drop">
      <At x={24} y={20}>
        <DossierCard w={866} title="HỒ SƠ CẦU PHÚ XUÂN" attach={["clip"]} padding="14px 20px" shadow={C.indigo}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16 }}>
            <div>
              <div style={{ fontFamily: FONT_BODY, fontSize: 22, fontWeight: 800, color: C.indigoSoft }}>Tên dân gian quen gọi:</div>
              <Beat inline at={B.s2_ten} fx="pop">
                <div style={{ fontFamily: FONT_COMIC, fontSize: 44, fontWeight: 800, color: C.indigo, background: "#F6D56E", display: "inline-block", padding: "2px 14px", border: `3px solid ${C.ink}`, borderRadius: 10 }}>
                  CẦU MỚI
                </div>
              </Beat>
            </div>
            <Beat inline at={B.s2_rong} fx="pop">
              <div style={{ fontFamily: FONT_BODY, fontSize: 26, fontWeight: 900, color: C.ink, background: C.paper, border: `4px solid ${C.ink}`, borderRadius: 12, padding: "8px 16px" }}>
                Bề rộng: <span style={{ color: C.terracotta }}>17 m</span>
              </div>
            </Beat>
          </div>
        </DossierCard>
      </At>
    </Beat>

    <Beat at={B.s2_tre} fx="slam" origin={[340, 180]}>
      <PanelSvg>
        <MoiSticker x={340} y={182} s={0.58} />
      </PanelSvg>
    </Beat>

    <Beat at={B.s2_ro} fx="slam" origin={[680, 260]}>
      <At x={560} y={214}>
        <Stamp id="e05s2-ro" text="RÕ RÀNG" color="green" size={38} rotate={-8} />
      </At>
    </Beat>

    <PanelSvg>
      <PhuXuanBridge x={-12} y={560} w={1008} spans={8} />
    </PanelSvg>
    <Beat at={B.s2_dai} fx="wipe" box={[20, 770, 944, 80]} wipeSec={0.8}>
      <PanelSvg>
        <DimH x1={30} x2={954} y={810} label="Dài 374,65 m" size={26} />
      </PanelSvg>
    </Beat>

    <Beat at={B.s2_hs} fx="rise">
      <MascotAnchor id="e05s2-mascot" anchorMode="bottom_bust" dockY={1280} x={736} pose="magnifying_glass" height={300} flip />
    </Beat>
    <Beat at={B.s2_ro + 0.2} fx="pop" origin={[700, 1080]}>
      <At x={410} y={1024}>
        <SpeechBubble id="e05s2-bub" w={306} tail="right" size={24}>
          Thông số đầy đủ, mỗi cái tên trẻ hoài!
        </SpeechBubble>
      </At>
    </Beat>
  </SceneLayout>
);
