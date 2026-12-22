import React, { useMemo } from "react";
import { AbsoluteFill, Html5Audio, Sequence, useCurrentFrame } from "remotion";
import type { AssetRef, LayerEnvelope } from "../../contracts/extensions";
import type { RenderJob, RenderJobInput, ThemeTokensSpec } from "../../contracts/render";
import { loadFont } from "../../fonts/FontRegistry";
import { AutoFitText } from "../../layout/AutoFitText";
import { applyOrientation, orientationOf, OrientationLayout, rectToBox } from "../../layout/OrientationLayout";
import { qaMarkerAttrs } from "../../layout/QaMarker";
import { cameraTransform, safeBox, SafeZoneFrame } from "../../layout/SafeZoneFrame";
import { resolveAssetUri } from "../assets";
import type { ExtensionRegistry, LayerRenderContext } from "../registry";
import { framesToMs, msToFrames } from "../time";
import { themeColor, UnknownLayer } from "./builtinLayers";
import { GEOMETRY_PROBE_KEY, GeometryProbe } from "./GeometryProbe";
import { captionChunks, sceneWindows, timedTurns, type SceneWindow } from "./timeline";

type BaseCtx = Omit<LayerRenderContext, "box">;

const LayerView: React.FC<{ readonly layer: LayerEnvelope; readonly base: BaseCtx; readonly plane: { width: number; height: number }; readonly sceneFrames: number; readonly registry: ExtensionRegistry }> = ({ layer, base, plane, sceneFrames, registry }) => {
  const ctx: LayerRenderContext = { ...base, box: rectToBox(layer.rect, plane.width, plane.height) };
  const from = msToFrames(layer.startMs, base.fps);
  const dur = layer.durationMs ? msToFrames(layer.durationMs, base.fps) : sceneFrames - from;
  if (dur <= 0) return null;
  const r = registry.find("layers", layer.kind);
  const check = registry.validateLayer({ ...layer, requires: undefined });
  const Component = r?.component;
  const payload = check.ok && r?.payloadSchema ? (r.payloadSchema.parse(layer.payload) as Record<string, unknown>) : layer.payload;
  return (
    <Sequence from={from} durationInFrames={dur} layout="none" name={`${layer.kind}:${layer.id}`}>
      {check.ok && Component ? <Component payload={payload} layer={layer} ctx={ctx} /> : <UnknownLayer layer={layer} ctx={ctx} error={check.ok ? `kind "${layer.kind}" không có component` : check.error} />}
    </Sequence>
  );
};

const Captions: React.FC<{ readonly win: SceneWindow; readonly base: BaseCtx; readonly plane: { width: number; height: number }; readonly maxWords: number }> = ({ win, base, plane, maxWords }) => {
  const frame = useCurrentFrame();
  const ms = framesToMs(frame, base.fps);
  const chunks = useMemo(() => timedTurns(win.scene, win.durMs).flatMap((t) => captionChunks(t, maxWords)), [win, maxWords]);
  const cur = chunks.find((c) => ms >= c.startMs && ms < c.endMs);
  if (!cur) return null;
  const h = plane.height * 0.1;
  const t = base.theme;
  return (
    <AutoFitText
      text={cur.text}
      width={plane.width}
      height={h}
      fontFamily={base.fonts.body}
      fontWeight={t.typography.bodyWeights[t.typography.bodyWeights.length - 1]}
      color={t.palette.ink}
      background={t.palette.surface ?? t.palette.canvas}
      borderPx={t.stroke.thin}
      borderColor={t.palette.ink}
      paddingPx={h * 0.14}
      radius={t.radius.chip}
      maxPx={Math.min(base.width, base.height) * 0.05}
      maxLines={2}
      qa={qaMarkerAttrs({ id: `${win.scene.id}-caption`, layerType: "caption" })}
      style={{ left: 0, top: plane.height - h }}
    />
  );
};

