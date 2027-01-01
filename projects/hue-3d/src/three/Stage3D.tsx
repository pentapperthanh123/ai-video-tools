// One episode body (or a cover still) as ONE ThreeCanvas: the Huế world posed per frame from the shot list, the
// cartoon-3d-short post chain (InkPass → lens blur pre + main → bloom (emissive only) → NEUTRAL tone map → grade,
// MSAA 4), and the HTML text layer on top. Body time t = frame / fps + tOffset (or the fixed `stillAt`).
// Rules: <ThreeCanvas> (never R3F <Canvas>), every motion from useCurrentFrame(), no useFrame().
import React, { useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import { AbsoluteFill, continueRender, delayRender, getInputProps, useCurrentFrame, useVideoConfig, cancelRender } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { EffectComposer } from "@react-three/postprocessing";
import { BlendFunction, BloomEffect, ToneMappingEffect, ToneMappingMode } from "postprocessing";
import type { GLTF } from "three/examples/jsm/loaders/GLTFLoader.js";
import { InkPass, noInkFallback } from "./engine/ink";
import { LensBlur } from "./engine/lensblur";
import { GradeEffect, GRADES, GRADE_STRENGTH, gradeFor } from "./engine/grade";
import { HueWorld } from "./world";
import { loadMascot3D } from "./mascot3d";
import { focusAt, shotAt, ShotSpec } from "./spec";
import type { SetDef } from "./sets/types";
import { OverlayLayer, OverlaySpec } from "../overlay/Overlays";

export type Episode3D = {
  readonly shots: readonly ShotSpec[];
  readonly overlays: readonly OverlaySpec[];
  readonly sets: Readonly<Record<string, SetDef>>;
  /** chip text per shot id (falls back to `chip`) */
  readonly chips?: Readonly<Record<string, string>>;
  readonly chip?: string;
};

const REF_H = 1920; // bloom MIP chain reference height (template convention, capped to render height when smaller)
const makeBloom = (maxH = REF_H) => {
  const b = new BloomEffect({ blendFunction: BlendFunction.ADD, intensity: 0.5, luminanceThreshold: 1.0, luminanceSmoothing: 0.2, mipmapBlur: true, levels: 6, radius: 0.6 });
  const mip = b.mipmapBlurPass;
  const setSize = mip.setSize.bind(mip);
  mip.setSize = (w: number, h: number) => setSize(Math.round((maxH * w) / Math.max(h, 1)), maxH);
  return b;
};

const useEpisodeAssets = (ep: Episode3D) => {
  const [gltf, setGltf] = useState<GLTF | null>(null);
  const [handle] = useState(() => delayRender("hue-3d 3D assets (mascot + set GLBs)"));
  useEffect(() => {
    const preloads = Object.values(ep.sets).map((s) => (s.preload ? s.preload() : Promise.resolve()));
    Promise.all([loadMascot3D(), ...preloads]).then(
      ([m]) => { setGltf(m); continueRender(handle); },
      (err) => cancelRender(err),
    );
  }, [ep.sets, handle]);
  return gltf;
};

const fwd = new THREE.Vector3(), fpt = new THREE.Vector3();

const Inner: React.FC<{ ep: Episode3D; t: number; gltf: GLTF; aspect: number; renderH: number; previewFast: boolean }> = ({ ep, t, gltf, aspect, renderH, previewFast }) => {
  const { camera, scene, gl } = useThree();
  const world = useMemo(() => new HueWorld(ep.sets, gltf, previewFast ? 1024 : 2048), [ep.sets, gltf, previewFast]);
  const shadowRef = React.useRef<string | null | undefined>(undefined);
  const fx = useMemo(() => ({
    ink: new InkPass(scene, camera as THREE.PerspectiveCamera),
    lens: new LensBlur({ maxCoC: 18, nearScale: 0.75 }),
    bloom: makeBloom(Math.min(REF_H, renderH)),
    tone: new ToneMappingEffect({ mode: ToneMappingMode.NEUTRAL }),
    grade: new GradeEffect(GRADES.day, GRADE_STRENGTH.day),
  }), [camera, scene, renderH]);
  useEffect(() => () => fx.ink.dispose(), [fx]);
  useEffect(() => () => world.dispose(), [world]);
  const post = useMemo(() => (
    <EffectComposer multisampling={previewFast ? 0 : 2}>
      <primitive object={fx.ink} dispose={null} />
      {!previewFast ? <primitive object={fx.lens.pre} dispose={null} /> : null}
      {!previewFast ? <primitive object={fx.lens.main} dispose={null} /> : null}
      <primitive object={fx.bloom} dispose={null} />
      <primitive object={fx.tone} dispose={null} />
      <primitive object={fx.grade} dispose={null} />
    </EffectComposer>
  ), [fx, previewFast]);
  const shot = shotAt(ep.shots, t);
  const cam = camera as THREE.PerspectiveCamera;
  world.update(shot, t, cam, scene, aspect);
  if (world.consumeNoInkCheck()) noInkFallback(world.root);
  // Safe static-shot shadowMap reuse: shadow frustum is frozen per shot, so when no shadow-casting object
  // moved since the previous frame in this tab, skip re-rendering the 4096x4096 depth map. Dynamic shots
  // (Mèo Mệ, moving ladder, falling structures, etc.) set shadowStateKey = null and update every frame.
  const sk = world.shadowStateKey;
  gl.shadowMap.autoUpdate = false;
  if (sk === null || sk !== shadowRef.current) {
    gl.shadowMap.needsUpdate = true;
  }
  shadowRef.current = sk;
  cam.getWorldDirection(fwd);
  const fp = focusAt(shot, t);
  fpt.set(fp[0], fp[1], fp[2]);
  fx.lens.focus = Math.max(0.3, fpt.sub(cam.position).dot(fwd));
  fx.lens.cInf = typeof shot.blur === "function" ? shot.blur(t) : (shot.blur ?? 6);
  gradeFor(fx.grade, shot.light);
  return (
    <>
      <primitive object={world.root} dispose={null} />
      {post}
    </>
  );
};

/** the episode body: t follows the Sequence frame; `stillAt` freezes it (covers) */
export const Stage3D: React.FC<{ readonly ep: Episode3D; readonly tOffset?: number; readonly stillAt?: number; readonly showChip?: boolean }> = ({ ep, tOffset = 0, stillAt, showChip = true }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const previewFast = width <= 540 || Boolean((getInputProps() as Record<string, unknown>)?.previewFast);
  const gltf = useEpisodeAssets(ep);
  const t = stillAt ?? frame / fps + tOffset;
  const shot = shotAt(ep.shots, t);
  const chip = showChip ? (ep.chips?.[shot.id] ?? ep.chip) : undefined;
  const isStill = stillAt !== undefined;
  let flashOpacity = 0;
  if (!isStill && shot.flashAt) {
    for (const fa of shot.flashAt) {
      const df = (t - fa) * fps;
      if (df >= 0 && df <= 4) flashOpacity = Math.max(flashOpacity, 0.85 * (1 - df / 4));
    }
  }
  let xfadeOpacity = 0;
  if (!isStill && shot.xfade && shot.xfade > 0) {
    const dt = t - shot.a;
    if (dt >= 0 && dt < shot.xfade) {
      xfadeOpacity = 0.42 * (1 - dt / shot.xfade);
    }
  }
  return (
    <AbsoluteFill style={{ background: "#9fc3e8" }}>
      {gltf ? (
        <ThreeCanvas width={width} height={height} shadows="percentage" gl={{ antialias: false, stencil: false, powerPreference: "high-performance", toneMappingExposure: 1.0 }}
          camera={{ fov: 40, near: 0.5, far: 2400 }}>
          <Inner ep={ep} t={t} gltf={gltf} aspect={width / height} renderH={height} previewFast={previewFast} />
        </ThreeCanvas>
      ) : null}
      <OverlayLayer overlays={ep.overlays} shots={ep.shots} t={t} chip={chip} still={isStill} />
      {xfadeOpacity > 0 ? <AbsoluteFill style={{ background: "#fff6e6", opacity: xfadeOpacity, pointerEvents: "none" }} /> : null}
      {flashOpacity > 0 ? <AbsoluteFill style={{ background: "#ffffff", opacity: flashOpacity, pointerEvents: "none" }} /> : null}
    </AbsoluteFill>
  );
};
