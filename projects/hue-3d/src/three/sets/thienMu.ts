// Chùa Thiên Mụ on Đồi Hà Khê (EP09-EP12). +z = toward the Hương River (the front), +x = downstream, right when seen
// from the water. `era` decides what stands on the hill, so no scene shows a building before it was built or after it was lost:
//   hill   the bare hill of the legend
//   old    the timber temple of 1601 (also the years 1710-1715: bell and stele)
//   1844   tower, đình Hương Nguyện before it, gate, halls; also 1862 and the storm of 1904 (dinhFall)
//   now    no đình before the tower; since 1907 its timber frame stands inside, as the hall of Địa Tạng
import * as THREE from "three";
import { staticFile } from "remotion";
import { GLTFLoader, type GLTF } from "three/examples/jsm/loaders/GLTFLoader.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { grassHD, stoneHD } from "../engine/paint";
import { NOINK } from "../engine/ink";
import { twoTone } from "../engine/shade";
import { Batch, at, beam, box, boxC, flat, glow, lam, quadUp, rng, rod } from "../kit";
import { IncenseSmoke, jossSticks } from "../costume3d";
import { lanternString, sampan, tree, type TreeKind } from "../props";
import { clamp01, lerp, smoother, type SetParams, type V3 } from "../spec";
import type { SetCtx, SetDef, SetInstance } from "./types";
import { arch, austin, bell, brick, buddha, cutTower, dinh, DINH, gold, hall, lacquer, oldTemple, pavilion, polyRoof, rectRoof, shelter, ridgeSet, steleHouse, stone, stoneLantern, tamQuan, tileR, tileRoof, tileY, tower, turtleStele, woodD } from "./thienMuParts";

export const TM = {
  HILL_Y: 9,
  /** floor of the pavilions above the hill */
  FLOOR: 0.75,
  DINH: [0, 9, 8.6],
  TOWER: [0, 9, -8],
  TOWER_TOP: 32.2,
  BELL: [18, 9, -27], // Đại Hồng Chung 1710
  STELE: [-18, 9, -27], // turtle and stele 1715
  GATE: [0, 9, -42],
  BELL1815: [-17, 9, -54],
  HALL: [0, 9, -80],
  DIATANG: [0, 9, -114],
  CAR: [-27, 9, -94],
  OLD: [0, 9, -14], // the temple of 1601
  VAT: [0, 9, 3], // casting the bell, 1710
} as const satisfies Record<string, V3 | number>;

export type ThienMuParams = {
  /** a clump of bamboo that bends over the water left of the landing (the old verse) */
  readonly bamboo?: boolean;
  readonly era?: "hill" | "old" | "1844" | "now";
  /** 0..1 the timber temple of 1601 is put up */
  readonly temple?: number;
  /** 0..1 the seven storeys are set down one after another */
  readonly tower?: number;
  /** how many storeys (0..7) have light in their niches */
  readonly towerLit?: number;
  /** the tower opened toward the river: stairs, shrines, ladder */
  readonly cut?: boolean;
  /** 0..1 removable wooden ladder between tier 6 and tier 7 inside cutTower (default 1) */
  readonly cutLadder?: number;
  /** 0..7 how many tiers inside cutTower have lit lamps/halos (default 7) */
  readonly cutLit?: number;
  /** 0..1 golden glow behind tier 7 Buddha inside cutTower (default 0) */
  readonly cutTopGlow?: number;
  /** 0..1 glowing dots climbing the spiral stairs 1→6 inside cutTower (default 0) */
  readonly cutStairGlow?: number;
  /** 0..1 đình Hương Nguyện goes down in the storm of 1904 */
  readonly dinhFall?: number;
  /** false: leave the đình out of a cut-away view of the tower */
  readonly dinh?: boolean;
  /** angle (rad) of the Dharma wheel on the roof of the đình */
  readonly wheel?: number;
  /** 0..1 outline of the lost đình over its empty place (era now) */
  readonly ghost?: number;
  /** 0..1 the timber frame of the đình travels from the front to the back of the grounds; undefined = no frame */
  readonly carry?: number;
  /** 0..1 the frame is taken apart: every post slides out, the top is lifted off its tenons (needs `carry`) */
  readonly burst?: number;
  /** the stone floor of the đình, still there today without the building */
  readonly nen?: boolean;
  /** 0..1 a gold line lights up around that floor */
  readonly nenGlow?: number;
  /** a village on the low land downstream, seen with the tower behind it; `ruin` 0..1 = the storm takes its roofs one after another */
  readonly village?: boolean;
  readonly ruin?: number;
  /** 0..1 roof and walls close around the frame: the hall of Địa Tạng */
  readonly diaTang?: number;
  /** 0..1 the line of characters on the bell of 1710 lights up */
  readonly bellInk?: number;
  /** 0..1 the columns of the stele light up one after another */
  readonly chars?: number;
  /** swing of the log that strikes the bell of 1815: 1 = drawn back, 0 = touches the bell */
  readonly log?: number;
  /** the bell of 1815 trembles for a moment after these strokes (body seconds) */
  readonly strokes?: readonly number[];
  /** casting of 1710: vat, fire, mould pit; `toss` = seconds at which a piece of gold flies into the vat */
  readonly vat?: boolean;
  readonly toss?: readonly number[];
  /** wedding before the main hall */
  readonly wedding?: boolean;
  /** 0..1 stone lanterns along the paths (default: on at night) */
  readonly lanterns?: number;
  /** false: take the main hall away, for a lens that has to stand where it is (never in view) */
  readonly mainHall?: boolean;
  /** 0..1 a gold line runs over the ground from the floor of the đình to the hall of Địa Tạng (see ROUTE) */
  readonly route?: number;
  /** 0..1 rain driven by the wind */
  readonly rain?: number;
  /** the two boats that lie at the landing (default: with the stone landing, from the 1800s on) */
  readonly boats?: boolean;
  /** up to four boats on the river; people stand on them at y = BOAT_Y. yaw 0 = bow toward +z, -PI/2 = bow upstream (-x) */
  readonly fleet?: ReadonlyArray<{ readonly x: number; readonly z: number; readonly yaw: number }>;
  /** pennants of a lord's party on the fleet */
  readonly pennants?: boolean;
  /** the small temple from before 1601 (eras hill, old): place and scale, or false to leave it out; default: at the side */
  readonly shrine?: false | { readonly x: number; readonly z: number; readonly s: number };
  /** a small altar with incense before the main hall (1862) */
  readonly altar?: boolean;
  /** the dense pine grove that once covered the west side of the grounds, with a clearing at PINE_CLEARING */
  readonly pines?: boolean;
  /** false: no car shelter behind the bell of 1815 */
  readonly car?: boolean;
  /** a conical hat: centre of its brim and rotation (rad), e.g. on somebody's back or adrift on the river */
  readonly hat?: { readonly pos: V3; readonly rot: V3; readonly s?: number };
};
/** open ground inside the grove of `pines`; people stand here */
export const PINE_CLEARING: V3 = [-18.4, 9, -10.6];
export const BOAT_Y = 0.5;

const ss = (a: number, b: number, x: number) => { const u = clamp01((x - a) / (b - a)); return u * u * (3 - 2 * u); };
/** height of the ground: a flat top, a soft slope down to the river, lower land at the sides and behind */
export const hillY = (x: number, z: number) => {
  const side = Math.max(ss(54, 118, Math.abs(x)), ss(-132, -196, z)), top = lerp(9, 3.9, side), front = clamp01((z - 15.8) / 29.7), wild = Math.max(ss(30, 46, Math.abs(x)), ss(17, 24, z) * ss(9, 15, Math.abs(x)), ss(-128, -140, z)); // straight slope: the stairs lie 0.3 m above it
  return lerp(top, 1.3, front) - ss(45.5, 52, z) * 3 + wild * 0.42 * (Math.sin(x * 0.21 + 1.3) * Math.cos(z * 0.17) + 0.6 * Math.sin(x * 0.09 - z * 0.13));
};

/** foot of the timber frame on its way from the front (k = 0) past the tower and over the gate to the back (k = 1) */
export const framePos = (c: number): V3 => {
  const k = smoother(clamp01(c)), up = Math.sin(Math.PI * k);
  return [lerp(TM.DINH[0], TM.DIATANG[0], k) + 21 * up, TM.HILL_Y + 15 * up, lerp(TM.DINH[2], TM.DIATANG[2], k)];
};

/** the way round the buildings, on the ground: left of the tower, before the gate, round the bell of 1815, left of the main hall.
 *  Corners are rounded; `k` = share of the length at a point, so a shot can time the stops. */
