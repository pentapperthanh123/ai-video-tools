import React from "react";
import { Composition, Folder } from "remotion";
import { CONTRACT_SCHEMA_VERSION } from "../../contracts/extensions";
import { RenderJobSchema, type RenderJobInput } from "../../contracts/render";
import type { ThemeTokens } from "../../contracts/theme";
import type { ThemeTokensSpec } from "../../contracts/render";
import { ExtensionRegistry } from "../registry";
import { CLOUD_TARGET, LAN_WORKER_TARGET, LOCAL_CPU_TARGET } from "../render-target";
import { registerBuiltinLayers } from "./builtinLayers";
import { makeCalculateMetadata } from "./metadata";

export const UNIVERSAL_COMPOSITION_ID = "studio-render";

/** Studio theme file (themes/*.ts) → JSON-able job tokens. */
export const themeToSpec = (t: ThemeTokens): ThemeTokensSpec => ({
  id: t.id,
  palette: Object.fromEntries(Object.entries(t.palette).filter((e): e is [string, string] => typeof e[1] === "string")),
  typography: { displayFont: t.typography.displayFont, bodyFont: t.typography.bodyFont, displayWeights: [...t.typography.displayWeights], bodyWeights: [...t.typography.bodyWeights], subsets: [...t.typography.subsets] },
  stroke: { main: t.stroke.main, thin: t.stroke.thin },
  shadow: { ...t.shadow },
  radius: { card: t.radius.card, chip: t.radius.chip },
  texturePreset: t.textures.halftone ? "halftone" : t.textures.paperGrain ? "paper" : "none",
  motionPreset: { ...t.motion },
});

/** Registry with everything core ships: built-in layers, render targets, single narrator + captions. */
export const createCoreRegistry = (): ExtensionRegistry =>
  registerBuiltinLayers(new ExtensionRegistry().provide("single_voice", "captions", "stems"))
    .register("renderTargets", LOCAL_CPU_TARGET)
    .register("renderTargets", LAN_WORKER_TARGET)
    .register("renderTargets", CLOUD_TARGET);

/**
 * Minimal valid job. Remotion merges --props over defaultProps SHALLOWLY, so optional keys (audio, assets,
 * requires…) are deliberately absent: a default here would leak into jobs that omit them.
 */
const DEFAULT_JOB: RenderJobInput = {
  schemaVersion: CONTRACT_SCHEMA_VERSION,
  id: "studio-render-default",
  profile: { id: "preview", width: 540, height: 960, fps: 30, safeZone: { top: 0.1, bottom: 0.2, left: 0.06, right: 0.14 }, audio: { lufs: -16, tp: -1.5, sampleRate: 48000 }, codec: "h264" },
  theme: {
    id: "core-default",
    palette: { canvas: "#F7F3E8", surface: "#FFFFFF", ink: "#1C1B1A", accent: "#F2B705" },
    typography: { displayFont: "BeVietnamPro", bodyFont: "BeVietnamPro", displayWeights: ["800"], bodyWeights: ["600"], subsets: ["vietnamese", "latin"] },
    stroke: { main: 4, thin: 2 },
    shadow: { mode: "none", offsetX: 0, offsetY: 0, blur: 0, color: "#000000" },
    radius: { card: 16, chip: 10 },
    texturePreset: "none",
    motionPreset: { enterDamping: 16, enterStiffness: 150, cameraEaseSec: 0.6 },
  },
  scenes: [{ id: "s1", durationMs: 2000, layers: [{ id: "title", kind: "text", plane: "chrome", rect: { x: 0, y: 0.3, w: 1, h: 0.3 }, payload: { text: "studio-render: truyền --props=<render_job.json>", role: "title" } }] }],
};

/** Root fragment with the universal composition (its component is code-split with lazyComponent). */
export const createUniversalRoot = (registry: ExtensionRegistry): React.FC => {
  registry.check();
  const lazy = () => import("./StudioRender").then((m) => ({ default: m.makeStudioRender(registry) as React.ComponentType<RenderJobInput> }));
  const calculateMetadata = makeCalculateMetadata(registry);
  const Root: React.FC = () => (
    <Folder name="core">
      <Composition id={UNIVERSAL_COMPOSITION_ID} schema={RenderJobSchema as never} lazyComponent={lazy as never} calculateMetadata={calculateMetadata as never} defaultProps={DEFAULT_JOB as never} width={DEFAULT_JOB.profile.width} height={DEFAULT_JOB.profile.height} fps={DEFAULT_JOB.profile.fps} durationInFrames={60} />
    </Folder>
  );
  return Root;
};
