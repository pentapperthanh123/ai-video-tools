import React from "react";
import {
  At,
  Backdrop,
  Beat,
  Blueprint,
  C,
  CitationBadge,
  CoinBag,
  DashedArrow,
  DossierCard,
  FONT_BODY,
  Hl,
  MascotAnchor,
  PanelSvg,
  Phone,
  Polaroid,
  SceneLayout,
  SpeechBubble,
  Stamp,
  Tag,
} from "../../../shared";
import { EiffelOfficeFacade } from "../art";
import { BEATS as B } from "../beats";

/**
 * VO 01:12–01:43 — bê bối Panama → 1893 Gustave Eiffel từ chức · Établissements Eiffel → SCLP (Levallois-Perret) ·
 * dự thầu nhưng rớt, thưởng 2.000 fr giữ bản vẽ · Cầu Mống Sài Gòn 1882 · TS. Trần Đình Hằng: bản vẽ trên mạng = bản trượt thầu.
 */
export const Ep01S03EiffelRotThau: React.FC = () => (
  <SceneLayout
    kicker="TẬP 01 · HỒI 3"
    badge="1893–1897"
    titleSize={86}
    title={
      <>
        CÒN HÃNG EIFFEL?
        <br />
        <Hl bg={C.terracotta} color={C.paper}>
          RỚT THẦU!
        </Hl>
      </>
    }
  >
    <Backdrop gid="e1s3" variant="day" horizon={1010} boat={{ x: 560, y: 1150, s: 0.75 }} />

    {/* L3: company facade 1893 — old sign crossed, SCLP flips in, top-hat silhouette leaves */}
    <Beat at={B.s03_facade} fx="rise">
      <PanelSvg>
        <EiffelOfficeFacade x={20} y={24} s={0.95} />
      </PanelSvg>
    </Beat>
    <Beat at={B.s03_resign} fx="left">
      <At x={30} y={370} rotate={-2}>
        <Tag size={22} color={C.goldSoft}>
          1893: Gustave Eiffel từ chức
        </Tag>
      </At>
    </Beat>

    {/* L4: Panama scandal card with archival portrait of Gustave Eiffel */}
    <Beat at={B.s03_panama} fx="right">
      <At x={476} y={20} rotate={1}>
        <CitationBadge
          id="b-s03-eiffel"
          entityId="gustave_eiffel"
          tabLabel="SAU VỤ PANAMA · 1893"
          width={412}
          highlightNote="Rời hội đồng, rút về nghiên cứu trên tháp Eiffel"
        />
      </At>
    </Beat>
    <Beat at={B.s03_sclp} fx="right">
    <At x={476} y={330} rotate={-1}>
      <DossierCard w={404} attach={["clip"]} padding="10px 14px" shadow={C.terracotta}>
        <div style={{ fontFamily: FONT_BODY, fontSize: 21, fontWeight: 900, color: C.ink }}>Établissements Eiffel</div>
        <div style={{ fontFamily: FONT_BODY, fontSize: 21, fontWeight: 900, color: C.terracotta }}>→ SCLP (Levallois-Perret)</div>
      </DossierCard>
    </At>
    </Beat>

    {/* L4: SCLP bid drawing — LOẠI + 2.000 fr */}
    <Beat at={B.s03_bid} fx="left">
      <PanelSvg>
        <Blueprint x={28} y={452} w={404} h={220} rotate={-2} title="SCLP · BẢN DỰ THẦU 1897" />
      </PanelSvg>
    </Beat>
    <Beat at={B.s03_coin} fx="drop">
      <PanelSvg>
        <CoinBag x={318} y={590} s={0.95} label="2.000 fr" />
      </PanelSvg>
      <At x={28} y={706} rotate={-1}>
        <Tag size={22}>TRƯỢT THẦU · thưởng 2.000 fr để giữ bản vẽ</Tag>
      </At>
    </Beat>
    <Beat at={B.s03_loai} fx="slam" origin={[150, 560]}>
      <At x={60} y={510}>
        <Stamp id="e1s3-loai" text="LOẠI" size={70} rotate={-12} />
      </At>
    </Beat>

    {/* L4: Cầu Mống 1882 — the real Eiffel link in Vietnam */}
    <Beat at={B.s03_mong} fx="right">
    <At x={476} y={440} rotate={1}>
      <DossierCard w={404} title="CẦU MỐNG · SÀI GÒN" tabColor={C.stampGreen} attach={["tape"]} padding="10px 14px" shadow={C.river}>
        <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
          <Polaroid w={172} h={102} src="assets/archive/cau_mong_saigon.jpg" caption="Cầu Mống" credit="dunhonvn · CC BY-SA 2.0" rotate={-2} />
          <div style={{ fontFamily: FONT_BODY, width: 162 }}>
            <div style={{ fontSize: 28, fontWeight: 900, color: C.indigo, lineHeight: 1 }}>1882</div>
            <div style={{ fontSize: 21, fontWeight: 800, color: C.ink, lineHeight: 1.15 }}>“cùng cha” với tháp Eiffel</div>
            <Beat inline at={B.s03_mong_ok} fx="slam">
              <div style={{ marginTop: 2, marginLeft: -4 }}>
                <Stamp id="e1s3-that" text="EIFFEL THẬT" color="green" size={18} rotate={-6} />
              </div>
            </Beat>
          </div>
        </div>
      </DossierCard>
    </At>
    </Beat>

    {/* L4: phone with viral drawing → flipped: HỒ SƠ RỚT THẦU */}
    <Beat at={B.s03_phone - 1.0} fx="rise">
    <PanelSvg>
      <Phone x={40} y={776} rotate={-6}>
        <rect x="18" y="34" width="84" height="70" fill="#3E6C8C" stroke={C.ink} strokeWidth="2.5" />
        <path d="M24 88 Q42 54 60 88 Q78 54 96 88" fill="none" stroke="#E7F2F8" strokeWidth="3" />
        {[0, 1, 2].map((i) => (
          <g key={i} transform={`translate(${26 + i * 28} 126)`}>
            <circle cx="10" cy="10" r="10" fill={C.terracottaSoft} stroke={C.ink} strokeWidth="2" />
            <path d="M5 12 L10 6 L15 12 M10 6 L10 16" stroke={C.ink} strokeWidth="2.2" fill="none" strokeLinecap="round" />
          </g>
        ))}
        <rect x="20" y="158" width="80" height="8" rx="4" fill={C.paperShade} />
        <rect x="20" y="174" width="56" height="8" rx="4" fill={C.paperShade} />
      </Phone>
    </PanelSvg>
    </Beat>
    {/* flip card on "…ai cũng tưởng là bản gốc 1897", verdict line on "thực ra lại chính là bản trượt thầu" */}
    <Beat at={B.s03_phone + 0.5} fx="left">
    <PanelSvg>
      <DashedArrow from={[176, 850]} to={[214, 850]} bend={0} color={C.terracotta} />
    </PanelSvg>
    <At x={210} y={774} rotate={1}>
      <CitationBadge
        id="b-s03-hang"
        entityId="tran_dinh_hang"
        tabLabel="LẬT MẶT SAU"
        tabColor={C.terracottaSoft}
        width={420}
        highlightNote="Bản vẽ trên mạng = HỒ SƠ RỚT THẦU"
        shadow={C.terracotta}
      />
    </At>
    </Beat>

    {/* L5: mascot */}
    <Beat at={B.s03_mascot} fx="rise">
      <MascotAnchor id="b-s03-mascot" anchorMode="bottom_bust" dockY={1280} x={738} pose="magnifying_glass" height={290} flip />
    </Beat>
    <Beat at={B.s03_flip - 0.6} fx="pop" origin={[730, 1080]}>
      <At x={498} y={1026}>
        <SpeechBubble w={224} tail="right" size={23}>
          Share nhầm bản rớt rồi nghen!
        </SpeechBubble>
      </At>
    </Beat>
  </SceneLayout>
);
