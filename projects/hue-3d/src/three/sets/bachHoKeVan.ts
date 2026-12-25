// The small river of ep06: the old wooden bridge over the Kẻ Vạn that sags, breaks in the middle and falls (1990), its load,
// and the concrete bridge that takes its place. The bridges run along z; the water runs along x and out into the Hương (-x).
import * as THREE from "three";
import { Batch, box, boxC, figure, flat, lam, metal, rng, rod } from "../kit";
import { ActorSpec, actorAt, clamp01, lerp, ramp, V3 } from "../spec";
import { ASPHALT, concM, PAVE, perTile, spray, stoneM } from "./bachHoKit";

/** X = axis of the bridges, Z = middle of the stream, L = half length of a bridge */
export const KV = { X: 186, Z: -104, L: 13.6, WATER: 9.2 } as const;
const END_Y = 4.3, RISE = 0.8;
/** top of the wooden deck at z */
export const woodY = (z: number) => END_Y + RISE * (1 - ((z - KV.Z) / KV.L) ** 2) + 0.09;

type Piece = { readonly c: THREE.Vector3; readonly size: V3; readonly q: THREE.Quaternion; readonly s: number; readonly kind: "deck" | "leg" | "mid"; readonly loose: boolean; readonly v: V3; readonly spin: V3; readonly h: number };
const WOODS = ["#a5744a", "#8e6140", "#b9875a", "#7a5136"];

