// A scholar's desk with one old thread-bound book on a rest (EP09: Ô châu cận lục, 1555). The desk is the stage: Mèo Mệ stands
// on it beside the book. The binding is on the right, as in the old books of Vietnam, so the cover turns over to the right.
import * as THREE from "three";
import { planksHD } from "../engine/paint";
import { Batch, beam, box, boxC, flat, glow, lam, metal, rng, rod } from "../kit";
import { clamp01, smoother, type SetParams, type V3 } from "../spec";
import type { SetCtx, SetDef, SetInstance } from "./types";

/** top of the desk; the book leans back by TILT; a page is PW x PH */
export const AR = { DESK: 1, TILT: 0.46, PW: 1.62, PH: 2.24, Z: -0.1 } as const;
const c = Math.cos(AR.TILT), s = Math.sin(AR.TILT), Y0 = AR.DESK + 0.3;
/** point of the open book: x to the right of the binding, y up the page, z out of the page */
export const bookPt = (x: number, y: number, z = 0.2): V3 => [x, Y0 + y * c + z * s, AR.Z - y * s + z * c];
/** corners of a page as OnBoard wants them (top-left, top-right, bottom-right, bottom-left); side -1 = left page, 1 = right */
export const pageFace = (side: -1 | 1, z = side < 0 ? 0.235 : 0.14): readonly V3[] => {
  const a = side < 0 ? -AR.PW + 0.06 : 0.04, b = side < 0 ? -0.04 : AR.PW - 0.06, lo = 0.08, hi = AR.PH - 0.08;
  return [bookPt(a, hi, z), bookPt(b, hi, z), bookPt(b, lo, z), bookPt(a, lo, z)];
};

export type ArchiveParams = { /** 0 = closed, 1 = the cover lies open on the right */ readonly open?: number; /** 0..1 one leaf follows it over */ readonly leaf?: number };

