import React from "react";
import {
  At,
  Backdrop,
  C,
  DashedArrow,
  DossierCard,
  FONT_BODY,
  Field,
  Hl,
  Mascot,
  OpenBook,
  PanelSvg,
  SceneLayout,
  SpeechBubble,
  Stamp,
  Tag,
  TimelineStrip,
} from "../../../shared";
import { HaKheHill, LegendOldLady, LordFigure, Plaque } from "../art";

/**
 * VO 00:16–01:02 — 1555 Ô châu cận lục (đã có chùa trên đồi Hà Khê) · 1558 Nguyễn Hoàng vào Thuận Hóa ·
 * 1601 chúa Tiên dựng chùa (cách trung tâm ~5 km) · truyền thuyết bà lão áo đỏ quần xanh ·
 * 1695–1696 Hải ngoại kỷ sự (Thích Đại Sán) · 1862 Tự Đức đổi LINH MỤ · 1869 khôi phục.
 */
const Note: React.FC<{ readonly year: string; readonly children: React.ReactNode; readonly color?: string }> = ({ year, children, color = C.terracotta }) => (
  <div style={{ fontFamily: FONT_BODY, lineHeight: 1.15 }}>
    <span style={{ fontSize: 26, fontWeight: 900, color }}>{year}</span>{" "}
    <span style={{ fontSize: 21, fontWeight: 800, color: C.ink }}>{children}</span>
  </div>
);