const texture = (t: ThemeTokensSpec): React.CSSProperties | null => {
  if (t.texturePreset === "halftone") return { backgroundImage: `radial-gradient(${t.palette.ink} 1px, transparent 1.4px)`, backgroundSize: "14px 14px", opacity: 0.07 };
  if (t.texturePreset === "paper" || t.texturePreset === "grain") return { backgroundImage: `repeating-linear-gradient(0deg, ${t.palette.ink} 0 1px, transparent 1px 7px)`, opacity: 0.035 };
  return null;
};

const SceneView: React.FC<{ readonly win: SceneWindow; readonly job: RenderJob; readonly base: BaseCtx; readonly registry: ExtensionRegistry }> = ({ win, job, base, registry }) => {
  const frame = useCurrentFrame();
  const { width, height, fps } = base;
  const { scene } = win;
  const { layers, cameraIntent } = applyOrientation(scene, orientationOf(width, height));
  const sorted = [...layers].sort((a, b) => a.zLayer - b.zLayer);
  const full = { width, height };
  const safe = safeBox(job.profile.safeZone, width, height);
  const view = (plane: "stage" | "chrome", size: { width: number; height: number }) =>
    sorted.filter((l) => l.plane === plane).map((l) => <LayerView key={l.id} layer={l} base={base} plane={size} sceneFrames={win.dur} registry={registry} />);
  const tex = texture(base.theme);
  const ctx: LayerRenderContext = { ...base, box: { left: 0, top: 0, ...full } };
  return (
    <SafeZoneFrame
      width={width}
      height={height}
      safeZone={job.profile.safeZone}
      background={themeColor(ctx, scene.background, "canvas")}
      camera={cameraTransform(cameraIntent, frame, win.dur, fps, `${base.seed}|${scene.id}`)}
      qaId={scene.id}
      stage={
        <>
          {tex ? <AbsoluteFill style={tex} /> : null}
          {view("stage", full)}
        </>
      }
      chrome={
        <>
          {view("chrome", safe)}
          {job.captions.show && scene.turns.length ? <Captions win={win} base={base} plane={safe} maxWords={job.captions.maxWordsPerLine} /> : null}
        </>
      }
    />
  );
};

/** The one data-driven composition: everything on screen comes from the RenderJob passed with --props=<file>. */
export const makeStudioRender = (registry: ExtensionRegistry): React.FC<RenderJobInput> => {
  const StudioRender: React.FC<RenderJobInput> = (props) => {
    const job = props as unknown as RenderJob; // calculateMetadata returned the validated, theme-resolved job
    const { width, height, fps } = job.profile;
    const theme = job.theme as ThemeTokensSpec;
    const base = useMemo<BaseCtx>(() => {
      const { typography: ty } = theme;
      const assets = new Map<string, AssetRef>((job.assets ?? []).map((a) => [a.id, a]));
      return {
        theme,
        width,
        height,
        fps,
        fonts: { display: loadFont({ key: ty.displayFont, weights: ty.displayWeights, subsets: ty.subsets }), body: loadFont({ key: ty.bodyFont, weights: ty.bodyWeights, subsets: ty.subsets }) },
        assets,
        resolveAsset: (idOrUri) => resolveAssetUri(assets.get(idOrUri)?.uri ?? idOrUri, registry, assets.get(idOrUri)),
        seed: job.seed,
      };
    }, [job, theme, width, height, fps]);
    return (
      <OrientationLayout width={width} height={height}>
        <AbsoluteFill style={{ background: theme.palette.canvas }}>
          {sceneWindows(job).map((win) => (
            <Sequence key={win.scene.id} from={win.from} durationInFrames={win.dur} name={win.scene.label ?? win.scene.id}>
              <SceneView win={win} job={job} base={base} registry={registry} />
            </Sequence>
          ))}
          {job.extensions?.[GEOMETRY_PROBE_KEY] ? <GeometryProbe jobId={job.id} safeZone={job.profile.safeZone} width={width} height={height} /> : null}
          {job.audio?.masterSrc ? <Html5Audio src={resolveAssetUri(job.audio.masterSrc, registry)} /> : null}
        </AbsoluteFill>
      </OrientationLayout>
    );
  };
  return StudioRender;
};