export const ARCHIVE: SetDef = {
  id: "archive",
  build: (_ctx: SetCtx): SetInstance => {
    const G = new THREE.Group(), b = new Batch(), l = new Batch(), r = rng(1555), D = AR.DESK;
    const desk = lam("arDesk", () => ({ map: planksHD(), color: "#b9764a" })), dark = flat("#5b3626"), mid = flat("#7d4c33"), paper = flat("#f3dfb4"), paper2 = flat("#e2c88f"), brass = metal("#d9a83c", "arBrass");
    // room: desk, plaster wall, shelves with book boxes and scrolls, a round window
    b.add(box(-11, D - 0.35, -4.4, 11, D, 5, 4), desk).add(box(-11, D - 0.75, 4.6, 11, D - 0.35, 4.9), dark);
    b.add(box(-22, -6, -11.4, 22, 16, -11), flat("#e6cfa0")).add(box(-22, -6, -11, 22, 0.4, -10.6), mid);
    const cols = ["#a8463a", "#3f6f8c", "#5b7d4a", "#c08a3e", "#7a4b78", "#b9653f"];
    for (const x of [-7.6, -1.2]) {
      b.add(boxC(x, 5.6, -10.6, 5.6, 13, 0.3), dark);
      for (const q of [-2.8, 2.8]) b.add(boxC(x + q, 5.6, -9.9, 0.26, 13, 1.7), mid);
      for (let k = 0; k < 5; k++) {
        const y = 1.2 + k * 2.3; b.add(boxC(x, y, -9.9, 5.6, 0.2, 1.7), mid);
        for (let i = 0, u = -2.5; u < 2.2; i++) { const w = 0.34 + r() * 0.5, h = 1.0 + r() * 0.75; if ((i + k) % 5 === 4) for (let q = 0; q < 3; q++) b.add(rod([u + 0.2 + (q % 2) * 0.2, y + 0.24 + (q > 1 ? 0.3 : 0), -9.2], [u + 0.2 + (q % 2) * 0.2, y + 0.24 + (q > 1 ? 0.3 : 0), -10.3], 0.17, 10), paper2); else b.add(boxC(u + w / 2, y + 0.1 + h / 2, -9.85, w, h, 1.2), flat(cols[(i * 2 + k) % 6])); u += w + 0.07; }
      }
    }
    b.add(new THREE.TorusGeometry(2.5, 0.24, 10, 40).translate(5.9, 6.3, -10.8), mid); l.add(new THREE.CircleGeometry(2.45, 40).translate(5.9, 6.3, -10.95), glow("#bfe0f2", 1.05));
    for (const q of [-1.2, 0, 1.2]) { const h = Math.sqrt(2.45 ** 2 - q * q); b.add(boxC(5.9 + q, 6.3, -10.85, 0.12, 2 * h, 0.12), mid).add(boxC(5.9, 6.3 + q, -10.85, 2 * h, 0.12, 0.12), mid); }
    for (let k = 0; k < 7; k++) l.add(new THREE.SphereGeometry(0.42 + (k % 3) * 0.12, 9, 7).translate(4.3 + k * 0.42, 4.7 + (k % 2) * 0.36, -10.93), flat(k % 2 ? "#7fb35a" : "#5f9a4a"));
    // book rest, oil lamp, ink stone and brush, a stack of thinner books, a scroll
    b.add(beam([-1.6, D + 0.06, 0.8], [1.6, D + 0.06, 0.8], 0.14, 0.16), dark); for (const x of [-0.95, 0.95]) b.add(beam([x, D + 0.05, AR.Z + 0.12], [x, D + 0.28 + 1.95 * c, AR.Z - 1.95 * s - 0.1], 0.16, 0.08), mid).add(beam([x, D + 0.05, -1.75], [x, D + 0.24 + 1.7 * c, AR.Z - 1.7 * s - 0.2], 0.12), dark).add(boxC(x, D + 0.3, 0.78, 0.13, 0.36, 0.1), mid);
    b.add(boxC(0, D + 0.17, 0.36, 3.1, 0.16, 0.86), mid); // ledge the book stands on
    b.add(new THREE.CylinderGeometry(0.42, 0.52, 0.14, 20).translate(2.75, D + 0.07, -0.5), brass).add(rod([2.75, D + 0.1, -0.5], [2.75, D + 1.15, -0.5], 0.07, 10), brass).add(new THREE.SphereGeometry(0.3, 16, 12).scale(1, 0.62, 1).translate(2.75, D + 1.28, -0.5), brass).add(new THREE.CylinderGeometry(0.24, 0.34, 0.8, 18, 1, true).translate(2.75, D + 1.86, -0.5), flat("#fbe9bf"));
    l.add(new THREE.SphereGeometry(0.17, 12, 10).scale(1, 1.6, 1).translate(2.75, D + 1.72, -0.5), glow("#ffd27a", 2.6));
    b.add(boxC(3.0, D + 0.08, 1.2, 0.9, 0.16, 0.62), flat("#3a3540")).add(rod([2.5, D + 0.3, 1.5], [3.5, D + 0.24, 0.95], 0.05, 8), flat("#c08a3e")).add(new THREE.ConeGeometry(0.07, 0.24, 8).rotateZ(1.2).translate(2.42, D + 0.3, 1.54), flat("#2a2430"));
    for (let i = 0; i < 4; i++) b.add(boxC(-3.55 + (i % 2) * 0.12, D + 0.09 + i * 0.17, -1.6, 1.5, 0.16, 1.1), flat(cols[(i * 2 + 1) % 6])).add(boxC(-3.5 + (i % 2) * 0.12, D + 0.09 + i * 0.17, -1.03, 1.4, 0.1, 0.06), paper);
    b.add(rod([-3.1, D + 0.16, 1.9], [-1.9, D + 0.16, 2.35], 0.16, 14), paper2).add(rod([-3.25, D + 0.16, 1.84], [-3.1, D + 0.16, 1.9], 0.08, 8), dark).add(rod([-1.9, D + 0.16, 2.35], [-1.75, D + 0.16, 2.41], 0.08, 8), dark);
    b.build(G); l.build(G, { cast: false, receive: false });

    // the book itself, in the frame of bookPt()
    const B = new THREE.Group(); B.position.set(0, Y0, AR.Z); B.rotation.x = -AR.TILT; G.add(B);
    const cover = flat("#2f4a63"), back = new Batch(), { PW, PH } = AR;
    back.add(box(-PW - 0.05, -0.04, -0.04, 0.05, PH + 0.04, 0.02), cover).add(box(-PW, 0, 0.02, 0, PH, 0.215), paper2).add(box(-PW + 0.01, 0.01, 0.215, 0, PH - 0.01, 0.23), paper);
    for (let k = 0; k < 6; k++) back.add(box(-PW - 0.012, 0.02 + k * 0.004, 0.045 + k * 0.028, -PW, PH - 0.02, 0.056 + k * 0.028), flat("#b9985c"));
    back.build(B);
    const lid = new THREE.Group(), lb = new Batch(), leaf = new THREE.Group(), fb = new Batch();
    lb.add(box(-PW - 0.05, -0.04, 0.0, 0.05, PH + 0.04, 0.05), cover).add(box(-PW + 0.18, PH * 0.42, 0.05, -PW + 0.62, PH - 0.16, 0.062), paper).add(box(-PW, 0.0, -0.012, 0, PH, 0), paper);
    for (let k = 0; k < 5; k++) { const y = 0.16 + (k * (PH - 0.32)) / 4; lb.add(rod([-0.16, y, 0.058], [0.05, y, 0.058], 0.014, 6), flat("#f2e6c8")); } lb.add(rod([-0.16, 0.16, 0.058], [-0.16, PH - 0.16, 0.058], 0.014, 6), flat("#f2e6c8"));
    for (let k = 0; k < 5; k++) lb.add(box(-PW + 0.3 + (k % 2) * 0.06, PH * 0.5 + k * 0.19, 0.062, -PW + 0.5 - (k % 2) * 0.05, PH * 0.5 + 0.1 + k * 0.19, 0.068), flat("#4a3a34")); // strokes of a title too worn to read
    lb.build(lid); lid.position.z = 0.236; B.add(lid);
    fb.add(box(-PW + 0.02, 0.02, 0, 0, PH - 0.02, 0.008), paper); fb.build(leaf); leaf.position.z = 0.24; B.add(leaf);
    const dust = Array.from({ length: 18 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.02 + r() * 0.02, 6, 5), glow("#fff0c4", 1.2)); m.userData.p = [(r() - 0.5) * 6, r() * 3.4, r() * 2.4 - 0.4, r()]; G.add(m); return m; });

    return {
      group: G, fogScale: 3,
      update: (t: number, p: SetParams) => {
        const q = p as ArchiveParams, o = smoother(clamp01(q.open ?? 0)), f = smoother(clamp01(q.leaf ?? 0));
        lid.rotation.y = Math.PI * o; lid.position.z = 0.236 * (1 - o) + 0.05 * o; // turns round the binding and lies face down on the right
        leaf.visible = o > 0.4; leaf.rotation.y = Math.PI * f * 0.985; leaf.position.z = 0.24 - 0.16 * f;
        for (const m of dust) { const [x, y, z, h] = m.userData.p as number[]; m.position.set(x + 0.2 * Math.sin(t * 0.5 + h * 6), AR.DESK + 0.3 + ((y + t * 0.12) % 3.4), z); }
      },
    };
  },
};
