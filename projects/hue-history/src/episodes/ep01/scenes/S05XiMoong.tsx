import React from "react";
import { At, Beat, BridgeSignboard, C, DossierCard, FONT_COMIC, Field, Hl, MascotAnchor, NotEqual, RiverBridgeScene, SceneLayout, Tag } from "../../../shared";
import { CementOverlayDiagram, Marker } from "../art";
import { BEATS as B } from "../beats";

const Chip: React.FC<{ readonly id: string; readonly children: React.ReactNode }> = ({ id, children }) => (
  <div
    data-layer-type="ui_pill"
    data-id={id}
    style={{
      display: "inline-block",
      background: C.paperCard,
      border: `5px solid ${C.ink}`,
      borderRadius: 16,
      boxShadow: `6px 6px 0 ${C.indigo}`,
      padding: "2px 20px 8px",
      fontFamily: FONT_COMIC,
      fontWeight: 800,
      fontSize: 48,
      color: C.ink,
      whiteSpace: "nowrap",
    }}
  >
    {children}
  </div>
);

/** VO 47–56,7 s — "đúc lại xi-moong": đọc trại cho ăn vần "con / tròn"; mồi Tập 2 (biển Trường Tiền / Tràng Tiền). */
export const Ep01S05XiMoong: React.FC = () => (
  <SceneLayout
    kicker="TẬP 01 · CHỐT"
    badge="XI-MOONG"
    titleSize={86}
    title={
      <>
        ĐỌC TRẠI
        <br />
        <Hl>CHO ĂN VẦN</Hl>
      </>
    }
  >
    <RiverBridgeScene
      gid="e01s5"
      variant="dusk"
      bridgeTopY={384}
      tall
      boat={{ x: 180, y: 760, s: 0.72 }}
      clouds={[
        { x: 668, y: 36, s: 0.88 },
        { x: 734, y: 156, s: 0.74 },
      ]}
      reflections={[{ x: 492, w: 900, color: C.goldSoft }]}
      bridgeProps={{ paint: "silver", lights: true, balconies: true, walkways: true }}
    />

    {/* Visual illustration of concrete bridge deck / cement overlay */}
    <Beat at={B.s5_xm} fx="pop" origin={[770, 300]}>
      <At x={648} y={244}>
        <svg data-layer-type="ui_card" data-id="e01s5-cement" width={260} height={118} viewBox="0 0 260 118" style={{ overflow: "visible" }}>
          <CementOverlayDiagram x={2} y={2} />
        </svg>
      </At>
    </Beat>

    <Beat at={B.s5_xm} fx="left">
      <At x={34} y={26} rotate={-1.5}>
        <DossierCard id="e01s5-cadao" w={600} title="CA DAO" attach={["tape"]} padding="12px 22px 16px">
          <div style={{ fontFamily: FONT_COMIC, fontWeight: 800, fontSize: 40, lineHeight: 1.16 }}>
            “Cầu Trường Tiền đúc lại{" "}
            <span style={{ whiteSpace: "nowrap" }}>
              <Marker at={B.s5_xm + 0.2}>xi‑moong</Marker>…”
            </span>
          </div>
          <Beat inline at={B.s5_doc} fx="fade">
            <Field size={28} color={C.indigoSoft}>
              đọc trại: xi-măng → xi-moong
            </Field>
          </Beat>
        </DossierCard>
      </At>
    </Beat>

    {/* rhyme chips — crisp aligned highlight on -oong, -on, -òn */}
    <Beat at={B.s5_doc} fx="pop" origin={[156, 290]}>
      <At x={28} y={252} rotate={-1.5}>
        <Chip id="e01s5-c1">
          xi-m<Marker at={B.s5_con - 0.1}>oong</Marker>
        </Chip>
      </At>
    </Beat>
    <Beat at={B.s5_con} fx="pop" origin={[390, 290]}>
      <At x={316} y={252} rotate={1}>
        <Chip id="e01s5-c2">
          c<Marker at={B.s5_con + 0.05}>on</Marker>
        </Chip>
      </At>
    </Beat>
    <Beat at={B.s5_tron} fx="pop" origin={[520, 290]}>
      <At x={464} y={252} rotate={-1}>
        <Chip id="e01s5-c3">
          tr<Marker at={B.s5_tron + 0.05}>òn</Marker>
        </Chip>
      </At>
    </Beat>

    {/* next-episode teaser with real Concrete vs SteelFrame signboards */}
    <Beat at={B.s5_next} fx="rise">
      <At x={34} y={822} rotate={-1}>
        <Tag id="e01s5-next" color={C.terracottaSoft} size={28}>
          TẬP SAU: 2 TẤM BIỂN
        </Tag>
      </At>
      <MascotAnchor
        id="e01s5-mascot"
        anchorMode="bottom_bust"
        dockY={1280}
        x={736}
        pose="pointing"
        height={295}
        flip
        pointerTarget={[368, 990]}
      />
    </Beat>

    <Beat at={B.s5_sign1} fx="drop">
      <At x={30} y={922} rotate={-1}>
        <BridgeSignboard id="e01s5-sign1" variant="concrete" text="TRƯỜNG TIỀN" width={292} subtitle="Bê tông (tên gốc)" />
      </At>
    </Beat>

    <Beat at={B.s5_sign2} fx="drop">
      <At x={334} y={958}>
        <NotEqual size={68} />
      </At>
      <At x={414} y={908} rotate={1}>
        <BridgeSignboard id="e01s5-sign2" variant="steel_frame" text="TRÀNG TIỀN" width={308} subtitle="Khung sắt (1995)" />
      </At>
    </Beat>
  </SceneLayout>
);
