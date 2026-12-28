// Rigged 3D Mèo Mệ (Blender -> GLB) driver for Three.js + Remotion (hue-3d).
// Follows Three.js + Remotion rules: zero useFrame(), deterministic evaluation via mixer.update(0),
// SkeletonUtils.clone() for safe per-instance cloning, hue-3d twoTone() cel shading,
// skinned inverted-hull ink outlines on NOINK layer, syllable-accurate VO lip-sync (with Hide_CatMouth),
// automatic blinking + pose eyebrows, and lively speech-synced body gestures.
import * as THREE from "three";
import { staticFile } from "remotion";
import { GLTFLoader, type GLTF } from "three/examples/jsm/loaders/GLTFLoader.js";
import * as SkeletonUtils from "three/examples/jsm/utils/SkeletonUtils.js";
import { NOINK } from "./engine/ink";
import { twoTone } from "./engine/shade";
import { talkState, type TalkWord } from "./lips";
import { clamp01, lerp, smoother, type MascotPose } from "./spec";

export type MascotClipName =
  | "Idle"
  | "Walk"
  | "Talk"
  | "Pointing"
  | "Surprised"
  | "ShrugQuestion"
  | "MagnifyingGlass"
  | "ReadingArchive";

const POSE_TO_CLIP: Record<MascotPose, MascotClipName> = {
  neutral: "Idle",
  surprised: "Surprised",
  magnifying_glass: "MagnifyingGlass",
  pointing: "Pointing",
  reading_archive: "ReadingArchive",
  shrug_question: "ShrugQuestion",
};

const MOUTHS = ["Mouth_Open", "Mouth_O", "Mouth_Smile", "Mouth_Wavy"] as const;
/** Every mouth lies 24 mm under the skin at morph weight 0: below 0.68 the face has no mouth, at 0.85 it is fully formed. */
const MOUTH_SHOWS = 0.68;
const MOUTH = {
  wide: ["Mouth_Open", 0.82],
  round: ["Mouth_O", 0.72],
  flat: ["Mouth_Smile", 0.82],
} as const;

/** Bones layered procedurally on top of clips (reset before each mixer.update(0) for 100% determinism). */
const PROCEDURAL_BONES = [
  "Neck",
  "Head",
  "Hat",
  "Spine",
  "Chest",
  "Ear_L",
  "Ear_R",
  "Tail_01",
  "Tail_02",
  "Tail_03",
  "Tail_04",
  "UpperArm_R",
  "Forearm_R",
] as const;
type ProcBoneName = (typeof PROCEDURAL_BONES)[number];

const MASCOT_GLB_PATH = "models/meo_me.glb";
const INK_HEX = "#1d1b22";
const OUTLINE_THICKNESS = 0.0085;

let gltfPromise: Promise<GLTF> | null = null;

/** Preload the compiled 3D Mèo Mệ GLB once and share parsed geometries/clips. */
export const loadMascot3D = (): Promise<GLTF> => {
  if (!gltfPromise) {
    const loader = new GLTFLoader();
    gltfPromise = loader.loadAsync(staticFile(MASCOT_GLB_PATH)).catch((err) => {
      throw new Error(
        `hue-3d: cannot load ${MASCOT_GLB_PATH} from public dir (${err?.message ?? err}). ` +
          `Check projects/hue-3d/assets/public/${MASCOT_GLB_PATH}.`,
      );
    });
  }
  return gltfPromise;
};

/** Skinned + morph-aware inverted-hull ink outline material extruded along rest normals. */
const createOutlineMaterial = (thickness = OUTLINE_THICKNESS): THREE.MeshBasicMaterial => {
  const mat = new THREE.MeshBasicMaterial({
    color: INK_HEX,
    side: THREE.BackSide,
    depthWrite: true,
    fog: true,
  });
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uOutlineWidth = { value: thickness };
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nuniform float uOutlineWidth;")
      .replace(
        "#include <begin_vertex>",
        "vec3 transformed = vec3( position ) + normalize( objectNormal ) * uOutlineWidth;",
      );
  };
  mat.customProgramCacheKey = () => `meome_outline_${thickness}`;
  return mat;
};

const HIDDEN_OUTLINE_MAT = new THREE.MeshBasicMaterial({
  visible: false,
  side: THREE.BackSide,
  depthWrite: false,
  colorWrite: false,
});

const SHARED_OUTLINE_MAT = createOutlineMaterial(OUTLINE_THICKNESS);

