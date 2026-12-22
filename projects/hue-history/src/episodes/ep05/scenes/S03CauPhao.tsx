import React from "react";
import { At, Backdrop, Beat, C, DossierCard, FONT_BODY, Hl, MascotAnchor, PanelSvg, SceneLayout, SpeechBubble, Tag, TimelineStrip } from "../../../shared";
import { PhuXuanBridge, PontoonBridge } from "../../../legacy/tap3/art";
import { BEATS as B } from "../beats";

/** S3 (ep05-s03-cau-phao): Sau 1968 trước khi có cầu Phú Xuân 1970, từng có cây cầu phao tạm. */
export const Ep05S03CauPhao: React.FC = () => (
  <SceneLayout
    kicker="TẬP 05 · HỒI 2"
    badge="1968 → 1970"
    titleSize={84}
    title={
      <>
        TRƯỚC NĂM 1970:
        <br />
        <Hl>CẦU PHAO TẠM</Hl>
      </>
    }
  >
    <Backdrop gid="e05s3" variant="sepia" horizon={610} boat={{ x: 240, y: 1125, s: 1.15 }} clouds={[{ x: 46, y: 195, s: 0.88 }, { x: 410, y: 185, s: 0.82 }, { x: 740, y: 205, s: 0.88 }]} reflections={[{ x: 492, w: 940 }]} />

    <Beat at={B.s3_truoc} fx="drop">
      <At x={24} y={18}>
        <DossierCard w={866} attach={[]} padding="4px 14px 8px">
          <TimelineStrip
            w={816}
            size={26}
            active={[0, 1]}
            items={[
              { year: "1968", label: "Trường Tiền sập → dựng cầu phao tạm", at: B.s3_1968 },
              { year: "1970", label: "Khởi công cầu BTCT Phú Xuân", at: B.s3_truoc },
            ]}
          />
        </DossierCard>
      </At>
    </Beat>

    {/* Ghost silhouette of 1970 concrete bridge before construction */}
    <Beat at={B.s3_truoc} fx="fade">
      <PanelSvg>
        <g opacity="0.42">
          <PhuXuanBridge x={-12} y={320} w={1008} spans={8} lamps={false} />
        </g>
      </PanelSvg>
    </Beat>
    <Beat at={B.s3_phao} fx="rise">
      <PanelSvg>
        <PontoonBridge x={-12} y={596} w={1008} />
      </PanelSvg>
    </Beat>

    <Beat at={B.s3_1968} fx="right">
      <At x={480} y={168} rotate={1}>
        <Tag size={20} color={C.goldSoft}>
          Mạch giao thông tạm đôi bờ
        </Tag>
      </At>
    </Beat>

    <Beat at={B.s3_chua} fx="pop" origin={[320, 310]}>
      <At x={46} y={248} rotate={-1}>
        <Tag size={24} color={C.paperCard}>
          Trước 1970: chưa hề có cầu bê tông cốt thép Phú Xuân
        </Tag>
      </At>
    </Beat>

    <Beat at={B.s3_phao} fx="left">
      <At x={24} y={718} rotate={-1}>
        <DossierCard w={490} title="CẦU PHAO TẠM (SAU 1968)" tabColor={C.gold} attach={["tape"]} padding="10px 14px" shadow={C.indigo}>
          <div style={{ fontSize: 22, fontWeight: 900, color: C.ink, lineHeight: 1.3 }}>
            Bắc phao nổi qua sông Hương nối tạm hai bờ sau biến cố 1968 trước khi xây cầu mới.
          </div>
        </DossierCard>
      </At>
      <At x={24} y={966} rotate={0.5}>
        <Tag size={22} color={C.paperCard}>
          Đi tạm qua phao nối chờ khởi công 1970
        </Tag>
      </At>
      <At x={24} y={1040} rotate={-0.5}>
        <Tag size={20} color={C.goldSoft}>
          Nối tạm đôi bờ sông Hương
        </Tag>
      </At>
    </Beat>
    <Beat at={B.s3_truoc} fx="rise">
      <At x={534} y={718} rotate={1}>
        <DossierCard w={424} title="CẦU PHÚ XUÂN (1970)" tabColor={C.indigoSoft} attach={["pin"]} padding="10px 14px" shadow={C.indigo}>
          <div style={{ fontFamily: FONT_BODY, fontSize: 20, fontWeight: 900, color: C.ink, lineHeight: 1.28 }}>
            Sau 1968 đi bằng cầu phao tạm — đến 1970 mới khởi công cầu bê tông mới!
          </div>
        </DossierCard>
      </At>
    </Beat>

    <Beat at={B.s3_phao} fx="rise">
      <MascotAnchor id="e05s3-mascot" anchorMode="bottom_bust" dockY={1280} x={736} pose="pointing" height={300} flip />
    </Beat>
    <Beat at={B.s3_phao + 0.4} fx="pop" origin={[700, 1080]}>
      <At x={442} y={1028}>
        <SpeechBubble id="e05s3-bub" w={274} tail="right" size={24}>
          Trước đó đi bằng cầu phao nè!
        </SpeechBubble>
      </At>
    </Beat>
  </SceneLayout>
);
