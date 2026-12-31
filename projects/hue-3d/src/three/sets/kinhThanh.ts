// EP25 (Kinh Thành Huế): Master set combining Blender-sculpted Vauban Citadel (`kinh_thanh_hue.glb`)
// and Royal Enclosure (`hoang_thanh_hue.glb`), paired with studio native Sông Hương `ctx.water`,
// `ctx.hills`, `props.ts` foliage, `twoTone` cel-shading, and pure `story` event animations.
import * as THREE from "three";
import { staticFile } from "remotion";
import { GLTFLoader, type GLTF } from "three/examples/jsm/loaders/GLTFLoader.js";
import { NOINK } from "../engine/ink";
import { grassHD } from "../engine/paint";
import { twoTone } from "../engine/shade";
import { Batch, glow, lam, rng } from "../kit";
import { tree, type TreeKind } from "../props";
import { clamp01, lerp, smoother, type SetParams } from "../spec";
import { buildKinhThanhStory, type KinhThanhStoryParams } from "./kinhThanhStory";
import type { SetCtx, SetDef, SetInstance } from "./types";

const KT_GLB = "models/kinh_thanh_hue.glb";
const HT_GLB = "models/hoang_thanh_hue.glb";

let preloadPromise: Promise<[GLTF, GLTF]> | null = null;
let loadedModels: [GLTF, GLTF] | null = null;

export const loadKinhThanhModels = (): Promise<[GLTF, GLTF]> => {
  if (!preloadPromise) {
    const loader = new GLTFLoader();
    preloadPromise = Promise.all([
      loader.loadAsync(staticFile(KT_GLB)),
      loader.loadAsync(staticFile(HT_GLB)),
    ]).then((res) => {
      loadedModels = res;
      return res;
    });
  }
  return preloadPromise;
};

const convertMesh = (obj: THREE.Object3D, matCache: Map<string, THREE.Material>) => {
  obj.traverse((child) => {
    const m = child as THREE.Mesh;
    if (!m.isMesh) return;
    const orig = Array.isArray(m.material) ? m.material : [m.material];
    let isGlow = false;
    let isWater = false;
    const next = orig.map((raw) => {
      const std = raw as THREE.MeshStandardMaterial;
      const baseKey = std.name || "default";
      const tex = std.map ?? null;
      if (tex) {
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = 8;
        tex.needsUpdate = true;
      }
      const key = tex ? `${baseKey}:${tex.uuid}` : baseKey;
      if (baseKey.includes("Glow")) isGlow = true;
      if (baseKey.includes("Water")) isWater = true;

      let cached = matCache.get(key);
      if (!cached) {
        if (baseKey === "KT_BeaconGlow") cached = glow("#ffe066", 1.85);
        else if (baseKey === "KT_WarnGlow") cached = glow("#ff473d", 1.95);
        else if (baseKey === "KT_TimberGlow") cached = glow("#ffd86b", 1.65);
        else if (baseKey === "KT_CanalWater") {
          cached = twoTone(new THREE.MeshPhongMaterial({ color: "#348ca3", specular: "#c8f4ff", shininess: 68 }), 0.35);
        } else if (baseKey === "KT_FloodWater") {
          cached = twoTone(new THREE.MeshPhongMaterial({ color: "#8f754d", specular: "#d6c5a3", shininess: 48 }), 0.45);
        } else if (baseKey.includes("Roof") || baseKey.includes("Gold") || baseKey.includes("Bronze")) {
          cached = twoTone(
            new THREE.MeshPhongMaterial({
              color: tex ? new THREE.Color("#ffffff") : (std.color ? std.color.clone() : new THREE.Color("#e8b030")),
              ...(tex ? { map: tex } : {}),
              specular: "#e6d8ad",
              shininess: 56,
            }),
            0.35,
          );
        } else {
          cached = twoTone(
            new THREE.MeshLambertMaterial({
              color: tex ? new THREE.Color("#ffffff") : (std.color ? std.color.clone() : new THREE.Color("#b88c68")),
              ...(tex ? { map: tex } : {}),
            }),
            0.85,
          );
        }
        matCache.set(key, cached);
      }
      return cached;
    });
    m.material = Array.isArray(m.material) ? next : next[0];
    if (isGlow || isWater) {
      m.layers.set(NOINK);
      m.castShadow = false;
      m.receiveShadow = !isGlow;
    } else {
      m.castShadow = true;
      m.receiveShadow = true;
    }
  });
};

