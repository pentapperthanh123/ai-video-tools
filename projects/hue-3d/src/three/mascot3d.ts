// Rigged 3D Mèo Mệ (Blender -> GLB) driver for Three.js + Remotion (hue-3d).
// Follows Three.js + Remotion rules: zero useFrame(), deterministic evaluation via mixer.setTime(),
// SkeletonUtils.clone() for safe per-instance cloning, hue-3d twoTone() cel shading,
// skinned inverted-hull ink outlines on NOINK layer, and syllable-accurate VO lip-sync.
import * as THREE from "three";
import { staticFile } from "remotion";
import { GLTFLoader, type GLTF } from "three/examples/jsm/loaders/GLTFLoader.js";
import * as SkeletonUtils from "three/examples/jsm/utils/SkeletonUtils.js";
import { NOINK } from "./engine/ink";
import { twoTone } from "./engine/shade";
import { talkState, type TalkWord } from "./lips";
import { clamp01, lerp, type MascotPose } from "./spec";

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
/** Every mouth lies 24 mm under the skin at morph weight 0 (measured on the GLB): below 0.68 the face has no mouth at all,
 *  from there it grows out of the skin, and at 0.84 it is whole, ink line included. */
const MOUTH_SHOWS = 0.68;
/** the mouth of each kind of vowel (lips.ts) and its weight when wide open; the round one stays small, whole it is a cry */
const MOUTH = { wide: ["Mouth_Open", 0.84], round: ["Mouth_O", 0.72], flat: ["Mouth_Smile", 0.84] } as const;

const MASCOT_GLB_PATH = "models/meo_me.glb";
const INK_HEX = "#1d1b22";
const OUTLINE_THICKNESS = 0.0085; // normalized 1.0 m asset scale -> ~2.5-3.5 px contour matching InkPass bridges

let gltfPromise: Promise<GLTF> | null = null;

/** Preload the compiled 3D Mèo Mệ GLB once and share parsed geometries/clips. */
export const loadMascot3D = (): Promise<GLTF> => {
  if (!gltfPromise) {
    const loader = new GLTFLoader();
    gltfPromise = loader.loadAsync(staticFile(MASCOT_GLB_PATH)).catch((err) => {
      throw new Error(
        `hue-3d: cannot load ${MASCOT_GLB_PATH} from public dir (${err?.message ?? err}). ` +
          `Run Blender build_meo_me.py or check projects/hue-3d/assets/public/${MASCOT_GLB_PATH}.`,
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
    return new THREE.MeshBasicMaterial({
      name,
      color: 0xffffff,
      fog: false,
      toneMapped: false,
    });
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
  // Higher liftK (1.15) keeps cream fur & pastel cheeks crisp even in shaded angles
  return twoTone(lam, 1.15, true);
};

const shouldAddOutline = (meshName: string, matName: string): boolean => {
  if (matName === "Mat_LensGlass" || matName === "Mat_EyeSpec") {
    return false;
  }
  if (meshName.includes("Head")) {
    return matName === "Mat_CreamFur";
  }
  if (meshName.includes("NonLa")) {
    return matName === "Mat_NonLa";
  }
  if (meshName.includes("Archive")) {
    return matName === "Mat_Dossier";
  }
  return matName !== "Mat_InkBlack" || meshName.includes("Body");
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
  /** neck and head with the share each takes of a look upwards, and their rotation as the clip left it */
  private readonly nod: Array<{ readonly bone: THREE.Object3D; readonly share: number; readonly clip: THREE.Quaternion }> = [];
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
    for (const [name, share] of [["Neck", 0.4], ["Head", 0.6]] as const) {
      const bone = this.model.getObjectByName(name);
      if (!bone) throw new Error(`hue-3d: ${MASCOT_GLB_PATH} has no bone "${name}"`);
      this.nod.push({ bone, share, clip: bone.quaternion.clone() });
    }
  }

  /** Deterministically pose animation clip, prop visibility & VO syllable lip-sync at body time t (s). */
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
    const inSpeech = speech.env > 0.15;

    let clipName: MascotClipName = POSE_TO_CLIP[pose];
    if (walking && pose === "neutral") {
      clipName = "Walk";
    } else if (pose === "neutral" && inSpeech) {
      clipName = "Talk";
    }

    const active = this.actions.get(clipName) ?? this.actions.get("Idle");
    for (const [, action] of this.actions) {
      if (action === active) {
        const dur = Math.max(0.05, action.getClip().duration);
        const loopT = ((t % dur) + dur) % dur;
        action.enabled = true;
        action.setEffectiveWeight(1);
        action.time = loopT;
      } else {
        action.setEffectiveWeight(0);
      }
    }

    // Evaluate mixer deterministically at zero delta after scrubbing exact action.time. The mixer writes a property only
    // when the clip moves it, so what the lips and the look upwards changed on the previous frame is put back first.
    for (const n of this.nod) n.bone.quaternion.copy(n.clip);
    this.headMeshes.forEach((m, i) => this.clipFace[i]?.forEach((v, k) => { m.morphTargetInfluences![k] = v; }));
    this.mixer.update(0);
    for (const n of this.nod) { n.clip.copy(n.bone.quaternion); n.bone.rotateX(-lookUp * n.share); }
    this.headMeshes.forEach((m, i) => { this.clipFace[i] = [...m.morphTargetInfluences!]; });

    // Toggle prop hierarchies explicitly in addition to keyframed bone scale
    const showMag = clipName === "MagnifyingGlass";
    const showArc = clipName === "ReadingArchive";
    for (const o of this.magnifierObjs) o.visible = showMag;
    for (const o of this.archiveObjs) o.visible = showArc;

    // Lips follow the voice in every pose: the drawn mouth of the pose gives way to the vowel of the word and comes back in
    // the pauses. The round mouth of "surprised" stays round and swells with the voice.
    const stunned = clipName === "Surprised";
    if (speech.open > 0.14 || (stunned && speech.env > 0.7)) {
      const [shown, full] = stunned ? ["Mouth_O", 0.84] : MOUTH[speech.shape], w = lerp(MOUTH_SHOWS, full, clamp01((speech.open - 0.14) / 0.46));
      for (const { morphTargetDictionary: dict, morphTargetInfluences: inf } of this.headMeshes) {
        if (dict && inf) for (const m of MOUTHS) if (dict[m] !== undefined) inf[dict[m]] = m === shown ? w : 0;
      }
    }
  }
}
