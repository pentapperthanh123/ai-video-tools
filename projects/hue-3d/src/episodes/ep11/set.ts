// EP11 only: an empty city street of 1963 for the one sentence about the car. Only the Austin is there and it drives away from
// the lens: no person, no shop names, no fire, no crowd. Road along z, the car keeps to the right and heads toward -z.
import * as THREE from "three";
import { at, Batch, beam, box, boxC, flat, lam, quadUp, rng, rod } from "../../three/kit";
import { planksHD, stoneHD } from "../../three/engine/paint";
import { tree } from "../../three/props";
import { rectRoof, tileR, austin } from "../../three/sets/thienMuParts";
import type { SetCtx, SetDef, SetInstance } from "../../three/sets/types";
import { camEase, clamp01, lerp, SetParams } from "../../three/spec";

export type StreetParams = { /** 0 = close to the lens, 1 = far down the street */ readonly drive?: number };
export const carZ = (k: number) => lerp(3.5, -46, camEase(clamp01(k)));

export const STREET: SetDef = {
  id: "ep11Street",
  build: (ctx: SetCtx): SetInstance => {
    const G = new THREE.Group(), b = new Batch(), r = rng(1963);
    const road = flat("#8f8c93"), walk = lam("stWalk", () => ({ map: stoneHD("stWalkHD", ["#d8cfc0", "#cfc5b5", "#e0d8c9", "#c6bcab"], "#a59b8b") })), wood = lam("stWood", () => ({ map: planksHD(), color: "#9a6b48" })), white = flat("#f4efe2"), dark = flat("#3b3640");
    b.add(quadUp(-400, 400, -500, 60, -0.05), flat("#b9c7a4")).add(quadUp(-5.2, 5.2, -260, 60, 0), road);
    for (const s of [-1, 1]) b.add(box(Math.min(s * 5.2, s * 9), -0.4, -260, Math.max(s * 5.2, s * 9), 0.18, 60, 2), walk).add(box(Math.min(s * 5.2, s * 5.45), -0.4, -260, Math.max(s * 5.2, s * 5.45), 0.2, 60), flat("#efe8d8"));
    const walls = ["#f0d9a6", "#e6cdb0", "#cfdcc6", "#f3ead4", "#e3bfa4", "#c9d9dd", "#f2e0bd"], blinds = ["#3f7a63", "#4f7fa0", "#8a5a3c", "#5f8a52"], cloth = ["#c25a4a", "#4f8a78", "#d9a441", "#5a7fa8"];
    for (const s of [-1, 1]) { // shophouses: shutters below, windows and a balcony above, blank boards
      let z = 34, i = s > 0 ? 0 : 3;
      while (z > -175) {
        const w = 6.2 + r() * 1.6, n = 2 + ((i * 5 + (s > 0 ? 1 : 0)) % 3 === 0 ? 1 : 0), H = 3.5 * n + 0.5, m = at(s * 9, 0, z - w / 2, s > 0 ? -Math.PI / 2 : Math.PI / 2), W = flat(walls[(i * 3 + (s > 0 ? 0 : 2)) % 7]), B = flat(blinds[(i * 2 + (s > 0 ? 1 : 0)) % 4]);
        // local frame of a house: x along the street, +z toward the road, front wall at z = 0
        b.add(boxC(0, H / 2, -5, w - 0.06, H, 10), W, m).add(boxC(0, H + 0.12, -4.8, w, 0.24, 10.5), white, m).add(boxC(0, 3.72, 0.12, w, 0.26, 0.4), white, m);
        for (let q = 0; q < 6; q++) b.add(boxC(-w / 2 + 0.55 + ((w - 1.1) / 6) * (q + 0.5), 1.55, 0.06, (w - 1.1) / 6 - 0.07, 2.9, 0.1), q % 2 ? wood : flat("#7d5638"), m);
        b.add(beam([-w / 2 + 0.2, 3.35, 0.1], [w / 2 - 0.2, 3.35, 0.1], 0.1), dark, m);
        const aw = new THREE.BoxGeometry(w - 0.7, 0.07, 1.7).rotateX(0.34).translate(0, 3.02, 0.92); b.add(aw, flat(cloth[(i + (s > 0 ? 0 : 1)) % 4]), m);
        for (let q = 0; q < 4; q++) b.add(new THREE.BoxGeometry((w - 0.7) / 8, 0.08, 1.72).rotateX(0.34).translate(-(w - 0.7) / 2 + ((w - 0.7) / 4) * (q + 0.5), 3.03, 0.92), white, m);
        for (let f = 1; f < n; f++) {
          const y = 3.85 + (f - 1) * 3.5;
          for (const x of [-w * 0.24, w * 0.24]) {
            b.add(boxC(x, y + 1.35, 0.03, 1.15, 1.9, 0.08), dark, m).add(boxC(x, y + 2.42, 0.1, 1.5, 0.16, 0.24), white, m);
            for (const q of [-1, 1]) { b.add(boxC(x + q * 0.82, y + 1.35, 0.1, 0.5, 1.9, 0.07), B, m); for (let k = 0; k < 5; k++) b.add(boxC(x + q * 0.82, y + 0.68 + k * 0.34, 0.15, 0.4, 0.06, 0.04), white, m); }
          }
          if ((i + f) % 2 === 0) { b.add(boxC(0, y + 0.02, 0.62, w - 0.8, 0.14, 1.2), white, m).add(rod([-w / 2 + 0.45, y + 0.98, 1.16], [w / 2 - 0.45, y + 0.98, 1.16], 0.04, 6), dark, m); for (let k = 0; k < 9; k++) { const x = -w / 2 + 0.45 + (k * (w - 0.9)) / 8; b.add(rod([x, y + 0.08, 1.16], [x, y + 0.98, 1.16], 0.025, 5), dark, m); } }
        }
        if (i % 3 === 1) b.add(rectRoof(w + 0.8, 10.6, w * 0.6, 1.9, H + 0.2).translate(0, 0, -5), tileR(), m); else b.add(boxC(0, H + 0.6, -0.1, w, 0.8, 0.3), W, m).add(boxC(0, H + 1.02, -0.1, w + 0.1, 0.14, 0.42), white, m);
        z -= w; i++;
      }
      for (let k = 0; k < 8; k++) tree(b, s * 6.9, 0.1, 22 - k * 25 - (s > 0 ? 0 : 11), { kind: k % 3 === 2 ? "round" : "tall", s: 0.86 + (k % 3) * 0.06, seed: 200 + k + (s > 0 ? 0 : 40) });
      for (let k = 0; k < 6; k++) { const z1 = 20 - k * 31, x = s * 5.75; b.add(rod([x, 0.1, z1], [x, 6.4, z1], 0.08, 8), dark).add(rod([x, 6.4, z1], [x - s * 1.5, 6.75, z1], 0.055, 7), dark).add(new THREE.SphereGeometry(0.24, 12, 8).scale(1.5, 0.55, 1).translate(x - s * 1.55, 6.68, z1), flat("#fff3cf")); }
    }
    for (let k = 0; k < 9; k++) tree(b, -22 + k * 5.4, 0, -196 - (k % 3) * 6, { kind: k % 2 ? "round" : "tall", s: 1.7, seed: 300 + k }); // the avenue ends in a park
    b.build(G); ctx.hills(G, { r: 700, y: -4, color: "#7d9c86", seed: 63 });
    const car = austin(); car.rotation.y = Math.PI; G.add(car);
    return {
      group: G, fogScale: 1.7,
      update: (t: number, p: SetParams) => { const k = (p as StreetParams).drive ?? 0; car.position.set(1.75, 0.02 + 0.012 * Math.sin(t * 17), carZ(k)); },
    };
  },
};
