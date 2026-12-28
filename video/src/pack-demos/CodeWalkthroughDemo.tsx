import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { CodeBlock, DiffView, LineFocus } from "@packs/code-walkthrough";
import { NEO_BRUTALIST_PAPER } from "@themes/neo-brutalist-paper";
import { DemoCanvas, DemoFooter, DemoHeader } from "./shared";

const SAMPLE_CODE = `import { useCurrentFrame } from "remotion";

export const Title = ({ text }: Props) => {
  const frame = useCurrentFrame();
  const opacity = Math.min(1, frame / 15);
  return <h1 style={{ opacity }}>{text}</h1>;
};`;

const SAMPLE_DIFF = [
  { type: "context" as const, text: "const fps = 30;" },
  { type: "remove" as const, text: "useFrame(() => mesh.rotation.y += 0.01);" },
  { type: "add" as const, text: "const frame = useCurrentFrame();" },
  { type: "add" as const, text: "const angle = (frame / fps) * Math.PI * 2;" },
  { type: "context" as const, text: "return <group rotation={[0, angle, 0]} />;" },
];

export const PackDemoCodeWalkthrough: React.FC = () => {
  const frame = useCurrentFrame();
  const diffOpacity = interpolate(frame, [95, 110], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const activeLines = frame < 55 ? [1] : frame < 85 ? [4, 5] : [6];
  const focusLabel = frame < 55 ? "L1 · Import hook" : frame < 85 ? "L4–L5 · Tính theo frame" : "L6 · Render JSX";

  return (
    <DemoCanvas background="#0D1117">
      <DemoHeader
        packId="code-walkthrough"
        subtitle="Highlight cú pháp · con trỏ dòng · so sánh diff"
        accent="#C792EA"
        dark
      />

      <div
        style={{
          position: "absolute",
          top: 290,
          left: 52,
          right: 52,
          display: "flex",
          flexDirection: "column",
          gap: 32,
        }}
      >
        <div style={{ display: "flex", justifyContent: "flex-start" }}>
          <LineFocus label={focusLabel} startFrame={4} theme={NEO_BRUTALIST_PAPER} />
        </div>

        <CodeBlock
          code={SAMPLE_CODE}
          language="tsx"
          title="Title.tsx"
          highlightLines={activeLines}
          revealFrames={42}
          startFrame={0}
          fontSize={30}
          theme={NEO_BRUTALIST_PAPER}
        />

        <div style={{ opacity: diffOpacity, transform: `translateY(${(1 - diffOpacity) * 24}px)` }}>
          <DiffView
            title="TurntableStage.tsx (diff)"
            lines={SAMPLE_DIFF}
            startFrame={95}
            staggerFrames={6}
            fontSize={28}
            theme={NEO_BRUTALIST_PAPER}
          />
        </div>
      </div>

      <DemoFooter components={["CodeBlock", "LineFocus", "DiffView"]} dark />
    </DemoCanvas>
  );
};
