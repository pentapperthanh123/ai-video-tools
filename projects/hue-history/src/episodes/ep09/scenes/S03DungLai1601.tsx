import React from "react";
import { At, Backdrop, Beat, C, DossierCard, FONT_BODY, FONT_COMIC, Hl, MascotAnchor, PanelSvg, SceneLayout, SpeechBubble, Stamp, Tag } from "../../../shared";
import { HaKheHill, LegendOldLady, LordFigure, PineTree, TempleYard } from "../../../legacy/tap4/art";
import { BEATS as B } from "../beats";

/** S3 (ep09-s03-dung-lai-1601): Năm 1601 là lần dựng lại chùa, gắn với chúa Nguyễn Hoàng & truyền thuyết bà lão. */
export const Ep09S03DungLai1601: React.FC = () => (
  <SceneLayout
    kicker="TẬP 09 · HỒI 2"
    badge="MỐC 1601"
    titleSize={82}
    title={
      <>
        NĂM 1601 LÀ
        <br />
        <Hl>LẦN DỰNG LẠI CHÙA!</Hl>
      </>
    }
  >
    <Backdrop gid="e09s3" variant="sepia" horizon={760} boat={{ x: 205, y: 1125, s: 1.06 }} clouds={[{ x: 48, y: 310, s: 0.78 }, { x: 410, y: 300, s: 0.74 }, { x: 740, y: 310, s: 0.78 }]} reflections={[{ x: 492, w: 940 }]} />

    <Beat at={B.s3_1601} fx="left">
      <At x={24} y={24} rotate={-1.5}>
        <DossierCard w={430} title="NĂM 1601 (TÂN SỬU)" attach={["clip"]} padding="12px 16px">
          <div style={{ fontFamily: FONT_COMIC, fontSize: 34, fontWeight: 800, color: C.stampGreen }}>LẦN DỰNG LẠI CHÙA</div>
          <Beat inline at={B.s3_not} fx="pop">
            <div style={{ fontFamily: FONT_BODY, fontSize: 21, fontWeight: 800, color: C.terracotta, marginTop: 4, textDecoration: "line-through" }}>
              Không phải năm khai sinh
            </div>
          </Beat>
        </DossierCard>
      </At>
    </Beat>

    <Beat at={B.s3_lord} fx="right">
      <At x={492} y={24} rotate={1.5}>
        <DossierCard w={392} title="GẮN VỚI CHÚA TIÊN" tabColor={C.goldSoft} attach={["pin"]} padding="12px 16px" shadow={C.indigo}>
          <div style={{ fontFamily: FONT_COMIC, fontSize: 32, fontWeight: 800, color: C.indigo }}>NGUYỄN HOÀNG</div>
          <div style={{ fontFamily: FONT_BODY, fontSize: 19, fontWeight: 700, color: C.ink }}>Cùng truyền thuyết bà lão áo đỏ quần xanh trên đồi Hà Khê</div>
        </DossierCard>
      </At>
    </Beat>

    <PanelSvg>
      <TempleYard gid="e09s3" y={730} h={100} />
      <PineTree x={78} y={736} s={1.08} />
      <PineTree x={210} y={736} s={0.88} />
      <PineTree x={795} y={736} s={0.92} />
      <PineTree x={900} y={736} s={1.06} dark />
      <HaKheHill x={492} y={750} s={1.8} roof />
      <LordFigure x={330} y={746} s={1.2} />
      <LegendOldLady x={660} y={670} s={1.05} />
    </PanelSvg>

    <Beat at={B.s3_lord} fx="pop" origin={[660, 440]}>
      <At x={42} y={392} rotate={-0.5}>
        <Tag size={20} color={C.paperCard}>
          Đồi Hà Khê · Bờ bắc sông Hương
        </Tag>
      </At>
      <At x={480} y={376} rotate={1.5}>
        <Tag size={21} color={C.paperCard}>
          Truyền thuyết bà lão áo đỏ quần xanh
        </Tag>
      </At>
      <At x={440} y={248} rotate={-0.5}>
        <Tag size={20} color={C.goldSoft}>
          Đợt trùng tu quy mô lớn năm 1601
        </Tag>
      </At>
    </Beat>

    <Beat at={B.s3_not} fx="slam" origin={[210, 320]}>
      <At x={46} y={270}>
        <Stamp id="e09s3-dl" text="DỰNG LẠI 1601" color="green" size={34} rotate={-6} />
      </At>
      <At x={580} y={832} rotate={1}>
        <Tag size={20} color={C.goldSoft}>
          Tương truyền bà lão áo đỏ
        </Tag>
      </At>
      <At x={580} y={902} rotate={-0.5}>
        <Tag size={20} color={C.paperCard}>
          Không phải năm khai sinh
        </Tag>
      </At>
      <At x={24} y={886} rotate={-1}>
        <Tag size={21} color={C.goldSoft}>
          Nguyễn Hoàng mở rộng quy mô chùa!
        </Tag>
      </At>
      <At x={24} y={954} rotate={0.5}>
        <Tag size={20} color={C.paperCard}>
          Tên Thiên Mụ gắn với truyền thuyết từ 1601
        </Tag>
      </At>
    </Beat>

    <Beat at={B.s3_lord} fx="rise">
      <MascotAnchor id="e09s3-mascot" anchorMode="bottom_bust" dockY={1280} x={736} pose="pointing" height={300} flip />
    </Beat>
    <Beat at={B.s3_lord} fx="pop" origin={[700, 1080]}>
      <At x={450} y={1026}>
        <SpeechBubble id="e09s3-bub" w={266} tail="right" size={24}>
          1601 là đợt dựng lại quy mô lớn!
        </SpeechBubble>
      </At>
    </Beat>
  </SceneLayout>
);