export const woodenBridge = () => {
  const G = new THREE.Group(), pieces: Piece[] = [], colors: string[] = [], r = rng(1990), UP = new THREE.Vector3(0, 1, 0);
  const put = (c: V3, size: V3, q: THREE.Quaternion, s: number, kind: Piece["kind"], loose: boolean, color: string) => {
    pieces.push({ c: new THREE.Vector3(...c), size, q, s, kind, loose, v: [(r() - 0.5) * 3.4, r() * 2.6, (r() - 0.5) * 2.4], spin: [(r() - 0.5) * 7, (r() - 0.5) * 4, (r() - 0.5) * 7], h: r() }); colors.push(color);
  };
  const flatQ = (s: number) => new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), Math.atan2(2 * RISE * s, KV.L * KV.L));
  const stick = (a: V3, e: V3, th: number, s: number, kind: Piece["kind"], loose: boolean, color: string) => {
    const A = new THREE.Vector3(...a), E = new THREE.Vector3(...e);
    put(A.clone().add(E).multiplyScalar(0.5).toArray() as unknown as V3, [th, A.distanceTo(E), th], new THREE.Quaternion().setFromUnitVectors(UP, E.clone().sub(A).normalize()), s, kind, loose, color);
  };
  const y = (s: number) => END_Y + RISE * (1 - (s / KV.L) ** 2);
  const n = 58, w = (2 * KV.L) / n;
  for (let i = 0; i < n; i++) { const s = -KV.L + (i + 0.5) * w; put([(r() - 0.5) * 0.16, y(s), s], [4.7 + (r() - 0.5) * 0.3, 0.17, w * 0.9], flatQ(s), s, "deck", Math.abs(s) < 6.2 && r() < 0.62, WOODS[Math.floor(r() * 4)]); }
  const seg = 10;
  for (const q of [-1, 1]) for (let i = 0; i < seg; i++) {
    const a = -KV.L + (i * 2 * KV.L) / seg, e = a + (2 * KV.L) / seg, s = (a + e) / 2, near = Math.abs(s) < 3.2;
    stick([q * 1.7, y(a) - 0.3, a], [q * 1.7, y(e) - 0.3, e], 0.34, s, "deck", false, "#6d4730");
    stick([q * 2.2, y(a) + 1.05, a], [q * 2.2, y(e) + 1.05, e], 0.13, s, "deck", near, "#8e6140");
    stick([q * 2.2, y(a) + 0.58, a], [q * 2.2, y(e) + 0.58, e], 0.1, s, "deck", near, "#8e6140");
    stick([q * 2.2, y(a) - 0.05, a], [q * 2.2, y(a) + 1.14, a], 0.17, a, "deck", Math.abs(a) < 2, "#7a5136");
  }
  for (const s of [-6.9, 0, 6.9]) {
    const kind = s === 0 ? "mid" : "leg", top = y(s) - 0.5;
    for (const q of [-1, 1]) stick([q * 2.9, -2, s], [q * 1.75, top, s], 0.34, s, kind, false, "#6d4730");
    stick([-2.5, top - 0.02, s], [2.5, top - 0.02, s], 0.34, s, kind, false, "#6d4730");
    stick([-2.5, 0.6, s], [1.9, top - 0.5, s], 0.18, s, kind, false, "#7a5136"); stick([2.5, 0.6, s], [-1.9, top - 0.5, s], 0.18, s, kind, false, "#7a5136");
  }
  const mesh = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), lam("bhBoard", () => ({ color: "#ffffff" })), pieces.length);
  mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false;
  colors.forEach((c, i) => mesh.setColorAt(i, new THREE.Color(c)));
  G.add(mesh);
  // the load: sacks and crates heaped on the middle of the deck
  const loads: Array<{ m: THREE.Object3D; c: V3; v: V3; h: number }> = [], lr = rng(77);
  for (const [lx, ly, lz, crate] of [[-1, 0, -1.7, 0], [0.1, 0, -1.8, 1], [1.2, 0, -1.6, 0], [-1.1, 0, -0.2, 1], [0.1, 0, -0.1, 0], [1.2, 0, 0, 0], [-0.9, 0, 1.4, 0], [0.3, 0, 1.4, 1], [1.3, 0, 1.5, 0], [-0.5, 0.72, -1.0, 0], [0.6, 0.72, -0.9, 0], [-0.4, 0.72, 0.6, 0], [0.7, 0.72, 0.7, 1], [0.1, 1.42, -0.2, 0]] as const) {
    const g = new THREE.Group(), b = new Batch();
    if (crate) { b.add(boxC(0, 0.36, 0, 0.98, 0.72, 0.98), flat("#c08b4e")); for (const q of [-1, 1]) b.add(boxC(0, 0.36 + q * 0.29, 0, 1.06, 0.12, 1.06), flat("#8e6140")); }
    else b.add(new THREE.SphereGeometry(0.6, 14, 10).scale(1, 0.62, 0.82).translate(0, 0.36, 0), flat("#e3d2ab")).add(new THREE.CylinderGeometry(0.1, 0.16, 0.2, 8).rotateZ(1.3).translate(0.62, 0.42, 0), flat("#c9b487"));
    b.build(g); g.rotation.y = lr() * 6.28; G.add(g); loads.push({ m: g, c: [lx, ly, lz], v: [(lr() - 0.5) * 3, lr() * 1.6, (lr() - 0.5) * 2.4], h: lr() });
  }
  const jets = [[0, 0, 0.62], [-1.6, -2.6, 0.7], [1.8, 2.4, 0.74], [0.4, -5, 0.82], [-0.8, 5, 0.86]].map(([x, z, tau], i) => { const s = spray(i ? 16 : 26, i ? 6.2 : 8.4, 5 + i); s.group.position.set(x, 0, z); G.add(s.group); return { s, tau }; });
  G.position.set(KV.X, 0, KV.Z);
  const M = new THREE.Matrix4(), R = new THREE.Matrix4(), T = new THREE.Matrix4(), S = new THREE.Vector3(), Q = new THREE.Quaternion(), P = new THREE.Vector3(), E = new THREE.Euler();
  /** free fall into the water, then afloat (sink: goes under) */
  const fly = (p0: THREE.Vector3, v: V3, h: number, tau: number, sink: boolean): { p: V3; hit: number } => {
    const hit = (v[1] + Math.sqrt(v[1] * v[1] + 19.6 * Math.max(0.05, p0.y - 0.05))) / 9.8, a = Math.min(tau, hit), after = Math.max(0, tau - hit);
    const y0 = p0.y + v[1] * a - 4.9 * a * a, bob = after > 0 ? (sink ? -1.9 * (1 - Math.exp(-2.2 * after)) : -0.7 * Math.exp(-3 * after) * Math.cos(7 * after) + 0.05 * Math.sin(2.1 * after + h * 6)) : 0;
    return { p: [p0.x + v[0] * a - after * (0.35 + 0.5 * h), y0 + bob, p0.z + v[2] * a + after * (h - 0.5) * 0.5], hit };
  };
  return {
    group: G,
    /** sag 0..1 bends the deck under the load; tau = seconds since it broke (below 0: still whole); load: goods on the deck */
    update: (sag: number, tau: number, load: boolean) => {
      const drop = (s: number) => -1.35 * sag * (1 - Math.pow(Math.abs(s) / KV.L, 1.5)), fall = Math.min(0.47, 0.5 * 2.1 * Math.max(0, tau) ** 2), rock = tau > 0.7 ? 0.03 * Math.exp(-3 * (tau - 0.7)) * Math.sin(14 * (tau - 0.7)) : 0;
      const half = (s: number, p: THREE.Vector3): THREE.Matrix4 => { // rigid half: hinged at its bank
        const side = s < 0 ? -1 : 1; void p;
        return R.makeTranslation(0, END_Y, side * KV.L).multiply(T.makeRotationX(-side * (fall + rock))).multiply(M.makeTranslation(0, -END_Y, -side * KV.L));
      };
      pieces.forEach((k, i) => {
        P.copy(k.c); Q.copy(k.q);
        if (k.kind === "deck") { P.y += drop(k.s); if (sag > 0) Q.premultiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), -Math.atan((drop(k.s + 0.1) - drop(k.s - 0.1)) / 0.2))); }
        if (tau > 0) {
          if (k.kind === "deck" && k.loose) {
            const f = fly(P, k.v, k.h, tau, false), a = Math.min(tau, f.hit), rest = clamp01((tau - f.hit) / 0.6);
            Q.premultiply(new THREE.Quaternion().setFromEuler(E.set(k.spin[0] * a * (1 - rest), k.spin[1] * a, k.spin[2] * a * (1 - rest))));
            P.set(...f.p);
          } else if (k.kind === "deck") { const H = half(k.s, P); P.applyMatrix4(H); Q.premultiply(new THREE.Quaternion().setFromRotationMatrix(H)); }
          else { // trestles: the middle one is pushed over, the others lean
            const lean = (k.kind === "mid" ? 1.15 : 0.16) * ramp(tau, 0.1, k.kind === "mid" ? 0.9 : 0.6) * (k.c.z < 0 || k.kind === "mid" ? -1 : 1), H = R.makeTranslation(0, -1.6, k.s).multiply(T.makeRotationX(lean)).multiply(M.makeTranslation(0, 1.6, -k.s));
            P.applyMatrix4(H); Q.premultiply(new THREE.Quaternion().setFromRotationMatrix(H)); if (k.kind === "mid") P.y -= 1.4 * ramp(tau, 0.5, 1);
          }
        }
        mesh.setMatrixAt(i, M.compose(P, Q, S.set(...k.size)));
      });
      mesh.instanceMatrix.needsUpdate = true;
      loads.forEach((l) => {
        l.m.visible = load;
        if (!load) return;
        P.set(l.c[0], y(l.c[2]) + 0.09 + l.c[1] + drop(l.c[2]), l.c[2]);
        if (tau > 0) { const f = fly(P, l.v, l.h, tau, true); P.set(...f.p); l.m.rotation.x = l.v[2] * 1.2 * Math.min(tau, f.hit); l.m.rotation.z = l.v[0] * 0.9 * Math.min(tau, f.hit); } else { l.m.rotation.x = l.m.rotation.z = 0; }
        l.m.position.copy(P);
      });
      jets.forEach(({ s, tau: at0 }) => s.update(tau - at0));
    },
  };
};

