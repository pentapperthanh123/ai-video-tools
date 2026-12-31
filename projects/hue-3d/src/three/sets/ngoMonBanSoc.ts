// EP14 (Ngọ Môn - Vua phát lịch / Lễ Ban Sóc): Master set pairing Blender `hoang_thanh_hue.glb` (HT_HeroNgoMon)
// & `ban_soc_props.glb` (án vàng, bàn vàng, hòm lịch vẽ rồng, kiệu vua, voi, ngựa, chuông trống Lầu Ngũ Phụng,
// bàn soạn lịch, điện thoại, sớ 1889) with `ngoMonBanSocStory.ts` actors and native Sông Kim Thủy water.
import * as THREE from "three";
import { staticFile } from "remotion";
import { GLTFLoader, type GLTF } from "three/examples/jsm/loaders/GLTFLoader.js";
import { NOINK } from "../engine/ink";
import { grassHD } from "../engine/paint";
import { twoTone } from "../engine/shade";
import { Batch, flat, lam, rng } from "../kit";
import { tree, type TreeKind } from "../props";
import { clamp01, lerp, smoother, type SetParams } from "../spec";
import { buildNgoMonBanSocStory, type NgoMonBanSocStoryParams } from "./ngoMonBanSocStory";
import type { SetCtx, SetDef, SetInstance } from "./types";

const HT_GLB = "models/hoang_thanh_hue.glb";
const BS_GLB = "models/ban_soc_props.glb";

let preloadPromise: Promise<[GLTF, GLTF]> | null = null;
let loadedModels: [GLTF, GLTF] | null = null;

export const loadBanSocModels = (): Promise<[GLTF, GLTF]> => {
  if (!preloadPromise) {
    const loader = new GLTFLoader();
    preloadPromise = Promise.all([
      loader.loadAsync(staticFile(HT_GLB)),
      loader.loadAsync(staticFile(BS_GLB)),
    ]).then((res) => {
      loadedModels = res;
      return res;
    });
  }
  return preloadPromise;
};

