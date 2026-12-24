// Historical archive desk room (shared by ep09 Ô châu cận lục 1555, bonus dossiers, etc.).
import * as THREE from "three";
import { NOINK } from "../engine/ink";
import { Batch, box, boxC, flat, glow, metal, rod } from "../kit";
import { clamp01, SetParams } from "../spec";
import type { SetCtx, SetDef, SetInstance } from "./types";

export const ARCHIVE: SetDef = {
  id: "archive",
  build: (_ctx: SetCtx): SetInstance => {
    const G = new THREE.Group();
    const wood = flat("#684126"), woodD = flat("#472b18"), wall = flat("#dfd1b4"), oldPaper = flat("#f5e3be");
    const gold = metal("#cfa03c", "arGold");

    const b = new Batch(), lg = new Batch();
    b.add(box(-36, -0.5, -28, 36, 0, 28), woodD);
    b.add(box(-36, 0, -28, 36, 22, -26), wall);
    // Wooden bookshelf flush against back wall (z=-26), books seated flush on shelf top (sy + 0.175 + bh / 2)
    for (let sx = -18; sx <= 18; sx += 12) {
      b.add(boxC(sx, 8.5, -25.1, 9.6, 17, 1.8), woodD);
      for (let sy = 2.6; sy <= 14.6; sy += 3.0) {
        b.add(boxC(sx, sy, -24.8, 9.0, 0.35, 1.6), wood);
        for (let k = -3; k <= 3; k++) {
          const bh = 1.8 + ((k + sy) % 3) * 0.2;
          b.add(boxC(sx + k * 1.15, sy + 0.175 + bh / 2, -24.65, 0.85, bh, 1.2), flat(["#8b3b2e", "#365f4f", "#735830", "#4d5972"][Math.abs(k + sx) % 4]));
        }
      }
    }
    // Reading desk + open chronicle book flush on top (y = 4.40)
    b.add(boxC(0, 4.0, -2, 18, 0.8, 9), wood);
    for (const lx of [-7.5, 7.5]) for (const lz of [-5.2, 1.2]) b.add(boxC(lx, 1.9, lz, 0.8, 3.8, 0.8), woodD);
    // Open old book / scroll
    b.add(boxC(-1.9, 4.625, -2, 3.8, 0.45, 5.2), oldPaper);
    b.add(boxC(1.9, 4.625, -2, 3.8, 0.45, 5.2), oldPaper);
    b.add(boxC(0, 4.5, -2, 0.5, 0.5, 5.4), flat("#8b3b2e"));
    // Side brass reading lamp (open-bottom cone shade + DoubleSide)
    b.add(rod([-6.2, 4.4, -4.6], [-6.2, 8.6, -4.6], 0.14, 6), gold);
    const shadeM = new THREE.MeshLambertMaterial({ color: "#cfa03c", side: THREE.DoubleSide });
    b.add(new THREE.ConeGeometry(1.5, 1.1, 10, 1, true).translate(-6.2, 8.9, -4.6), shadeM);
    lg.add(new THREE.SphereGeometry(0.65, 8, 6).translate(-6.2, 8.1, -4.6), glow("#ffde8c", 3.2));
    b.build(G);

    const lampG = new THREE.Group();
    lg.build(lampG, { cast: false, receive: false });
    G.add(lampG);

    const hlBook = new THREE.Mesh(
      new THREE.BoxGeometry(8.4, 0.28, 5.8),
      new THREE.MeshBasicMaterial({ color: new THREE.Color("#f6c445").multiplyScalar(1.6), transparent: true, opacity: 0.72 }),
    );
    hlBook.position.set(0, 4.95, -2);
    hlBook.layers.set(NOINK);
    hlBook.visible = false;
    G.add(hlBook);

    return {
      group: G,
      fogScale: 2.8,
      update: (t: number, p: SetParams) => {
        const hk = clamp01((p.bookHl as number | undefined) ?? 0);
        hlBook.visible = hk > 0.05;
        hlBook.scale.setScalar(1 + 0.03 * Math.sin(t * 5));
      },
    };
  },
};
