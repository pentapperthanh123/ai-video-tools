import React from "react";
import { At, Beat, BeatG, C, DashedArrow, DossierCard, ExplosionIcon, Field, Hl, MascotAnchor, PanelSvg, RiverBridgeScene, SceneLayout, STAMPS, Stamp, StormIcon, Tag } from "../../../shared";
import { MoiSticker, PhuXuanBridge } from "../../../legacy/tap3/art";
import { BigQuestion, IconBox, MAIN, MoonIcon, NorthZone } from "../art";
import { BEATS as B } from "../beats";

const CHIPS: ReadonlyArray<{ id: string; label: string; icon: React.ReactNode; vb: string; to: [number, number] }> = [
  { id: "e04s6-c1", label: "BÃO GIÁP THÌN", icon: <StormIcon x={0} y={0} />, vb: "0 0 200 172", to: [MAIN.spanC(3) + 18, MAIN.archTop - 6] },
  { id: "e04s6-c2", label: "BOM MÌN", icon: <ExplosionIcon x={0} y={0} />, vb: "0 0 200 182", to: [MAIN.spanC(5) - 24, MAIN.archTop - 8] },
  { id: "e04s6-c3", label: "TẾT MẬU THÂN", icon: <MoonIcon x={0} y={0} />, vb: "-4 -4 60 62", to: [MAIN.spanC(6) - 10, MAIN.archTop - 4] },
];

const Chip: React.FC<{ readonly id: string; readonly label: string; readonly icon: React.ReactNode; readonly vb: string }> = ({ id, label, icon, vb }) => (
  <div
    data-layer-type="ui_card"
    data-id={id}
    style={{
      display: "inline-flex",
      alignItems: "center",
      gap: 12,
      background: C.paperCard,
      border: `5px solid ${C.ink}`,
      borderRadius: 16,
      boxShadow: `7px 7px 0 ${C.indigo}`,
      padding: "5px 20px 5px 12px",
      fontWeight: 900,
      fontSize: 34,
      color: C.ink,
      whiteSpace: "nowrap",
    }}
  >
    <IconBox w={56} h={50} vb={vb}>
      {icon}
    </IconBox>
    {label}
  </div>
);

/** VO — 3 hoàn cảnh khác nhau, cùng trúng một nửa cầu. Vì sao? Chưa có tài liệu trả lời chắc → dấu hỏi. Mồi Tập 5. */
export const Ep04S06DauHoi: React.FC = () => (
  <SceneLayout
    kicker="TẬP 04 · CHỐT"
    badge="CÂU HỎI MỞ"
    titleSize={88}
    title={
      <>
        3 HOÀN CẢNH
        <br />
        <Hl>MỘT NỬA CẦU</Hl>
      </>
    }
  >
    <RiverBridgeScene
      gid="e04s6"
      variant="dusk"
      bridgeTopY={MAIN.y}
      tall
      boat={{ x: 180, y: 1060, s: 0.72 }}
      clouds={[{ x: 740, y: 244, s: 0.86 }, { x: 520, y: 278, s: 0.84 }]}
      reflections={[{ x: 492, w: 900, color: C.goldSoft }]}
      bridgeProps={{ paint: "silver", lights: true, balconies: true }}
      bridgeUnderlay={<NorthZone g={MAIN} opacity={0.28} />}
      bridgeOverlay={
        <>
          <BeatG at={B.s6_nua} fx="fade">
            {CHIPS.map((c, i) => (
              <DashedArrow key={c.label} from={[[390, 290, 390][i] + 36, 70 + i * 96]} to={c.to} bend={[-28, -22, -36][i]} color={C.terracotta} width={5} />
            ))}
          </BeatG>
          <BeatG at={B.s6_q} fx="pop" origin={[650, 520]}>
            <BigQuestion x={650} y={520} s={0.9} />
          </BeatG>
        </>
      }
    />

    {CHIPS.map((c, i) => (
      <Beat key={c.label} at={B.s6_hc + i * 0.35} fx="left">
        <At x={34} y={32 + i * 96} rotate={i % 2 ? 1 : -1}>
          <Chip id={c.id} label={c.label} icon={c.icon} vb={c.vb} />
        </At>
      </Beat>
    ))}

    <Beat at={B.s6_tl} fx="slam" origin={[230, 390]}>
      <At x={34} y={346}>
        <Stamp id="e04s6-st" text={STAMPS.CAN_XAC_MINH} size={44} rotate={-5} />
      </At>
    </Beat>

    <Beat at={B.s6_next} fx="rise">
      <At x={34} y={910} rotate={-1}>
        <div
          data-layer-type="ui_card"
          data-id="e04s6-next"
          style={{ display: "flex", alignItems: "center", gap: 14, background: C.paperCard, border: `5px solid ${C.ink}`, borderRadius: 16, boxShadow: `7px 7px 0 ${C.terracotta}`, padding: "8px 16px" }}
        >
          <Tag size={24} color={C.terracottaSoft}>
            TẬP SAU
          </Tag>
          <svg width={260} height={74} viewBox="-10 -20 330 110" style={{ overflow: "visible" }}>
            <PhuXuanBridge x={0} y={0} s={0.32} lamps={false} />
          </svg>
          <div style={{ fontWeight: 900, fontSize: 32, color: C.indigo, whiteSpace: "nowrap" }}>CẦU MỚI</div>
        </div>
      </At>
    </Beat>

    <Beat at={B.s6_moi} fx="slam" origin={[430, 910]}>
      <PanelSvg>
        <MoiSticker x={430} y={910} s={0.52} />
      </PanelSvg>
    </Beat>

    <Beat at={B.s6_tl} fx="right">
      <At x={496} y={44} rotate={1}>
        <DossierCard id="e04s6-note" w={442} title="DỮ KIỆN LƯU TRỮ" tabColor={C.goldSoft} attach={["clip"]} padding="12px 20px 14px">
          <Field size={30} color={C.indigo}>
            Tài liệu hiện có
          </Field>
          <Field size={28} color={C.terracotta}>
            Chưa kết luận nguyên nhân
          </Field>
        </DossierCard>
      </At>
    </Beat>

    <Beat at={B.s6_vi} fx="rise">
      <MascotAnchor id="e04s6-mascot" anchorMode="bottom_bust" dockY={1280} x={720} pose="shrug_question" height={300} flip />
    </Beat>
  </SceneLayout>
);
