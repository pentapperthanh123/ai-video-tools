// Điện Thái Hòa (Ngai vàng triều Nguyễn chạm rồng + Bửu tán 1923 mái cong + đố bản nhất thi nhất họa + đèn lồng cung đình)
// và Xưởng phục chế Bảo tàng Cổ vật Cung đình Huế.
// Master-grade hero meshes built in Blender 5.3.1:
//   assets/src/blender/build_ngai_vang_thai_hoa.py -> models/ngai_vang_thai_hoa.glb
//   assets/src/blender/build_xuong_phuc_che.py     -> models/xuong_phuc_che_ngai.glb
import * as THREE from "three";
import { staticFile } from "remotion";
import { GLTFLoader, type GLTF } from "three/examples/jsm/loaders/GLTFLoader.js";
import { NOINK } from "../engine/ink";
import { twoTone } from "../engine/shade";
import { Batch, flat, glow } from "../kit";
import { clamp01, lerp, smoother, type SetParams } from "../spec";
import type { SetCtx, SetDef, SetInstance } from "./types";

const THAI_HOA_GLB = "models/ngai_vang_thai_hoa.glb";
const XUONG_GLB = "models/xuong_phuc_che_ngai.glb";

let thaiHoaPromise: Promise<GLTF> | null = null;
let loadedThaiHoa: GLTF | null = null;
let xuongPromise: Promise<GLTF> | null = null;
let loadedXuong: GLTF | null = null;

export const loadThaiHoaModel = (): Promise<GLTF> => {
  if (!thaiHoaPromise) {
    thaiHoaPromise = new GLTFLoader().loadAsync(staticFile(THAI_HOA_GLB)).then((g) => {
      loadedThaiHoa = g;
      return g;
    });
  }
  return thaiHoaPromise;
};

export const loadXuongModel = (): Promise<GLTF> => {
  if (!xuongPromise) {
    xuongPromise = new GLTFLoader().loadAsync(staticFile(XUONG_GLB)).then((g) => {
      loadedXuong = g;
      return g;
    });
  }
  return xuongPromise;
};

const MAT_CACHE = new Map<string, THREE.Material>();