/** the concrete bridge: k 0..1 builds it (piers out of the water, deck from both banks, railings) */
export const concreteBridge = () => {
  const G = new THREE.Group(), conc = concM(), hand = metal("#e6ebef", "bhRailHand"), y0 = 4.32, W = 4.9, L = KV.L + 0.6;
  const part = (fill: (b: Batch) => void) => { const g = new THREE.Group(), b = new Batch(); fill(b); b.build(g); G.add(g); return g; };
  const piers = [-4.6, 4.6].map((z) => part((b) => { b.add(boxC(0, 0.8, z, 8.4, 6.2, 1.3, 3), conc).add(boxC(0, 3.5, z, 9.4, 0.5, 1.9), conc); for (const s of [-1, 1]) b.add(new THREE.CylinderGeometry(0.65, 0.65, 6.2, 14).translate(s * 4.2, 0.8, z), conc); }));
  const decks = [-1, 0, 1].map((i) => part((b) => {
    const a = i < 0 ? -L : i ? 4.6 : -4.6, e = i < 0 ? -4.6 : i ? L : 4.6, sh = new THREE.Shape(); // side view: z to the right, soft arch below
    sh.moveTo(a, y0 - 0.12); sh.lineTo(a, y0 - 0.95); sh.quadraticCurveTo((a + e) / 2, y0 - 0.35, e, y0 - 0.95); sh.lineTo(e, y0 - 0.12); sh.closePath();
    b.add(perTile(new THREE.ExtrudeGeometry(sh, { depth: 2 * W - 0.5, bevelEnabled: false, curveSegments: 8 }), 4).rotateY(-Math.PI / 2).translate(W - 0.25, 0, 0), conc);
    b.add(box(-3.4, y0 - 0.12, a, 3.4, y0, e), flat(ASPHALT));
    for (const s of [-1, 1]) b.add(box(s > 0 ? 3.4 : -W, y0 - 0.12, a, s > 0 ? W : -3.4, y0 + 0.16, e), flat(PAVE));
    for (let z = a + 0.6; z < e - 1; z += 2.6) b.add(box(-0.08, y0, z, 0.08, y0 + 0.03, z + 1.3), flat("#f4f1e6"));
  }));
  const rails = part((b) => {
    for (const s of [-1, 1]) {
      for (let i = 0; i <= 12; i++) b.add(boxC(s * (W - 0.14), y0 + 0.66, -L + 0.2 + (i * (2 * L - 0.4)) / 12, 0.26, 1.0, 0.3), conc);
      for (const y of [y0 + 0.62, y0 + 1.06]) b.add(rod([s * (W - 0.14), y, -L], [s * (W - 0.14), y, L], y > 5.2 ? 0.09 : 0.06, 7), hand);
      for (const z of [-L, L]) b.add(boxC(s * (W - 0.1), y0 + 0.7, z, 0.85, 1.5, 0.85), stoneM()).add(boxC(s * (W - 0.1), y0 + 1.52, z, 1.08, 0.2, 1.08), conc);
    }
  });
  G.position.set(KV.X, 0, KV.Z);
  return {
    group: G,
    update: (k: number) => {
      G.visible = k > 0;
      const out = (q: number) => { const u = clamp01(q); return (1 - u) ** 3; };
      piers.forEach((g, i) => { g.position.y = -7.5 * out((k - 0.08 * i) / 0.34); });
      decks.forEach((g, i) => { const u = (k - 0.34 - (i === 1 ? 0.24 : 0.06 * i)) / 0.3; g.visible = u > 0; g.position.set(0, (i === 1 ? 9 : 2.2) * out(u), (i - 1) * 15 * out(u)); });
      const q = clamp01((k - 0.84) / 0.16); rails.visible = q > 0; rails.scale.y = Math.max(0.01, lerp(0.02, 1, 1 - (1 - q) ** 3)); rails.position.y = y0 * (1 - rails.scale.y);
    },
  };
};

