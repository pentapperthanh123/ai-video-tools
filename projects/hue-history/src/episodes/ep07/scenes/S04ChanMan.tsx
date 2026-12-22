import React from "react";
import { At, Backdrop, Beat, C, DossierCard, FONT_BODY, FONT_COMIC, Hl, MascotAnchor, PanelSvg, SceneLayout, SpeechBubble, Stamp, Tag } from "../../../shared";
import { SaltFreshCut } from "../../../legacy/tap3/art";
import { BEATS as B } from "../beats";

/** S4 (ep07-s04-chan-man): Nghề thứ 2 là chặn mặn — nước mặn từ biển dâng vào thì đóng cửa giữ ngọt thượng nguồn. */
export const Ep07S04ChanMan: React.FC = () => (
  <SceneLayout
    kicker="TẬP 07 · HỒI 3"
    badge="NGĂN MẶN · GIỮ NGỌT"
    titleSize={82}
    title={
      <>
        NGHỀ THỨ 2:
        <br />
        <Hl>CHẶN NƯỚC MẶN!</Hl>
      </>
    }
  >
    <Backdrop gid="e07s4" variant="day" horizon={820} boat={{ x: 180, y: 1120, s: 0.78 }} clouds={[{ x: 48, y: 160, s: 0.72 }, { x: 750, y: 150, s: 0.74 }]} reflections={[{ x: 492, w: 840 }]} />

    <Beat at={B.s4_nghe} fx="drop">
      <At x={24} y={24}>
        <DossierCard w={866} title="CƠ CHẾ ĐÓNG – MỞ CỬA CỐNG" attach={["clip"]} padding="12px 18px" shadow={C.terracotta}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16 }}>
            <Beat inline at={B.s4_cm} fx="pop">
              <div style={{ fontFamily: FONT_COMIC, fontSize: 38, fontWeight: 800, color: C.terracotta, background: "#F6D56E", padding: "4px 16px", border: `3px solid ${C.ink}`, borderRadius: 10 }}>
                CHẶN MẶN · GIỮ NGỌT
              </div>
            </Beat>
            <div style={{ fontFamily: FONT_BODY, fontSize: 21, fontWeight: 800, color: C.ink }}>Biển dâng mặn → sập 15 cửa cống chặn lại</div>
          </div>
        </DossierCard>
      </At>
    </Beat>

    <PanelSvg>
      <SaltFreshCut x={42} y={330} s={2.14} />
    </PanelSvg>

    <Beat at={B.s4_ngot} fx="left">
      <At x={48} y={270} rotate={-1}>
        <Tag size={22} color="#B9CDB4">
          TRÁI: NƯỚC NGỌT (thượng nguồn)
        </Tag>
      </At>
    </Beat>

    <Beat at={B.s4_man} fx="right">
      <At x={560} y={270} rotate={1}>
        <Tag size={22} color={C.terracottaSoft}>
          PHẢI: NƯỚC MẶN (phía biển)
        </Tag>
      </At>
    </Beat>

    <Beat at={B.s4_dong} fx="slam" origin={[492, 540]}>
      <At x={330} y={760}>
        <Stamp id="e07s4-chan" text="ĐÓNG CỬA · CHẶN!" color="red" size={38} rotate={-6} />
      </At>
    </Beat>

    <Beat at={B.s4_nguon - 0.2} fx="rise">
      <MascotAnchor id="e07s4-mascot" anchorMode="bottom_bust" dockY={1280} x={736} pose="pointing" height={300} flip />
    </Beat>
    <Beat at={B.s4_nguon} fx="pop" origin={[700, 1080]}>
      <At x={436} y={1026}>
        <SpeechBubble id="e07s4-bub" w={280} tail="right" size={24}>
          Giữ nước ngọt cho cả vùng Huế!
        </SpeechBubble>
      </At>
    </Beat>
  </SceneLayout>
);