const convertBanSocMesh = (obj: THREE.Object3D, matCache: Map<string, THREE.Material>) => {
  obj.traverse((child) => {
    const m = child as THREE.Mesh;
    if (!m.isMesh) return;
    const orig = Array.isArray(m.material) ? m.material : [m.material];
    let isEmissiveScreen = false;
    let isWater = false;
    const next = orig.map((raw) => {
      const std = raw as THREE.MeshStandardMaterial;
      const baseKey = std.name || "bs_default";
      const tex = std.map ?? null;
      if (tex) {
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = 8;
        tex.needsUpdate = true;
      }
      const key = tex ? `${baseKey}:${tex.uuid}` : baseKey;
      if (baseKey.includes("PhoneScreen") || baseKey.includes("TealAccent")) isEmissiveScreen = true;
      if (baseKey.includes("Water")) isWater = true;

      let cached = matCache.get(key);
      if (!cached) {
        if (baseKey === "BS_PhoneScreen") {
          cached = new THREE.MeshBasicMaterial({ color: new THREE.Color("#f4f9ff") });
        } else if (baseKey === "BS_TealAccent") {
          cached = new THREE.MeshBasicMaterial({ color: new THREE.Color("#2eb8a6") });
        } else if (baseKey === "KT_CanalWater") {
          cached = twoTone(new THREE.MeshPhongMaterial({ color: "#348ca3", specular: "#c8f4ff", shininess: 68 }), 0.35);
        } else if (baseKey.includes("Gold") || baseKey.includes("Roof") || baseKey.includes("Bronze")) {
          cached = twoTone(
            new THREE.MeshPhongMaterial({
              color: tex ? new THREE.Color("#ffffff") : (std.color ? std.color.clone() : new THREE.Color("#e8b030")),
              ...(tex ? { map: tex } : {}),
              specular: "#e8d6a8",
              shininess: 54,
            }),
            0.42,
          );
        } else {
          cached = twoTone(
            new THREE.MeshLambertMaterial({
              color: tex ? new THREE.Color("#ffffff") : (std.color ? std.color.clone() : new THREE.Color("#d0b080")),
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
    if (isEmissiveScreen || isWater) {
      m.layers.set(NOINK);
      m.castShadow = false;
      m.receiveShadow = !isEmissiveScreen;
    } else {
      m.castShadow = true;
      m.receiveShadow = true;
    }
  });
};

export type NgoMonBanSocMode = "ceremony" | "desk" | "phone";

export type NgoMonBanSocParams = {
  readonly mode?: NgoMonBanSocMode;
  /** Highlight glowing paths on Ngọ Môn 5 lanes */
  readonly lanesLit?: boolean;
  /** 0..1: Open dragon-carved calendar chest lid on Bàn Vàng */
  readonly lidOpen?: number;
  /** Bell & drum shaking phase on Lầu Ngũ Phụng (> 0 animates sway/vibration) */
  readonly bellDrum?: number;
  /** Show Emperor seen from behind on Lầu Ngũ Phụng overlooking courtyard */
  readonly emperor?: boolean;
  /** Show 1889 memorial scroll floating above startled mandarins */
  readonly scroll1889?: number;
  /** 0..1: Flip blank calendar page in desk mode (0 = open book, 1 = flipped to blank page) */
  readonly pageFlip?: number;
  /** Optional story actors/props */
  readonly story?: NgoMonBanSocStoryParams;
};

export const NGO_MON_BAN_SOC: SetDef = {
  id: "ngoMonBanSoc",
  preload: loadBanSocModels,
  build: (ctx: SetCtx): SetInstance => {
    const G = new THREE.Group();
    const matCache = new Map<string, THREE.Material>();

    const ceremonyRoot = new THREE.Group();
    const deskRoot = new THREE.Group();
    const phoneRoot = new THREE.Group();
    G.add(ceremonyRoot, deskRoot, phoneRoot);

    const htScene = loadedModels ? loadedModels[0].scene.clone(true) : new THREE.Group();
    const bsScene = loadedModels ? loadedModels[1].scene.clone(true) : new THREE.Group();
    convertBanSocMesh(htScene, matCache);
    convertBanSocMesh(bsScene, matCache);

    // 1. Mount HT_HeroNgoMon inside ceremonyRoot
    const ngoMon = htScene.getObjectByName("HT_HeroNgoMon");
    if (ngoMon) ceremonyRoot.add(ngoMon);

    // Surrounding Huế royal lawn, distant hills & framing courtyard trees outside Ngọ Môn
    const env = new Batch();
    const grass = lam("bsGrass", () => ({ map: grassHD(), color: "#7aa06a" }));
    const lawn = new THREE.PlaneGeometry(520, 520);
    lawn.rotateX(-Math.PI / 2);
    lawn.translate(-20, -0.52, 0);
    env.add(lawn, grass);
    const r = rng(1840);
    for (let i = 0; i < 24; i++) {
      const tz = (i < 12 ? -1 : 1) * (34 + (i % 12) * 5.2);
      const tx = -12 - (i % 3) * 14.0;
      const kind: TreeKind = (["phuong", "round", "tall"] as const)[i % 3];
      tree(env, tx, 0, tz, { kind, s: 1.35 + r() * 0.45, seed: i + 30 });
    }
    env.build(ceremonyRoot, { cast: false, receive: true });
    ctx.hills(ceremonyRoot, { r: 380, y: -1.6, color: "#4e7664", seed: 14 });

    // Grab BS_* hero models & place in respective roots
    const grab = (name: string) => {
      const o = bsScene.getObjectByName(name) ?? null;
      return o ? o.clone(true) : null;
    };

    const anVang = grab("BS_AnVang");
    const banVang = grab("BS_BanVang");
    const homBody = grab("BS_HomLichBody");
    const homLid = grab("BS_HomLichLid");
    const lichStatic = grab("BS_LichStack");
    const lichHand = grab("BS_LichStack");
    const kieu = grab("BS_KieuVua");
    const voiL = grab("BS_Voi");
    const voiR = grab("BS_Voi");
    const nguaL = grab("BS_Ngua");
    const nguaR = grab("BS_Ngua");
    const chuong = grab("BS_ChuongLau");
    const trong = grab("BS_TrongLau");
    const emperor = grab("BS_Emperor");
    const scroll1889 = grab("BS_Scroll1889");

    // Án Vàng right in center before Ngọ Môn; Bàn Vàng directly South (-X) of Án Vàng
    if (anVang) { anVang.position.set(-10.8, 0, 0); ceremonyRoot.add(anVang); }
    if (banVang) { banVang.position.set(-14.6, 0, 0); ceremonyRoot.add(banVang); }

    const chestGroup = new THREE.Group();
    chestGroup.position.set(-14.6, 1.01, 0);
    if (homBody) chestGroup.add(homBody);
    const lidHome = homLid ? homLid.position.clone() : new THREE.Vector3(0.36, 0.46, 0);
    if (homLid) chestGroup.add(homLid);
    ceremonyRoot.add(chestGroup);

    if (lichStatic) { lichStatic.position.set(-14.6, 1.01, -0.78); ceremonyRoot.add(lichStatic); }
    if (lichHand) ceremonyRoot.add(lichHand);

    // Lầu Ngũ Phụng upper front gallery props (y = 6.7): King seen from behind + Bell & Drum flanking
    if (emperor) { emperor.position.set(-5.8, 6.7, 0); ceremonyRoot.add(emperor); }
    const chuongHome = new THREE.Vector3(-5.8, 6.7, -3.4);
    const trongHome = new THREE.Vector3(-5.8, 6.7, 3.4);
    if (chuong) { chuong.position.copy(chuongHome); ceremonyRoot.add(chuong); }
    if (trong) { trong.position.copy(trongHome); ceremonyRoot.add(trong); }
    if (scroll1889) { scroll1889.position.set(-16.5, 3.4, 0); scroll1889.visible = false; ceremonyRoot.add(scroll1889); }

    for (const o of [kieu, voiL, voiR, nguaL, nguaR]) if (o) ceremonyRoot.add(o);

    // 2. Mount Desk Mode props (Khâm Thiên Giám writing table + calendar flip page)
    const ktDesk = grab("BS_KhamThienDesk");
    const calLeaf = grab("BS_CalendarLeaf");
    const deskRoom = new Batch();
    const roomFloor = new THREE.PlaneGeometry(36, 36);
    roomFloor.rotateX(-Math.PI / 2);
    deskRoom.add(roomFloor, flat("#d8c29d"));
    deskRoom.build(deskRoot, { cast: false, receive: true });
    if (ktDesk) deskRoot.add(ktDesk);
    if (calLeaf) deskRoot.add(calLeaf);

    // 3. Mount Phone Mode props (modern sunlit wooden surface + smartphone)
    const phone = grab("BS_Smartphone");
    const phoneBg = new Batch();
    const pSurf = new THREE.PlaneGeometry(24, 24);
    pSurf.rotateX(-Math.PI / 2);
    phoneBg.add(pSurf, flat("#e8dfd1"));
    phoneBg.build(phoneRoot, { cast: false, receive: true });
    if (phone) {
      phone.position.set(0, 1.55, 0);
      phone.rotation.set(0, 0.25, -0.22);
      phoneRoot.add(phone);
    }

    const story = buildNgoMonBanSocStory(ceremonyRoot, deskRoot, { kieu, voiL, voiR, nguaL, nguaR, lichHand });

    return {
      group: G,
      fogScale: 3.0,
      update: (t: number, p: SetParams) => {
        const q = p as NgoMonBanSocParams;
        const mode = q.mode ?? "ceremony";

        ceremonyRoot.visible = mode === "ceremony";
        deskRoot.visible = mode === "desk";
        phoneRoot.visible = mode === "phone";

        story.setLanesVisible(Boolean(q.lanesLit));

        if (homLid) {
          const open = smoother(clamp01(q.lidOpen ?? 0));
          homLid.position.copy(lidHome);
          homLid.rotation.z = -open * 1.48;
        }

        if (emperor) emperor.visible = Boolean(q.emperor);

        if (chuong && trong) {
          const bd = q.bellDrum ?? 0;
          chuong.rotation.z = bd > 0 ? Math.sin(t * 14.0) * 0.14 : 0;
          const drumShake = bd > 0 ? Math.sin(t * 22.0) : 0;
          trong.position.set(trongHome.x, trongHome.y + Math.abs(drumShake) * 0.08, trongHome.z);
          trong.rotation.x = drumShake * 0.08;
        }

        if (scroll1889) {
          const sc = smoother(clamp01(q.scroll1889 ?? 0));
          scroll1889.visible = sc > 0.02;
          scroll1889.position.set(-16.2, lerp(2.2, 3.6, sc), 0);
          scroll1889.scale.set(1, Math.max(0.15, sc), sc);
        }

        if (calLeaf) {
          const fl = smoother(clamp01(q.pageFlip ?? 0));
          calLeaf.rotation.x = fl * Math.PI;
        }

        if (phone) {
          phone.rotation.y = 0.22 + Math.sin(t * 1.6) * 0.16;
        }

        story.update(t, q.story ?? {});
      },
    };
  },
};