const convertPalaceMesh = (obj: THREE.Object3D) => {
  obj.traverse((child) => {
    const m = child as THREE.Mesh;
    if (!m.isMesh) return;
    const orig = Array.isArray(m.material) ? m.material : [m.material];
    let isTransparent = false;
    let isGlow = false;
    const next = orig.map((raw) => {
      const std = raw as THREE.MeshStandardMaterial;
      const key = std.name || "default";
      if (key.includes("Glass")) isTransparent = true;
      if (key.includes("Glow")) isGlow = true;
      let cached = MAT_CACHE.get(key);
      if (!cached) {
        if (key === "TH_SeamGlow") {
          cached = glow("#fff5b0", 2.4);
        } else if (key === "TH_PearlGlow" || key === "WK_LampGlow") {
          cached = glow("#ffe280", 1.8);
        } else if (key === "TH_LanternGlow") {
          cached = glow("#ffcf6e", 1.45);
        } else if (key === "TH_Glass") {
          cached = new THREE.MeshBasicMaterial({
            color: "#b8e4fc",
            transparent: true,
            opacity: 0.24,
            depthWrite: false,
            side: THREE.DoubleSide,
          });
        } else if (key === "TH_GlassGlint") {
          cached = new THREE.MeshBasicMaterial({
            color: "#eefaff",
            transparent: true,
            opacity: 0.44,
            depthWrite: false,
            side: THREE.DoubleSide,
          });
        } else if (key.includes("Gold") || key.includes("Brass") || key.includes("Steel")) {
          cached = twoTone(
            new THREE.MeshPhongMaterial({
              color: std.color ? std.color.clone() : new THREE.Color("#edb938"),
              specular: "#d6c086",
              shininess: 54,
            }),
            0.25,
          );
        } else {
          cached = twoTone(
            new THREE.MeshLambertMaterial({
              color: std.color ? std.color.clone() : new THREE.Color("#a8241c"),
            }),
            1.0,
          );
        }
        MAT_CACHE.set(key, cached);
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

export type ThaiHoaParams = {
  /** true = tay ngai trái nguyên vẹn; false = hiện phần gốc gãy nham nhở */
  readonly armIntact?: boolean;
  /** 0 = ẩn 14 mảnh vỡ; >0..1 = 14 mảnh hữu cơ tách ra lơ lửng từ tay ngai trái */
  readonly shards?: number;
  /** 0..1 = đường mạch ghép ánh vàng mảnh dọc chỗ nối tay ngai trái (s8) */
  readonly seam?: number;
  /** "rope" = dây nhung mỏng (2025); "glass" = hàng rào kính cường lực + camera (2026); "none" = ẩn */
  readonly barrier?: "rope" | "glass" | "none";
  /** true = hiện thùng gỗ bảo quản đưa ngai thật về bảo tàng (s5) */
  readonly crate?: boolean;
  /** 0..1 = vệt quét đo tỉ lệ 1:1 lướt qua bản sao ngai trong điện (s5) */
  readonly replicaScan?: number;
  /** 0..1 = hai cánh cửa hậu điện mở đón nắng sớm (s7) */
  readonly doors?: number;
  /** 0..1 = bụi vàng cung đình bay nhẹ trong nắng (s1, s3, s7, s8) */
  readonly dust?: number;
  /** Bóng người ẩn mặt (an toàn tuyệt đối, không vẽ mặt/giống người thật) bước qua dây chắn ở s2 */
  readonly intruder?: { readonly x: number; readonly y?: number; readonly z: number; readonly yaw?: number; readonly step?: number };
};

export const THAI_HOA: SetDef = {
  id: "thaiHoa",
  preload: loadThaiHoaModel,
  build: (_ctx: SetCtx): SetInstance => {
    const G = new THREE.Group();
    const root = loadedThaiHoa ? loadedThaiHoa.scene.clone(true) : new THREE.Group();
    convertPalaceMesh(root);
    G.add(root);

    const buuTan = root.getObjectByName("BuuTan_Canopy") ?? null;
    const hallInt = root.getObjectByName("Hall_Interior") ?? null;
    for (const noCast of [buuTan, hallInt]) {
      noCast?.traverse((c) => {
        if ((c as THREE.Mesh).isMesh) c.castShadow = false;
      });
    }

    const leftIntact = root.getObjectByName("Throne_LeftArm_Intact") ?? null;
    const leftStump = root.getObjectByName("Throne_LeftArm_Stump") ?? null;
    const repairSeam = root.getObjectByName("Repair_Seam") ?? null;
    const ropeBarrier = root.getObjectByName("Barrier_VelvetRope") ?? null;
    const glassBarrier = root.getObjectByName("Barrier_GlassFence") ?? null;
    const crateObj = root.getObjectByName("Museum_Crate") ?? null;
    const doorL = root.getObjectByName("Hall_Door_L") ?? null;
    const doorR = root.getObjectByName("Hall_Door_R") ?? null;

    if (repairSeam) {
      repairSeam.traverse((c) => {
        if ((c as THREE.Mesh).isMesh) c.layers.set(NOINK);
      });
    }

    // Collect all 14 organic shards with home coordinates & smooth radial explode arcs
    const shards: Array<{ obj: THREE.Object3D; home: THREE.Vector3; dir: THREE.Vector3; spin: THREE.Vector3 }> = [];
    for (let i = 1; i <= 14; i++) {
      const obj = root.getObjectByName(`Shard_${String(i).padStart(2, "0")}`);
      if (!obj) continue;
      const home = obj.position.clone();
      const ang = ((i - 1) / 14) * Math.PI * 2 + 0.38;
      const radial = 0.65 + (i % 4) * 0.26;
      const dir =
        i === 1
          ? new THREE.Vector3(-0.34, -0.18, 0.44)
          : new THREE.Vector3(
              -0.46 - Math.abs(Math.cos(ang)) * radial * 0.85,
              0.08 + Math.sin(ang) * 0.52,
              0.20 + Math.cos(ang * 1.3) * 0.48,
            );
      const spin =
        i === 1
          ? new THREE.Vector3(0.22, -0.20, 0.14)
          : new THREE.Vector3(
              ((i % 3) - 1) * 0.50 + 0.20,
              (((i * 7) % 5) - 2) * 0.42,
              (((i * 5) % 3) - 1) * 0.36,
            );
      shards.push({ obj, home, dir, spin });
    }

    // Warm golden morning sunbeam shaft streaming through open back doors in s7
    const beamMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color("#ffe7a0").multiplyScalar(1.2),
      transparent: true,
      opacity: 0,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const sunBeam = new THREE.Mesh(new THREE.PlaneGeometry(5.8, 12.0), beamMat);
    sunBeam.position.set(0, 3.6, -5.8);
    sunBeam.rotation.set(-0.42, 0, 0);
    sunBeam.layers.set(NOINK);
    sunBeam.visible = false;
    G.add(sunBeam);

    // Subtle glowing 1:1 replica measurement ring sweeping over the throne in s5
    const scanMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color("#7ce8ff").multiplyScalar(1.6),
      transparent: true,
      opacity: 0,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const scanRing = new THREE.Mesh(new THREE.RingGeometry(1.42, 1.54, 40).rotateX(-Math.PI / 2), scanMat);
    scanRing.position.set(0, 2.0, -0.45);
    scanRing.layers.set(NOINK);
    scanRing.visible = false;
    G.add(scanRing);

    // Drifting imperial golden dust motes (atmosphere in s1, s3, s7, s8)
    const dustG = new THREE.Group();
    const dustMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color("#ffe796").multiplyScalar(1.8),
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
    });
    const dustGeo = new THREE.SphereGeometry(0.032, 6, 5);
    const dustNodes: Array<{ m: THREE.Mesh; base: THREE.Vector3; ph: number; sp: number }> = [];
    for (let i = 0; i < 24; i++) {
      const m = new THREE.Mesh(dustGeo, dustMat);
      m.layers.set(NOINK);
      const a = i * 2.39996;
      const r = 1.0 + (i % 5) * 0.52;
      const base = new THREE.Vector3(Math.cos(a) * r, 1.8 + ((i * 7) % 10) * 0.34, Math.sin(a) * r * 0.8 + 0.5);
      dustG.add(m);
      dustNodes.push({ m, base, ph: i * 1.13, sp: 0.55 + (i % 4) * 0.16 });
    }
    dustG.visible = false;
    G.add(dustG);

    // Anonymous dark silhouette figure (NO face, NO recognizable likeness — strict safety rule in brief.md)
    const silG = new THREE.Group();
    const silMat = flat("#2c2533");
    const sb = new Batch();
    sb.add(new THREE.CapsuleGeometry(0.24, 0.64, 6, 12).translate(0, 0.96, 0), silMat)
      .add(new THREE.SphereGeometry(0.19, 14, 10).translate(0, 1.56, 0), silMat);
    sb.build(silG, { cast: true, receive: false });
    const silLegs: THREE.Mesh[] = [];
    const silArms: THREE.Mesh[] = [];
    for (const s of [-1, 1]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.075, 0.78, 10).translate(0, -0.39, 0), silMat);
      leg.position.set(s * 0.12, 0.78, 0);
      leg.castShadow = true;
      silG.add(leg);
      silLegs.push(leg);
      const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.052, 0.54, 10).translate(0, -0.27, 0), silMat);
      arm.position.set(s * 0.25, 1.24, 0);
      arm.rotation.z = s * 0.14;
      arm.castShadow = true;
      silG.add(arm);
      silArms.push(arm);
    }
    silG.visible = false;
    G.add(silG);

    return {
      group: G,
      fogScale: 4.5,
      update: (t: number, p: SetParams) => {
        const q = p as ThaiHoaParams;
        const intact = q.armIntact ?? true;
        if (leftIntact) leftIntact.visible = intact;
        if (leftStump) leftStump.visible = !intact;

        const sh = clamp01(q.shards ?? 0);
        for (let i = 0; i < shards.length; i++) {
          const item = shards[i];
          item.obj.visible = sh > 0.005;
          if (!item.obj.visible) continue;
          const e = smoother(sh);
          const bob = Math.sin(t * 1.85 + i * 0.7) * 0.04 * e;
          item.obj.position.set(
            item.home.x + item.dir.x * e,
            item.home.y + item.dir.y * e + bob,
            item.home.z + item.dir.z * e,
          );
          item.obj.rotation.set(
            item.spin.x * e + Math.sin(t * 0.9 + i) * 0.07 * e,
            item.spin.y * e + Math.cos(t * 0.8 + i) * 0.09 * e,
            item.spin.z * e,
          );
        }

        const sm = clamp01(q.seam ?? 0);
        if (repairSeam) {
          repairSeam.visible = sm > 0.01;
          const pulse = 0.85 + 0.25 * Math.sin(t * 3.8);
          repairSeam.scale.setScalar(1.0 + 0.004 * pulse);
        }

        const bar = q.barrier ?? "rope";
        if (ropeBarrier) ropeBarrier.visible = bar === "rope";
        if (glassBarrier) glassBarrier.visible = bar === "glass";
        if (crateObj) crateObj.visible = Boolean(q.crate);

        const rs = clamp01(q.replicaScan ?? 0);
        scanRing.visible = rs > 0.02 && rs < 0.98;
        if (scanRing.visible) {
          scanRing.position.y = lerp(1.55, 4.75, smoother(rs));
          scanMat.opacity = 0.65 * Math.sin(rs * Math.PI);
        }

        const ds = clamp01(q.dust ?? 0);
        dustG.visible = ds > 0.02;
        if (dustG.visible) {
          dustMat.opacity = 0.68 * ds;
          for (const d0 of dustNodes) {
            d0.m.position.set(
              d0.base.x + Math.sin(t * d0.sp + d0.ph) * 0.16,
              d0.base.y + ((t * 0.18 * d0.sp + d0.ph) % 1.4) - 0.7,
              d0.base.z + Math.cos(t * d0.sp * 0.8 + d0.ph) * 0.14,
            );
            d0.m.scale.setScalar(0.65 + 0.45 * Math.sin(t * 2.4 + d0.ph));
          }
        }

        const d = smoother(clamp01(q.doors ?? 0));
        if (doorL) doorL.rotation.y = -1.18 * d;
        if (doorR) doorR.rotation.y = 1.18 * d;
        sunBeam.visible = d > 0.08;
        beamMat.opacity = 0.18 * d;

        if (q.intruder) {
          silG.visible = true;
          silG.position.set(q.intruder.x, q.intruder.y ?? 0, q.intruder.z);
          silG.rotation.y = q.intruder.yaw ?? Math.PI;
          const sw = Math.sin((q.intruder.step ?? t) * 5.2) * 0.42;
          silLegs[0].rotation.x = sw;
          silLegs[1].rotation.x = -sw;
          silArms[0].rotation.x = -sw * 0.65;
          silArms[1].rotation.x = sw * 0.65;
        } else {
          silG.visible = false;
        }
      },
    };
  },
};