const convertMaterialToHueToon = (orig: THREE.Material): THREE.Material => {
  const std = orig as THREE.MeshStandardMaterial;
  const name = orig.name ?? "";

  if (name === "Mat_EyeSpec") {
    return new THREE.MeshBasicMaterial({ name, color: 0xffffff, fog: false, toneMapped: false });
  }
  if (name === "Mat_LensGlass") {
    return new THREE.MeshBasicMaterial({
      name,
      color: std.color ? std.color.clone() : new THREE.Color(0xdcebf2),
      transparent: true,
      opacity: 0.52,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
  }
  const lam = new THREE.MeshLambertMaterial({
    name,
    color: std.color ? std.color.clone() : new THREE.Color(0xffffff),
    map: std.map ?? null,
    side: std.side ?? THREE.FrontSide,
  });
  return twoTone(lam, 1.15, true);
};

const shouldAddOutline = (meshName: string, matName: string): boolean => {
  if (matName === "Mat_LensGlass" || matName === "Mat_EyeSpec" || matName === "Mat_CheekBlush") {
    return false;
  }
  if (meshName.includes("InnerEar")) return false;
  if (meshName.includes("Head")) return matName === "Mat_CreamFur";
  if (meshName.includes("NonLa")) return matName === "Mat_NonLa";
  if (meshName.includes("Archive")) return matName === "Mat_Dossier";
  return matName !== "Mat_InkBlack" || meshName.includes("Body");
};

const setMorph = (meshes: THREE.SkinnedMesh[], key: string, weight: number) => {
  for (const m of meshes) {
    const idx = m.morphTargetDictionary?.[key];
    if (idx !== undefined && m.morphTargetInfluences) {
      m.morphTargetInfluences[idx] = weight;
    }
  }
};

/** Deterministic natural blink envelope (0 = open, 1 = closed) occurring ~every 3.3s. */
const blinkWave = (t: number): number => {
  const period = 3.35;
  const phase = ((t + 0.85) % period + period) % period;
  if (phase > 0.16) return 0;
  return Math.sin((phase / 0.16) * Math.PI);
};

export class Mascot3DInstance {
  readonly group = new THREE.Group();
  private readonly model: THREE.Object3D;
  private readonly mixer: THREE.AnimationMixer;
  private readonly actions = new Map<MascotClipName, THREE.AnimationAction>();
  private readonly headMeshes: THREE.SkinnedMesh[] = [];
  private readonly outlineMeshes: THREE.SkinnedMesh[] = [];
  private readonly magnifierObjs: THREE.Object3D[] = [];
  private readonly archiveObjs: THREE.Object3D[] = [];
  /** Saved quaternions of bones driven procedurally, restored before every mixer.update(0). */
  private readonly procBones = new Map<ProcBoneName, { readonly bone: THREE.Object3D; readonly clip: THREE.Quaternion }>();
  /** face morphs as the clip left them, one list per head mesh */
  private readonly clipFace: number[][] = [];

  constructor(gltf: GLTF) {
    this.model = SkeletonUtils.clone(gltf.scene);
    this.group.add(this.model);
    this.group.rotation.order = "YXZ";
    this.group.visible = false;

    const toOutline: Array<{ mesh: THREE.SkinnedMesh; mat: THREE.Material }> = [];

    this.model.traverse((obj) => {
      obj.layers.set(NOINK);
      const name = obj.name ?? "";
      if ((obj as THREE.Mesh).isMesh) {
        if (name.includes("Magnifier")) this.magnifierObjs.push(obj);
        if (name.includes("Archive")) this.archiveObjs.push(obj);
        const mesh = obj as THREE.Mesh;
        mesh.castShadow = !name.includes("Magnifier");
        mesh.receiveShadow = true;
        mesh.frustumCulled = false;

        const origMats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
        const converted = origMats.map(convertMaterialToHueToon);
        mesh.material = Array.isArray(mesh.material) ? converted : converted[0];

        if ((mesh as THREE.SkinnedMesh).isSkinnedMesh) {
          const sk = mesh as THREE.SkinnedMesh;
          if (sk.morphTargetDictionary && sk.morphTargetInfluences) {
            this.headMeshes.push(sk);
          }
          const primaryMatName = origMats[0]?.name ?? "";
          if (shouldAddOutline(name, primaryMatName)) {
            toOutline.push({ mesh: sk, mat: SHARED_OUTLINE_MAT });
          } else if (Array.isArray(mesh.material)) {
            const outlineSlots = origMats.map((m) =>
              shouldAddOutline(name, m.name ?? "") ? SHARED_OUTLINE_MAT : HIDDEN_OUTLINE_MAT,
            );
            if (outlineSlots.some((s) => s === SHARED_OUTLINE_MAT)) {
              const shell = new THREE.SkinnedMesh(sk.geometry, outlineSlots);
              shell.name = `${sk.name}_Outline`;
              shell.layers.set(NOINK);
              shell.castShadow = false;
              shell.receiveShadow = false;
              shell.frustumCulled = false;
              shell.bind(sk.skeleton, sk.bindMatrix);
              sk.parent?.add(shell);
              this.outlineMeshes.push(shell);
              if (name.includes("Head")) this.headMeshes.push(shell);
            }
          }
        }
      }
    });

    for (const { mesh: sk, mat } of toOutline) {
      const shell = new THREE.SkinnedMesh(sk.geometry, mat);
      shell.name = `${sk.name}_Outline`;
      shell.layers.set(NOINK);
      shell.castShadow = false;
      shell.receiveShadow = false;
      shell.frustumCulled = false;
      shell.bind(sk.skeleton, sk.bindMatrix);
      sk.parent?.add(shell);
      this.outlineMeshes.push(shell);
      if (sk.name.includes("Head")) this.headMeshes.push(shell);
      if (sk.name.includes("Magnifier")) this.magnifierObjs.push(shell);
      if (sk.name.includes("Archive")) this.archiveObjs.push(shell);
    }

    this.mixer = new THREE.AnimationMixer(this.model);
    for (const clip of gltf.animations) {
      const action = this.mixer.clipAction(clip);
      action.play();
      action.setEffectiveWeight(0);
      action.paused = false;
      this.actions.set(clip.name as MascotClipName, action);
    }

    for (const bname of PROCEDURAL_BONES) {
      const bone = this.model.getObjectByName(bname);
      if (bone) {
        this.procBones.set(bname, { bone, clip: bone.quaternion.clone() });
      }
    }
    if (!this.procBones.has("Neck") || !this.procBones.has("Head")) {
      throw new Error(`hue-3d: ${MASCOT_GLB_PATH} missing required bones Neck/Head`);
    }
  }

  /** Deterministically pose animation clip, prop visibility, rich body gestures, expressions & VO lip-sync at body time t (s). */
  pose(opts: {
    readonly t: number;
    readonly pose: MascotPose;
    readonly walking: boolean;
    readonly talk?: readonly TalkWord[];
    /** rad the head is raised, so that the face shows under the brim of the hat when the camera is above it */
    readonly lookUp?: number;
  }): void {
    const { t, pose, walking, talk, lookUp = 0 } = opts;
    const speech = talkState(t, talk);
    const talkBlend = smoother(speech.env);
    const inSpeech = talkBlend > 0.02;

    let clipName: MascotClipName = POSE_TO_CLIP[pose];
    const blendIdleTalk = pose === "neutral" && !walking;
    if (walking && pose === "neutral") {
      clipName = "Walk";
    } else if (blendIdleTalk && talkBlend > 0.5) {
      clipName = "Talk";
    }

    const idleAct = this.actions.get("Idle");
    const talkAct = this.actions.get("Talk");
    const active = this.actions.get(clipName) ?? idleAct;
    for (const [, action] of this.actions) {
      let weight = 0;
      if (blendIdleTalk && idleAct && talkAct) {
        if (action === idleAct) weight = 1 - talkBlend;
        else if (action === talkAct) weight = talkBlend;
      } else if (action === active) {
        weight = 1;
      }
      if (weight > 0.0001) {
        const dur = Math.max(0.05, action.getClip().duration);
        const loopT = ((t % dur) + dur) % dur;
        action.enabled = true;
        action.setEffectiveWeight(weight);
        action.time = loopT;
      } else {
        action.setEffectiveWeight(0);
      }
    }

    // 1. Restore bones & morphs to clip-clean state before scrubbing mixer at delta 0
    for (const entry of this.procBones.values()) entry.bone.quaternion.copy(entry.clip);
    this.headMeshes.forEach((m, i) => this.clipFace[i]?.forEach((v, k) => { m.morphTargetInfluences![k] = v; }));
    this.mixer.update(0);
    for (const entry of this.procBones.values()) entry.clip.copy(entry.bone.quaternion);
    this.headMeshes.forEach((m, i) => { this.clipFace[i] = [...m.morphTargetInfluences!]; });

    // 2. Layer calm, C-infinity continuous speech gestures on top of the active clip
    //    (Never switch frequencies inside Math.sin(t * freq), and never snap bones on syllable spikes!)
    const breath = Math.sin(t * 1.9);
    const nodBeat = speech.beat * 0.032; // gentle expressive nod, zero head-jerking
    const sway = lerp(Math.sin(t * 1.1) * 0.016, Math.sin(t * 1.75) * 0.026, talkBlend);

    this.procBones.get("Spine")?.bone.rotateX(breath * 0.018 + speech.beat * 0.01);
    this.procBones.get("Chest")?.bone.rotateZ(sway * 0.45);
    this.procBones.get("Neck")?.bone.rotateX(-lookUp * 0.4 + nodBeat * 0.4);
    this.procBones.get("Head")?.bone.rotateX(-lookUp * 0.6 + nodBeat * 0.6);
    this.procBones.get("Head")?.bone.rotateZ(sway * 0.7);
    // Gentle hat lag bob following breath/nod
    this.procBones.get("Hat")?.bone.rotateX(-nodBeat * 0.22 + breath * 0.01);

    // Subtle ear perk synchronized smoothly to speech swell (no erratic 5.2 rad/s twitching)
    const earPerk = speech.beat * 0.022 + Math.sin(t * 1.8) * 0.012 * talkBlend;
    this.procBones.get("Ear_L")?.bone.rotateZ(earPerk);
    this.procBones.get("Ear_R")?.bone.rotateZ(-earPerk);

    // Smooth continuous-phase tail wag (blends two fixed-frequency waves — zero phase teleports!)
    (["Tail_01", "Tail_02", "Tail_03", "Tail_04"] as const).forEach((tb, idx) => {
      const k = 0.75 + idx * 0.15;
      const idleWave = Math.sin(t * 1.9 - idx * 0.5) * 0.055 * k;
      const talkWave = Math.sin(t * 2.6 - idx * 0.5) * 0.095 * k;
      const surpriseWave = Math.sin(t * 3.8 - idx * 0.5) * 0.13 * k;
      const wave = clipName === "Surprised" ? surpriseWave : lerp(idleWave, talkWave, talkBlend);
      this.procBones.get(tb)?.bone.rotateY(wave);
    });

    // Note: the Blender `Talk` clip already smoothly animates UpperArm_R/Forearm_R,
    // so do NOT stack extra fast beat pumping on top of the arm bones.

    // 3. Toggle prop hierarchies explicitly
    const showMag = clipName === "MagnifyingGlass";
    const showArc = clipName === "ReadingArchive";
    for (const o of this.magnifierObjs) o.visible = showMag;
    for (const o of this.archiveObjs) o.visible = showArc;

    // 4. Synced facial expressions: auto-blink + smooth pose eyebrows (no syllable strobing!)
    const stunned = clipName === "Surprised";
    if (!stunned) {
      const b = blinkWave(t);
      if (b > 0.02) {
        setMorph(this.headMeshes, "Blink", b);
        setMorph(this.headMeshes, "Hide_NormalEyes", clamp01(b * 1.6));
      }
    } else {
      setMorph(this.headMeshes, "Eyes_Shock", 0.92);
      setMorph(this.headMeshes, "Hide_NormalEyes", 1.0);
    }

    if (clipName === "ShrugQuestion") {
      setMorph(this.headMeshes, "Brows_Question", 0.9);
    } else if (clipName === "ReadingArchive") {
      setMorph(this.headMeshes, "Brows_Focused", 0.78);
    } else if (inSpeech && (clipName === "Pointing" || clipName === "Talk" || clipName === "Idle")) {
      setMorph(this.headMeshes, "Brows_Focused", 0.28 * talkBlend);
    }

    // 5. Crisp syllable-synced lip-sync — Hide_CatMouth prevents the double-mouth overlap,
    //    and speech.hold avoids blinking back to the drawn `w` mouth during tiny inter-word gaps.
    const mouthActive = speech.open > 0.08 || speech.hold || (stunned && speech.env > 0.55);
    if (mouthActive) {
      const [shown, full] = stunned ? (["Mouth_O", 0.86] as const) : MOUTH[speech.shape];
      const w = lerp(MOUTH_SHOWS, full, clamp01((speech.open - 0.08) / 0.42));
      setMorph(this.headMeshes, "Hide_CatMouth", 1.0);
      for (const m of MOUTHS) {
        setMorph(this.headMeshes, m, m === shown ? w : 0);
      }
    } else if (stunned) {
      setMorph(this.headMeshes, "Hide_CatMouth", 1.0);
      setMorph(this.headMeshes, "Mouth_O", 0.74);
    } else {
      setMorph(this.headMeshes, "Hide_CatMouth", 0.0);
      for (const m of MOUTHS) {
        setMorph(this.headMeshes, m, 0);
      }
    }
  }
}