const ROUTE_PTS: readonly V3[] = [[-1.2, 10.0, 8.6], [-5.1, 10.0, 7.4], [-5.9, 9.3, 7.0], [-9.6, 9.3, 1.5], [-10.4, 9.3, -32.5], [-14.4, 9.3, -38.6], [-25, 9.3, -43], [-25, 9.3, -66], [-17.2, 9.3, -75.5], [-17.2, 9.3, -93], [-15.6, 9.3, -103], [-10.6, 9.3, -107.6]];
export const ROUTE = (() => {
  const v = ROUTE_PTS.map((p) => new THREE.Vector3(...p)), path = new THREE.CurvePath<THREE.Vector3>(); let from = v[0];
  for (let i = 1; i < v.length - 1; i++) {
    const cut = (o: THREE.Vector3) => v[i].clone().lerp(o, Math.min(0.45, 2.6 / v[i].distanceTo(o))), a = cut(v[i - 1]), b = cut(v[i + 1]);
    path.add(new THREE.LineCurve3(from, a)); path.add(new THREE.QuadraticBezierCurve3(a, v[i], b)); from = b;
  }
  path.add(new THREE.LineCurve3(from, v[v.length - 1]));
  const pts = path.getSpacedPoints(260), stop = (z: number) => pts.findIndex((p) => p.z <= z) / 260;
  return { pts, tower: stop(TM.TOWER[2]), hall: stop(TM.HALL[2]) };
})();
/** a flat band with an arrowhead that grows along ROUTE */
const routeBand = (w: number, lift: number, grow: number, color: THREE.ColorRepresentation) => {
  const n = ROUTE.pts.length, g = new THREE.BufferGeometry(), p = new THREE.BufferAttribute(new Float32Array((2 * n + 3) * 3), 3), ix: number[] = [];
  for (let i = 0; i < n - 1; i++) ix.push(2 * i, 2 * i + 1, 2 * i + 2, 2 * i + 1, 2 * i + 3, 2 * i + 2);
  ix.push(2 * n, 2 * n + 1, 2 * n + 2); g.setAttribute("position", p); g.setIndex(ix);
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide })), a = new THREE.Vector3(), d = new THREE.Vector3(); m.frustumCulled = false; m.layers.set(NOINK);
  const on = (u: number, o: THREE.Vector3) => { const q = Math.min(n - 1.0001, Math.max(0, u * (n - 1))), i = Math.floor(q); return o.copy(ROUTE.pts[i]).lerp(ROUTE.pts[i + 1], q - i); };
  const pose = (k: number) => {
    for (let i = 0; i < n; i++) { const u = Math.min(k, i / (n - 1)); on(u, a); on(Math.min(1, u + 0.004), d).sub(on(Math.max(0, u - 0.004), new THREE.Vector3())); const l = Math.hypot(d.x, d.z) || 1, x = (-d.z / l) * w * 0.5, z = (d.x / l) * w * 0.5; if (!i) a.addScaledVector(d, -grow / l); /* the ink closes the tail */ p.setXYZ(2 * i, a.x + x, a.y + lift, a.z + z); p.setXYZ(2 * i + 1, a.x - x, a.y + lift, a.z - z); }
    const l = Math.hypot(d.x, d.z) || 1, ux = d.x / l, uz = d.z / l, W = 1.45 + 1.9 * grow, L = 2.7 + 2.2 * grow, y = a.y + lift; // d, a = direction and place of the tip
    p.setXYZ(2 * n, a.x + ux * L, y, a.z + uz * L); p.setXYZ(2 * n + 1, a.x - uz * W - ux * grow, y, a.z + ux * W - uz * grow); p.setXYZ(2 * n + 2, a.x + uz * W - ux * grow, y, a.z - ux * W - uz * grow); p.needsUpdate = true;
  };
  return { m, pose };
};
const THAP_GLB = "models/thap_phuoc_duyen.glb";
const THAP_CUT_GLB = "models/thap_phuoc_duyen_cut.glb";
const TAMQUAN_GLB = "models/tam_quan.glb";
const DINH_GLB = "models/dinh_huong_nguyen.glb";
const DIATANG_GLB = "models/dien_dia_tang.glb";

let tmModelsPromise: Promise<[GLTF, GLTF, GLTF, GLTF, GLTF]> | null = null;
let loadedThap: GLTF | null = null;
let loadedThapCut: GLTF | null = null;
let loadedTamQuan: GLTF | null = null;
let loadedDinh: GLTF | null = null;
let loadedDiaTang: GLTF | null = null;

/** Preload Blender-crafted hero Thiên Mụ landmarks once before building the set. */
export const loadThienMuModels = (): Promise<[GLTF, GLTF, GLTF, GLTF, GLTF]> => {
  if (!tmModelsPromise) {
    const loader = new GLTFLoader();
    tmModelsPromise = Promise.all([
      loader.loadAsync(staticFile(THAP_GLB)),
      loader.loadAsync(staticFile(THAP_CUT_GLB)),
      loader.loadAsync(staticFile(TAMQUAN_GLB)),
      loader.loadAsync(staticFile(DINH_GLB)),
      loader.loadAsync(staticFile(DIATANG_GLB)),
    ]).then(([t, tc, q, d, dt]) => {
      loadedThap = t;
      loadedThapCut = tc;
      loadedTamQuan = q;
      loadedDinh = d;
      loadedDiaTang = dt;
      return [t, tc, q, d, dt] as [GLTF, GLTF, GLTF, GLTF, GLTF];
    });
  }
  return tmModelsPromise;
};

const TM_MAT_CACHE = new Map<string, THREE.Material>();
const convertTmMesh = (obj: THREE.Object3D) => {
  obj.traverse((child) => {
    const m = child as THREE.Mesh;
    if (!m.isMesh) return;
    const orig = Array.isArray(m.material) ? m.material : [m.material];
    const next = orig.map((raw) => {
      const std = raw as THREE.MeshStandardMaterial;
      const key = std.name || "default";
      let cached = TM_MAT_CACHE.get(key);
      if (!cached) {
        if (key === "TM_LitGlow" || key === "TM_LitGlowAura") {
          cached = glow("#ffc862", 1.55);
        } else if (key === "TM_StopRed") {
          cached = glow("#e64539", 1.35);
        } else if (key.includes("Gold") || key.includes("Brass") || key.includes("Bronze")) {
          cached = twoTone(new THREE.MeshPhongMaterial({ color: std.color ? std.color.clone() : new THREE.Color("#f2be35"), specular: "#a89870", shininess: 50 }), 0.25);
        } else {
          cached = twoTone(new THREE.MeshLambertMaterial({ color: std.color ? std.color.clone() : new THREE.Color("#d4cbbd") }), 1.0);
        }
        TM_MAT_CACHE.set(key, cached);
      }
      return cached;
    });
    m.material = Array.isArray(m.material) ? next : next[0];
    const isGlow = next.some((mm) => mm instanceof THREE.MeshBasicMaterial);
    m.castShadow = !isGlow;
    m.receiveShadow = !isGlow;
  });
};

const normalizeGeomForMerge = (g: THREE.BufferGeometry): THREE.BufferGeometry => {
  const n = g.index ? g.toNonIndexed() : g.clone();
  if (!n.getAttribute("normal")) n.computeVertexNormals();
  if (!n.getAttribute("uv")) n.setAttribute("uv", new THREE.Float32BufferAttribute(new Float32Array(n.getAttribute("position").count * 2), 2));
  for (const k of Object.keys(n.attributes)) {
    if (k !== "position" && k !== "normal" && k !== "uv") n.deleteAttribute(k);
  }
  return n;
};

/** Merge static single-material meshes under `root` by (material, castShadow, receiveShadow) into 1 draw call each.
 *  Any node inside `exclude` (or its descendants) is left completely untouched. Zero visual/normal/shadow change. */
const mergeStaticByMaterial = (root: THREE.Object3D, exclude?: ReadonlySet<THREE.Object3D>): void => {
  root.updateMatrixWorld(true);
  const invRoot = root.matrixWorld.clone().invert();
  const isExcluded = (o: THREE.Object3D): boolean => {
    if (!exclude || exclude.size === 0) return false;
    let cur: THREE.Object3D | null = o;
    while (cur) {
      if (exclude.has(cur)) return true;
      if (cur === root) break;
      cur = cur.parent;
    }
    return false;
  };
  type Bucket = { mat: THREE.Material; cast: boolean; receive: boolean; meshes: THREE.Mesh[] };
  const buckets = new Map<string, Bucket>();
  const matIds = new Map<THREE.Material, number>();
  let nextMatId = 1;
  root.traverse((child) => {
    const m = child as THREE.Mesh;
    if (!m.isMesh || !m.visible || Array.isArray(m.material) || m.layers.mask !== 1) return;
    if (isExcluded(m)) return;
    let mid = matIds.get(m.material);
    if (!mid) { mid = nextMatId++; matIds.set(m.material, mid); }
    const key = `${mid}|${m.castShadow ? 1 : 0}|${m.receiveShadow ? 1 : 0}`;
    let b = buckets.get(key);
    if (!b) { b = { mat: m.material, cast: m.castShadow, receive: m.receiveShadow, meshes: [] }; buckets.set(key, b); }
    b.meshes.push(m);
  });
  const rel = new THREE.Matrix4();
  for (const b of buckets.values()) {
    if (b.meshes.length < 2) continue;
    const geoms: THREE.BufferGeometry[] = [];
    for (const m of b.meshes) {
      rel.multiplyMatrices(invRoot, m.matrixWorld);
      const g = normalizeGeomForMerge(m.geometry);
      g.applyMatrix4(rel);
      geoms.push(g);
    }
    const merged = mergeGeometries(geoms, false);
    for (const g of geoms) g.dispose();
    if (!merged) continue;
    const out = new THREE.Mesh(merged, b.mat);
    out.castShadow = b.cast;
    out.receiveShadow = b.receive;
    root.add(out);
    for (const m of b.meshes) m.parent?.remove(m);
  }
};

const towerFromGlb = () => {
  if (!loadedThap) return tower();
  const root = loadedThap.scene.clone(true);
  convertTmMesh(root);
  const tiers: Array<{ g: THREE.Object3D; lit: THREE.Object3D | null; staticMeshes: THREE.Object3D[]; y: number }> = [];
  const lits = new Set<THREE.Object3D>();
  for (let i = 1; i <= 7; i++) {
    const tag = String(i).padStart(2, "0");
    const g = root.getObjectByName(`Tier_${tag}`);
    if (!g) continue;
    const lit = g.getObjectByName(`Tier_${tag}_Lit`) ?? null;
    if (lit) lits.add(lit);
    const staticMeshes: THREE.Object3D[] = [];
    g.traverse((c) => {
      if ((c as THREE.Mesh).isMesh && c !== lit && !(lit && c.parent === lit)) staticMeshes.push(c);
    });
    tiers.push({ g, lit, staticMeshes, y: g.position.y });
  }
  if (tiers.length !== 7) return tower();
  // Build a merged static shell for build >= 0.999 (all of ep11/ep09/ep12): 105 draw calls -> ~15 draw calls!
  const baseObj = root.getObjectByName("Base") ?? null;
  const mergedShell = new THREE.Group();
  const shellSrc = root.clone(true);
  const shellExclude = new Set<THREE.Object3D>();
  for (let i = 1; i <= 7; i++) {
    const tl = shellSrc.getObjectByName(`Tier_${String(i).padStart(2, "0")}_Lit`);
    if (tl) shellExclude.add(tl);
  }
  mergeStaticByMaterial(shellSrc, shellExclude);
  for (const c of [...shellSrc.children]) {
    // Keep only the merged static meshes (skip excluded Tier_XX groups that only have Lit children left)
    if ((c as THREE.Mesh).isMesh) mergedShell.add(c);
    else {
      c.traverse((sub) => {
        if ((sub as THREE.Mesh).isMesh) {
          let inLit = false;
          let cur: THREE.Object3D | null = sub;
          while (cur) { if (shellExclude.has(cur)) { inLit = true; break; } cur = cur.parent; }
          if (!inLit) {
            sub.updateMatrixWorld(true);
            const g = normalizeGeomForMerge((sub as THREE.Mesh).geometry);
            g.applyMatrix4(sub.matrixWorld);
            const m = new THREE.Mesh(g, (sub as THREE.Mesh).material);
            m.castShadow = sub.castShadow; m.receiveShadow = sub.receiveShadow;
            mergedShell.add(m);
          }
        }
      });
    }
  }
  root.add(mergedShell);
  return {
    group: root,
    pose: (build: number, lit: number) => {
      const rigid = build >= 0.999;
      mergedShell.visible = rigid;
      if (baseObj) baseObj.visible = !rigid;
      tiers.forEach((q, i) => {
        if (rigid) {
          q.g.visible = true;
          q.g.position.y = q.y;
          q.g.scale.set(1, 1, 1);
          for (const sm of q.staticMeshes) sm.visible = false;
          if (q.lit) q.lit.visible = lit > i + 0.02;
        } else {
          const k = clamp01(build * 7 - i), e = smoother(k);
          q.g.visible = k > 0.001;
          q.g.position.y = q.y;
          const sxz = 0.9 + 0.1 * e;
          const sy = Math.max(0.01, e);
          q.g.scale.set(sxz, sy, sxz);
          for (const sm of q.staticMeshes) sm.visible = true;
          if (q.lit) q.lit.visible = lit > i + 0.02;
        }
      });
    },
  };
};

