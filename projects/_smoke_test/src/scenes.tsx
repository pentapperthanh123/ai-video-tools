import React from "react";
import type { EntityRecord } from "@core/contracts/entity";
import { getProfile } from "@core/engine/profiles";
import { loadThemeFonts } from "@core/fonts";
import { SceneLayoutShell } from "@core/layout/SceneLayoutShell";
import { CitationBadge, ComicCard, DistressedStamp, GroundedActor, PaperTexture, SkyBand, SpanConnector, TimelineStrip } from "@packs/comic-explainer";
import { EDITORIAL_LIGHT as T } from "@themes/editorial-light";
import project from "../project.config.json";
import entities from "../data/entities.json";
import beatsJson from "../episodes/smoke01/beats.json";

export const PROFILE = getProfile(project.default_profile);
export const FONTS = loadThemeFonts(T.typography); // module scope: fonts load once, before any frame
const BEATS: Record<string, number> = Object.fromEntries(beatsJson.map((b) => [b.key, b.t]));
const ENTITY = entities.entities.demo_editor as EntityRecord;

/** Gate-2 Vietnamese render test string (diacritics stacked on vowels). */
export const VI_TEST = "Đỗ Trường Tiền — 6 vài, 12 nhịp; ộ ẵ ệ ủ";

const Header: React.FC<{ readonly kicker: string; readonly title: string }> = ({ kicker, title }) => (
  <div style={{ position: "absolute", inset: 0, padding: "3% 4%", display: "flex", flexDirection: "column", justifyContent: "center", gap: 12 }}>
    <div style={{ fontFamily: FONTS.body, fontWeight: 600, fontSize: 26, letterSpacing: 2, color: T.palette.secondary, textTransform: "uppercase" }}>{kicker}</div>
    <div style={{ fontFamily: FONTS.display, fontWeight: 700, fontSize: 64, lineHeight: 1.1, color: T.palette.ink }}>{title}</div>
  </div>
);

const Figure: React.FC = () => (
  <svg viewBox="0 0 60 100" width="100%" height="100%">
    <circle cx="30" cy="16" r="12" fill={T.palette.accentSoft} stroke={T.palette.ink} strokeWidth="3" />
    <path d="M14 98 L18 40 Q30 30 42 40 L46 98 Z" fill={T.palette.primary} stroke={T.palette.ink} strokeWidth="3" />
  </svg>
);

export const SceneOne: React.FC = () => (
  <SceneLayoutShell
    theme={T}
    regions={PROFILE.layoutRegions}
    header={<Header kicker="Smoke test · cảnh 1" title={VI_TEST} />}
    stage={
      <>
        <SkyBand theme={T} horizonYRatio={0.55} clouds={[{ id: "cloud-a", cx: 0.18, cy: 0.18, wRatio: 0.12 }, { id: "cloud-b", cx: 0.74, cy: 0.12, wRatio: 0.1 }]} />
        <SpanConnector id="demo-span" theme={T} kind="arch" spans={3} deckYRatio={0.62} heightRatio={0.2} horizonYRatio={0.55} />
        <GroundedActor id="demo-actor" cx={0.12} groundYRatio={0.62} heightRatio={0.3} aspect={0.6} anchorMode="ground" surface="deck">
          <Figure />
        </GroundedActor>
        <ComicCard id="demo-card" theme={T} rect={{ x: 0.62, y: 0.68, w: 0.33, h: 0.2 }}>
          <div style={{ fontFamily: FONTS.body, fontSize: 30, fontWeight: 600, color: T.palette.ink, lineHeight: 1.3 }}>Chữ có dấu: ộ ẵ ệ ủ ở ữ ỹ</div>
        </ComicCard>
        <DistressedStamp id="demo-stamp" theme={T} text="Kiểm thử" cx={0.4} cy={0.28} widthRatio={0.2} at={BEATS.s1_stamp} />
        <PaperTexture theme={T} />
      </>
    }
  />
);

export const SceneTwo: React.FC = () => (
  <SceneLayoutShell
    theme={T}
    regions={PROFILE.layoutRegions}
    header={<Header kicker="Smoke test · cảnh 2" title="Trích dẫn + mốc thời gian" />}
    stage={
      <>
        <CitationBadge id="demo-citation" theme={T} entity={ENTITY} rect={{ x: 0.05, y: 0.08, w: 0.5, h: 0.36 }} quote="Câu trích dẫn mẫu, không phải dữ kiện thật." />
        <ComicCard id="demo-note" theme={T} rect={{ x: 0.6, y: 0.08, w: 0.35, h: 0.36 }} fill={T.palette.highlight}>
          <div style={{ fontFamily: FONTS.display, fontSize: 34, fontWeight: 700, color: T.palette.ink, lineHeight: 1.2 }}>Ghi chú mẫu</div>
          <div style={{ fontFamily: FONTS.body, fontSize: 24, color: T.palette.inkMuted, lineHeight: 1.35, marginTop: 10 }}>Thẻ này kiểm tra ComicCard, viền theo theme và chữ có dấu: ừ ữ ự ỗ ộ.</div>
        </ComicCard>
        <ComicCard id="demo-footer" theme={T} rect={{ x: 0.05, y: 0.74, w: 0.9, h: 0.14 }} fill={T.palette.surfaceAlt}>
          <div style={{ fontFamily: FONTS.body, fontSize: 24, color: T.palette.ink }}>Dữ liệu trong cảnh này là giả lập để kiểm thử pipeline (không phải dữ kiện thật).</div>
        </ComicCard>
        <TimelineStrip
          id="demo-timeline"
          theme={T}
          yRatio={0.56}
          items={[
            { id: "tick-a", label: "Mốc A", sub: "mẫu", at: BEATS.s2_tick - 0.3 },
            { id: "tick-b", label: "Mốc B", sub: "mẫu", at: BEATS.s2_tick, active: true },
            { id: "tick-c", label: "Mốc C", sub: "mẫu", at: BEATS.s2_tick + 0.3 },
          ]}
        />
      </>
    }
  />
);
