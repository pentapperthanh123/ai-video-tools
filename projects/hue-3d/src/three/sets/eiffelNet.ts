// A bright study of today (bonus episode): the losing drawing on a big screen, then on phone after phone.
import * as THREE from "three";
import { ctex } from "../engine/paint";
import { Batch, box, boxC, flat, lam, metal, quadUp, rod } from "../kit";
import { clamp01, SetParams, V3 } from "../spec";
import { tree } from "../props";
import type { SetCtx, SetDef, SetInstance } from "./types";

export const NET = {
  SCREEN: [0.35, 2.55, -1.2] as V3, SW: 3.1, SH: 2.0,
  DESK: 1.05,
  /** phones on their stands: x, z, height of the foot, turn */
  PHONES: [[0.5, 1.5, 0, 0], [1.42, 1.3, 0, -0.12], [-1.95, 1.2, 0, 0.2], [2.3, 0.95, 0, -0.2], [-1.75, 0.1, 1.05, 0.2], [2.2, 0.1, 1.05, -0.2], [1.0, 2.5, 0, -0.08], [1.9, 2.3, 0, -0.15]] as const,
} as const;
export const screenFace = (): V3[] => {
  const [x, y, z] = NET.SCREEN, w = NET.SW / 2, h = NET.SH / 2;
  return [[x - w, y + h, z + 0.07], [x + w, y + h, z + 0.07], [x + w, y - h, z + 0.07], [x - w, y - h, z + 0.07]];
};

export type EiffelNetParams = {
  /** the drawing opens on the screen, 0..1 */
  readonly draw?: number;
  /** size of each phone, 0..1 */
  readonly phones?: readonly number[];
  /** seconds since the hearts started to rise */
  readonly hearts?: number;
};

/** pen drawing of an iron bridge with six arched spans on cream paper; a general picture, no copy of a real sheet, no lettering */
const sheet = (key: string, w: number, h: number) => ctex(key, w, h, (g) => {
  g.fillStyle = "#fff3d8"; g.fillRect(0, 0, w, h);
  g.strokeStyle = "rgba(47,111,154,.16)"; g.lineWidth = 2; for (let x = 0; x < w; x += w / 24) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } for (let y = 0; y < h; y += w / 24) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
  g.strokeStyle = "#8d5a34"; g.lineWidth = w / 160; g.strokeRect(w * 0.035, w * 0.035, w * 0.93, h - w * 0.07);
  const n = w > h ? 6 : 2, bold = w > h ? 1.5 : 2.4, x0 = w * 0.08, L = (w * 0.84) / n, y = w > h ? h * 0.52 : h * 0.42, R = L * 0.42;
  g.strokeStyle = "#27406b"; g.lineCap = "round"; g.lineJoin = "round";
  const top = (u: number) => y - R * Math.pow(Math.max(0, Math.sin(Math.PI * u)), 0.72);
  for (let i = 0; i < n; i++) {
    const X = (u: number) => x0 + (i + u) * L;
    g.lineWidth = bold * w / 150; g.beginPath(); for (let k = 0; k <= 24; k++) g.lineTo(X(k / 24), top(k / 24)); g.stroke();
    g.lineWidth = bold * w / 340; for (let k = 1; k < 8; k++) { g.beginPath(); g.moveTo(X(k / 8), y); g.lineTo(X(k / 8), top(k / 8)); g.stroke(); g.beginPath(); g.moveTo(X(k / 8), k < 4 ? top(k / 8) : y); g.lineTo(X((k + 1) / 8), k < 4 ? y : top((k + 1) / 8)); g.stroke(); }
  }
  g.lineWidth = bold * w / 110; g.beginPath(); g.moveTo(x0 - L * 0.1, y); g.lineTo(x0 + n * L + L * 0.1, y); g.stroke();
  g.fillStyle = "#d9b98a"; g.lineWidth = w / 260; for (let i = 0; i <= n; i++) { g.beginPath(); g.moveTo(x0 + i * L - L * 0.07, y); g.lineTo(x0 + i * L + L * 0.07, y); g.lineTo(x0 + i * L + L * 0.1, y + L * 0.62); g.lineTo(x0 + i * L - L * 0.1, y + L * 0.62); g.closePath(); g.fill(); g.stroke(); }
  g.strokeStyle = "#4d96b8"; g.lineWidth = w / 240; for (let r = 0; r < 3; r++) { g.beginPath(); for (let k = 0; k <= 60; k++) g.lineTo(x0 + (k / 60) * n * L, y + L * (0.45 + 0.09 * r) + Math.sin(k * 0.9 + r) * w / 260); g.stroke(); }
  g.strokeStyle = "#b5483a"; g.lineWidth = w / 380; const yd = y + L * 0.9; g.beginPath(); g.moveTo(x0, yd); g.lineTo(x0 + n * L, yd); g.stroke(); for (let i = 0; i <= n; i++) { g.beginPath(); g.moveTo(x0 + i * L, yd - w / 90); g.lineTo(x0 + i * L, yd + w / 90); g.stroke(); }
});