const noInkTree = (obj: THREE.Object3D | null) => {
  if (!obj) return;
  obj.traverse((c) => {
    const m = c as THREE.Mesh;
    if (m.isMesh) {
      m.layers.set(NOINK);
      m.castShadow = false;
      m.receiveShadow = false;
    }
  });
};

let SOFT_DISC: THREE.CanvasTexture | null = null;
/** round glow that fades to nothing at its rim */
const softDisc = () => {
  if (SOFT_DISC) return SOFT_DISC;
  const c = document.createElement("canvas"); c.width = c.height = 256;
  const g = c.getContext("2d")!, r = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  r.addColorStop(0, "rgba(255,255,255,1)"); r.addColorStop(0.45, "rgba(255,255,255,0.62)"); r.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = r; g.fillRect(0, 0, 256, 256);
  return (SOFT_DISC = new THREE.CanvasTexture(c));
};

/** paints every step of the stairs in one of two light tones and the pillar in brick: in one colour the flight reads as a lump */
const paintSteps = (g: THREE.BufferGeometry) => {
  const p = g.getAttribute("position"), ix = g.index!, ids = new Map<string, number>(), par: number[] = [], id: number[] = [];
  const find = (x: number): number => { while (par[x] !== x) { par[x] = par[par[x]]; x = par[x]; } return x; };
  for (let i = 0; i < p.count; i++) { const k = `${p.getX(i).toFixed(3)},${p.getY(i).toFixed(3)},${p.getZ(i).toFixed(3)}`; let q = ids.get(k); if (q === undefined) { q = par.length; ids.set(k, q); par.push(q); } id.push(q); }
  for (let i = 0; i < ix.count; i += 3) { const a = find(id[ix.getX(i)]); par[find(id[ix.getX(i + 1)])] = a; par[find(id[ix.getX(i + 2)])] = a; }
  const parts = new Map<number, { lo: number; hi: number }>();
  for (let i = 0; i < p.count; i++) { const k = find(id[i]), y = p.getY(i), q = parts.get(k); if (q) { q.lo = Math.min(q.lo, y); q.hi = Math.max(q.hi, y); } else parts.set(k, { lo: y, hi: y }); }
  const steps = [...parts].filter(([, q]) => q.hi - q.lo < 1).sort((a, b) => a[1].lo - b[1].lo).map(([k]) => k);
  const tone = new Map(steps.map((k, i) => [k, new THREE.Color(i % 2 ? "#dc9a62" : "#f6cfa0")])), pillar = new THREE.Color("#bf5230"), col = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) (tone.get(find(id[i])) ?? pillar).toArray(col, 3 * i);
  g.setAttribute("color", new THREE.BufferAttribute(col, 3));
};

const cutTowerFromGlb = () => {
  if (!loadedThapCut) return cutTower();
  const root = loadedThapCut.scene.clone(true);
  convertTmMesh(root);
  const ladder = root.getObjectByName("Ladder_6_7") ?? null;
  const ladderBasePos = ladder ? ladder.position.clone() : new THREE.Vector3();
  const stopMark = root.getObjectByName("StopMark_T6") ?? null;
  noInkTree(stopMark);
  const topAura = root.getObjectByName("Tier_07_Aura") ?? null;
  noInkTree(topAura);
  // the disc of the model has its origin at the foot of the tower, so scaling it moves it through the floors: a soft glow
  // on its own plane takes its place, right behind the statue of the 7th storey
  if (topAura) topAura.visible = false;
  const auraMat = new THREE.MeshBasicMaterial({ map: softDisc(), color: new THREE.Color("#ffc94a").multiplyScalar(1.5), transparent: true, opacity: 0, depthWrite: false });
  const aura = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), auraMat);
  aura.position.set(0.24, 18.72, -1.0); aura.layers.set(NOINK);
  // the gilded parts stand in the shade of the rooms: light of their own keeps them gold instead of brown
  const gilt = twoTone(new THREE.MeshPhongMaterial({ color: "#f6b52c", specular: "#c9a860", shininess: 40, emissive: "#8a4f08" }), 0.25);
  // the rows of roof tiles throw a ragged saw-tooth shadow on the stairs and their pillar: they take none
  const stairs: THREE.Mesh[] = [], stepM = twoTone(new THREE.MeshLambertMaterial({ vertexColors: true }), 1.0), treadM = twoTone(new THREE.MeshLambertMaterial({ color: "#7d3f1d" }), 1.0);
  const plain = new Set(["TM_Brick", "TM_BrickStair", "TM_WoodTread"].map((k) => TM_MAT_CACHE.get(k)));
  root.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh || Array.isArray(m.material)) return;
    if (plain.has(m.material)) m.receiveShadow = false;
    if (m.material === TM_MAT_CACHE.get("TM_BrickStair") && m.geometry.index) { m.geometry = m.geometry.clone(); paintSteps(m.geometry); m.material = stepM; stairs.push(m); }
    else if (m.material === TM_MAT_CACHE.get("TM_WoodTread")) m.material = treadM;
    if (m.material === TM_MAT_CACHE.get("TM_Gold")) m.material = gilt;
  });
  const tierLits: Array<THREE.Object3D | null> = [];
  const tierHalos: Array<THREE.Object3D | null> = [];
  for (let i = 1; i <= 7; i++) {
    const tag = String(i).padStart(2, "0");
    const tl = root.getObjectByName(`Tier_${tag}_Lit`) ?? null;
    const th = root.getObjectByName(`Tier_${tag}_Halo`) ?? null;
    noInkTree(th);
    tierLits.push(tl);
    tierHalos.push(th);
  }
  const dots: THREE.Object3D[] = [];
  for (let i = 1; i <= 24; i++) {
    const d = root.getObjectByName(`Stair_Dot_${String(i).padStart(2, "0")}`);
    if (!d) break;
    noInkTree(d);
    dots.push(d);
  }
  // Merge all static cutaway parts (Base, Int_CutBody, Shrine_T1..T7) by material: ~80 draw calls -> ~15 draw calls.
  const dynSet = new Set<THREE.Object3D>();
  for (const x of stairs) dynSet.add(x); // the merge drops vertex colours
  if (ladder) dynSet.add(ladder);
  if (stopMark) dynSet.add(stopMark);
  if (topAura) dynSet.add(topAura);
  for (const x of tierLits) if (x) dynSet.add(x);
  for (const x of tierHalos) if (x) dynSet.add(x);
  for (const x of dots) dynSet.add(x);
  mergeStaticByMaterial(root, dynSet);
  root.add(aura);
  return {
    group: root,
    pose: (opts?: { ladder?: number; lit?: number; topGlow?: number; stairGlow?: number }) => {
      const lad = clamp01(opts?.ladder ?? 1);
      if (ladder) {
        const eLad = smoother(lad);
        ladder.visible = lad > 0.01;
        ladder.position.set(ladderBasePos.x, ladderBasePos.y + (1 - eLad) * 1.8, ladderBasePos.z + (1 - eLad) * 1.4);
      }
      const lit = opts?.lit ?? 7;
      for (let i = 0; i < 7; i++) {
        const on = lit > i + 0.05;
        if (tierLits[i]) tierLits[i]!.visible = on;
        if (tierHalos[i]) tierHalos[i]!.visible = lit < 7 ? on : false;
      }
      const sg = clamp01(opts?.stairGlow ?? 0);
      // a light runs up the stairs and is gone when it reaches the 6th storey; dots that stay read as stray blobs
      dots.forEach((dm, idx) => { const q = sg * (dots.length + 2) - idx; dm.visible = q > 0 && q < 2.4 && sg < 0.999; });
      if (stopMark) stopMark.visible = sg > 0.88;
      const tg = clamp01(opts?.topGlow ?? 0);
      aura.visible = tg > 0.02;
      auraMat.opacity = 0.9 * tg;
      aura.scale.setScalar(2.2 + 0.7 * tg);
    },
  };
};

const tamQuanFromGlb = () => {
  if (!loadedTamQuan) return tamQuan();
  const gateSrc = loadedTamQuan.scene.getObjectByName("TamQuanGate");
  if (!gateSrc) return tamQuan();
  const gate = gateSrc.clone(true);
  gate.position.set(0, 0, 0);
  convertTmMesh(gate);
  mergeStaticByMaterial(gate);
  return gate;
};