export type XuongParams = {
  /** 0 = 14 mảnh xếp gọn trên tấm nỉ; 1 = lắp ghép hoàn chỉnh vào tay ngai trái */
  readonly assemble?: number;
  /** 0..1 = lá vàng thật 24K hạ nhẹ xuống thếp lên chỗ ghép */
  readonly gild?: number;
};

export const XUONG_PHUC_CHE: SetDef = {
  id: "xuongPhucChe",
  preload: loadXuongModel,
  build: (_ctx: SetCtx): SetInstance => {
    const G = new THREE.Group();
    const root = loadedXuong ? loadedXuong.scene.clone(true) : new THREE.Group();
    convertPalaceMesh(root);
    G.add(root);

    const goldSheet = root.getObjectByName("Work_GoldLeafSheet") ?? null;
    const goldHome = goldSheet ? goldSheet.position.clone() : new THREE.Vector3(-0.45, 1.82, 0);

    const shards: Array<{ obj: THREE.Object3D; home: THREE.Vector3; tray: THREE.Vector3; rot0: THREE.Euler }> = [];
    for (let i = 1; i <= 14; i++) {
      const obj = root.getObjectByName(`Work_Shard_${String(i).padStart(2, "0")}`);
      if (!obj) continue;
      const home = obj.position.clone();
      const col = (i - 1) % 7;
      const row = Math.floor((i - 1) / 7);
      const tray = new THREE.Vector3(-1.46 + col * 0.30, 1.49, 0.42 + row * 0.30);
      const rot0 = new THREE.Euler(0.15 * ((i % 3) - 1), 0.35 * ((i % 5) - 2), 0.12 * (i % 2 ? 1 : -1));
      shards.push({ obj, home, tray, rot0 });
    }

    return {
      group: G,
      fogScale: 5.0,
      update: (t: number, p: SetParams) => {
        const q = p as XuongParams;
        const a = clamp01(q.assemble ?? 0.5);
        for (let i = 0; i < shards.length; i++) {
          const item = shards[i];
          const start = (i / 14) * 0.60;
          const u = smoother(clamp01((a - start) / 0.30));
          const lift = Math.sin(u * Math.PI) * 0.28;
          item.obj.position.set(
            lerp(item.tray.x, item.home.x, u),
            lerp(item.tray.y, item.home.y, u) + lift,
            lerp(item.tray.z, item.home.z, u),
          );
          item.obj.rotation.set(
            lerp(item.rot0.x, 0, u),
            lerp(item.rot0.y, 0, u),
            lerp(item.rot0.z, 0, u),
          );
        }
        const g = clamp01(q.gild ?? 0);
        if (goldSheet) {
          goldSheet.visible = g > 0.02;
          if (goldSheet.visible) {
            const eg = smoother(g);
            goldSheet.position.set(
              lerp(1.68, goldHome.x, eg),
              lerp(1.52, goldHome.y - 0.04, eg) + Math.sin(eg * Math.PI) * 0.55,
              lerp(0.02, goldHome.z, eg),
            );
            goldSheet.rotation.set(Math.sin(t * 2.6) * 0.08 * (1 - eg), 0, Math.sin(eg * Math.PI) * 0.18);
          }
        }
      },
    };
  },
};
