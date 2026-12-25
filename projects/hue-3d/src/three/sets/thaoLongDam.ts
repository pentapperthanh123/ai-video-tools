// The Thảo Long dam of ep07: a two-lane road on 14 piers, and in each of the 15 bays one steel flap that is hinged on the
// river bed. Open = the flap lies flat on the bed; closed = two hydraulic cylinders have pushed it upright.
// Axes: +x along the road, -z = river (fresh), +z = lagoon (salt). Metres, true size (bay 31.5 m, flap 4.2 m), water at y = 0.
import * as THREE from "three";
import { Batch, beam, box, boxC, flat, lam, metal, rod } from "../kit";
import { traffic } from "../props";
import { clamp01, ramp } from "../spec";
import { ASPHALT, concM, PAVE, perTile, stoneM } from "./bachHoKit";

/** TOP = road surface, UNDER = underside of the deck, PLAT = the platform on the seaward half of a pier, HINGE = axis of the
 *  flaps, X0 / X1 = ends of the 571 m, LOCK = middle of the ship lock */
export const TL = {
  BAYS: 15, PITCH: 34.5, CLEAR: 31.5, TOP: 5.6, WALK: 5.8, UNDER: 4.1, LANE: 4.1, EDGE: 5.9, PLAT: 2.6, PIER_Z0: -7.5, PIER_Z1: 14,
  SILL: -3, HINGE: 6.5, FLAP: 4.2, BANK: 3, X0: -279, X1: 292, LOCK: 264.25, RAMP: 70,
} as const;
/** middle of bay i (0 = west) / of pier i (0 = west end wall, 15 = lock wall) */
export const bayX = (i: number) => (i - (TL.BAYS - 1) / 2) * TL.PITCH;
export const pierX = (i: number) => (i - TL.BAYS / 2) * TL.PITCH;
/** height of the road at x */
export const deckY = (x: number) => TL.TOP + (TL.BANK + 0.08 - TL.TOP) * clamp01((x < 0 ? TL.X0 - x : x - TL.X1) / TL.RAMP);

// ---------------------------------------------------------------- paint
const texture = (key: string, w: number, h: number, px: (u: number, v: number, n: (s: number) => number) => string) => lam(key, () => {
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  const g = c.getContext("2d")!, hash = (x: number, y: number) => { const f = Math.sin(x * 127.1 + y * 311.7) * 43758.5; return f - Math.floor(f); };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const noise = (s: number) => { const X = x / s, Y = y / s, i = Math.floor(X), j = Math.floor(Y), a = X - i, b = Y - j, p = a * a * (3 - 2 * a), q = b * b * (3 - 2 * b); return (hash(i, j) * (1 - p) + hash(i + 1, j) * p) * (1 - q) + (hash(i, j + 1) * (1 - p) + hash(i + 1, j + 1) * p) * q; };
    g.fillStyle = px(x / w, y / h, noise); g.fillRect(x, y, 1, 1);
  }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return { map: t };
});
/** steel eaten by salt water: flat stains of three rusts over what is left of the grey paint */
export const rustM = () => texture("tlRust", 384, 192, (_u, _v, n) => { const k = 0.55 * n(46) + 0.3 * n(17) + 0.15 * n(6); return k > 0.62 ? "#7a3a1c" : k > 0.5 ? "#a9501f" : k > 0.4 ? "#c9713a" : "#7f8d95"; });
export const GATE = { steel: "#7f9db3", rib: "#58748a", fresh: "#2c7fc0", freshRib: "#1b5a92", fixed: "#5fae57", fixedRib: "#3f8340" } as const;

