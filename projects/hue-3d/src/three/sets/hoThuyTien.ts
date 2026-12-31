// Công viên nước Hồ Thủy Tiên (đồi Thiên An, Huế) — V3 Master-Sculpted & Hand-Painted Textured Set:
//   - ho_thuy_tien_rong.glb  : Tượng rồng SUBSURF 20m phủ vảy/vân mây vẽ tay + vòm thủy cung xanh-trắng đục ô cửa tròn chuẩn xác + 3 cầu chữ Y + nhà thủy tạ nhỏ
//   - ho_thuy_tien_park.glb  : Kè hồ 3 bậc, đường đá granite 20 tỷ lát lưới, sân khấu nhạc nước 2.500 chỗ, máng trượt U-trough + rễ cây, hồ mosaic nứt + 3 cá sấu SUBSURF
//   - ho_thuy_tien_props.glb : Cổng chào HỒ THỦY T_ÊN phủ rêu 2011, dàn đèn quay MV quốc tế, cần cẩu quả tạ phá dỡ 2024
//   - Studio native Hue-3D environment: `ctx.water` hồ nước động, địa hình đồi Thiên An phủ `grassHD`, núi xa `ctx.hills` & rừng thông `tree()` (props.ts)!
import * as THREE from "three";
import { staticFile } from "remotion";
import { GLTFLoader, type GLTF } from "three/examples/jsm/loaders/GLTFLoader.js";
import { NOINK } from "../engine/ink";
import { grassHD } from "../engine/paint";
import { twoTone } from "../engine/shade";
import { Batch, flat, glow, lam, rng } from "../kit";
import { tree, type TreeKind } from "../props";
import { clamp01, lerp, smoother, type SetParams } from "../spec";
import { buildStory, type StoryParams } from "./hoThuyTienStory";
import type { SetCtx, SetDef, SetInstance } from "./types";

const RONG_GLB = "models/ho_thuy_tien_rong.glb";
const PARK_GLB = "models/ho_thuy_tien_park.glb";
const PROPS_GLB = "models/ho_thuy_tien_props.glb";

let preloadPromise: Promise<[GLTF, GLTF, GLTF]> | null = null;
let loadedModels: [GLTF, GLTF, GLTF] | null = null;

export const loadHoThuyTienModels = (): Promise<[GLTF, GLTF, GLTF]> => {
  if (!preloadPromise) {
    const loader = new GLTFLoader();
    preloadPromise = Promise.all([
      loader.loadAsync(staticFile(RONG_GLB)),
      loader.loadAsync(staticFile(PARK_GLB)),
      loader.loadAsync(staticFile(PROPS_GLB)),
    ]).then((res) => {
      loadedModels = res;
      return res;
    });
  }
  return preloadPromise;
};

