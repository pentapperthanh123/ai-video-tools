import React from "react";
import { At, Backdrop, Beat, C, DossierCard, FONT_BODY, FONT_COMIC, Hl, MascotAnchor, PanelSvg, SceneLayout, SpeechBubble, Stamp, Tag } from "../../../shared";
import { HaKheHill, PhuocDuyenTower, PineTree, Plaque, TempleYard } from "../../../legacy/tap4/art";
import { BEATS as B } from "../beats";

/** S1 (ep09-s01-hook): Nhắc chùa Thiên Mụ nhiều người nhớ năm 1601 — có trước không & sao có tên Linh Mụ? */
export const Ep09S01Hook: React.FC = () => (
  <SceneLayout
    kicker="TẬP 09 · MỞ ĐẦU"
    badge="1601 · THIÊN MỤ / LINH MỤ"
    titleSize={82}
    title={
      <>
        CHÙA THIÊN MỤ:
        <br />
        <Hl>CÓ TRƯỚC 1601?</Hl>
      </>
    }
  >
    <Backdrop gid="e09s1" variant="sepia" horizon={760} boat={{ x: 205, y: 1125, s: 1.06 }} clouds={[{ x: 48, y: 260, s: 0.8 }, { x: 410, y: 250, s: 0.76 }, { x: 740, y: 260, s: 0.8 }]} reflections={[{ x: 492, w: 940 }]} />

    <Beat at={B.s1_tm} fx="left">
      <At x={24} y={24} rotate={-1.5}>
        <DossierCard w={430} title="CHÙA THIÊN MỤ" attach={["clip"]} padding="10px 16px">
          <div style={{ fontFamily: FONT_BODY, fontSize: 20, fontWeight: 800, color: C.indigoSoft }}>Nhiều người nhớ ngay mốc:</div>
          <Beat inline at={B.s1_1601} fx="pop">
            <div style={{ fontFamily: FONT_COMIC, fontSize: 42, fontWeight: 800, color: C.indigo }}>NĂM 1601?</div>
          </Beat>
        </DossierCard>
      </At>
      <At x={494} y={24} rotate={1.5}>
        <DossierCard w={460} title="HAI CÂU HỎI LỚN" tabColor={C.goldSoft} attach={["pin"]} padding="10px 16px" shadow={C.terracotta}>
          <div style={{ fontFamily: FONT_COMIC, fontSize: 30, fontWeight: 800, color: C.terracotta }}>1601 CÓ PHẢI ĐẦU TIÊN?</div>
          <div style={{ fontFamily: FONT_BODY, fontSize: 19, fontWeight: 800, color: C.ink }}>Và vì răng chùa còn mang tên “Linh Mụ”?</div>
        </DossierCard>
      </At>
    </Beat>

    <PanelSvg>
      <TempleYard gid="e09s1" y={730} h={100} />
      <PineTree x={80} y={736} s={1.06} />
      <PineTree x={290} y={736} s={0.86} />
      <PineTree x={896} y={736} s={1.06} dark />
      <HaKheHill x={480} y={750} s={1.65} roof={false} />
      <PhuocDuyenTower x={710} y={740} s={0.78} gid="e09s1-pd" lock={false} />
    </PanelSvg>

    <Beat at={B.s1_linh} fx="right">
      <PanelSvg>
        <Plaque x={42} y={260} w={290} word1="LINH" word2="MỤ?" size={32} color={C.terracotta} />
      </PanelSvg>
      <At x={48} y={346} rotate={-1}>
        <Tag size={22} color={C.goldSoft}>
          Răng chùa còn tên “Linh Mụ”?
        </Tag>
      </At>
    </Beat>

    <Beat at={B.s1_q} fx="slam" origin={[230, 560]}>
      <At x={48} y={480}>
        <Stamp id="e09s1-q" text="CÓ TRƯỚC 1601?" color="red" size={34} rotate={-8} />
      </At>
      <At x={46} y={596} rotate={-1}>
        <Tag size={21} color={C.paperCard}>
          Nhiều mốc sử cần đối chiếu
        </Tag>
      </At>
      <At x={46} y={662} rotate={1}>
        <Tag size={20} color={C.goldSoft}>
          Đồi Hà Khê · Sông Hương
        </Tag>
      </At>
      <At x={490} y={326} rotate={-1}>
        <Tag size={20} color={C.paperCard}>
          Chùa cổ danh tiếng xứ Huế
        </Tag>
      </At>
      <At x={426} y={420} rotate={0.5}>
        <Tag size={20} color={C.goldSoft}>
          Hai tên Thiên Mụ &amp; Linh Mụ
        </Tag>
      </At>
      <At x={580} y={832} rotate={1}>
        <Tag size={20} color={C.goldSoft}>
          Truyền miệng mốc 1601
        </Tag>
      </At>
      <At x={24} y={886} rotate={-1}>
        <Tag size={21} color={C.paperCard}>
          Soi sử liệu trước mốc 1601!
        </Tag>
      </At>
      <At x={24} y={954} rotate={0.5}>
        <Tag size={20} color={C.goldSoft}>
          Chứng tích Ô châu cận lục 1555
        </Tag>
      </At>
    </Beat>

    <Beat at={B.s1_linh} fx="rise">
      <MascotAnchor id="e09s1-mascot" anchorMode="bottom_bust" dockY={1280} x={736} pose="shrug_question" height={300} flip />
    </Beat>
    <Beat at={B.s1_linh} fx="pop" origin={[700, 1080]}>
      <At x={450} y={1026}>
        <SpeechBubble id="e09s1-bub" w={266} tail="right" size={24}>
          Thiệt là 1601 mới có?
        </SpeechBubble>
      </At>
    </Beat>
  </SceneLayout>
);