// ---------------------------------------------------------------- one flap with its two cylinders
/** flap that lies along +z from the hinge at the origin; ribs on its underside (they face the sea when it stands) */
export const flapGeo = (b: Batch, w: number, skin: THREE.Material, rib: THREE.Material, m?: THREE.Matrix4) => {
  const L = TL.FLAP, n = Math.max(2, Math.round(w / 2.6));
  b.add(box(-w / 2, -0.12, 0.1, w / 2, 0.06, L, 6), skin, m).add(rod([-w / 2, 0, 0], [w / 2, 0, 0], 0.2, 12), rib, m);
  for (const z of [0.55, 1.75, 2.95, L - 0.1]) b.add(box(-w / 2, -0.46, z - 0.09, w / 2, -0.12, z + 0.09), rib, m);
  for (let i = 0; i <= n; i++) { const x = -w / 2 + 0.1 + ((w - 0.2) * i) / n; b.add(box(x - 0.08, -0.4, 0.2, x + 0.08, -0.12, L), rib, m); }
};
/** anchor of the cylinder on the pier wall and its lug on the flap, in the plane of the flap (y, z) */
const ANCHOR = [-2.1, 13] as const, LUG = [-0.42, 3.05] as const, BODY = 3.3;
export const lugAt = (k: number): readonly [number, number] => { const a = (-Math.PI / 2) * k; return [TL.SILL + LUG[0] * Math.cos(a) - LUG[1] * Math.sin(a), TL.HINGE + LUG[0] * Math.sin(a) + LUG[1] * Math.cos(a)]; };
/** hydraulic cylinder at x: body pinned to the pier, bright rod that slides out; set(k) with k = 0 lying .. 1 upright */
export const cylinder = (x: number, thick = 1) => {
  const g = new THREE.Group(), b = new Batch(), p = new Batch(), red = metal("#d9583f", "tlCyl"), dark = metal("#3c4650", "tlPin");
  b.add(rod([0, 0, 0.2], [0, 0, BODY], 0.3 * thick, 14), red).add(rod([0, 0, BODY - 0.25], [0, 0, BODY + 0.12], 0.37 * thick, 14), dark).add(rod([0, 0, 0.1], [0, 0, 0.5], 0.36 * thick, 14), dark).add(rod([-0.4, 0, 0], [0.4, 0, 0], 0.26 * thick, 12), dark);
  p.add(rod([0, 0, 0], [0, 0, 1], 0.16 * thick, 12), metal("#e8eef2", "tlRod"));
  b.build(g); const piston = new THREE.Group(), tip = new THREE.Group(), tb = new Batch(); p.build(piston); tb.add(rod([-0.36, 0, 0], [0.36, 0, 0], 0.3 * thick, 12), dark).build(tip);
  g.add(piston, tip); g.position.set(x, ANCHOR[0], ANCHOR[1]);
  return { group: g, set: (k: number) => { const [y, z] = lugAt(k), dy = y - ANCHOR[0], dz = z - ANCHOR[1], len = Math.hypot(dy, dz); g.rotation.x = Math.atan2(-dy, dz); piston.position.z = BODY - 0.6; piston.scale.z = Math.max(0.05, len - BODY + 0.6); tip.position.z = len; } };
};