export const Ep04S01LopTenGoi: React.FC = () => (
  <SceneLayout
    kicker="TẬP 04 · HỒI 1"
    badge="1555 → 1869"
    titleSize={84}
    title={
      <>
        LỚP 1: TÊN GỌI
        <br />& <Hl>MỐC 1601</Hl>
      </>
    }
  >
    <Backdrop gid="e4s1" variant="sepia" horizon={968} boat={{ x: 600, y: 1170, s: 0.7 }} clouds={[{ x: 400, y: 330, s: 0.55 }]} />

    {/* --- ROW A: 1555 · 1601 · legend --- */}
    <At x={18} y={18} rotate={-1}>
      <DossierCard w={318} attach={["tape"]} padding="10px 14px">
        <Note year="1555">
          <i>Ô châu cận lục</i> (Dương Văn An): đồi Hà Khê <b style={{ color: C.terracotta }}>đã có chùa</b>
        </Note>
      </DossierCard>
    </At>
    <PanelSvg>
      <HaKheHill x={176} y={352} s={0.92} />
      <OpenBook x={24} y={262} s={0.82} rotate={-6} />
      <DashedArrow from={[120, 270]} to={[168, 236]} bend={-14} color={C.terracotta} />
      <DashedArrow from={[90, 118]} to={[70, 262]} bend={14} color={C.terracotta} />
    </PanelSvg>

    <At x={352} y={18} rotate={1}>
      <DossierCard w={300} attach={["pin"]} padding="10px 14px">
        <Note year="1601">
          (Tân Sửu) chúa Tiên <b>Nguyễn Hoàng</b> dựng chùa
        </Note>
      </DossierCard>
    </At>
    <PanelSvg>
      <LordFigure x={422} y={384} s={0.9} />
      <LegendOldLady x={574} y={330} s={0.78} />
    </PanelSvg>
    <At x={500} y={334} rotate={-4}>
      <Stamp id="e4s1-lg" text="TRUYỀN THUYẾT" size={26} rotate={-4} />
    </At>
    <At x={548} y={150} rotate={2}>
      <Tag size={17} color={C.paperCard}>bà lão áo đỏ quần xanh</Tag>
    </At>

    <At x={672} y={20} rotate={2}>
      <DossierCard w={208} title="ĐỒI HÀ KHÊ" tabColor={C.goldSoft} attach={[]} padding="8px 12px">
        <Field size={21}>~5 km</Field>
        <Field size={16} color={C.indigoSoft}>
          từ trung tâm Huế
        </Field>
      </DossierCard>
    </At>
    <At x={676} y={210} rotate={-1}>
      <DossierCard w={200} attach={[]} padding="8px 12px" shadow={C.silverDark}>
        <Note year="1558" color={C.indigo}>
          Nguyễn Hoàng vào Thuận Hóa
        </Note>
      </DossierCard>
    </At>

    {/* --- TIMELINE --- */}
    <At x={20} y={412} w={860} h={100}>
      <div style={{ position: "absolute", inset: 0, background: C.paperCard, border: `4px solid ${C.ink}`, borderRadius: 14, boxShadow: `6px 6px 0 ${C.indigo}` }} />
      <div style={{ position: "absolute", left: 10, top: 2 }}>
        <TimelineStrip
          w={840}
          size={26}
          active={[0, 2, 4]}
          items={[
            { year: "1555", label: "đã có chùa" },
            { year: "1558", label: "vào Thuận Hóa" },
            { year: "1601", label: "dựng chùa" },
            { year: "1695–96", label: "chép tích" },
            { year: "1862", label: "→ Linh Mụ" },
            { year: "1869", label: "khôi phục" },
          ]}
        />
      </div>
    </At>

    {/* --- ROW B: 1695–1696 book · 1862/1869 plaques --- */}
    <At x={18} y={540} rotate={-1}>
      <DossierCard w={420} title="1695–1696" attach={["clip"]} padding="10px 14px" shadow={C.terracotta}>
        <div style={{ fontFamily: FONT_BODY, fontSize: 22, fontWeight: 800, lineHeight: 1.18 }}>
          <i>Hải ngoại kỷ sự</i> – thiền sư <b>Thích Đại Sán</b> chép truyền thuyết bà lão
        </div>
        <div style={{ fontFamily: FONT_BODY, fontSize: 21, fontWeight: 900, color: C.terracotta, marginTop: 4 }}>→ gần cả thế kỷ sau 1601!</div>
      </DossierCard>
    </At>
    <PanelSvg>
      <OpenBook x={70} y={736} s={1.15} rotate={-3} />
      <DashedArrow from={[640, 388]} to={[556, 428]} bend={-10} color={C.indigo} dash="8 7" />
      <DashedArrow from={[520, 514]} to={[436, 590]} bend={-16} color={C.indigo} dash="8 7" />
      <DashedArrow from={[200, 720]} to={[190, 760]} bend={0} color={C.terracotta} />
    </PanelSvg>

    <PanelSvg>
      <Plaque x={500} y={604} w={330} word1="THIÊN" word2="MỤ" strike="LINH" />
      <Plaque x={474} y={800} w={196} word1="THIÊN" word2="MỤ" color={C.terracotta} size={25} />
      <Plaque x={680} y={800} w={196} word1="LINH" word2="MỤ" size={25} />
    </PanelSvg>
    <At x={470} y={692} w={400}>
      <div style={{ fontFamily: FONT_BODY, fontSize: 20, fontWeight: 800, lineHeight: 1.18, background: C.paperCard, border: `3px solid ${C.ink}`, borderRadius: 10, padding: "6px 10px" }}>
        <b style={{ color: C.terracotta }}>1862</b> vua Tự Đức kiêng chữ “Thiên” (Trời) → đổi <b>LINH MỤ</b>
      </div>
    </At>
    <At x={474} y={884} w={400}>
      <Tag size={19} color={C.goldSoft}>1869: khôi phục · 2 tên song hành</Tag>
    </At>

    {/* mascot */}
    <At x={300} y={760}>
      <Mascot pose="reading_archive" height={220} folderLabel="1555" />
    </At>
    <At x={44} y={900}>
      <SpeechBubble w={250} tail="right" size={24}>
        Lật sách ra mới hay nè!
      </SpeechBubble>
    </At>
  </SceneLayout>
);