/** Wrap every Blender-exported material in studio `twoTone(...)` WHILE PRESERVING packed UV `std.map` textures! */
const convertParkMesh = (obj: THREE.Object3D, matCache: Map<string, THREE.Material>) => {
  obj.traverse((child) => {
    const m = child as THREE.Mesh;
    if (!m.isMesh) return;
    const orig = Array.isArray(m.material) ? m.material : [m.material];
    let isTransparent = false;
    let isGlow = false;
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
      if (baseKey === "HT_Glass" || baseKey === "HT_SpotBeam") isTransparent = true;
      if (baseKey.includes("Glow")) isGlow = true;
      let cached = matCache.get(key);
      if (!cached) {
        if (baseKey === "HT_DragonEyeGlow" || baseKey === "HT_CrocEyeGlow") {
          cached = glow("#ffbe33", 1.75);
        } else if (baseKey === "HT_TankAquaGlow") {
          cached = tex
            ? new THREE.MeshBasicMaterial({ map: tex, color: new THREE.Color("#b4f6ff").multiplyScalar(1.30), toneMapped: true })
            : glow("#4ee8ff", 1.50);
        } else if (baseKey === "HT_WaterJetGlow") {
          cached = glow("#b8f5ff", 1.55);
        } else if (baseKey === "HT_LampGlow" || baseKey === "HT_SpotGlow") {
          cached = glow("#ffe694", 2.05);
        } else if (baseKey === "HT_WarnRedGlow") {
          cached = glow("#ff3b30", 2.25);
        } else if (baseKey === "HT_Glass") {
          cached = new THREE.MeshBasicMaterial({
            color: "#9ce6ff",
            transparent: true,
            opacity: 0.30,
            depthWrite: false,
            side: THREE.DoubleSide,
          });
        } else if (baseKey === "HT_SpotBeam") {
          cached = new THREE.MeshBasicMaterial({
            color: "#ffeaa8",
            transparent: true,
            opacity: 0.065,
            depthWrite: false,
            side: THREE.DoubleSide,
          });
        } else if (baseKey === "HT_PoolWater2004") {
          cached = twoTone(
            new THREE.MeshPhongMaterial({
              color: new THREE.Color("#2996ba"),
              specular: "#c8f6ff",
              shininess: 72,
            }),
            0.35,
          );
        } else if (
          baseKey.includes("Slide") ||
          baseKey.includes("Crane") ||
          baseKey.includes("LetterBlue") ||
          baseKey.includes("Steel") ||
          baseKey === "HT_DragonEyeSclera" ||
          baseKey === "HT_DragonEyeIris"
        ) {
          cached = twoTone(
            new THREE.MeshPhongMaterial({
              color: tex ? new THREE.Color("#ffffff") : (std.color ? std.color.clone() : new THREE.Color("#4e7c9e")),
              ...(tex ? { map: tex } : {}),
              specular: "#d8dce0",
              shininess: baseKey === "HT_DragonEyeIris" ? 64 : 44,
            }),
            0.40,
          );
        } else {
          cached = twoTone(
            new THREE.MeshLambertMaterial({
              color: tex ? new THREE.Color("#ffffff") : (std.color ? std.color.clone() : new THREE.Color("#8b948e")),
              ...(tex ? { map: tex } : {}),
            }),
            0.90,
          );
        }
        matCache.set(key, cached);
      }
      return cached;
    });
    m.material = Array.isArray(m.material) ? next : next[0];
    if (isTransparent || isGlow) {
      m.layers.set(NOINK);
      m.castShadow = false;
      m.receiveShadow = false;
    } else {
      m.castShadow = true;
      m.receiveShadow = true;
    }
  });
};

/** Undulating đồi Thiên An terrain height around the circular lake (Three.js X, Z coordinates; lake radius ~34.5m). */
const thienAnY = (x: number, z: number): number => {
  const r = Math.hypot(x, z);
  if (r < 34.5) return -1.8; // Lake basin floor beneath ctx.water
  // Keep entrance gate plaza (-24, 49.5), amphitheater (-42, 2), and water slides (46, 15) flat at y=1.45!
  const flatZone =
    Math.hypot(x + 24, z - 49) < 16 ||
    Math.hypot(x + 42, z - 2) < 22 ||
    Math.hypot(x - 46, z - 15) < 17 ||
    (r < 44.5);
  if (flatZone) return 1.45;
  // Gentle forested đồi Thiên An ridge rising behind the lake (-Z in Three.js = North!) and along flanks
  const rise = clamp01((r - 44.5) / 42.0);
  const backBoost = clamp01((-z - 26) / 62.0) * 6.8;
  const sideBoost = clamp01((Math.abs(x) - 52) / 42.0) * 5.2;
  const undul = 1.4 * Math.sin(x * 0.075 + 0.8) * Math.cos(z * 0.068) + 0.8 * Math.sin(x * 0.04 - z * 0.05);
  return 1.45 + (backBoost + sideBoost) * (rise * rise) + undul * rise;
};

export type HoThuyTienParams = {
  readonly era?: "2004" | "abandoned" | "2024" | "2026";
  readonly cutaway?: number;
  readonly mist?: number;
  readonly birds?: number;
  readonly fountains?: number;
  readonly gateClose?: number;
  readonly crocs?: boolean;
  readonly ranger?: number;
  readonly mvRig?: boolean;
  readonly crane?: { readonly show: boolean; readonly swing: number; readonly retract: number; readonly demolish: number };
  readonly granite?: number;
  readonly safetySign?: boolean;
  /** no trees between the south bank and the lens */
  readonly openView?: boolean;
  /** people and events of the scene (hoThuyTienStory.ts) */
  readonly story?: StoryParams;
};