const dinhFromGlb = () => {
  if (!loadedDinh) return dinh();
  const root = loadedDinh.scene.clone(true);
  convertTmMesh(root);
  const base = root.getObjectByName("Dinh_Base");
  const top = root.getObjectByName("Dinh_Top");
  const roof = root.getObjectByName("Dinh_Roof");
  const wheel = root.getObjectByName("Dinh_Wheel");
  const cols: Array<{ g: THREE.Object3D; i: number; p: THREE.Vector3 }> = [];
  for (let i = 1; i <= 12; i++) {
    const c = root.getObjectByName(`Dinh_Col_${String(i).padStart(2, "0")}`);
    if (c) cols.push({ g: c, i: i - 1, p: c.position.clone() });
  }
  if (!base || !top || cols.length < 12) return dinh();
  const H = 3.7, y0 = 0.8;
  return {
    group: root,
    base,
    /** burst 0..1: the timber frame taken apart, each post on its own way out */
    burst: (k: number) => {
      const e = (d: number) => smoother(clamp01(k * 1.5 - d));
      cols.forEach(({ g, i, p }) => { const q = e(0.25 + 0.02 * i); g.position.set(p.x * (1 + 0.62 * q), p.y + (0.7 + 0.35 * (i % 3)) * q, p.z * (1 + 0.45 * q)); });
      top.position.y += 3.1 * e(0);
    },
    pose: (fall: number, spin: number, bare = false) => {
      const a = smoother(clamp01(fall / 0.4)), d = clamp01((fall - 0.4) / 0.6), f = d * d, th = 0.24 * a;
      cols.forEach(({ g, i }) => { const own = 0.12 * Math.sin(i * 2.3); g.rotation.z = -(th + (1.3 + own) * f); g.rotation.x = 0.5 * own * f; });
      top.position.set(Math.sin(th) * H + 1.5 * f, y0 + Math.cos(th) * H - (H - 0.75) * f, 0.3 * f);
      top.rotation.set(0.1 * f, 0.12 * f, -(0.05 * a + 0.2 * f));
      if (roof) roof.visible = !bare;
      if (wheel) { wheel.visible = !bare; wheel.rotation.z = spin; }
    },
  };
};