// ---------------------------------------------------------------- the whole dam
export const buildDam = () => {
  const G = new THREE.Group(), conc = concM(), asph = flat(ASPHALT), pave = flat(PAVE), line = flat("#f4f1e6"), hand = metal("#e6ebef", "bhRailHand"), post = metal("#48505c", "bhLamp");
  const nose = (b: Batch, x: number) => { // pier: round nose upstream, low platform downstream with a handrail and the oil pump of the cylinders
    b.add(box(x - 1.5, -4.4, TL.PIER_Z0 + 1.5, x + 1.5, TL.UNDER, 6.2, 3), conc).add(new THREE.CylinderGeometry(1.5, 1.5, TL.UNDER + 4.4, 18).translate(x, (TL.UNDER - 4.4) / 2, TL.PIER_Z0 + 1.5), conc);
    b.add(box(x - 1.5, -4.4, 6.2, x + 1.5, TL.PLAT, TL.PIER_Z1 - 1.5, 3), conc).add(new THREE.CylinderGeometry(1.5, 1.5, TL.PLAT + 4.4, 18).translate(x, (TL.PLAT - 4.4) / 2, TL.PIER_Z1 - 1.5), conc);
    b.add(box(x - 1.75, TL.UNDER - 0.5, -5.4, x + 1.75, TL.UNDER, 5.6), conc);
    for (const y of [0.2, -0.45]) b.add(box(x - 1.53, y, TL.PIER_Z0 + 1.2, x + 1.53, y + 0.35, TL.PIER_Z1 - 1.4), flat("#8d9a86")); // tide mark
  };
  const piers: THREE.Group[] = [], spans: THREE.Group[] = [];
  for (let i = 0; i <= TL.BAYS; i++) { const g = new THREE.Group(), b = new Batch(); nose(b, pierX(i)); b.build(g); G.add(g); piers.push(g); }
  const span = (x0: number, x1: number, lamps: readonly number[]) => {
    const g = new THREE.Group(), b = new Batch();
    b.add(box(x0, 5.1, -TL.EDGE, x1, 5.44, TL.EDGE), conc).add(box(x0, 5.44, -TL.LANE, x1, TL.TOP, TL.LANE), asph);
    for (const z of [-4.2, -1.4, 1.4, 4.2]) b.add(box(x0, TL.UNDER, z - 0.35, x1, 5.1, z + 0.35), conc);
    for (const s of [-1, 1]) {
      b.add(box(x0, 5.44, s > 0 ? TL.LANE : -TL.EDGE, x1, TL.WALK, s > 0 ? TL.EDGE : -TL.LANE), pave);
      const z = s * (TL.EDGE - 0.16);
      for (const y of [TL.WALK + 0.5, TL.WALK + 0.95]) b.add(rod([x0, y, z], [x1, y, z], y > 6.6 ? 0.075 : 0.05, 7), hand);
      for (let x = x0 + 1.4; x < x1; x += 2.9) b.add(boxC(x, TL.WALK + 0.47, z, 0.18, 0.94, 0.18), conc);
      for (const x of lamps) b.add(rod([x, TL.WALK, z - s * 0.3], [x, 12.6, z - s * 0.3], 0.09, 8), post).add(rod([x, 12.5, z - s * 0.3], [x, 13.1, z - s * 2.2], 0.06, 6), post).add(boxC(x, 13.08, z - s * 2.5, 0.4, 0.15, 0.9), flat("#f6ecd0"));
    }
    for (let x = x0 + 1; x < x1 - 2; x += 5.75) b.add(box(x, TL.TOP, -0.09, x + 2.8, TL.TOP + 0.035, 0.09), flat("#f2c230"));
    for (const s of [-1, 1]) b.add(box(x0, TL.TOP, s * 3.85 - 0.07, x1, TL.TOP + 0.035, s * 3.85 + 0.07), line);
    b.build(g); G.add(g); spans.push(g);
  };
  span(TL.X0, pierX(0), []);
  for (let i = 0; i < TL.BAYS; i++) span(pierX(i), pierX(i + 1), i % 2 ? [] : [bayX(i)]);
  span(pierX(TL.BAYS), TL.X1, []);
  // sills, flaps and cylinders
  const gb = new Batch(), sb = new Batch(), bedG = new THREE.Group(); G.add(bedG);
  for (let i = 0; i < TL.BAYS; i++) sb.add(box(bayX(i) - 15.75, -4.4, -7, bayX(i) + 15.75, TL.SILL, TL.HINGE - 0.3), conc);
  sb.build(bedG);
  flapGeo(gb, 31.2, flat(GATE.steel), flat(GATE.rib));
  const proto = new THREE.Group(); gb.build(proto);
  const foamGeo = new THREE.SphereGeometry(1, 9, 6), foamM = lam("tlFoam", () => ({ color: "#f2fbfd" })), foam: THREE.InstancedMesh[] = [];
  const gates = Array.from({ length: TL.BAYS }, (_, i) => {
    const flap = proto.clone(); flap.position.set(bayX(i), TL.SILL, TL.HINGE); G.add(flap);
    const cyl = [-1, 1].map((s) => { const c = cylinder(bayX(i) + s * 15.2); G.add(c.group); return c; });
    const f = new THREE.InstancedMesh(foamGeo, foamM, 34); f.position.set(bayX(i), 0, TL.HINGE); f.frustumCulled = false; G.add(f); foam.push(f);
    return { flap, cyl };
  });
  // lock for boats at the east end: two long walls and a pair of mitre gates at each end
  const lb = new Batch(), lockG = new THREE.Group(), lx = TL.LOCK; G.add(lockG);
  lb.add(box(lx - 7, -4.4, 14, lx - 4, 2.4, 40, 3), conc).add(box(lx - 7, -4.4, -34, lx - 4, 2.4, -7, 3), conc).add(box(lx + 4, -4.4, -34, lx + 7, 2.4, 40, 3), conc);
  for (const x of [lx - 6.8, lx + 6.8]) for (const [z0, z1] of [[-33, -8], [15, 39]] as const) { for (const y of [2.95, 3.4]) lb.add(rod([x, y, z0], [x, y, z1], 0.06, 6), hand); for (let z = z0; z <= z1; z += 2.5) lb.add(boxC(x, 2.9, z, 0.14, 1.0, 0.14), conc); }
  for (const [x, z] of [[lx - 4.6, -30], [lx + 4.6, -30], [lx - 4.6, 36], [lx + 4.6, 36], [lx - 4.6, 24], [lx + 4.6, 24]] as const) lb.add(new THREE.CylinderGeometry(0.24, 0.3, 0.7, 12).translate(x, 2.75, z), metal("#c8a23a", "tlBollard"));
  lb.build(lockG);
  const leaves = [-31, 37].flatMap((z) => [-1, 1].map((s) => { const g = new THREE.Group(), b = new Batch(); b.add(box(0, -3, -0.18, -s * 4.35, 1.9, 0.18), flat(GATE.steel)); for (const y of [-0.2, 0.6, 1.4]) b.add(box(0, y, -0.3, -s * 4.3, y + 0.16, 0.3), flat(GATE.rib)); b.build(g); g.position.set(lx + s * 4, 0, z); lockG.add(g); return { g, s }; }));
  // ends of the road on the banks
  const eb = new Batch(), endG = new THREE.Group(); G.add(endG);
  for (const s of [-1, 1]) {
    const xa = s < 0 ? TL.X0 : TL.X1, xr = xa + s * TL.RAMP, wall = s < 0 ? pierX(0) : TL.LOCK + 7, lo = Math.min(xa, wall), hi = Math.max(xa, wall);
    eb.add(box(lo, -4, -7.2, hi, TL.UNDER + 0.9, 7.2, 4), stoneM());
    const sh = new THREE.Shape([[xa, TL.BANK - 1.5], [xa, 5.44], [xr, TL.BANK + 0.02], [xr, TL.BANK - 1.5]].map(([x, y]) => new THREE.Vector2(x, y)));
    eb.add(perTile(new THREE.ExtrudeGeometry(sh, { depth: 2 * TL.EDGE, bevelEnabled: false }), 4).translate(0, 0, -TL.EDGE), stoneM());
    const dy = TL.TOP - TL.BANK - 0.08, len = Math.hypot(TL.RAMP, dy);
    eb.add(new THREE.BoxGeometry(len, 0.22, 2 * TL.LANE).rotateZ(-s * Math.atan2(dy, TL.RAMP)).translate(xa + (s * TL.RAMP) / 2, (TL.TOP + TL.BANK + 0.08) / 2 - 0.1, 0), asph);
    eb.add(box(Math.min(xr, s * 900), TL.BANK - 0.5, -TL.LANE, Math.max(xr, s * 900), TL.BANK + 0.08, TL.LANE), asph);
    for (const q of [-1, 1]) eb.add(beam([xa, TL.WALK + 0.9, q * 5.7], [xr, TL.BANK + 0.9, q * 5.7], 0.26), conc);
  }
  eb.build(endG);
  const cars = traffic({ x0: -420, x1: 420, y: 0, gap: 44, seed: 7, lanes: [{ z: 1.7, dir: 1, speed: 13 }, { z: 3.25, dir: 1, speed: 9, kind: "bike" }, { z: -1.7, dir: -1, speed: 13 }, { z: -3.25, dir: -1, speed: 9, kind: "bike" }] });
  G.add(cars.group);

  const m4 = new THREE.Matrix4(), v3 = new THREE.Vector3(), q4 = new THREE.Quaternion(), s3 = new THREE.Vector3();
  return {
    group: G,
    /** build 0..1 (1 = standing), gate(i, t) 0 lying .. 1 upright, drive = seconds the traffic has run or null, foamK = white
     *  water along the crests when they do not move (flood) */
    update: (t: number, build: number, gate: (i: number, t: number) => number, drive: number | null, gone: number, foamK: number) => {
      const N = TL.BAYS, land = (q: number) => (1 - clamp01(q)) ** 3;
      piers.forEach((g, i) => { const u = ramp(build, (0.45 * (N - i)) / N, 0.22); g.visible = u > 0.001; g.position.y = -(1 - u) * 8; });
      spans.forEach((g, i) => { const u = (build - 0.2 - (0.62 * (N + 1 - i)) / (N + 1)) / 0.17; g.visible = u > 0; g.position.y = 16 * land(u); });
      lockG.visible = endG.visible = build > 0; endG.position.y = 0;
      gates.forEach(({ flap, cyl }, i) => {
        const k = clamp01(gate(i, t)), v = Math.abs(gate(i, t + 0.04) - gate(i, t - 0.04)) / 0.08, on = build >= 1 && i !== gone;
        flap.visible = on; flap.rotation.x = (-Math.PI / 2) * k;
        for (const c of cyl) { c.group.visible = build >= 1; c.set(on ? k : 0); }
        const tipZ = TL.FLAP * Math.cos((k * Math.PI) / 2), f = foam[i], a = on ? Math.max(clamp01(v * 0.9) * clamp01(k * 2.4), foamK * clamp01(1.2 - k)) : 0;
        f.visible = a > 0.02;
        if (f.visible) { for (let j = 0; j < 34; j++) { const h = Math.sin(j * 57.3 + i * 9.1) * 0.5 + 0.5, w = 0.6 + 0.4 * Math.sin(t * (6 + 4 * h) + j * 2.1); if (foamK) s3.set(0.5 + 0.5 * h, 0.1 + 0.08 * w, 0.22 + 0.3 * h); else s3.set(0.6 + 0.4 * h, (0.16 + 0.24 * h) * w, 0.3 + 0.25 * h); s3.multiplyScalar(a); v3.set(-15.2 + (30.4 * j) / 33 + (foamK ? (h - 0.5) * 1.4 : 0), 0.02, foamK ? 0.6 + ((t * (3 + 3 * h) + h * 9) % 9) : tipZ + (h - 0.4) * 0.9 + 0.2); f.setMatrixAt(j, m4.compose(v3, q4, s3)); } f.instanceMatrix.needsUpdate = true; }
      });
      cars.update(drive ?? 0, drive === null || build < 1 ? 0 : 1);
      if (cars.group.visible) for (const c of cars.group.children) { const x = c.position.x; c.position.y = deckY(x); const out = x < TL.X0 && x > TL.X0 - TL.RAMP ? 1 : x > TL.X1 && x < TL.X1 + TL.RAMP ? -1 : 0, a = out * Math.atan2(TL.TOP - TL.BANK, TL.RAMP); c.rotation.z = c.rotation.y === 0 ? a : -a; }
    },
    /** both ends of the lock: 0 closed .. 1 open */
    lock: (river: number, sea: number) => leaves.forEach(({ g, s }, i) => { const k = i < 2 ? river : sea, dir = i < 2 ? 1 : -1; g.rotation.y = s * dir * (0.3 + 1.24 * k); }),
  };
};
/** a flap of the real size on its own (for the crane), hung by its free edge; origin = middle of that edge, face toward +z */
export const looseFlap = (w: number, skin: THREE.Material, rib: THREE.Material) => {
  const G = new THREE.Group(), b = new Batch(), up = new THREE.Matrix4().makeRotationX(-Math.PI / 2).setPosition(0, -TL.FLAP, 0);
  flapGeo(b, w, skin, rib, up); b.build(G); return G;
};
