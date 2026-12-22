import React from "react";
import {
  At,
  Backdrop,
  C,
  DashedArrow,
  DossierCard,
  Field,
  Hl,
  Mascot,
  PaintBrush,
  PanelSvg,
  SceneLayout,
  SpeechBubble,
  Stamp,
  StormIcon,
  Tag,
  Tint,
  TruongTienBridge,
} from "../../shared";
import { ConcreteSign, SteelFrameSign, bridgeGeo } from "./art";

/** Cover: bridge 6 spans, 3 breaks all on the NORTH half (spans 4–6, right) + the two name boards. */
const BR = { x: 22, y: 640, w: 940 };
const g = bridgeGeo(BR.x, BR.y, BR.w);

export const Ep02Cover: React.FC = () => (
  <SceneLayout
    kicker="TẬP 02"
    badge="1904 · 1946 · 1968"
    titleSize={90}
    title={
      <>
        <Tint>CẦU TRƯỜNG TIỀN</Tint>
        <br />
        <span style={{ fontSize: 60 }}>sao gọi</span>{" "}
        <Hl color={C.indigo}>
          <span style={{ fontSize: 74 }}>TRÀNG TIỀN?</span>
        </Hl>
      </>
    }
  >
    {/* L1 + L2 */}
    <Backdrop gid="e2c" horizon={g.water + 8} reflections={[{ x: 500, w: 760 }]} boat={{ x: 600, y: 1120, s: 0.85 }} clouds={[{ x: 30, y: 300, s: 0.9 }, { x: 760, y: 330, s: 0.8 }]} />

    {/* L4: the two boards — steel frame (wrong) → concrete (Huế name) */}
    <PanelSvg>
      <SteelFrameSign x={24} y={40} s={0.98} text="TRÀNG TIỀN" crossed />
      <ConcreteSign x={500} y={86} s={1.0} text="TRƯỜNG TIỀN" size={38} check />
      <DashedArrow from={[440, 110]} to={[560, 150]} bend={-36} color={C.terracotta} />
    </PanelSvg>
    <At x={40} y={282}>
      <Tag size={22} color={C.silverLight} rotate={-2}>
        Khung sắt đầu cầu
      </Tag>
    </At>
    <At x={604} y={294}>
      <Tag size={22} color={C.goldSoft} rotate={2}>
        Bảng bê tông
      </Tag>
    </At>
    <At x={246} y={208}>
      <Stamp id="e2c-st" text="LỆCH TÊN!" size={34} rotate={-8} />
    </At>

    {/* L3: hero bridge — breaks all on the north half */}
    <At x={BR.x} y={BR.y}>
      <TruongTienBridge width={BR.w} id="e2c-br" paint="silver" balconies walkways highlightSpans={[4, 5, 6]} crackSpans={[{ span: 4 }, { span: 5 }, { span: 6 }]} />
    </At>
    <PanelSvg>
      {/* bracket over north half */}
      <path d={`M${g.spanL(4) + 4} ${g.archTop - 20} L${g.spanL(4) + 4} ${g.archTop - 40} L${g.spanR(6) - 4} ${g.archTop - 40} L${g.spanR(6) - 4} ${g.archTop - 20}`} fill="none" stroke={C.terracotta} strokeWidth="6" strokeLinejoin="round" />
      <line x1={(g.spanL(4) + g.spanR(6)) / 2} y1={g.archTop - 40} x2={(g.spanL(4) + g.spanR(6)) / 2} y2={g.archTop - 80} stroke={C.terracotta} strokeWidth="6" />
    </PanelSvg>
    <At x={g.spanL(4) - 30} y={g.archTop - 236} w={440}>
      <DossierCard w={420} attach={["pin"]} padding="8px 16px" shadow={C.terracotta}>
        <Field size={30} color={C.terracotta}>
          3 LẦN GÃY SẬP
        </Field>
        <Field size={26}>1904 · 1946 · 1968</Field>
        <Field size={22} color={C.indigoSoft}>
          đều ở nửa cầu phía bờ bắc
        </Field>
      </DossierCard>
    </At>
    <At x={g.spanL(1) - 8} y={g.water + 22}>
      <Tag size={20} rotate={-2}>BỜ NAM</Tag>
    </At>
    <At x={g.spanR(6) - 128} y={g.water + 22}>
      <Tag size={20} color={C.goldSoft} rotate={2}>BỜ BẮC</Tag>
    </At>
    <At x={g.spanL(1) + 90} y={g.water + 150}>
      <Tag size={22} color={C.silverLight} rotate={-1}>6 NHỊP · 12 VÀI</Tag>
    </At>

    {/* L5: mascot with silver paint brush, pointing at the boards */}
    <PanelSvg>
      <StormIcon x={690} y={336} s={0.8} />
      <PaintBrush x={186} y={556} s={0.8} rotate={-125} paint={C.silver} />
    </PanelSvg>
    <At x={80} y={340}>
      <Mascot pose="pointing" height={310} />
    </At>
    <At x={346} y={372}>
      <SpeechBubble w={290} tail="left" size={32}>
        Rứa tên nào mới <span style={{ color: C.terracotta }}>đúng</span> hè?
      </SpeechBubble>
    </At>
  </SceneLayout>
);
