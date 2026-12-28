import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { loadThemeFonts } from "@core/fonts";
import { IrisReveal, SceneWipe, SlideCut } from "@packs/transitions-kit";
import { NEO_BRUTALIST_PAPER } from "@themes/neo-brutalist-paper";
import { DemoCanvas, DemoFooter, DemoHeader } from "./shared";

const T = NEO_BRUTALIST_PAPER;
const fonts = loadThemeFonts(T.typography);

const CardScene: React.FC<{ bg: string; label: string; title: string; color?: string }> = ({
  bg,
  label,
  title,
  color = "#FFFFFF",
}) => (
  <AbsoluteFill
    style={{
      background: bg,
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      gap: 20,
      padding: 64,
    }}
  >
    <span
      style={{
        fontFamily: fonts.mono,
        fontWeight: 800,
        fontSize: 30,
        color: T.palette.ink,
        background: T.palette.accent,
        border: `4px solid ${T.palette.ink}`,
        borderRadius: 999,
        padding: "8px 24px",
        boxShadow: `6px 6px 0 ${T.palette.ink}`,
      }}
    >
      {label}
    </span>
    <div
      style={{
        fontFamily: fonts.display,
        fontWeight: 800,
        fontSize: 88,
        color,
        textAlign: "center",
        lineHeight: 1.08,
      }}
    >
      {title}
    </div>
  </AbsoluteFill>
);

export const PackDemoTransitionsKit: React.FC = () => {
  const frame = useCurrentFrame();

  const sceneA = <CardScene bg="#2B2D42" label="SCENE A" title="SceneWipe" />;
  const sceneB = <CardScene bg="#9E3323" label="SCENE B" title="IrisReveal" />;
  const sceneC = <CardScene bg="#4D7C8A" label="SCENE C" title="SlideCut" />;
  const sceneD = <CardScene bg="#F5EFE6" label="SCENE D" title="Hoàn tất!" color={T.palette.ink} />;

  return (
    <DemoCanvas background="#2B2D42">
      {frame < 60 ? (
        <SceneWipe from={sceneA} to={sceneB} direction="left" startFrame={22} durationFrames={26} accentColor="#E6C57A" />
      ) : frame < 120 ? (
        <IrisReveal from={sceneB} to={sceneC} startFrame={82} durationFrames={28} />
      ) : (
        <SlideCut from={sceneC} to={sceneD} axis="x" startFrame={140} durationFrames={24} />
      )}

      <DemoHeader
        packId="transitions-kit"
        subtitle="Wipe có thanh nhấn · Iris mở vòng tròn · Slide trượt nhanh"
        accent={T.palette.accent}
        dark={frame < 152}
      />
      <DemoFooter components={["SceneWipe", "IrisReveal", "SlideCut"]} dark={frame < 152} />
    </DemoCanvas>
  );
};