export const THIEN_MU: SetDef = {
  id: "thienMu",
  preload: loadThienMuModels,
  build: (ctx: SetCtx): SetInstance => {
    const G = new THREE.Group(), r = rng(1601), Y = TM.HILL_Y;
    const grass = lam("tmGrass", () => ({ map: grassHD(), color: "#b9cbb0" })), S = stone(), pave = lam("tmPave", () => ({ map: stoneHD("tmPaveHD", ["#d3a58c", "#c99a80", "#dbb099", "#c08f76"], "#a67862") }));
    const grp = () => { const g = new THREE.Group(); G.add(g); return g; };
    const mk = (f: (b: Batch, l: Batch) => void, parent = grp()) => { const b = new Batch(), l = new Batch(); f(b, l); b.build(parent); l.build(parent, { cast: false, receive: false }); return parent; };

    // ---- river, land, trees: always there
    G.add(ctx.water(quadUp(-1600, 1600, 45, 330, 0)));
    ctx.hills(G, { r: 1000, y: 2, color: "#689275", seed: 16 });
    mk((b) => {
      const X = 300, NX = 100, NZ = 88, g = new THREE.PlaneGeometry(1, 1, NX, NZ), p = g.getAttribute("position") as THREE.BufferAttribute, uv = g.getAttribute("uv") as THREE.BufferAttribute;
      for (let i = 0; i < p.count; i++) { const x = p.getX(i) * 2 * X, z = lerp(-300, 52, 0.5 - p.getY(i)); p.setXYZ(i, x, hillY(x, z), z); uv.setXY(i, x / 6, z / 6); }
      g.computeVertexNormals(); b.add(g, grass);
      b.add(quadUp(-1800, 1800, -1800, -298, 3.9, 6), grass).add(box(-1800, -2, -300, -299, 3.9, 47, 6), grass).add(box(299, -2, -300, 1800, 3.9, 47, 6), grass).add(box(-1800, -2, 330, 1800, 3.4, 1900, 6), grass);
    });
    mk((b) => { // pine garden behind, groves on the slopes, a line of trees across the river
      const put = (x: number, z: number, kind: TreeKind, s: number, i: number) => tree(b, x, hillY(x, z) - 0.15, z, { kind, s, seed: i });
      for (let i = 0; i < 26; i++) put((i % 2 ? 1 : -1) * (46 + r() * 34), 12 - (i / 26) * 150 + r() * 5, (["pine", "round", "tall", "pine"] as const)[i % 4], 0.95 + r() * 0.45, i);
      for (let i = 0; i < 12; i++) put((i % 2 ? 1 : -1) * (30 + r() * 26), 25 + r() * 11, (["round", "bush", "bamboo", "phuong"] as const)[i % 4], 0.62 + r() * 0.3, 40 + i);
      for (let i = 0; i < 26; i++) put(-60 + (i / 25) * 120, -146 - r() * 30, (["pine", "tall", "round"] as const)[i % 3], 1.1 + r() * 0.5, 60 + i);
      for (let i = 0; i < 24; i++) tree(b, -300 + i * 26 + r() * 9, 3.2, 338 + r() * 10, { kind: (["round", "tall", "areca", "round"] as const)[i % 4], s: 1.3 + r() * 0.5, seed: 90 + i });
      for (let i = 0; i < 9; i++) put((i % 2 ? 1 : -1) * (16 + r() * 34), 20 + r() * 4, "bush", 0.9 + r() * 0.5, 130 + i);
    });

    // ---- bare hill and 1601: natural weathered stepping stones, lush framing shrubs, bamboo, old trees, mossy boulders
    const wildG = mk((b) => {
      for (let i = 0; i < 26; i++) {
        const z = 44 - i * 1.35, x = 3.4 * Math.sin(i * 0.42), h = hillY(x, z);
        b.add(new THREE.CylinderGeometry(0.46 + (i % 3) * 0.08, 0.56 + (i % 3) * 0.08, 0.22, 10).scale(1.15, 1, 0.88).rotateY(i * 0.7).translate(x, h - 0.06, z), flat(i % 2 ? "#c4b89f" : "#b3a68d"));
      }
      for (const [x, z, s] of [[-16.5, 13.4, 1.5], [-19, 11.8, 0.9], [14.5, 13, 1.2], [24, 4, 1.6], [-25, -6, 1.8], [-6.8, 13.5, 0.65], [7.2, 12.2, 0.78]] as const)
        b.add(new THREE.DodecahedronGeometry(s, 0).scale(1.25, 0.72, 1).translate(x, hillY(x, z) + s * 0.26, z), flat("#9f9a89"));
      // Lush side framing groves so the 1555/1601 hilltop feels alive instead of bare green grass
      for (const [x, z, k, s] of [
        [-15.5, 5, "round", 1.55], [17, -3, "tall", 1.35], [26, -18, "pine", 1.4], [-27, -20, "pine", 1.5],
        [-7.8, 10.6, "bamboo", 0.95], [8.2, 9.8, "bamboo", 0.9], [-9.2, 15.0, "bush", 1.15], [9.4, 14.5, "bush", 1.1],
        [-5.6, 5.2, "bush", 0.95], [6.4, 4.4, "bush", 1.0], [-11.5, -2.5, "phuong", 1.1], [12.0, 2.0, "round", 1.15],
        [-7.2, 19.5, "bush", 1.05], [7.6, 18.8, "bush", 1.0], [-12.8, 22.0, "bamboo", 0.9], [12.6, 21.5, "tall", 1.05],
      ] as const) tree(b, x, hillY(x, z) - 0.12, z, { kind: k, s, seed: Math.round(x * 3 + z * 5) });
      // Subtle wild grass tufts scattered around the boulders & path edges
      for (let i = 0; i < 24; i++) {
        const sgn = i % 2 ? 1 : -1, gx = sgn * (4.6 + r() * 8.5), gz = -2 + r() * 26, gy = hillY(gx, gz);
        b.add(new THREE.ConeGeometry(0.18 + r() * 0.1, 0.52 + r() * 0.25, 5).translate(gx, gy + 0.2, gz), flat(i % 3 === 0 ? "#7cb34f" : "#5e9842"));
      }
    });
    const shrineG = mk((b) => { // the small temple that the book of 1555 already mentions: thatch and timber
      const m = at(-9.5, Y - 0.05, -13, 0.5), th = flat("#c9a45c"), wd = flat("#7f5338");
      b.add(boxC(0, 0.2, 0, 7.4, 0.4, 5.8, 3), S, m).add(boxC(0, 1.6, -0.3, 5.4, 2.5, 3.8), flat("#a87748"), m).add(boxC(0, 1.35, 1.63, 1.3, 2.0, 0.12), flat("#5a3426"), m).add(rectRoof(8.4, 6.8, 4.2, 2.7, 2.75), th, m).add(boxC(0, 5.4, 0, 4.4, 0.24, 0.4), flat("#a8823f"), m);
      for (const x of [-3, -1, 1, 3]) b.add(rod([x, 0.4, 2.2], [x, 2.8, 2.2], 0.12, 8), wd, m);
    });
    const oldG = grp(); { const o = oldTemple(); o.position.set(...TM.OLD); oldG.add(o); }

    // ---- the grounds as they have been since the 1800s
    const baseG = mk((b, l) => {
      b.add(box(-14, -2, 40, 14, 2.2, 49.5, 3), S).add(box(-12, 1, 41, 12, 2.26, 48.6, 3), pave);
      const n = 26, stepMat = flat("#dbd2c3"); // clean sandstone avoids high-frequency mortar moiré across 26 shallow steps
      for (let s = 0; s < n; s++) { const z = 42.5 - s, y = 2.2 + ((s + 1) * (Y - 2.2)) / n; b.add(box(-7, y - 1.6, z - 1, 7, y, z), stepMat); }
      for (const q of [-1, 1]) {
        b.add(beam([q * 7.35, 2.5, 43.2], [q * 7.35, 9.5, 16.4], 0.55, 0.75), S);
        for (const z of [43, 34, 25]) b.add(boxC(q * 7.35, lerp(9.2, 2.4, (z - 16.4) / 26.8) + 0.5, z, 0.8, 1.5, 0.8, 3), S);
        b.add(box(Math.min(q * 9.6, q * 47), Y - 1.2, 15.6, Math.max(q * 9.6, q * 47), Y + 1.15, 16.4, 3), S).add(box(Math.min(q * 9.6, q * 47), Y + 1.15, 15.4, Math.max(q * 9.6, q * 47), Y + 1.4, 16.6), flat("#b8654a"));
        b.add(box(Math.min(q * 46.6, q * 47.4), Y - 1, -128, Math.max(q * 46.6, q * 47.4), Y + 1.5, 16, 3), S);
      }
      if (!loadedTamQuan) {
        for (const x of [-9.6, -4.4, 4.4, 9.6]) { // fallback procedural pillars
          const h = Math.abs(x) > 5 ? 5.2 : 7.0, y = 2.24;
          b.add(boxC(x, y + 0.35, 43.6, 1.5, 0.7, 1.5), S).add(boxC(x, y + 0.7 + h / 2, 43.6, 0.92, h, 0.92), flat("#ecdfc0"));
          for (const qz of [-1, 1]) b.add(boxC(x, y + 0.7 + h * 0.5, 43.6 + qz * 0.475, 0.56, h * 0.76, 0.05), flat("#d9b26a"));
          b.add(boxC(x, y + 0.8 + h, 43.6, 1.25, 0.24, 1.25), S);
          b.add(new THREE.LatheGeometry([[0.02, 0], [0.34, 0.02], [0.5, 0.3], [0.42, 0.62], [0.16, 0.95], [0.02, 1.15]].map(([q, w]) => new THREE.Vector2(q, w)), 14).translate(x, y + 0.92 + h, 43.6), flat("#e58f7c"));
        }
      }
      b.add(box(-13, Y - 0.2, -17, 13, Y + 0.07, 15.6, 3), pave).add(box(-29, Y - 0.2, -37.5, 29, Y + 0.06, -17, 3), pave).add(box(-4, Y - 0.2, -66, 4, Y + 0.07, -37.5, 3), pave).add(box(-20, Y - 0.2, -70, 20, Y + 0.06, -58, 3), pave).add(box(-3, Y - 0.2, -132, 3, Y + 0.07, -86, 3), pave).add(box(-31, Y - 0.2, -99, -3, Y + 0.06, -95.6, 3), pave).add(box(-31, Y - 0.2, -95.6, -23, Y + 0.05, -86, 3), pave);
      for (const [x, z, k, s] of [[-24, 10, "pine", 1.05], [37, 9, "pine", 1.1], [-33, -14, "round", 1.0], [33, -12, "tall", 1.1], [-34, -40, "pine", 1.2], [34, -44, "round", 1.05], [-31, -66, "round", 1.0], [30, -68, "pine", 1.15], [31, -96, "pine", 1.3], [-39, -108, "pine", 1.25], [16, -100, "round", 0.8], [38, -28, "bamboo", 1.0], [-39, -84, "bamboo", 1.0]] as const) tree(b, x, Y - 0.1, z, { kind: k, s, seed: Math.round(x + z) });
      for (const [x, z] of [[-13.5, -15.5], [13.5, -15.5], [-6, -48], [6, -48], [-6, -58], [6, -58]] as const) stoneLantern(b, l, x, Y, z, 0.95);
    });
    // the lamps of the stone lanterns are the second batch of baseG: find them to switch them with the light
    const lamps = baseG.children.filter((m) => (m as THREE.Mesh).castShadow === false);
    if (loadedTamQuan) {
      const tallSrc = loadedTamQuan.scene.getObjectByName("Pillar_Tall");
      const shortSrc = loadedTamQuan.scene.getObjectByName("Pillar_Short");
      for (const x of [-9.6, -4.4, 4.4, 9.6]) {
        const src = Math.abs(x) > 5 ? shortSrc : tallSrc;
        if (!src) continue;
        const p = src.clone(true);
        p.position.set(x, 2.24, 43.6);
        convertTmMesh(p);
        baseG.add(p);
      }
    }
    const place = (o: THREE.Object3D, p: V3, yaw = 0, parent: THREE.Object3D = G) => { o.position.set(p[0], p[1], p[2]); o.rotation.y = yaw; parent.add(o); return o; };
    const xixG = grp();
    place(tamQuanFromGlb(), TM.GATE, 0, xixG); const hallG = place(hall(24, 12, { doors: 5, two: true }), TM.HALL, 0, xixG);
    const steles46 = grp(); for (const s of [-1, 1]) place(steleHouse(), [s * 17.5, Y, -6], 0, steles46);

    // ---- Tháp Phước Duyên (Blender GLB hero), whole and cut open
    const tw = towerFromGlb(), cut = cutTowerFromGlb(); place(tw.group, TM.TOWER); place(cut.group, TM.TOWER);

    const siteAll = grp(); mk((b) => { // 1844: stacks of brick, a heap of sand
      for (const [x, z, n] of [[-9.6, -1.5, 3], [9.4, -2.6, 4], [8.2, 1.2, 2], [-10.4, -8, 4]] as const) for (let k = 0; k < n; k++) b.add(boxC(x + (k % 2) * 0.12, Y + 0.38 + k * 0.62, z, 2.5 - k * 0.28, 0.6, 1.5, 1.4), brick());
      b.add(new THREE.ConeGeometry(1.7, 1.2, 14).translate(-7.6, Y + 0.6, 3.6), flat("#e3c98f"));
    }, siteAll);
    const ladderG = mk((b) => { // they lean on the first storey, so they come after it
      for (const x of [-3.0, 3.1]) { for (const q of [-0.36, 0.36]) b.add(rod([x + q, Y, -0.4], [x + q, Y + 5.2, -2.6], 0.07, 7), flat("#d8b45c")); for (let k = 1; k < 9; k++) b.add(rod([x - 0.36, Y + k * 0.57, -0.4 - k * 0.243], [x + 0.36, Y + k * 0.57, -0.4 - k * 0.243], 0.045, 6), flat("#d8b45c")); }
    }, new THREE.Group()); siteAll.add(ladderG);
    // ---- the way in: ink band below, gold band on it
    const routeG = grp(), routes = [routeBand(1.8, 0, 0.36, "#241726"), routeBand(1.15, 0.07, 0, new THREE.Color("#ffc93c").multiplyScalar(1.25))]; for (const q of routes) routeG.add(q.m);

    // ---- Đại Hồng Chung (1710) and the turtle with its stele (1715), each in a six-sided pavilion
    const relicG = grp(), bellP = pavilion(6, 4.3), steleP = pavilion(6, 4.3), B1 = bell(2.5, 0.7), tur = turtleStele();
    place(bellP, TM.BELL, 0, relicG); place(steleP, TM.STELE, 0, relicG);
    const hang = (parent: THREE.Object3D, p: V3, H: number, w: number, up: number) => { // trestle that carries a bell; `up` = mouth above the floor
      const g = mk((b) => { const y = up + H * 0.93; for (const s of [-1, 1]) b.add(rod([s * w, 0, 0], [s * w, y + 0.12, 0], 0.13, 10), lacquer()).add(boxC(s * w, 0.1, 0, 0.5, 0.2, 1.1), woodD()).add(beam([s * w, 0.2, 0.46], [s * w, y * 0.5, 0], 0.1), lacquer()).add(beam([s * w, 0.2, -0.46], [s * w, y * 0.5, 0], 0.1), lacquer()); b.add(boxC(0, y, 0, 2 * w + 0.9, 0.3, 0.3), woodD()); }, new THREE.Group());
      return place(g, p, 0, parent);
    };
    hang(relicG, [TM.BELL[0], Y + TM.FLOOR, TM.BELL[2]], 2.5, 1.2, 0.34); place(B1.group, [TM.BELL[0], Y + TM.FLOOR + 0.34, TM.BELL[2]], 0, relicG); place(tur.group, [TM.STELE[0], Y + TM.FLOOR, TM.STELE[2] - 0.5], 0, relicG);

    // ---- bell of 1815, the one that is still struck: small brick tower left of the gate
    const b15 = grp(), [bx, , bz] = TM.BELL1815, bf = Y + 2.05;
    mk((b) => {
      b.add(boxC(bx, Y + 0.95, bz, 8.2, 1.9, 8.2, 3), brick()).add(boxC(bx, Y + 1.97, bz, 8.6, 0.16, 8.6), S);
      for (let s = 0; s < 7; s++) b.add(box(bx + 4.1 + s * 0.4, Y, bz - 1.1, bx + 4.5 + s * 0.4, Y + 1.95 - s * 0.28, bz + 1.1), S);
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.add(rod([bx + sx * 3.4, bf, bz + sz * 3.4], [bx + sx * 3.4, bf + 4.3, bz + sz * 3.4], 0.2, 10), lacquer());
      for (const s of [-1, 1]) b.add(boxC(bx, bf + 4.1, bz + s * 3.4, 7.2, 0.3, 0.3), woodD()).add(boxC(bx + s * 3.4, bf + 4.1, bz, 0.3, 0.3, 7.2), woodD());
      b.add(boxC(bx - 0.2, bf + 4.1, bz, 7, 0.34, 0.34), woodD()).add(polyRoof(4, 5.0 * Math.SQRT2, 2.8, bf + 4.35, 0.5).translate(bx, 0, bz), tileR()).add(boxC(bx, bf + 4.32, bz, 9.7, 0.12, 9.7), lacquer()).add(new THREE.SphereGeometry(0.3, 12, 10).translate(bx, bf + 7.4, bz), gold());
    }, b15);
    const B2 = bell(1.9, 0.52, "#93703c"), swing = new THREE.Group(), logG = new THREE.Group();
    swing.position.set(bx - 0.9, bf + 3.95, bz); B2.group.position.y = -3.3; swing.add(B2.group); b15.add(swing); mk((b) => { b.add(rod([0, -1.62, 0], [0, 0, 0], 0.05, 6), flat("#5a4636")); }, new THREE.Group()).children.forEach((m) => swing.add(m.clone()));
    mk((b) => { const yy = -2.95; b.add(rod([-1.1, yy, 0], [1.22, yy, 0], 0.16, 14), flat("#a8733f")).add(rod([-1.13, yy, 0], [-0.95, yy, 0], 0.175, 14), lacquer()); for (const x of [-0.7, 0.7]) b.add(rod([x, yy, 0], [x, 0, 0], 0.03, 6), flat("#5a4636")); }, logG);
    logG.position.set(bx + 0.72, bf + 3.95, bz); b15.add(logG);

    // ---- đình Hương Nguyện (Blender GLB hero), its outline, its frame on the move, and the hall that stands on that frame today
    const D = dinhFromGlb(); place(D.group, TM.DINH);
    const ghostM = new THREE.MeshBasicMaterial({ color: new THREE.Color("#ffd96e"), transparent: true, opacity: 0.72, depthWrite: true }), ghost = dinhFromGlb(); place(ghost.group, TM.DINH);
    ghost.group.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) { m.material = ghostM; m.castShadow = m.receiveShadow = false; } });
    const N = dinhFromGlb(), nenG = grp(); place(N.group, TM.DINH, 0, nenG); { const keep = new Set<THREE.Object3D>(); N.base.traverse((o) => keep.add(o)); N.group.traverse((o) => { if ((o as THREE.Mesh).isMesh && !keep.has(o)) o.visible = false; }); }
    const rimM = new THREE.MeshBasicMaterial({ color: new THREE.Color("#ffd24a").multiplyScalar(1.5), transparent: true, opacity: 0 }), rimG = grp();
    for (const s of [-1, 1]) for (const [w, d, x, z] of [[9.9, 0.3, 0, s * 4.8], [0.3, 9.9, s * 4.8, 0]] as const) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, 0.16, d), rimM); m.position.set(TM.DINH[0] + x, Y + 0.84, TM.DINH[2] + z); m.layers.set(NOINK); rimG.add(m); }
    // ---- the village of 1904: thatched and tiled houses in rows; bodies and roofs are instanced, so forty houses cost four draws
    const vilG = grp(), rv = rng(1904), HN = 44, homes = Array.from({ length: HN }, (_, i) => { const c = i % 4, q = Math.floor(i / 4), x = 132 + q * 13.5 + (rv() - 0.5) * 4, z = -44 + c * 21 + (q % 2) * 9 + (rv() - 0.5) * 5; return { x, z, yaw: (rv() - 0.5) * 0.7, s: 0.92 + rv() * 0.3, tile: i % 5 === 2, at: clamp01(((x - 132) / 150) * 0.55 + rv() * 0.3), k: rv() }; });
    const wallM = flat("#e2c58e"), postM = flat("#7f5338"), thatchM = flat("#cfa85c"), tileM = flat("#b5553a");
    const inst = (g: THREE.BufferGeometry, m: THREE.Material, n = HN) => { const im = new THREE.InstancedMesh(g, m, n); im.castShadow = im.receiveShadow = true; im.frustumCulled = false; vilG.add(im); return im; };
    const vBody = inst(boxC(0, 1.3, 0, 7.4, 2.6, 4.8), wallM), vFloor = inst(boxC(0, 2.61, 0, 6.8, 0.06, 4.2), flat("#6b4a35")), vDoor = inst(boxC(0, 1.05, 2.42, 1.5, 2.1, 0.14), postM), vPost = [-3.4, -1.2, 1.2, 3.4].map((x) => inst(rod([x, 0, 3.4], [x, 2.7, 3.4], 0.14, 7), postM));
    const vThatch = inst(rectRoof(9.4, 8.2, 4.8, 3.1, 0), thatchM), vTile = inst(rectRoof(9.0, 7.8, 5.6, 2.5, 0), tileM);
    const vm = new THREE.Matrix4(), vq = new THREE.Quaternion(), ve = new THREE.Euler(), vp = new THREE.Vector3(), vs = new THREE.Vector3(), HIDE = new THREE.Matrix4().makeScale(0, 0, 0);
    const poseVillage = (ruin: number) => {
      homes.forEach((h, i) => {
        const y = hillY(h.x, h.z), u = clamp01((ruin * 1.35 - h.at) / 0.4), f = u * u * (3 - 2 * u), fly = u > 0 ? u : 0;
        vq.setFromEuler(ve.set(0.12 * f * (h.k - 0.5), h.yaw, -0.3 * f)); vm.compose(vp.set(h.x, y, h.z), vq, vs.set(h.s, h.s * (1 - 0.62 * f), h.s));
        for (const b of [vBody, vFloor, vDoor, ...vPost]) b.setMatrixAt(i, vm);
        // the roof lifts with the gust, turns over and comes down beside the house, away from the wind
        vq.setFromEuler(ve.set(2.2 * fly * (h.k - 0.35), h.yaw + 1.6 * fly * h.k, -2.4 * fly * (0.6 + 0.4 * h.k)));
        vm.compose(vp.set(h.x + 13 * fly * (0.7 + h.k), y + 2.6 * h.s * (1 - fly) + 11 * fly * (1 - fly) * (0.7 + h.k) + 1.0 * fly, h.z + 4 * fly * (h.k - 0.5)), vq, vs.setScalar(h.s));
        vThatch.setMatrixAt(i, h.tile ? HIDE : vm); vTile.setMatrixAt(i, h.tile ? vm : HIDE);
      });
      for (const b of [vBody, vFloor, vDoor, ...vPost, vThatch, vTile]) b.instanceMatrix.needsUpdate = true;
    };
    const F = dinhFromGlb(), frameG = grp(); F.group.scale.setScalar(0.98); frameG.add(F.group); F.pose(0, 0, true); F.base.visible = false;
    const daG = grp(), daShell = new THREE.Group(), [dx, , dz] = TM.DIATANG;
    mk((b) => b.add(boxC(dx, Y + 0.38, dz, 13.6, 0.78, 11.6, 3), S).add(boxC(dx, Y + 0.2, dz + 6.2, 6, 0.4, 0.9, 3), S), daG);
    if (loadedDiaTang) {
      const hero = loadedDiaTang.scene.clone(true);
      convertTmMesh(hero);
      mergeStaticByMaterial(hero);
      daShell.add(hero);
    } else {
      mk((b, l) => {
        b.add(box(-5.6, 0.78, -4.6, 5.6, 5.0, -4.3), flat("#f0d9a2")); for (const s of [-1, 1]) b.add(box(Math.min(s * 5.6, s * 5.3), 0.78, -4.6, Math.max(s * 5.6, s * 5.3), 5.0, 2.4), flat("#ecd9ae")).add(rod([s * 5.6, 0.78, 4.6], [s * 5.6, 5.0, 4.6], 0.22, 10), lacquer()).add(rod([s * 1.9, 0.78, 4.6], [s * 1.9, 5.0, 4.6], 0.22, 10), lacquer());
        b.add(boxC(0, 4.92, 4.6, 12, 0.32, 0.32), woodD()); tileRoof(b, 16.4, 13.8, 9.6, 4.9, 5.0, tileY()); ridgeSet(b, 9.6, 9.86);
        b.add(boxC(0, 1.45, -3.2, 3.4, 1.35, 1.3), lacquer()).add(boxC(0, 2.16, -3.2, 3.7, 0.1, 1.5), gold()); buddha(b, at(0, 2.2, -3.2), 1.7); // seated golden figure on the altar
        for (const s of [-1, 1]) { b.add(rod([s * 1.35, 2.2, -2.75], [s * 1.35, 2.75, -2.75], 0.06, 8), gold()); l.add(new THREE.SphereGeometry(0.11, 10, 8).translate(s * 1.35, 2.88, -2.75), glow("#ffd27a", 2.6)); }
      }, daShell);
    }
    daShell.position.set(dx, Y, dz); daG.add(daShell);

    // ---- the Austin in its shelter
    const carG = grp(); place(shelter(), TM.CAR, 0, carG); place(austin(), [TM.CAR[0], Y + 0.12, TM.CAR[2] + 0.2], 0, carG);

    // ---- casting the bell, 1710
    const vatG = grp(), [vx, , vz] = TM.VAT, bronze = glow("#ff8a2b", 1.7);
    mk((b, l) => {
      const m = at(vx, Y, vz);
      for (let k = 0; k < 12; k++) { const a = (k / 12) * Math.PI * 2; b.add(boxC(Math.sin(a) * 2.15, 0.42, Math.cos(a) * 2.15, 1.0, 0.84, 0.7, 2), brick(), m); }
      b.add(new THREE.LatheGeometry([[0.05, 0.55], [1.2, 0.7], [1.9, 1.35], [2.1, 2.2], [2.32, 2.36], [2.32, 2.52], [2.02, 2.52], [1.86, 2.1]].map(([x, y]) => new THREE.Vector2(x, y)), 30), flat("#4a4650"), m);
      l.add(new THREE.CylinderGeometry(1.9, 1.9, 0.06, 30).translate(0, 2.2, 0), bronze, m);
      for (let k = 0; k < 10; k++) { const a = (k / 10) * Math.PI * 2 + 0.3; l.add(new THREE.ConeGeometry(0.28 + (k % 3) * 0.08, 0.9 + (k % 4) * 0.2, 7).translate(Math.sin(a) * 1.62, 0.62, Math.cos(a) * 1.62), glow(k % 2 ? "#ff7a1f" : "#ffc046", 1.8), m); }
      for (const [x, z] of [[-3.4, 1.4], [3.6, 1.0]] as const) for (let k = 0; k < 6; k++) b.add(rod([x - 0.8, 0.16 + Math.floor(k / 3) * 0.28, z + (k % 3) * 0.32], [x + 0.8, 0.16 + Math.floor(k / 3) * 0.28, z + (k % 3) * 0.32], 0.14, 7), flat(k % 2 ? "#8a5f3f" : "#75503a"), m);
    }, vatG);
    const embers = Array.from({ length: 16 }, (_, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.05 + (i % 3) * 0.02, 6, 5), glow("#ffd06a", 2)); m.layers.set(NOINK); vatG.add(m); return m; });
    const treasure = Array.from({ length: 14 }, (_, i) => { // bracelets, coins, small ingots
      const g = i % 3 === 0 ? new THREE.TorusGeometry(0.2, 0.055, 8, 18) : i % 3 === 1 ? new THREE.CylinderGeometry(0.19, 0.19, 0.06, 16) : new THREE.BoxGeometry(0.34, 0.14, 0.18), m = new THREE.Mesh(g, i % 4 === 3 ? flat("#e6edf2") : gold());
      m.castShadow = true; m.visible = false; vatG.add(m); return m;
    });

    // ---- solemn Buddhist Lễ Hằng Thuận ceremony before the main hall (red-gold runner, lotus vases,
    //      prayer mats, Buddhist 5-color flags, hanging temple lanterns — paired with altarG incense table)
    const wedG = grp(), [, , hz] = TM.HALL, wz = hz + 15.5;
    const lotusVase = (b: Batch, x: number, y: number, z: number, s = 1) => {
      b.add(new THREE.LatheGeometry([[0.001, 0], [0.22, 0], [0.28, 0.22], [0.26, 0.48], [0.16, 0.62], [0.21, 0.72]].map(([rx, ry]) => new THREE.Vector2(rx * s, ry * s)), 16).translate(x, y, z), flat("#9e6238"));
      // Lotus leaves + 3 stylized pink/cream lotus blossoms
      for (const [dx, dy, dz, col] of [[-0.14, 0.92, 0.05, "#e87898"], [0.0, 1.08, -0.02, "#f29ab4"], [0.15, 0.90, 0.06, "#e87898"]] as const) {
        b.add(rod([x, y + 0.65 * s, z], [x + dx * s, y + dy * s, z + dz * s], 0.022 * s, 6), flat("#4d8a44"));
        b.add(new THREE.ConeGeometry(0.14 * s, 0.18 * s, 8).rotateX(Math.PI).translate(x + dx * s, y + (dy + 0.04) * s, z + dz * s), flat(col));
        b.add(new THREE.SphereGeometry(0.08 * s, 8, 6).translate(x + dx * s, y + (dy + 0.10) * s, z + dz * s), flat("#ffe07d"));
      }
      for (const [dx, dz] of [[-0.22, -0.1], [0.22, -0.08]] as const) {
        b.add(rod([x, y + 0.64 * s, z], [x + dx * s, y + 0.84 * s, z + dz * s], 0.02 * s, 6), flat("#3f7a38"));
        b.add(new THREE.CylinderGeometry(0.16 * s, 0.14 * s, 0.025 * s, 10).translate(x + dx * s, y + 0.85 * s, z + dz * s), flat("#4d8a44"));
      }
    };
    mk((b) => {
      // Solemn red-gold ceremonial carpet leading toward the main hall & incense altar
      b.add(boxC(0, Y + 0.11, wz + 2.5, 3.8, 0.06, 15.5), flat("#a62b26"))
        .add(boxC(-1.82, Y + 0.12, wz + 2.5, 0.14, 0.07, 15.5), gold())
        .add(boxC(1.82, Y + 0.12, wz + 2.5, 0.14, 0.07, 15.5), gold());
      // Two prayer mats / cushions (bồ đoàn) in front of the incense altar (z = -64) with open center sightline to the monk & censer
      for (const sx of [-0.78, 0.78]) {
        b.add(boxC(sx, Y + 0.16, wz + 4.4, 0.86, 0.09, 0.86), flat("#7d4b2a"))
          .add(boxC(sx, Y + 0.21, wz + 4.4, 0.70, 0.05, 0.70), flat("#d4a448"));
      }
      // Ceremonial lotus vases lining both sides of the temple hall approach
      for (const s of [-1, 1]) {
        for (const z of [wz + 0.2, wz + 3.4, wz + 6.6]) lotusVase(b, s * 2.35, Y + 0.08, z, 1.08);
      }
      // Two pairs of Buddhist 5-color flags (Cờ Phật giáo: lam, vàng, đỏ, trắng, cam) flanking the hall courtyard
      const stripes = ["#1e4ca1", "#f4c430", "#d1342c", "#f7f3e8", "#e87e24"];
      for (const s of [-1, 1]) {
        for (const z of [wz + 0.5, wz + 6.8]) {
          const fx = s * 3.85;
          b.add(boxC(fx, Y + 0.22, z, 0.55, 0.44, 0.55), S)
            .add(rod([fx, Y + 0.4, z], [fx, Y + 4.6, z], 0.065, 8), woodD())
            .add(new THREE.SphereGeometry(0.11, 10, 8).translate(fx, Y + 4.66, z), gold());
          stripes.forEach((col, idx) => {
            b.add(boxC(fx - s * 0.58, Y + 4.42 - idx * 0.19, z, 1.05, 0.19, 0.04), flat(col));
          });
        }
      }
    }, wedG);
    // Warm traditional temple lantern strings hung neatly under the eaves (no street-party poles)
    wedG.add(lanternString([-7.6, Y + 5.5, hz + 9.2], [7.6, Y + 5.5, hz + 9.2], 9, { r: 0.32, sag: 0.75, lit: true }));
    for (const s of [-1, 1]) wedG.add(lanternString([s * 3.85, Y + 4.5, wz + 6.8], [s * 7.2, Y + 5.4, hz + 9.2], 6, { r: 0.28, sag: 0.55, lit: true }));

    // ---- boats at the landing, rain
    const boatsG = grp(), boats = [[-19, 53, 1.35], [21, 54.5, -1.7]].map(([x, z, yaw]) => { const s = sampan({ L: 11 }); s.position.set(x, 0, z); s.rotation.y = yaw; boatsG.add(s); return s; });
    const fleetG = grp(), fleet = Array.from({ length: 4 }, (_, i) => { const s = sampan({ L: 11 }), pb = new Batch(), pg = new THREE.Group(); s.visible = false; fleetG.add(s);
      pb.add(rod([0, 0.4, -4.3], [0, 4.6, -4.3], 0.06, 7), flat("#6b4630")).add(new THREE.ConeGeometry(0.75, 2.1, 3).rotateZ(Math.PI / 2).scale(1, 1, 0.06).rotateY(Math.PI / 2).translate(0, 3.9, -5.35), flat(i % 2 ? "#d9a441" : "#c0353a")); pb.build(pg); s.add(pg); return { s, pg }; });
    // ---- the old pine grove (EP12). Fixed places, no r(): the random numbers of everything built later stay the same
    const pinesG = mk((b) => {
      for (const [x, z, s] of [
        [-32, -21, 1.35], [-28.4, -19.4, 1.2], [-25, -21.6, 1.4], [-21.6, -19.6, 1.25], [-18.2, -21.4, 1.4], [-14.8, -19.8, 1.2], [-11.4, -21.2, 1.3],
        [-30.2, -15.4, 1.15], [-26.6, -16, 1.3], [-23, -15.2, 1.1], [-19.6, -16.4, 1.2], [-15.8, -15.6, 1.1], [-12.4, -16.4, 1.2],
        [-27.6, -10.8, 1.2], [-24, -11.6, 1.05], [-13, -11.4, 1.0], [-24.6, -6.4, 1.1],
      ] as const) tree(b, x, hillY(x, z) - 0.12, z, { kind: "pine", s, seed: Math.round(x * 5 + z * 3) });
      for (const [x, z, s] of [[-22.4, -12.8, 1.1], [-20.9, -14.2, 0.9], [-17, -14.4, 1.1], [-14.6, -12.8, 1.0], [-25.4, -13.6, 1.2], [-22.2, -9.2, 0.8], [-14.8, -9.4, 0.7]] as const) tree(b, x, hillY(x, z) - 0.1, z, { kind: "bush", s, seed: Math.round(x * 3 - z * 5) });
    });
    const hatG = mk((b) => {
      b.add(new THREE.ConeGeometry(0.42, 0.27, 30).translate(0, 0.135, 0), flat("#e3bb62")).add(new THREE.TorusGeometry(0.42, 0.014, 6, 30).rotateX(Math.PI / 2), flat("#b98a3c"));
      for (const k of [0.35, 0.68]) b.add(new THREE.TorusGeometry(0.42 * (1 - k) + 0.006, 0.007, 6, 28).rotateX(Math.PI / 2).translate(0, 0.27 * k, 0), flat("#c79c4c"));
    });
    const altarZ = TM.HALL[2] + 16;
    const altarG = mk((b) => {
      b.add(boxC(0, Y + 0.62, altarZ, 2.8, 0.12, 1.05), lacquer())
        .add(boxC(0, Y + 0.34, altarZ, 2.35, 0.52, 0.84), flat("#7f2a24"))
        .add(boxC(0, Y + 0.58, altarZ + 0.44, 2.4, 0.08, 0.04), gold());
      // bronze censer: belly, neck, lip, two ears, three feet, ash inside
      b.add(new THREE.LatheGeometry([[0.001, 0.07], [0.13, 0.075], [0.215, 0.14], [0.225, 0.21], [0.17, 0.27], [0.165, 0.3], [0.215, 0.325], [0.215, 0.35], [0.17, 0.35]].map(([r0, y]) => new THREE.Vector2(r0, y)), 28, Math.PI).translate(0, Y + 0.68, altarZ), gold())
        .add(new THREE.CylinderGeometry(0.172, 0.172, 0.02, 24).translate(0, Y + 1.01, altarZ), flat("#cdc4b4"));
      for (const s of [-1, 1]) b.add(new THREE.TorusGeometry(0.06, 0.018, 8, 18).translate(s * 0.235, Y + 1.03, altarZ), gold());
      for (const a of [0.5, 2.6, 4.7]) b.add(rod([0.14 * Math.sin(a), Y + 0.68, altarZ + 0.14 * Math.cos(a)], [0.13 * Math.sin(a), Y + 0.8, altarZ + 0.13 * Math.cos(a)], 0.03, 8), gold());
      for (const s of [-1, 1]) b.add(rod([s * 0.68, Y + 0.68, altarZ], [s * 0.68, Y + 1.12, altarZ], 0.055, 8), flat("#d8453a"));
      // Pair of offering lotus vases on both ends of the incense altar
      for (const s of [-1, 1]) lotusVase(b, s * 1.12, Y + 0.68, altarZ, 0.52);
    });
    // joss sticks, flames and smoke on the NOINK layer: at this size an ink line would turn them into black needles
    const altarJoss = jossSticks(0.46, 0.012); altarJoss.position.set(0, Y + 1.03, altarZ); altarG.add(altarJoss);
    const altarSmoke = new IncenseSmoke(0.95, 18, 0.11); altarSmoke.group.position.set(0, Y + 1.5, altarZ); altarG.add(altarSmoke.group);
    const flames = [-1, 1].map((s) => {
      const fl = new THREE.Mesh(new THREE.LatheGeometry([[0.001, 0], [0.034, 0.03], [0.046, 0.07], [0.036, 0.12], [0.016, 0.175], [0.001, 0.22]].map(([r0, y]) => new THREE.Vector2(r0, y)), 14), glow("#ffc45a", 1.9));
      fl.position.set(s * 0.68, Y + 1.13, altarZ); fl.layers.set(NOINK); altarG.add(fl); return fl;
    });
    const trucG = grp(), culms = [0, 1, 2].map((g) => mk((b) => { // three groups of culms, swayed one after the other
      for (let i = g; i < 9; i += 3) {
        const x0 = ((i * 37) % 10) * 0.16 - 0.8, z0 = ((i * 53) % 10) * 0.14 - 0.7, H = 8.2 + ((i * 29) % 10) * 0.32, bend = 2.6 + ((i * 17) % 10) * 0.34, dz = (((i * 41) % 10) - 5) * 0.18, tone = flat(["#8fb04a", "#7a9d3f", "#a3bd58"][i % 3]);
        const at1 = (u: number): V3 => [x0 + bend * u * u * u * 1.5, H * (u - 0.2 * u * u * u), z0 + dz * u * u];
        for (let k = 0; k < 11; k++) { b.add(rod(at1(k / 11), at1((k + 1) / 11), 0.085 - k * 0.0062, 7), tone); if (k < 4) continue;
          for (let q = 0; q < 5; q++) { const p = at1((k + 0.2 + q * 0.16) / 11), a = i * 1.7 + k * 2.2 + q * 1.26, L = 0.75 + ((k * 7 + q * 3) % 5) * 0.09; b.add(new THREE.ConeGeometry(0.085, L, 4).scale(1, 1, 0.35).rotateX(Math.PI).translate(0, -L / 2, 0).rotateZ(0.95).rotateY(a).translate(p[0], p[1], p[2]), flat(["#6f9f3c", "#86b24a", "#5c8c36"][(k + q) % 3])); } }
      }
    }, new THREE.Group())); culms.forEach((c) => trucG.add(c)); trucG.position.set(-23.5, hillY(-23.5, 45) - 0.1, 45);
    const NR = 260, rainM = new THREE.InstancedMesh(new THREE.BoxGeometry(0.035, 1.9, 0.035), new THREE.MeshBasicMaterial({ color: "#dcecff", transparent: true, opacity: 0.42, depthWrite: false }), NR), seeds = Array.from({ length: NR }, () => [r(), r(), r(), r()]);
    rainM.frustumCulled = false; rainM.layers.set(NOINK); rainM.castShadow = false; G.add(rainM);
    const M = new THREE.Matrix4(), Q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), -0.42), ONE = new THREE.Vector3(1, 1, 1), P = new THREE.Vector3(), dir = new THREE.Vector3();
    void arch; void DINH;

    return {
      group: G,
      fogScale: 3.2,
      shadowKey: (_t: number, p: SetParams, _light, sb) => {
        const q = p as ThienMuParams, era = q.era ?? "now", built = era === "1844" || era === "now";
        const dinhVisible = era === "1844" && q.carry === undefined && q.dinh !== false;
        const boatsVisible = q.boats ?? built;
        // Any time-driven shadow-caster visible inside or near the shadow frustum forces dynamic shadow updates.
        if (
          dinhVisible ||
          q.village ||
          q.vat ||
          q.bamboo ||
          q.hat ||
          (q.fleet && q.fleet.length > 0) ||
          (q.strokes && q.strokes.length > 0) ||
          (boatsVisible && sb.c.z + sb.r + 8 >= 48)
        ) {
          return null;
        }
        const lad = q.cut ? clamp01(q.cutLadder ?? 1).toFixed(4) : "0";
        const sh = q.shrine === false ? "0" : q.shrine ? `${q.shrine.x},${q.shrine.z},${q.shrine.s}` : "1";
        return `${era}|${q.cut ? 1 : 0}|${(q.tower ?? 1).toFixed(4)}|${lad}|${q.mainHall !== false ? 1 : 0}|${q.nen ? 1 : 0}|${(q.diaTang ?? -1).toFixed(4)}|${q.carry !== undefined ? q.carry.toFixed(4) : "x"}|${(q.burst ?? 0).toFixed(4)}|${(q.log ?? 0.7).toFixed(4)}|${q.wedding ? 1 : 0}|${q.altar ? 1 : 0}|${(q.temple ?? 1).toFixed(4)}|${sh}|${q.pines ? 1 : 0}|${q.car !== false ? 1 : 0}`;
      },
      update: (t: number, p: SetParams, cam, light) => {
        const q = p as ThienMuParams, era = q.era ?? "now", built = era === "1844" || era === "now";
        wildG.visible = !built; shrineG.visible = era === "hill" || (era === "old" && (q.temple ?? 1) < 0.02); if (q.shrine === false) shrineG.visible = false; else { const k = q.shrine ?? { x: -9.5, z: -13, s: 1 }; shrineG.scale.setScalar(k.s); shrineG.position.set(k.x + 9.5 * k.s, (Y - 0.05) * (1 - k.s), k.z + 13 * k.s); } oldG.visible = era === "old"; if (oldG.visible) { const k = smoother(clamp01(q.temple ?? 1)); oldG.scale.set(1, Math.max(0.02, k), 1); oldG.position.y = Y * (1 - Math.max(0.02, k)); oldG.visible = k > 0.01; }
        baseG.visible = xixG.visible = built; hallG.visible = q.mainHall !== false; relicG.visible = built; b15.visible = built; steles46.visible = era === "now";
        // tower
        const tk = q.tower ?? 1; tw.group.visible = built && !q.cut; cut.group.visible = built && !!q.cut; if (tw.group.visible) tw.pose(tk, q.towerLit ?? 0); if (cut.group.visible) cut.pose({ ladder: q.cutLadder, lit: q.cutLit, topGlow: q.cutTopGlow, stairGlow: q.cutStairGlow }); siteAll.visible = built && tk < 0.999;
        if (siteAll.visible) { const grow = (g: THREE.Object3D, k: number) => { g.visible = k > 0.01; g.scale.y = Math.max(0.01, k); g.position.y = Y * (1 - g.scale.y); }; grow(siteAll, 1 - smoother(clamp01(tk * 7 - 6))); grow(ladderG, smoother(clamp01(tk * 7 - 1))); if (siteAll.scale.y < 0.02) siteAll.visible = false; }
        const rt = clamp01(q.route ?? 0); routeG.visible = rt > 0.004; if (routeG.visible) for (const s of routes) s.pose(rt);
        // đình: standing until 1904, an outline today
        const fall = clamp01(q.dinhFall ?? 0); D.group.visible = era === "1844" && q.carry === undefined && q.dinh !== false; if (D.group.visible) D.pose(fall, q.wheel ?? 0.5 * t);
        const gk = clamp01(q.ghost ?? 0); ghost.group.visible = era === "now" && gk > 0.01; if (ghost.group.visible) { ghostM.opacity = 0.72 * gk; ghost.pose(0, q.wheel ?? 0.5 * t); }
        // its frame: from the front, past the tower and over the gate, to the back
        const c = q.carry, da = q.diaTang ?? (era === "now" && c === undefined ? 1 : 0);
        frameG.visible = c !== undefined || da > 0.01; F.pose(0, 0, true); F.burst(clamp01(q.burst ?? 0));
        nenG.visible = !!q.nen && !D.group.visible; const rk = clamp01(q.nenGlow ?? 0); rimG.visible = rk > 0.01; rimM.opacity = rk;
        vilG.visible = !!q.village; if (vilG.visible) poseVillage(clamp01(q.ruin ?? 0));
        if (frameG.visible) { const k = clamp01(c ?? 1); frameG.position.set(...framePos(k)); frameG.rotation.z = 0.08 * Math.sin(2 * Math.PI * smoother(k)); }
        daG.visible = era === "now" || da > 0.01 || c !== undefined; daShell.visible = da > 0.01; if (daShell.visible) { const k = smoother(da); daShell.position.y = Y + (1 - k) * 7; daShell.scale.set(1, 0.6 + 0.4 * k, 1); }
        // relics
        B1.ink(q.bellInk ?? 0); tur.chars(q.chars ?? 0);
        // Positive +0.20*lg swings the hanging wooden striker BACK (+x, away from the bell) when drawn back (lg=1) and kisses the bell rim at lg=0
        const lg = q.log ?? 0.7; logG.rotation.z = 0.20 * lg; let tr = 0; for (const s of q.strokes ?? []) if (t >= s && t < s + 2.4) tr = 0.045 * Math.exp(-(t - s) * 1.7) * Math.sin((t - s) * 11); swing.rotation.z = -tr;
        carG.visible = era === "now" && q.car !== false; pinesG.visible = !!q.pines;
        hatG.visible = !!q.hat; if (q.hat) { hatG.position.set(...q.hat.pos); hatG.rotation.set(...q.hat.rot); hatG.scale.setScalar(q.hat.s ?? 1); }
        // casting
        vatG.visible = !!q.vat;
        if (vatG.visible) {
          embers.forEach((m, i) => { const u = (t * (0.5 + (i % 5) * 0.09) + i * 0.137) % 1; m.position.set(vx + Math.sin(i * 2.4) * (0.5 + 1.2 * u) , Y + 2.3 + 3.4 * u, vz + Math.cos(i * 2.4) * (0.5 + 0.9 * u)); m.scale.setScalar(1 - u * 0.8); });
          treasure.forEach((m, i) => { const s0 = q.toss?.[i], u = s0 === undefined ? -1 : (t - s0) / 0.85; m.visible = u >= 0 && u < 1; if (m.visible) { const a = (i * 2.399) % 6.283, R = 4.6; m.position.set(vx + Math.sin(a) * R * (1 - u) + 0.4 * Math.sin(i), Y + lerp(1.35, 2.2, u) + 7.6 * u * (1 - u), vz + Math.cos(a) * R * (1 - u) * 0.9); m.rotation.set(6 * u + i, 4 * u, 5 * u); } });
        }
        wedG.visible = !!q.wedding;
        const ln = q.lanterns ?? (light === "night" ? 1 : 0); for (const m of lamps) m.visible = ln > 0.2;
        boatsG.visible = q.boats ?? built; if (boatsG.visible) boats.forEach((s, i) => { s.position.y = 0.09 * Math.sin(1.5 * t + i * 2); s.rotation.z = 0.025 * Math.sin(1.1 * t + i); });
        fleet.forEach(({ s, pg }, i) => { const a = q.fleet?.[i]; s.visible = !!a; if (a) { s.position.set(a.x, 0.05 * Math.sin(1.3 * t + i * 1.7), a.z); s.rotation.y = a.yaw; pg.visible = !!q.pennants; } });
        altarG.visible = !!q.altar;
        if (altarG.visible) { altarSmoke.pose(t); flames.forEach((m, i) => m.scale.set(1, 1 + 0.07 * Math.sin(5.1 * t + i * 2) + 0.04 * Math.sin(8.3 * t + i), 1)); }
        trucG.visible = !!q.bamboo; if (trucG.visible) culms.forEach((c, i) => { c.rotation.z = -0.035 - 0.035 * Math.sin(1.25 * t + i * 0.8); c.rotation.x = 0.014 * Math.sin(0.9 * t + i); });
        // rain in a box that travels with the lens
        const rn = clamp01(q.rain ?? 0); rainM.visible = rn > 0.02;
        if (rainM.visible) {
          cam.getWorldDirection(dir); const cx = cam.position.x + dir.x * 15, cy = cam.position.y + dir.y * 15, cz = cam.position.z + dir.z * 15;
          rainM.count = Math.round(NR * rn);
          for (let i = 0; i < rainM.count; i++) { const [a, b2, d, e] = seeds[i], f = (b2 + t * (1.15 + 0.4 * e)) % 1; P.set(cx + (a - 0.5) * 30 - f * 9 + 4.5, cy + 11 - 22 * f, cz + (d - 0.5) * 24); rainM.setMatrixAt(i, M.compose(P, Q, ONE)); }
          rainM.instanceMatrix.needsUpdate = true;
        }
      },
    };
  },
};