/** shoulder pole with two baskets for each carrier: it follows the actor of the shot */
export const carriers = (n = 4) => {
  const G = new THREE.Group(), list = Array.from({ length: n }, (_, i) => {
    const g = new THREE.Group(), b = new Batch();
    b.add(rod([0, 1.44, -1.05], [0, 1.5, 0], 0.035, 6), figure("#c79a4e")).add(rod([0, 1.5, 0], [0, 1.44, 1.05], 0.035, 6), figure("#c79a4e"));
    for (const s of [-1, 1]) {
      for (const [x, z] of [[-0.24, 0], [0.24, 0]] as const) b.add(rod([0, 1.44, s * 1.02], [x, 0.62, s * 1.02 + z], 0.012, 4), figure("#5a4636"));
      b.add(new THREE.CylinderGeometry(0.34, 0.22, 0.32, 14).translate(0, 0.5, s * 1.02), figure("#b98a4a"));
      b.add(new THREE.SphereGeometry(0.3, 12, 8).scale(1, 0.5, 1).translate(0, 0.66, s * 1.02), figure(["#6fa84a", "#e8b84a", "#d9694a", "#efe6cf"][(i + (s > 0 ? 1 : 0)) % 4]));
    }
    b.build(g); g.visible = false; G.add(g); return g;
  });
  return {
    group: G,
    update: (t: number, actors: readonly ActorSpec[]) => list.forEach((g, i) => {
      const a = actors[i], w = a ? actorAt(a, t) : null;
      g.visible = Boolean(w);
      if (!a || !w) return;
      const s = a.kind === "folk" ? a.scale ?? 1 : 1;
      g.position.set(w.p[0], w.p[1] + 0.03 * Math.abs(Math.sin(4.6 * t + i)), w.p[2]); g.scale.setScalar(s);
      g.rotation.y = a.walkTo ? Math.atan2(a.walkTo[0] - a.pos[0], a.walkTo[2] - a.pos[2]) : 0;
    }),
  };
};
