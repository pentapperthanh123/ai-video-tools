import React from "react";
import { At, Backdrop, Beat, C, DossierCard, FONT_BODY, FONT_COMIC, Hl, MascotAnchor, PanelSvg, SceneLayout, SpeechBubble, Tag } from "../../../shared";
import { DimH, ThaoLongElevation } from "../../../legacy/tap3/art";
import { BEATS as B } from "../beats";

/** S2 (ep07-s02-cau-dap): Cầu – đập Thảo Long, dài 571 m: trên lưng là cầu, dưới là đập cống. */
export const Ep07S02CauDap: React.FC = () => (
  <SceneLayout
    kicker="TẬP 07 · HỒI 1"
    badge="HẠ LƯU SÔNG HƯƠNG"
    titleSize={82}
    title={
      <>
        <Hl>CẦU – ĐẬP</Hl>
        <br />
        THẢO LONG (571 m)
      </>
    }
  >
    <Backdrop gid="e07s2" variant="day" horizon={700} boat={{ x: 185, y: 1120, s: 0.78 }} clouds={[{ x: 48, y: 360, s: 0.74 }, { x: 740, y: 360, s: 0.76 }]} reflections={[{ x: 492, w: 840 }]} />

    <Beat at={B.s2_name} fx="drop">
      <At x={24} y={24}>
        <DossierCard w={866} title="ĐỊNH DANH CÔNG TRÌNH" attach={["clip"]} padding="12px 18px" shadow={C.indigo}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16 }}>
            <div>
              <div style={{ fontFamily: FONT_COMIC, fontSize: 38, fontWeight: 800, color: C.indigo }}>CẦU – ĐẬP THẢO LONG</div>
              <div style={{ fontFamily: FONT_BODY, fontSize: 20, fontWeight: 800, color: C.ink }}>Kép đôi: trên lưng là CẦU · bên dưới là ĐẬP CỐNG</div>
            </div>
            <Beat inline at={B.s2_571} fx="pop">
              <div style={{ fontFamily: FONT_COMIC, fontSize: 40, fontWeight: 800, color: C.paperCard, background: C.terracotta, border: `4px solid ${C.ink}`, borderRadius: 12, padding: "6px 18px" }}>
                DÀI 571 m
              </div>
            </Beat>
          </div>
        </DossierCard>
      </At>
    </Beat>

    <Beat at={B.s2_tren} fx="left">
      <At x={36} y={360} rotate={-1}>
        <Tag size={24} color={C.silverLight}>
          Tầng trên: MẶT CẦU
        </Tag>
      </At>
    </Beat>
    <Beat at={B.s2_dap} fx="right">
      <At x={580} y={360} rotate={1}>
        <Tag size={24} color={C.goldSoft}>
          Tầng dưới: ĐẬP CỐNG
        </Tag>
      </At>
    </Beat>

    <PanelSvg>
      <ThaoLongElevation x={-10} y={480} s={1.14} />
    </PanelSvg>
    <Beat at={B.s2_dai} fx="wipe" box={[20, 840, 944, 80]} wipeSec={0.8}>
      <PanelSvg>
        <DimH x1={26} x2={956} y={880} label="Tổng chiều dài: 571 m" size={24} />
      </PanelSvg>
    </Beat>

    <Beat at={B.s2_name} fx="rise">
      <MascotAnchor id="e07s2-mascot" anchorMode="bottom_bust" dockY={1280} x={736} pose="pointing" height={300} flip />
    </Beat>
    <Beat at={B.s2_571} fx="pop" origin={[700, 1080]}>
      <At x={442} y={1026}>
        <SpeechBubble id="e07s2-bub" w={274} tail="right" size={24}>
          Dài 571 m ngay hạ lưu sông Hương!
        </SpeechBubble>
      </At>
    </Beat>
  </SceneLayout>
);

