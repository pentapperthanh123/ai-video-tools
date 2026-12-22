import React from "react";
import { At, Backdrop, Beat, C, CitationBadge, DossierCard, FONT_BODY, FONT_COMIC, Hl, MascotAnchor, PanelSvg, SceneLayout, SpeechBubble, Stamp, Tag } from "../../../shared";
import { LegendPanel } from "../../../legacy/tap4/art";
import { BEATS as B } from "../beats";

/** S2 (ep12-s02-tin-don): Theo NNC. Hồ Vĩnh, chỉ là tin đồn dân gian truyền miệng rồi tưởng thiệt. */
export const Ep12S02TinDon: React.FC = () => (
  <SceneLayout
    kicker="TẬP 12 · HỒI 1"
    badge="KIỂM CHỨNG DÂN GIAN"
    titleSize={82}
    title={
      <>
        CHỈ LÀ <Hl>TIN ĐỒN</Hl>
        <br />
        TRUYỀN MIỆNG THÔI!
      </>
    }
  >
    <Backdrop gid="e12s2" variant="sepia" horizon={760} boat={{ x: 205, y: 1125, s: 1.06 }} clouds={[{ x: 46, y: 245, s: 0.8 }, { x: 410, y: 240, s: 0.76 }, { x: 740, y: 245, s: 0.8 }]} reflections={[{ x: 492, w: 940 }]} />

    <Beat at={B.s2_nnc} fx="left">
      <At x={24} y={24} rotate={-1}>
        <CitationBadge
          id="e12s2-hv"
          entityId="ho_vinh"
          width={450}
          tabLabel="NHÀ NGHIÊN CỨU"
          tabColor={C.goldSoft}
          attach={["clip"]}
          shadow={C.indigo}
        />
      </At>
    </Beat>

    <Beat at={B.s2_curse} fx="right">
      <At x={508} y={24} rotate={1}>
        <DossierCard w={450} title="KẾT LUẬN TƯ LIỆU" tabColor={C.terracottaSoft} attach={["pin"]} padding="12px 16px" shadow={C.terracotta}>
          <div style={{ fontFamily: FONT_COMIC, fontSize: 32, fontWeight: 800, color: C.terracotta }}>KHÔNG PHẢI SỰ THẬT!</div>
          <Beat inline at={B.s2_folk} fx="fade">
            <div style={{ fontFamily: FONT_BODY, fontSize: 21, fontWeight: 900, color: C.ink, marginTop: 4 }}>
              Chỉ là lời đồn dân gian truyền miệng rồi tưởng thiệt
            </div>
          </Beat>
        </DossierCard>
      </At>
    </Beat>

    <Beat at={B.s2_rumor} fx="fade">
      <PanelSvg>
        <LegendPanel x={48} y={310} w={888} h={430} gid="e12s2-lp" />
      </PanelSvg>
      <At x={70} y={326} rotate={-1}>
        <Tag size={20} color={C.paperCard}>
          Truyền miệng dân gian bên bờ sông Hương
        </Tag>
      </At>
      <At x={70} y={666} rotate={0.5}>
        <Tag size={20} color={C.goldSoft}>
          Câu chuyện truyền tai bên đồi Hà Khê
        </Tag>
      </At>
      <At x={70} y={412} rotate={-0.5}>
        <Tag size={20} color={C.paperCard}>
          “Nghe nói đôi lứa lên chùa dễ chia tay...”
        </Tag>
      </At>
    </Beat>

    <Beat at={B.s2_p1} fx="pop" origin={[240, 780]}>
      <At x={24} y={760} rotate={-1}>
        <Tag size={20} color={C.paperCard}>
          Người này kể người kia...
        </Tag>
      </At>
    </Beat>
    <Beat at={B.s2_p2} fx="pop" origin={[240, 850]}>
      <At x={24} y={830} rotate={0.5}>
        <Tag size={20} color={C.goldSoft}>
          ...nghe riết thành “lời nguyền”!
        </Tag>
      </At>
    </Beat>

    <Beat at={B.s2_believe} fx="slam" origin={[680, 620]}>
      <At x={540} y={560}>
        <Stamp id="e12s2-st" text="TIN ĐỒN DÂN GIAN" color="red" size={30} rotate={-8} />
      </At>
      <At x={24} y={900} rotate={-0.5}>
        <Tag size={20} color={C.paperCard}>
          Không có sử sách nào ghi lại
        </Tag>
      </At>
      <At x={24} y={968} rotate={0.5}>
        <Tag size={20} color={C.goldSoft}>
          Chỉ là tin đồn truyền miệng
        </Tag>
      </At>
      <At x={520} y={760} rotate={1}>
        <DossierCard w={432} title="XÁC MINH TƯ LIỆU HUẾ" tabColor={C.goldSoft} attach={["pin"]} padding="10px 14px" shadow={C.indigo}>
          <div style={{ fontFamily: FONT_BODY, fontSize: 19, fontWeight: 900, color: C.ink }}>
            Không có ghi chép chính sử — chỉ là tin đồn truyền tai nhau qua nhiều đời!
          </div>
        </DossierCard>
      </At>
      <At x={520} y={914} rotate={-0.5}>
        <Tag size={20} color={C.goldSoft}>
          Không có trong sử liệu triều Nguyễn
        </Tag>
      </At>
    </Beat>

    <Beat at={B.s2_nnc} fx="rise">
      <MascotAnchor id="e12s2-mascot" anchorMode="bottom_bust" dockY={1280} x={736} pose="reading_archive" height={300} flip />
    </Beat>
    <Beat at={B.s2_believe} fx="pop" origin={[700, 1080]}>
      <At x={442} y={1028}>
        <SpeechBubble id="e12s2-bub" w={274} tail="right" size={24}>
          Nghe riết hóa tin thiệt đó!
        </SpeechBubble>
      </At>
    </Beat>
  </SceneLayout>
);
