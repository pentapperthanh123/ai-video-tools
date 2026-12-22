import React from "react";
import {
  At,
  Backdrop,
  Beat,
  BrowserCard,
  C,
  DossierCard,
  EiffelTower,
  FONT_BODY,
  Field,
  Hl,
  MascotAnchor,
  NewsClipping,
  OpenBook,
  PanelSvg,
  SceneLayout,
  SpeechBubble,
  Stamp,
  TruongTienBridge,
} from "../../../shared";
import { SwipedEquals } from "../art";
import { BEATS as B } from "../beats";

/** VO 00:00–00:13 — báo lớn, sách từ điển, Wikipedia (2026) vẫn ghi "hãng Eiffel" → TRẬT LẤT! */
const Quote: React.FC<{ readonly src: string }> = ({ src }) => (
  <div style={{ fontFamily: FONT_BODY, lineHeight: 1.15 }}>
    <div style={{ fontSize: 17, fontWeight: 800, color: C.indigoSoft, marginBottom: 4 }}>{src}</div>
    <span style={{ fontSize: 25, fontWeight: 800, color: C.ink, background: "#F6D56E", padding: "0 6px", boxDecorationBreak: "clone" }}>
      “…do hãng Eiffel thi công…”
    </span>
  </div>
);

export const Ep01S00Hook: React.FC = () => (
  <SceneLayout
    kicker="TẬP 01 · MỞ ĐẦU"
    badge="ĐÍNH CHÍNH 2026"
    titleSize={88}
    title={
      <>
        2026: VẪN GHI
        <br />
        <Hl>“HÃNG EIFFEL”?</Hl>
      </>
    }
  >
    <Backdrop gid="e1s0" horizon={930} reflections={[{ x: 480, w: 700 }]} boat={{ x: 700, y: 1130, s: 0.8 }} />
    <At x={0} y={755}>
      <TruongTienBridge width={984} id="e1s0-br" paint="silver" />
    </At>

    {/* L4: three sources appear as the VO names them: báo lớn → từ điển → Wikipedia, then the quote is highlighted on all three */}
    <Beat at={B.s00_news} fx="left">
      <PanelSvg>
        <NewsClipping x={34} y={40} w={420} h={250} masthead="BÁO LỚN · 2026" rotate={-4} />
      </PanelSvg>
    </Beat>
    <Beat at={B.s00_wiki} fx="right">
      <PanelSvg>
        <BrowserCard x={500} y={36} w={420} h={240} url="vi.wikipedia.org/…" rotate={3} />
      </PanelSvg>
    </Beat>
    <Beat at={B.s00_dict} fx="rise">
      <PanelSvg>
        <OpenBook x={290} y={300} s={1.55} title="TỪ ĐIỂN" rotate={-2} />
      </PanelSvg>
    </Beat>
    <Beat at={B.s00_quote} fx="wipe" box={[40, 120, 880, 330]} wipeSec={0.8}>
      <At x={60} y={150} rotate={-4} w={370}>
        <Quote src="Báo điện tử, 28/5/2026" />
      </At>
      <At x={530} y={130} rotate={3} w={370}>
        <Quote src="Wikipedia tiếng Việt" />
      </At>
      <At x={318} y={378} rotate={-2} w={290}>
        <Quote src="Từ điển nhà Nguyễn" />
      </At>
    </Beat>

    {/* claim card: Eiffel = Trường Tiền ("Thật sự… có phải vậy không?") */}
    <Beat at={B.s00_claim} fx="pop" origin={[310, 660]}>
      <At x={30} y={540} w={560} h={240}>
        <div style={{ position: "absolute", inset: 0, background: C.paperCard, border: `5px solid ${C.ink}`, borderRadius: 18, boxShadow: `8px 8px 0 ${C.indigo}` }} />
        <div style={{ position: "absolute", left: 24, top: 8 }}>
          <EiffelTower height={224} id="e1s0-eif" />
        </div>
        <svg width="560" height="240" style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
          <SwipedEquals x={150} y={40} />
        </svg>
        <div style={{ position: "absolute", left: 300, top: 40 }}>
          <TruongTienBridge width={240} id="e1s0-mini" paint="silver" balconies={false} />
        </div>
      </At>
    </Beat>

    {/* L5: mascot pulls the French dossier ("Mở hồ sơ lưu trữ Pháp ra…") */}
    <Beat at={B.s00_mascot} fx="right">
      <At x={636} y={506} rotate={4}>
        <DossierCard w={250} title="HỒ SƠ PHÁP" tabColor={C.silver} attach={["tape"]} padding="10px 14px">
          <Field size={24}>Lưu trữ 1897</Field>
        </DossierCard>
      </At>
      <MascotAnchor id="b-s00-mascot" anchorMode="bottom_bust" dockY={1280} x={736} pose="pointing" height={280} flip />
    </Beat>
    <Beat at={B.s00_mascot + 0.3} fx="pop" origin={[730, 1080]}>
      <At x={498} y={1028}>
        <SpeechBubble w={228} tail="right" size={24}>
          Mở hồ sơ Pháp ra coi nè!
        </SpeechBubble>
      </At>
    </Beat>

    {/* hero hit: TRẬT LẤT! slams exactly on the word */}
    <Beat at={B.s00_stamp} fx="slam" origin={[290, 740]}>
      <At x={60} y={676}>
        <Stamp id="e1s0-st" text="TRẬT LẤT!" size={84} rotate={-8} />
      </At>
    </Beat>
  </SceneLayout>
);