export const EIFFEL_NET: SetDef = {
  id: "eiffelNet",
  build: (_ctx: SetCtx): SetInstance => {
    const G = new THREE.Group(), shell = new Batch(), b = new Batch(), Z = -4.2;
    const wall = flat("#9cc3e6"), white = flat("#fbf5ea"), oak = flat("#d9a468"), oakD = flat("#b98048"), dark = flat("#2c3340"), steel = metal("#c3ccd4", "efNetSteel");
    shell.add(quadUp(-9, 9, Z, 16, 0), flat("#e3bd8c"));
    for (let x = -9; x < 9; x += 0.9) shell.add(boxC(x, 0.004, 6, 0.025, 0.008, 20.4), flat("#c99f6c"));
    shell.add(box(-9, 0, Z - 0.3, -5.2, 12, Z), wall).add(box(-2.4, 0, Z - 0.3, 9, 12, Z), wall).add(box(-5.2, 0, Z - 0.3, -2.4, 1.5, Z), wall).add(box(-5.2, 5.2, Z - 0.3, -2.4, 12, Z), wall).add(box(-9.3, 0, Z, -9, 12, 16), flat("#8cb5da")).add(box(9, 0, Z, 9.3, 12, 16), flat("#8cb5da"));
    shell.add(boxC(-4, 4, Z - 9, 40, 26, 0.2), flat("#bfe6fb", 1)).add(quadUp(-24, 16, Z - 9, Z - 0.4, -0.2), flat("#86c25a"));
    tree(shell, -4.6, -0.2, Z - 5, { kind: "round", s: 1.1, seed: 4 }); tree(shell, -2.6, -0.2, Z - 6.4, { kind: "areca", s: 1, seed: 9 });
    shell.build(G, { cast: false });
    for (const x of [-5.2, -3.8, -2.4]) b.add(boxC(x, 3.35, Z + 0.02, 0.14, 3.8, 0.16), white);
    for (const y of [1.48, 5.22]) b.add(boxC(-3.8, y, Z + 0.06, 3.1, 0.16, 0.3), white);
    b.add(box(-9, 0, Z, 9, 0.24, Z + 0.07), white);
    // shelves with books and a little plant
    for (const [y, x0] of [[4.35, 1.1], [5.5, 1.7]] as const) {
      b.add(boxC(x0 + 1.9, y, Z + 0.35, 3.8, 0.1, 0.7), white);
      for (let i = 0; i < 10; i++) { const h = 0.5 + 0.22 * Math.abs(Math.sin(i * 1.7 + y)); b.add(boxC(x0 + 0.3 + i * 0.2, y + 0.05 + h / 2, Z + 0.35, 0.165, h, 0.42), flat(["#f2784b", "#f6c445", "#3f8f7c", "#fbf5ea", "#5b74c8", "#d8547a"][(i * 5 + Math.round(y)) % 6])); }
      b.add(new THREE.CylinderGeometry(0.2, 0.15, 0.3, 12).translate(x0 + 3.1, y + 0.2, Z + 0.35), flat("#f2784b")); for (let i = 0; i < 6; i++) b.add(new THREE.SphereGeometry(0.17, 8, 6).scale(1, 1.4, 0.6).translate(x0 + 3.1 + 0.16 * Math.cos(i * 1.05), y + 0.55 + 0.07 * (i % 3), Z + 0.35 + 0.12 * Math.sin(i * 1.05)), flat(i % 2 ? "#4f9a4a" : "#69b65a"));
    }
    // desk, keyboard, lamp, mug
    b.add(box(-3.0, NET.DESK - 0.12, -2.1, 3.4, NET.DESK, 0.5), oak); for (const x of [-2.75, 3.15]) for (const z of [-1.9, 0.3]) b.add(boxC(x, (NET.DESK - 0.12) / 2, z, 0.14, NET.DESK - 0.12, 0.14), oakD);
    const [sx, sy, sz] = NET.SCREEN, W = NET.SW, H = NET.SH;
    b.add(boxC(sx, sy, sz, W + 0.2, H + 0.2, 0.12), dark).add(boxC(sx, NET.DESK + 0.25, sz - 0.1, 0.34, 0.55, 0.1), steel).add(boxC(sx, NET.DESK + 0.03, sz, 1.1, 0.06, 0.6), steel);
    b.add(boxC(sx, sy, sz + 0.062, W, H, 0.012), flat("#e8f1f6", 1)).add(boxC(sx, sy + H / 2 - 0.09, sz + 0.07, W, 0.18, 0.012), flat("#7f93a8"));
    [["#f2685a", 0], ["#f6c445", 1], ["#5fc07a", 2]].forEach(([c, i]) => b.add(new THREE.CylinderGeometry(0.045, 0.045, 0.02, 12).rotateX(Math.PI / 2).translate(sx - W / 2 + 0.13 + Number(i) * 0.14, sy + H / 2 - 0.09, sz + 0.08), flat(String(c))));
    b.add(boxC(sx - 0.2, NET.DESK + 0.03, -0.25, 1.5, 0.05, 0.45), white).add(boxC(sx + 0.95, NET.DESK + 0.035, -0.22, 0.2, 0.06, 0.32), white);
    b.add(new THREE.CylinderGeometry(0.15, 0.13, 0.3, 14).translate(2.75, NET.DESK + 0.15, -0.9), flat("#f2784b")).add(new THREE.TorusGeometry(0.09, 0.025, 6, 12).translate(2.92, NET.DESK + 0.16, -0.9), flat("#f2784b"));
    b.add(rod([-2.7, NET.DESK, -1.4], [-2.55, NET.DESK + 1.5, -1.6], 0.035, 6), steel).add(rod([-2.55, NET.DESK + 1.5, -1.6], [-2.0, NET.DESK + 1.95, -1.3], 0.035, 6), steel).add(new THREE.ConeGeometry(0.3, 0.4, 16, 1, true).rotateZ(-0.5).translate(-1.95, NET.DESK + 1.9, -1.25), lam("efNetShade", () => ({ color: "#f6c445", side: THREE.DoubleSide }))).add(new THREE.CylinderGeometry(0.22, 0.25, 0.06, 14).translate(-2.7, NET.DESK + 0.03, -1.4), steel);
    b.build(G);

    const lit = (map: THREE.Texture) => new THREE.MeshBasicMaterial({ map, color: "#f4f0ea" });
    const big = new THREE.Mesh(new THREE.PlaneGeometry(W * 0.93, (H - 0.18) * 0.9), lit(sheet("efSheetWide", 1300, 760))); big.position.set(sx, sy - 0.09, sz + 0.085); G.add(big);
    const PH = 1.5, PW = 0.76, pic = lit(sheet("efSheetPhone", 480, 900)), pg = new THREE.PlaneGeometry(PW - 0.09, PH - 0.16);
    const phones = NET.PHONES.map(([x, z, y, yaw], i) => {
      const g = new THREE.Group(), pb = new Batch();
      pb.add(boxC(0, PH / 2 + 0.1, 0, PW, PH, 0.07), i % 2 ? dark : flat("#f7f3ea")).add(boxC(0, PH / 2 + 0.1, 0.036, PW - 0.06, PH - 0.1, 0.012), dark).add(boxC(0, 0.06, 0, PW * 0.8, 0.12, 0.42), flat(["#f2784b", "#3f8f7c", "#f6c445", "#5b74c8"][i % 4]));
      pb.build(g); const m = new THREE.Mesh(pg, pic); m.position.set(0, PH / 2 + 0.1, 0.05); g.add(m);
      g.position.set(x, y, z); g.rotation.set(-0.06, yaw, 0, "YXZ"); g.visible = false; G.add(g);
      return g;
    });
    const hs = new THREE.Shape(); hs.moveTo(0, -0.26); hs.bezierCurveTo(-0.42, 0.02, -0.3, 0.34, 0, 0.14); hs.bezierCurveTo(0.3, 0.34, 0.42, 0.02, 0, -0.26);
    const hg = new THREE.ExtrudeGeometry(hs, { depth: 0.08, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 2, curveSegments: 10 }), hm = flat("#f04a5c", 1);
    const hearts = Array.from({ length: 9 }, () => { const m = new THREE.Mesh(hg, hm); m.castShadow = false; m.visible = false; G.add(m); return m; });

    return {
      group: G,
      fogScale: 6,
      update: (t: number, p: SetParams) => {
        const q = p as EiffelNetParams, d = clamp01(q.draw ?? 1);
        big.visible = d > 0.02; big.scale.setScalar(Math.max(0.02, d));
        phones.forEach((g, i) => { const k = q.phones?.[i] ?? 0; g.visible = k > 0.02; g.scale.setScalar(Math.max(0.02, k)); });
        hearts.forEach((m, i) => {
          const u = (q.hearts ?? -1) - i * 0.16, k = u < 0 ? -1 : (u % 1.5) / 1.5;
          m.visible = k >= 0; if (k < 0) return;
          m.position.set(sx + W / 2 - 0.1 - 0.42 * (i % 3) + 0.14 * Math.sin(5 * u + i), sy + H / 2 - 0.1 + 1.7 * k, sz + 0.3 + 0.1 * (i % 2));
          m.scale.setScalar((0.7 + 0.25 * (i % 3)) * Math.min(1, k * 6) * (1 - clamp01((k - 0.8) / 0.2))); m.rotation.set(0, 0.4 * Math.sin(3 * t + i), 0.2 * Math.sin(4 * t + i));
        });
      },
    };
  },
};
