// Cầu vượt cửa biển Thuận An (2026, EP08): ~2.36 km long 4-lane sea-estuary viaduct with iconic twin cable-stayed pylons.
// World axes: sweeping viaduct along x connecting sandy dunes on both sides over deep turquoise sea water.
import * as THREE from "three";
import { stoneHD } from "../engine/paint";
import { NOINK } from "../engine/ink";
import { Batch, beam, box, boxC, flat, glow, lam, metal, quadUp, rod } from "../kit";
import { clamp01, SetParams, V3 } from "../spec";
import type { SetCtx, SetDef, SetInstance } from "./types";

export const THUAN_AN: SetDef = {
  id: "thuanAn",
  build: (ctx: SetCtx): SetInstance => {
    const G = new THREE.Group();
    const conc = lam("taConc", () => ({ map: stoneHD("taConcHD", ["#dfdcd5", "#d3cfc7", "#e8e6e0", "#c9c4bb"], "#a49f96") }));
    const sand = flat("#e2d0a2"), deckM = flat("#4a5059"), cableM = metal("#eef3f7", "taCable"), lineM = flat("#f6f0dc");

    // Wide sea estuary water
    G.add(ctx.water(quadUp(-1600, 1600, -1600, 1600, 0)));
    const seaTint = new THREE.Mesh(quadUp(-1500, 1500, -1500, 1500, 0.14), new THREE.MeshBasicMaterial({ color: "#156e8f", transparent: true, opacity: 0.42, depthWrite: false }));
    seaTint.layers.set(NOINK);
    G.add(seaTint);

    const b = new Batch(), lg = new Batch();
    // Sandy headlands far on both ends + graded viaduct descent ramps from DY (16.5) down onto sand dunes (4.5)
    for (const s of [-1, 1]) {
      b.add(box(s * 240, -2, -520, s * 620, 4.5, 520, 6), sand);
      const rampL = 70;
      const rg = new THREE.BoxGeometry(rampL, 1.8, 13.6);
      rg.rotateZ(-s * Math.atan2(16.5 - 4.5, rampL));
      rg.translate(s * (255 + rampL / 2), (16.5 + 4.5) / 2 - 0.6, 0);
      b.add(rg, flat("#4a5059"));
    }

    // Long viaduct deck (4 lanes, 480 m scaled representation of ~2.36 km!)
    const X0 = -255, X1 = 255, DY = 16.5, W = 13.6;
    b.add(box(X0, DY - 1.5, -W / 2, X1, DY + 0.35, W / 2, 4), deckM);
    b.add(box(X0, DY - 2.3, -W / 2 + 1.4, X1, DY - 1.5, W / 2 - 1.4, 4), conc);
    for (const s of [-1, 1]) {
      b.add(box(X0, DY + 0.35, s * (W / 2 - 0.3) - 0.25, X1, DY + 1.15, s * (W / 2 - 0.3) + 0.25), conc);
    }
    // 4-lane markings
    for (let x = X0 + 6; x < X1 - 6; x += 14) {
      b.add(boxC(x, DY + 0.38, 0, 7, 0.04, 0.28), flat("#f6c445"));
      for (const lz of [-3.4, 3.4]) b.add(boxC(x, DY + 0.38, lz, 5, 0.04, 0.16), lineM);
    }
    // Approach piers
    for (let x = X0 + 20; x <= X1 - 20; x += 32) {
      if (Math.abs(x) < 95) continue;
      b.add(boxC(x, DY / 2 - 1, 0, 2.4, DY + 2, 6.2, 3), conc);
    }
    // Twin A-shaped cable-stayed pylons in the center channel with exact leg-interpolated stay anchors & apex beacon mast
    for (const px of [-78, 78]) {
      b.add(boxC(px, 2, 0, 8, 8, 22, 3), conc);
      const topY = DY + 52;
      const botZ = W / 2 + 2.4;
      const topZ = 1.4;
      for (const s of [-1, 1]) {
        const legBot: V3 = [px, 0, s * botZ];
        const legTop: V3 = [px, topY, s * topZ];
        b.add(beam(legBot, legTop, 2.8, 2.6), conc);
        // Stay cables anchored cleanly onto actual slanted leg centerline at anchorY
        for (let k = 1; k <= 8; k++) {
          const anchorY = DY + 16 + k * 4.2;
          const legZ = s * THREE.MathUtils.lerp(botZ, topZ, anchorY / topY);
          const dx = 9 + k * 8.2;
          for (const dir of [-1, 1]) {
            b.add(rod([px, anchorY, legZ], [px + dir * dx, DY + 0.4, s * (W / 2 - 0.6)], 0.14, 5), cableM);
          }
        }
      }
      b.add(beam([px, DY + 22, -4.5], [px, DY + 22, 4.5], 1.8, 1.8), conc);
      b.add(beam([px, topY - 4, -2.5], [px, topY - 4, 2.5], 2.0, 2.0), conc);
      b.add(boxC(px, topY, 0, 2.8, 2.2, 5.2, 2), conc); // solid apex crown closing top gap
      b.add(rod([px, topY + 0.8, 0], [px, topY + 3.2, 0], 0.18, 6), cableM);
      lg.add(new THREE.SphereGeometry(1.1, 8, 6).translate(px, topY + 3.2, 0), glow("#ff5252", 3.6));
    }
    b.build(G);
    const beaconG = new THREE.Group();
    lg.build(beaconG, { cast: false, receive: false });
    G.add(beaconG);

    const hlMat = new THREE.MeshBasicMaterial({ color: new THREE.Color("#f6c445").multiplyScalar(1.6), transparent: true, opacity: 0.7 });
    const hlStrip = new THREE.Mesh(new THREE.BoxGeometry(X1 - X0, 0.16, W + 1.2), hlMat);
    hlStrip.position.set(0, DY + 0.48, 0);
    hlStrip.layers.set(NOINK);
    hlStrip.visible = false;
    G.add(hlStrip);

    return {
      group: G,
      fogScale: 4.5,
      update: (t: number, p: SetParams) => {
        const hk = clamp01((p.deckHl as number | undefined) ?? 0);
        hlStrip.visible = hk > 0.02;
        hlMat.opacity = hk * (0.55 + 0.2 * Math.sin(t * 5));
        beaconG.visible = Math.sin(t * 3.5) > -0.25;
      },
    };
  },
};