export type KinhThanhMode = "macro" | "wall21" | "gate" | "mattien" | "thuyquan" | "ngomon" | "sidegate" | "tucam";

export type KinhThanhParams = {
  readonly mode?: KinhThanhMode;
  /** 0..1: vertically lifts Hoàng Thành & Tử Cấm Thành rings in macro view */
  readonly explodeRings?: number;
  /** show 13 floating lotus-diamond beacons on macro citadel gates */
  readonly beacons?: boolean;
  /** show Vauban 24-bastion crossfire sightline beams */
  readonly crossfire?: boolean;
  /** show 1805 construction mounds on macro */
  readonly era1805?: boolean;
  /** 0 = sealed 1885–2025, 1 = reopened 30/5/2026 */
  readonly keTraiOpen?: number;
  /** 0 = all shacks on Thượng Thành (2019), 1 = relocated to green promenade (2026) */
  readonly relocated?: number;
  /** 0..1: slides the 17.8m rammed earth core out of the 21m hero wall */
  readonly cutaway?: number;
  /** show rope barrier on 1:1 gate (Cửa Ngăn) */
  readonly rope?: boolean;
  /** show weapons arsenal on 1:1 gate (Nhà Đồ) */
  readonly arsenal?: boolean;
  /** show 9 Thần Công cannons on 1:1 gate */
  readonly cannons?: boolean;
  /** show royal horse stalls on 1:1 gate (Thượng Tứ) */
  readonly stables?: boolean;
  /** show warm torches/lanterns on 1:1 gate (1885 Cửa Hữu night exit) */
  readonly lanterns?: boolean;
  /** 0..1: 1953 flood water rising at Cửa Sập */
  readonly flood?: number;
  /** 0..1: lifting timber sluice panel at Thủy Quan */
  readonly sluice?: number;
  /** 1833 intact | 1947 ruins | 2026 timber restoration frame at Đại Cung Môn */
  readonly tctEra?: "1833" | "1947" | "2026";
  /** animated actors & events */
  readonly story?: KinhThanhStoryParams;
};