export const HO_THUY_TIEN: SetDef = {
  id: "hoThuyTien",
  preload: loadHoThuyTienModels,
  build: (ctx: SetCtx): SetInstance => {
    const G = new THREE.Group();
    const matCache = new Map<string, THREE.Material>();

    const rongRoot = loadedModels ? loadedModels[0].scene.clone(true) : new THREE.Group();
    const parkRoot = loadedModels ? loadedModels[1].scene.clone(true) : new THREE.Group();
    const propsRoot = loadedModels ? loadedModels[2].scene.clone(true) : new THREE.Group();

    convertParkMesh(rongRoot, matCache);
    convertParkMesh(parkRoot, matCache);
    convertParkMesh(propsRoot, matCache);

    G.add(rongRoot, parkRoot, propsRoot);

    // ---- 1. STUDIO NATIVE ANIMATED LAKE WATER (`ctx.water`) & DISTANT HUẾ MOUNTAINS (`ctx.hills`) ----
    const lakeGeo = new THREE.CircleGeometry(34.2, 64);
    lakeGeo.rotateX(-Math.PI / 2);
    const lakeMesh = ctx.water(lakeGeo);
    lakeMesh.position.y = 0.02;
    G.add(lakeMesh);

    ctx.hills(G, { r: 420, y: 1.5, color: "#4e7c63", seed: 13 });

    // ---- 2. LUSH `grassHD()` UNDULATING ĐỒI THIÊN AN TERRAIN + 95 STUDIO `hue-3d` PINE FOREST TREES ----
    const envBatch = new Batch();
    const grassMat = lam("httGrass", () => ({ map: grassHD(), color: "#9eb893" }));
    const terrG = new THREE.PlaneGeometry(240, 240, 72, 72);
    terrG.rotateX(-Math.PI / 2);
    const posAttr = terrG.getAttribute("position") as THREE.BufferAttribute;
    const uvAttr = terrG.getAttribute("uv") as THREE.BufferAttribute;
    for (let i = 0; i < posAttr.count; i++) {
      const x = posAttr.getX(i);
      const z = posAttr.getZ(i);
      posAttr.setY(i, thienAnY(x, z));
      uvAttr.setXY(i, x / 7.5, z / 7.5);
    }
    terrG.computeVertexNormals();
    envBatch.add(terrG, grassMat);

    // Lush đồi Thiên An pine forest using studio `props.ts` `tree()` (crisp layered Hue-3D toon style!)
    const r = rng(2004);
    // trees between the south bank and the lens stand in a batch of their own: shots from there leave them out (openView)
    const nearBatch = new Batch(), nearG = new THREE.Group();
    G.add(nearG);
    const putTree = (x: number, z: number, kind: TreeKind, s: number, seed: number) => {
      const y = thienAnY(x, z);
      if (y < 1.2) return;
      tree(z > 42 && Math.abs(x) < 24 ? nearBatch : envBatch, x, y - 0.15, z, { kind, s, seed });
    };
    // Dense pine backdrop ridge behind the dragon (North / -Z in Three.js, visible in bvh_05.jpg, s1a, s2b, s7, Cover!)
    for (let i = 0; i < 48; i++) {
      const deg = -168 + i * 3.5; // Semi-circle behind the circular lake
      const ang = (deg * Math.PI) / 180;
      const dist = 46.5 + (i % 4) * 5.8 + r() * 3.2;
      const tx = Math.cos(ang) * dist;
      const tz = Math.sin(ang) * dist;
      // Keep amphitheater (-42, 2) and slide area (46, 15) clear!
      if (Math.hypot(tx + 42, tz - 2) < 22 || Math.hypot(tx - 46, tz - 15) < 16) continue;
      const kind: TreeKind = (["pine", "pine", "tall", "round"] as const)[i % 4];
      putTree(tx, tz, kind, 1.15 + (i % 3) * 0.25 + r() * 0.18, 10 + i);
    }
    // Second & third lush taller ridges of Thiên An pines crowning the back hill skyline (bvh_05.jpg!)
    for (let i = 0; i < 30; i++) {
      const tx = -84 + i * 5.8 + (r() - 0.5) * 2.5;
      const tz = -56 - (i % 3) * 8.0 - r() * 4.5;
      putTree(tx, tz, i % 3 === 0 ? "tall" : "pine", 1.55 + r() * 0.40, 80 + i);
    }
    for (let i = 0; i < 28; i++) {
      const tx = -92 + i * 6.8 + (r() - 0.5) * 3.0;
      const tz = -76 - (i % 2) * 10.0 - r() * 5.0;
      putTree(tx, tz, i % 2 === 0 ? "pine" : "tall", 1.85 + r() * 0.45, 140 + i);
    }
    // Lush framing foliage around Entrance Portal (-24, 45), Amphitheater edges, Slide hill & Lakeside promenade!
    for (const [tx, tz, kind, s] of [
      [-34.5, 45.5, "round", 1.25], [-32.5, 41.0, "tall", 1.35], [-13.5, 44.5, "tall", 1.30],
      [-11.8, 48.0, "pine", 1.20], [-20.0, 38.5, "pine", 1.10], [-28.5, 38.0, "round", 1.05],
      [-15.5, 42.5, "bush", 1.15], [-31.0, 46.8, "bush", 1.10],
      [34.5, 41.0, "pine", 1.20], [23.0, 45.5, "round", 1.15], [14.0, 47.5, "pine", 1.15],
      [-6.0, 49.0, "round", 1.10], [4.5, 49.5, "pine", 1.15],
      [56.5, 8.0, "pine", 1.30], [58.0, 18.0, "tall", 1.25], [35.5, 25.0, "bush", 1.20],
      [-62.0, 12.0, "pine", 1.35], [-60.0, -12.0, "pine", 1.35], [-32.0, 20.0, "bush", 1.05],
    ] as const) {
      putTree(tx, tz, kind, s, Math.round(Math.abs(tx * 7 + tz * 3)));
    }
    // Soft low landscaping shrubs along the 2025 granite walkway lawn border
    for (let deg = 45; deg <= 135; deg += 15) {
      const a = (deg * Math.PI) / 180;
      putTree(Math.cos(a) * 43.4, Math.sin(a) * 43.4, "bush", 0.85 + (deg % 2) * 0.25, 200 + deg);
    }
    envBatch.build(G, { cast: false, receive: true });
    nearBatch.build(nearG, { cast: false, receive: true });

    // Disable shadow casting on embankment so directional sun stays crisp on the dragon & characters
    const terrainEmb = parkRoot.getObjectByName("Terrain_ThienAn") ?? null;
    terrainEmb?.traverse((c) => {
      if ((c as THREE.Mesh).isMesh) c.castShadow = false;
    });

    // Grab named interactive sub-objects
    const frontShell = rongRoot.getObjectByName("Aquarium_FrontShell") ?? null;
    const glassIntact = rongRoot.getObjectByName("Aquarium_GlassIntact") ?? null;
    const glassBroken = rongRoot.getObjectByName("Aquarium_GlassBroken") ?? null;
    const mossVines = rongRoot.getObjectByName("Dragon_MossVines") ?? null;
    const safetySign = rongRoot.getObjectByName("Safety_Sign") ?? null;

    const flags2004 = parkRoot.getObjectByName("Festive_2004_Flags") ?? null;
    const fountains = parkRoot.getObjectByName("Fountain_Jets") ?? null;
    const stageBasinClean = parkRoot.getObjectByName("Stage_BasinClean2004") ?? null;
    const poolWater2004 = parkRoot.getObjectByName("Slide_PoolWater2004") ?? null;
    const slideRoots = parkRoot.getObjectByName("Slide_Roots") ?? null;
    const crocsObj = parkRoot.getObjectByName("DryPool_Crocs") ?? null;
    const rangerCage = parkRoot.getObjectByName("Ranger_Cage") ?? null;
    const promenade = parkRoot.getObjectByName("Promenade_Granite") ?? null;
    const parkLamps = parkRoot.getObjectByName("Park_Lamps") ?? null;
    const oldBuildings = parkRoot.getObjectByName("Old_Buildings") ?? null;

    const parkGate = propsRoot.getObjectByName("Park_Gate") ?? null;
    const gateLeafL = propsRoot.getObjectByName("Gate_LeafL") ?? null;
    const gateLeafR = propsRoot.getObjectByName("Gate_LeafR") ?? null;
    const gateChain = propsRoot.getObjectByName("Gate_Chain") ?? null;
    const mvRig = propsRoot.getObjectByName("MV_FilmRig") ?? null;
    const craneSys = propsRoot.getObjectByName("Crane_System") ?? null;
    const pendulum = propsRoot.getObjectByName("Wrecking_Pendulum") ?? null;

    const frontHome = frontShell ? frontShell.position.clone() : new THREE.Vector3();
    const pendHome = pendulum ? pendulum.position.clone() : new THREE.Vector3(6.2, 21.0, 5.8);
    const oldHomeY = oldBuildings ? oldBuildings.position.y : 0;
    const rangerHome = rangerCage ? rangerCage.position.clone() : new THREE.Vector3();

    // Soft floating mist ribbons hovering over Hồ Thủy Tiên
    const mistG = new THREE.Group();
    const mistMat = new THREE.MeshBasicMaterial({
      color: "#d8f0f6",
      transparent: true,
      opacity: 0,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const mistBands: Array<{ m: THREE.Mesh; x0: number; y0: number; z0: number; sp: number }> = [];
    for (let i = 0; i < 6; i++) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(24 + (i % 3) * 8, 4.5), mistMat);
      m.layers.set(NOINK);
      const x0 = ((i % 3) - 1) * 10;
      const y0 = 1.6 + (i % 2) * 2.2;
      const z0 = 9.5 + i * 2.4;
      m.position.set(x0, y0, z0);
      mistG.add(m);
      mistBands.push({ m, x0, y0, z0, sp: 0.45 + i * 0.12 });
    }
    mistG.visible = false;
    G.add(mistG);

    // 7 stylized crisp white birds swooping out from the dragon's open jaws in s01!
    const birdG = new THREE.Group();
    const birdMat = flat("#f6f8f5");
    const wingGeo = new THREE.BoxGeometry(0.58, 0.05, 0.22);
    const birds: Array<{ g: THREE.Group; wL: THREE.Mesh; wR: THREE.Mesh; seed: number }> = [];
    for (let i = 0; i < 7; i++) {
      const bg = new THREE.Group();
      const body = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.45, 6).rotateX(Math.PI / 2), birdMat);
      body.layers.set(NOINK);
      const wL = new THREE.Mesh(wingGeo, birdMat);
      wL.position.set(-0.28, 0, 0);
      wL.layers.set(NOINK);
      const wR = new THREE.Mesh(wingGeo, birdMat);
      wR.position.set(0.28, 0, 0);
      wR.layers.set(NOINK);
      bg.add(body, wL, wR);
      birdG.add(bg);
      birds.push({ g: bg, wL, wR, seed: i });
    }
    birdG.visible = false;
    G.add(birdG);

    // the "I" of TIÊN that the gate had lost by the time of the photographs is still there while the park is open
    const letterI = new THREE.Mesh(new THREE.BoxGeometry(0.115, 0.42, 0.2), flat("#2f6fb0"));
    letterI.position.set(-22.70, 5.725, 45.66);
    // openings in the floors where the spiral stairs pass
    const stairWells = new THREE.Group();
    for (const [y, r] of [[5.18, 2.3], [7.82, 1.95], [8.08, 1.95], [4.92, 2.3]] as const) {
      const m = new THREE.Mesh(new THREE.RingGeometry(0.4, r, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: "#2c3340", side: THREE.DoubleSide }));
      m.position.set(0, y, -0.2);
      stairWells.add(m);
    }
    G.add(letterI, stairWells);

    const story = buildStory(G, { rong: rongRoot, crocs: crocsObj, promenade, lamps: parkLamps, oldHouses: oldBuildings });

    return {
      group: G,
      fogScale: 5.5,
      update: (t: number, p: SetParams) => {
        const q = p as HoThuyTienParams;
        const era = q.era ?? "abandoned";
        nearG.visible = !q.openView;
        letterI.visible = era === "2004";
        stairWells.visible = (q.cutaway ?? 0) > 0.05;

        if (mossVines) mossVines.visible = era === "abandoned" || era === "2024";
        if (flags2004) flags2004.visible = era === "2004";
        if (stageBasinClean) stageBasinClean.visible = era === "2004";
        if (poolWater2004) poolWater2004.visible = era === "2004";
        if (slideRoots) slideRoots.visible = era === "abandoned" || era === "2024";
        if (safetySign) safetySign.visible = q.safetySign ?? era === "2026";

        // 3D Cutaway front shell (s05!)
        const cut = smoother(clamp01(q.cutaway ?? 0));
        if (frontShell) {
          frontShell.visible = cut < 0.98;
          frontShell.position.set(frontHome.x + cut * 10.5, frontHome.y, frontHome.z + cut * 3.0);
        }
        if (glassIntact) glassIntact.visible = era === "2004" && cut < 0.15;
        if (glassBroken) glassBroken.visible = (era === "abandoned" || era === "2024") && cut < 0.15;

        // Fountains (s03): pivoted directly at water surface -> grows smoothly upward with pulsing spray!
        const fj = clamp01(q.fountains ?? (era === "2004" ? 1 : 0));
        if (fountains) {
          fountains.visible = fj > 0.02;
          if (fountains.visible) {
            const pulse = 0.90 + 0.12 * Math.sin(t * 5.8);
            fountains.scale.set(1, (0.28 + 0.72 * fj) * pulse, 1);
          }
        }

        // Crocodiles & Wildlife Ranger Rescue Cage (s06)
        if (crocsObj) crocsObj.visible = Boolean(q.crocs);
        const rg = smoother(clamp01(q.ranger ?? 0));
        if (rangerCage) {
          rangerCage.visible = rg > 0.02;
          if (rangerCage.visible) {
            rangerCage.position.set(rangerHome.x - (1 - rg) * 4.5, rangerHome.y, rangerHome.z);
          }
        }

        // Entrance gate barrier arm closing (s04)
        if (parkGate) {
          const gClose = smoother(clamp01(q.gateClose ?? 1));
          if (gateLeafL) gateLeafL.rotation.y = lerp(1.35, 0.0, gClose);
          if (gateLeafR) gateLeafR.rotation.y = lerp(-1.35, 0.0, gClose);
          if (gateChain) gateChain.visible = gClose > 0.86;
        }

        // International MV cinema lighting rig (s08)
        if (mvRig) mvRig.visible = Boolean(q.mvRig);

        // 2024 Year of the Dragon Crane & Wrecking Ball Pendulum + old buildings demolition (s09)
        const cr = q.crane;
        if (craneSys) {
          craneSys.visible = Boolean(cr?.show);
          if (pendulum && cr?.show) {
            pendulum.rotation.z = cr.swing * 0.52;
            pendulum.position.set(pendHome.x, pendHome.y + cr.retract * 4.8, pendHome.z);
          }
        }
        if (oldBuildings) {
          const dem = smoother(clamp01(cr?.demolish ?? (era === "2026" ? 1 : 0)));
          oldBuildings.visible = dem < 0.96;
          oldBuildings.position.y = oldHomeY - dem * 6.5;
        }

        // 20B VND Circular Granite Promenade & Modern Mushroom Lamps (s10..s12)
        const gr = smoother(clamp01(q.granite ?? (era === "2026" ? 1 : 0)));
        if (promenade) {
          promenade.visible = gr > 0.02;
          promenade.position.y = lerp(-0.55, 0.0, gr);
        }
        if (parkLamps) {
          parkLamps.visible = gr > 0.20;
          parkLamps.position.y = lerp(-4.5, 0.0, clamp01((gr - 0.20) / 0.65));
        }

        // Lake mist & birds (s01, s06, s07, s08)
        const ms = clamp01(q.mist ?? 0);
        mistG.visible = ms > 0.02;
        if (mistG.visible) {
          mistMat.opacity = 0.22 * ms;
          for (const b of mistBands) {
            b.m.position.x = b.x0 + Math.sin(t * 0.35 * b.sp) * 2.5;
          }
        }

        const bd = clamp01(q.birds ?? 0);
        birdG.visible = bd > 0.01 && bd < 0.99;
        if (birdG.visible) {
          for (const b of birds) {
            const u = clamp01(bd * 1.25 - b.seed * 0.05);
            const spread = (b.seed - 3) * 1.8;
            b.g.position.set(
              1.6 + spread * u * 2.0,
              15.0 + u * (3.0 + (b.seed % 3) * 1.2),
              5.6 + u * 26.0,
            );
            const flap = Math.sin(t * 14.0 + b.seed * 1.7) * 0.65;
            b.wL.rotation.z = flap;
            b.wR.rotation.z = -flap;
          }
        }

        // last: the events may take over a part of the place (crocodiles, path, lamps, old house)
        story.update(t, q.story ?? {});
      },
    };
  },
};
