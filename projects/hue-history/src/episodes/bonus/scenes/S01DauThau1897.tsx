import React from "react";
import {
  ArchiveFolder,
  At,
  Backdrop,
  Beat,
  Blueprint,
  C,
  CitationBadge,
  DashedArrow,
  DossierCard,
  FONT_BODY,
  Hl,
  HuongRiverMap,
  MascotAnchor,
  PanelSvg,
  SceneLayout,
  Scroll,
  SpeechBubble,
  Tag,
} from "../../../shared";
import { BEATS as B } from "../beats";

/** VO 00:13–00:40 — chỉ dụ 9/1896, dự tính 190.000đ, Paul Doumer 3/1897, họp xét 5 hồ sơ 15/10/1897 (Nguyễn Thân). */
const BIDS: ReadonlyArray<[string, string]> = [
  ["01", "Schneider & Letellier"],
  ["02", "SCLP (Levallois-Perret)"],
  ["03", "Daydé et Pillé"],
  ["04", "Ponts et Travaux en fer"],
  ["05", "[CẦN XÁC MINH tên]"],
];

export const Ep01S01DauThau1897: React.FC = () => (
  <SceneLayout
    kicker="TẬP 01 · HỒI 1"
    badge="1896–1897"
    titleSize={84}
    title={
      <>
        CHỈ DỤ 1896 &
        <br />
        <Hl>5 HỒ SƠ</Hl> DỰ THẦU
      </>
    }
  >
    <Backdrop gid="e1s1" variant="sepia" horizon={1000} boat={{ x: 520, y: 1160, s: 0.75 }} />

    {/* 1) edict scroll unrolls on "tháng 9 âm lịch năm 1896… vua Thành Thái" */}
    <Beat at={B.s01_edict} fx="wipe" box={[452, 30, 440, 310]} wipeSec={0.7}>
      <PanelSvg>
        <Scroll x={452} y={34} w={440} h={300} />
      </PanelSvg>
      <At x={492} y={56} w={360}>
        <div style={{ fontFamily: FONT_BODY }}>
          <div style={{ fontSize: 22, fontWeight: 900, color: C.terracotta }}>9/1896 (BÍNH THÂN)</div>
          <div style={{ fontSize: 28, fontWeight: 900, color: C.indigo, lineHeight: 1.1 }}>Chỉ dụ vua Thành Thái</div>
          <Beat inline at={B.s01_quote} fx="fade">
            <div style={{ fontSize: 24, fontWeight: 700, fontStyle: "italic", color: C.ink, marginTop: 10, lineHeight: 1.25 }}>
              “Chính trị nhân đức không gì quan trọng bằng gia ơn cho dân.”
            </div>
          </Beat>
          <Beat inline at={B.s01_map} fx="fade">
            <div style={{ fontSize: 23, fontWeight: 800, color: C.indigo, marginTop: 10 }}>→ xây cầu sắt thay bến đò Trường Tiền</div>
          </Beat>
        </div>
      </At>
    </Beat>

    {/* 2) map zooms to the ferry landing on "thay bến đò Trường Tiền" */}
    <Beat at={B.s01_map} fx="pop" origin={[228, 170]}>
      <At x={28} y={30} rotate={-2}>
        <DossierCard w={400} title="BẢN ĐỒ SÔNG HƯƠNG" attach={["tapeCorners"]} padding="8px">
          <div style={{ borderRadius: 8, overflow: "hidden", border: `3px solid ${C.ink}` }}>
            <HuongRiverMap width={376} height={250} id="e1s1-map" view={[150, 420, 360, 240]} bridges={[]} labels={["benTruongTien"]} showBanks={false} />
          </div>
        </DossierCard>
      </At>
    </Beat>

    {/* 3) first budget */}
    <Beat at={B.s01_budget} fx="rise">
      <At x={466} y={350} rotate={-1}>
        <Tag size={22}>Dự tính đầu: 5 thước 2 tấc · 190.000đ</Tag>
      </At>
    </Beat>

    {/* 4) Paul Doumer 3/1897 → wider bridge */}
    <Beat at={B.s01_doumer} fx="right">
      <At x={446} y={406} rotate={1}>
        <CitationBadge
          id="b-s01-doumer"
          entityId="paul_doumer"
          tabLabel="3/1897 · MỞ RỘNG CẦU"
          tabColor={C.terracottaSoft}
          width={430}
          shadow={C.terracotta}
          highlightNote="Mở đấu thầu quốc tế giữa các hãng Pháp"
        />
      </At>
    </Beat>
    <Beat at={B.s01_doumer + 0.4} fx="left">
      <PanelSvg>
        <Blueprint x={36} y={420} w={380} h={190} title="3/1897 · BẢN THIẾT KẾ" />
      </PanelSvg>
    </Beat>
    <Beat at={B.s01_widen} fx="pop" origin={[226, 560]}>
      <PanelSvg>
        <DashedArrow from={[80, 560]} to={[36, 560]} bend={0} color={C.gold} dash="6 6" />
        <DashedArrow from={[370, 560]} to={[414, 560]} bend={0} color={C.gold} dash="6 6" />
      </PanelSvg>
    </Beat>

    {/* 5) 15/10/1897 meeting: table, vice-chair, then the 5 bid folders drop one by one */}
    <Beat at={B.s01_meeting} fx="left">
      <At x={20} y={640}>
        <Tag size={24} color={C.goldSoft}>15/10/1897 · HỌP XÉT 5 HỒ SƠ</Tag>
      </At>
      <PanelSvg>
        <rect x="16" y="800" width="860" height="56" rx="8" fill="#8A6A45" stroke={C.ink} strokeWidth="5" />
        <rect x="16" y="800" width="860" height="14" fill="#A88457" stroke={C.ink} strokeWidth="3" />
        <rect x="60" y="856" width="18" height="120" fill="#6B4A36" stroke={C.ink} strokeWidth="4" />
        <rect x="814" y="856" width="18" height="120" fill="#6B4A36" stroke={C.ink} strokeWidth="4" />
      </PanelSvg>
    </Beat>
    <Beat at={B.s01_nguyenthan} fx="rise">
      <At x={36} y={892}>
        <Tag size={22}>Phó chủ tịch: Nguyễn Thân</Tag>
      </At>
    </Beat>
    {BIDS.map(([n, name], i) => (
      <Beat key={n} at={B.s01_folders - 1.0 + i * 0.32} fx="drop">
        <PanelSvg>
          <ArchiveFolder x={30 + i * 168} y={712} s={0.74} n={n} rotate={i % 2 ? 3 : -3} color={i === 0 ? "#B9CDB4" : "#B9B4A8"} />
        </PanelSvg>
        <At x={22 + i * 168} y={818} w={152}>
          <div style={{ fontFamily: FONT_BODY, fontSize: 17, fontWeight: 800, color: i === 4 ? C.goldSoft : C.paper, textAlign: "center", lineHeight: 1.1 }}>{name}</div>
        </At>
      </Beat>
    ))}

    {/* 6) mascot: "cú lật đầu tiên" */}
    <Beat at={B.s01_mascot - 0.4} fx="rise">
      <MascotAnchor id="b-s01-mascot" anchorMode="bottom_bust" dockY={1280} x={724} pose="reading_archive" height={280} folderLabel="1897" />
    </Beat>
    <Beat at={B.s01_mascot} fx="pop" origin={[700, 1080]}>
      <At x={440} y={1020}>
        <SpeechBubble w={260} tail="right" size={28}>
          Cú lật đầu tiên nè!
        </SpeechBubble>
      </At>
    </Beat>
  </SceneLayout>
);