export const KINH_THANH: SetDef = {
  id: "kinhThanh",
  preload: loadKinhThanhModels,
  build: (ctx: SetCtx): SetInstance => {
    const G = new THREE.Group();
    const matCache = new Map<string, THREE.Material>();

    const ktRoot = loadedModels ? loadedModels[0].scene.clone(true) : new THREE.Group();
    const htRoot = loadedModels ? loadedModels[1].scene.clone(true) : new THREE.Group();
    convertMesh(ktRoot, matCache);
    convertMesh(htRoot, matCache);
    G.add(ktRoot, htRoot);

    // Studio Sông Hương river water South of Phu Văn Lâu (-X = South) + distant hills
    const riverGeo = new THREE.PlaneGeometry(240, 580);
    riverGeo.rotateX(-Math.PI / 2);
    const riverMesh = ctx.water(riverGeo);
    riverMesh.position.set(-275, -0.05, 0);
    G.add(riverMesh);

    const envBatch = new Batch();
    const grassMat = lam("ktGrassEnv", () => ({ map: grassHD(), color: "#5e8755" }));
    const outerGround = new THREE.PlaneGeometry(600, 600);
    outerGround.rotateX(-Math.PI / 2);
    outerGround.translate(105, -0.42, 0);
    envBatch.add(outerGround, grassMat);

    // Framing Hue royal trees around South riverbank (outside moat & Phu Văn Lâu)
    const r = rng(1805);
    for (let i = 0; i < 42; i++) {
      const tz = -180 + i * 8.6 + (r() - 0.5) * 4;
      const tx = -148 - (i % 3) * 3.8;
      if (Math.abs(tz) < 28) continue; // keep Kỳ Đài & Phu Văn Lâu clear
      const kind: TreeKind = (["round", "tall", "phuong"] as const)[i % 3];
      tree(envBatch, tx, -0.35, tz, { kind, s: 1.4 + r() * 0.5, seed: i + 10 });
    }
    envBatch.build(G, { cast: false, receive: true });
    ctx.hills(G, { r: 460, y: -1.5, color: "#456b56", seed: 14 });

    // Grab top-level mode groups
    const macroRoot = ktRoot.getObjectByName("KT_MacroRoot") ?? null;
    const wall21Root = ktRoot.getObjectByName("KT_HeroWall21m") ?? null;
    const gateRoot = ktRoot.getObjectByName("KT_HeroGate1to1") ?? null;
    const matTienRoot = ktRoot.getObjectByName("KT_HeroMatTien1to1") ?? null;
    const thuyQuanRoot = ktRoot.getObjectByName("KT_HeroThuyQuan1to1") ?? null;

    const ngoMonRoot = htRoot.getObjectByName("HT_HeroNgoMon") ?? null;
    const sideGateRoot = htRoot.getObjectByName("HT_HeroSideGate") ?? null;
    const tuCamRoot = htRoot.getObjectByName("HT_HeroTuCamThanh") ?? null;

    // Macro interactive parts
    const mEarth1805 = ktRoot.getObjectByName("KT_MacroEarth1805") ?? null;
    const mCityBlocks = ktRoot.getObjectByName("KT_MacroCityBlocks") ?? null;
    const mKeTraiOpen = ktRoot.getObjectByName("KT_MacroKeTraiOpen") ?? null;
    const mKeTraiSeal = ktRoot.getObjectByName("KT_MacroKeTraiSeal") ?? null;
    const mHoangThanh = ktRoot.getObjectByName("KT_MacroHoangThanh") ?? null;
    const mTuCam = ktRoot.getObjectByName("KT_MacroTuCamThanh") ?? null;
    const mShacks = ktRoot.getObjectByName("KT_MacroShacks") ?? null;
    const mGreenTop = ktRoot.getObjectByName("KT_MacroGreenTop") ?? null;
    const mBeacons = ktRoot.getObjectByName("KT_MacroBeacons") ?? null;
    const mCrossfire = ktRoot.getObjectByName("KT_MacroCrossfire") ?? null;

    // Hero 1:1 interactive parts
    const earthCore = ktRoot.getObjectByName("KT_Wall21EarthCore") ?? null;
    const gVongLau = ktRoot.getObjectByName("KT_Gate1VongLau") ?? null;
    const gShatter = ktRoot.getObjectByName("KT_Gate1Shatter") ?? null;
    const gFlood = ktRoot.getObjectByName("KT_Gate1Flood") ?? null;
    const gRope = ktRoot.getObjectByName("KT_Gate1Rope") ?? null;
    const gArsenal = ktRoot.getObjectByName("KT_Gate1Arsenal") ?? null;
    const gCannons = ktRoot.getObjectByName("KT_Gate1Cannons") ?? null;
    const gKeTraiPlug = ktRoot.getObjectByName("KT_Gate1KeTraiPlug") ?? null;
    const gStables = ktRoot.getObjectByName("KT_Gate1Stables") ?? null;
    const gLanterns = ktRoot.getObjectByName("KT_Gate1Lanterns") ?? null;
    const gateNightGlow = new THREE.PointLight("#ffbe6b", 14, 58, 1.3);
    gateNightGlow.position.set(-13, 6.5, 0);
    if (gateRoot) gateRoot.add(gateNightGlow);

    const tqSluice = ktRoot.getObjectByName("KT_ThuyQuanSluice") ?? null;
    const tqBoat = ktRoot.getObjectByName("KT_ThuyQuanBoat") ?? null;

    const dcmIntact = htRoot.getObjectByName("HT_DCMIntact") ?? null;
    const dcmRuins = htRoot.getObjectByName("HT_DCMRuins") ?? null;
    const dcmTimber = htRoot.getObjectByName("HT_DCMTimberFrame") ?? null;

    const earthHome = earthCore ? earthCore.position.clone() : new THREE.Vector3();
    const plugHome = gKeTraiPlug ? gKeTraiPlug.position.clone() : new THREE.Vector3();
    const sluiceHome = tqSluice ? tqSluice.position.clone() : new THREE.Vector3();

    const story = buildKinhThanhStory(G, { shatter: gShatter, boat: tqBoat });

    return {
      group: G,
      fogScale: 6.2,
      update: (t: number, p: SetParams) => {
        const q = p as KinhThanhParams;
        const mode = q.mode ?? "macro";

        if (macroRoot) macroRoot.visible = mode === "macro";
        riverMesh.visible = mode === "macro";
        if (wall21Root) wall21Root.visible = mode === "wall21";
        if (gateRoot) gateRoot.visible = mode === "gate";
        if (matTienRoot) matTienRoot.visible = mode === "mattien";
        if (thuyQuanRoot) thuyQuanRoot.visible = mode === "thuyquan";
        if (ngoMonRoot) ngoMonRoot.visible = mode === "ngomon";
        if (sideGateRoot) sideGateRoot.visible = mode === "sidegate";
        if (tuCamRoot) tuCamRoot.visible = mode === "tucam";

        // Macro animations
        const exp = smoother(clamp01(q.explodeRings ?? 0));
        if (mHoangThanh) mHoangThanh.position.y = exp * 16.0;
        if (mTuCam) mTuCam.position.y = exp * 34.0;
        if (mBeacons) mBeacons.visible = Boolean(q.beacons);
        if (mCrossfire) mCrossfire.visible = Boolean(q.crossfire);
        if (mEarth1805) mEarth1805.visible = Boolean(q.era1805);
        if (mCityBlocks) mCityBlocks.visible = !q.era1805;

        const ktOpen = smoother(clamp01(q.keTraiOpen ?? 1));
        if (mKeTraiSeal) mKeTraiSeal.visible = ktOpen < 0.6;
        if (mKeTraiOpen) mKeTraiOpen.visible = true;

        const rel = smoother(clamp01(q.relocated ?? 1));
        if (mShacks) mShacks.visible = rel < 0.92;
        if (mShacks && rel > 0) mShacks.position.y = -rel * 2.5;
        if (mGreenTop) mGreenTop.visible = rel > 0.15;

        // Hero 21m wall cutaway
        const cut = smoother(clamp01(q.cutaway ?? 0));
        if (earthCore) earthCore.position.set(earthHome.x, earthHome.y, earthHome.z + cut * 16.5);

        // Hero Gate 1:1 states
        const fl = smoother(clamp01(q.flood ?? 0));
        if (gFlood) {
          gFlood.visible = fl > 0.02;
          gFlood.position.y = lerp(-1.2, -0.15, fl);
        }
        if (gVongLau) gVongLau.visible = (q.story?.collapse ?? 0) < 0.05;
        if (gRope) gRope.visible = Boolean(q.rope);
        if (gArsenal) gArsenal.visible = Boolean(q.arsenal);
        if (gCannons) gCannons.visible = Boolean(q.cannons);
        if (gStables) gStables.visible = Boolean(q.stables);
        if (gLanterns) gLanterns.visible = Boolean(q.lanterns);
        gateNightGlow.visible = Boolean(q.lanterns);
        if (gKeTraiPlug) {
          gKeTraiPlug.visible = ktOpen < 0.95;
          gKeTraiPlug.position.set(plugHome.x, plugHome.y - ktOpen * 6.2, plugHome.z);
        }

        // Thủy Quan sluice panel lifting
        const sl = smoother(clamp01(q.sluice ?? 0.8));
        if (tqSluice) tqSluice.position.set(sluiceHome.x, sluiceHome.y + sl * 4.2, sluiceHome.z);

        // Tử Cấm Thành Đại Cung Môn eras
        const te = q.tctEra ?? "2026";
        if (dcmIntact) dcmIntact.visible = te === "1833";
        if (dcmRuins) dcmRuins.visible = te === "1947" || te === "2026";
        if (dcmTimber) dcmTimber.visible = te === "2026";

        story.update(t, q.story ?? {});
      },
    };
  },
};
