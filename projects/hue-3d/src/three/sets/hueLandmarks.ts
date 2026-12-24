// North-bank landmarks seen from Trường Tiền: Phu Văn Lâu (two-storey riverside pavilion, yellow tile roofs) in front
// of the Kinh Thành wall, and Kỳ Đài (three-tier flag tower on the wall) with its flagpole. Both stand on the north
// bank UPSTREAM (west) of the bridge's north end. World axes: +x = north, +y = up, so +z = EAST; the Hương flows toward
// +z (west → east), upstream = -z. Seen from the south bank they sit beyond the bridge, on the left. Toon-scaled, simplified
// shapes (no inscriptions: any name goes through overlay marks). The flag is the present-day national flag and can
// be hidden with params.flag = "none" for historical scenes (era rules).
import * as THREE from "three";
import { ctex, roofHD, stoneHD } from "../engine/paint";
import { Batch, at, box, boxC, flat, glow, lam, metal, rod } from "../kit";
import type { V3 } from "../spec";

export const NB = {
  PVL: [158, 5, -108] as V3, // Phu Văn Lâu (ground centre)
  KD: [214, 5, -112] as V3, // Kỳ Đài (ground centre)
  WALL_X: 214, // Kinh Thành wall line (runs along z)
  KD_TOP: 5 + 6 + 5 + 4, // top of the third tier
  POLE: 30,
};
export const NB_ANCHOR = {
  phuVanLau: [NB.PVL[0], NB.PVL[1] + 13, NB.PVL[2]] as V3,
  kyDai: [NB.KD[0] - 2, NB.KD_TOP + NB.POLE + 2, NB.KD[2]] as V3,
  kyDaiBase: [NB.KD[0] - 2, NB.KD_TOP + 2, NB.KD[2]] as V3,
};

const flagTex = () => ctex("vnFlag", 300, 200, (g) => {
  g.fillStyle = "#da251d"; g.fillRect(0, 0, 300, 200);
  g.fillStyle = "#ffde00"; g.beginPath();
  for (let k = 0; k < 10; k++) {
    const r = k % 2 ? 24 : 60, a = -Math.PI / 2 + (k * Math.PI) / 5;
    g.lineTo(150 + r * Math.cos(a), 100 + r * Math.sin(a));
  }
  g.closePath(); g.fill();
});

/** hip roof: a 4-sided pyramid frustum with a slight flare, rotated to the plan */
const hipRoof = (w: number, d: number, h: number, y: number) => {
  const g = new THREE.CylinderGeometry(0.18, Math.SQRT2 / 2, 1, 4, 1);
  g.rotateY(Math.PI / 4); g.scale(w, h, d); g.translate(0, y + h / 2, 0);
  return g;
};

export const buildNorthBank = (G: THREE.Group) => {
  const b = new Batch(), night = new Batch();
  const brick = lam("kdBrick", () => ({ map: stoneHD("kdHD", ["#a88466", "#9d7a5c", "#b08d6f", "#94745a"], "#6f5847") }));
  const plinth = lam("pvlStone", () => ({ map: stoneHD("pvlHD", ["#d8cfbf", "#cfc5b3", "#e0d8c9", "#c7bca9"], "#a39886") }));
  const gold = lam("roofGold", () => ({ map: roofHD("#d9a62e") }));
  const red = flat("#a3352b"), wood = flat("#7a3a2a");
  // ---- Kinh Thành wall (long, low, brick) with Kỳ Đài protruding toward the river ----
  b.add(box(NB.WALL_X - 4, NB.KD[1], -420, NB.WALL_X + 6, NB.KD[1] + 6.5, 30, 4), brick); // south face, east corner near the bridge
  b.add(box(NB.WALL_X - 4.6, NB.KD[1] + 6.5, -420, NB.WALL_X - 3.4, NB.KD[1] + 7.6, 30, 4), brick); // parapet
  const [kx, ky, kz] = NB.KD;
  const tiers: [number, number][] = [[34, 6], [26, 5], [19, 4]];
  let y = ky;
  for (const [w, h] of tiers) {
    b.add(boxC(kx - 2, y + h / 2, kz, w, h, w, 4), brick);
    b.add(boxC(kx - 2, y + h + 0.35, kz, w + 0.6, 0.7, w + 0.6, 4), plinth); // coping
    y += h;
  }
  // flagpole + yard
  b.add(rod([kx - 2, y, kz], [kx - 2, y + NB.POLE, kz], 0.35, 10), metal("#d9dee3", "pole"));
  b.add(rod([kx - 2, y + NB.POLE, kz], [kx - 2, y + NB.POLE + 0.8, kz], 0.6, 8), metal("#e8c45a", "poleTop"));
  // ---- Phu Văn Lâu: plinth, red-columned ground floor, two yellow-tiled hip roofs ----
  const m = at(NB.PVL[0], NB.PVL[1], NB.PVL[2]);
  b.add(box(-9, 0, -9, 9, 1.4, 9, 3), plinth, m);
  for (const cx of [-5.4, -1.8, 1.8, 5.4]) for (const cz of [-5.4, 5.4]) b.add(rod([cx, 1.4, cz], [cx, 5.6, cz], 0.32, 8), red, m);
  for (const cz of [-1.8, 1.8]) for (const cx of [-5.4, 5.4]) b.add(rod([cx, 1.4, cz], [cx, 5.6, cz], 0.32, 8), red, m);
  b.add(box(-4.2, 1.4, -4.2, 4.2, 5.6, 4.2), wood, m);
  b.add(hipRoof(16.5, 16.5, 2.6, 5.6), gold, m);
  b.add(box(-3.4, 7.6, -3.4, 3.4, 10.4, 3.4), red, m);
  b.add(hipRoof(11, 11, 3.4, 10.2), gold, m);
  b.add(boxC(0, 13.7, 0, 0.6, 0.55, 2.2), gold, m); // compact ridge matching roof crest
  // lanterns (glow at night) suspended by iron rods under the eaves
  for (const [lx, lz] of [[-6.6, -6.6], [6.6, -6.6], [-6.6, 6.6], [6.6, 6.6]] as const) {
    b.add(rod([lx, 4.6, lz], [lx, 6.2, lz], 0.06, 5), metal("#3d414c", "pvlHook"), m);
    night.add(new THREE.SphereGeometry(0.45, 8, 6).translate(lx, 4.6, lz), glow("#ffcf7a", 3), m);
  }
  b.build(G);
  const nightG = new THREE.Group();
  night.build(nightG, { cast: false, receive: false });
  G.add(nightG);
  // ---- flag (waved per frame from its rest positions; pure function of t) ----
  const geo = new THREE.PlaneGeometry(9, 6, 18, 4);
  geo.translate(4.5, 0, 0);
  const rest = (geo.getAttribute("position").array as Float32Array).slice();
  const flag = new THREE.Mesh(geo, lam("vnFlagM", () => ({ map: flagTex(), side: THREE.DoubleSide })));
  flag.position.set(kx - 2 + 0.3, y + NB.POLE - 3.4, kz);
  flag.castShadow = true;
  G.add(flag);
  return {
    update: (t: number, show: boolean, isNight: boolean) => {
      flag.visible = show;
      nightG.visible = isNight;
      if (!show) return;
      const pos = geo.getAttribute("position") as THREE.BufferAttribute;
      for (let i = 0; i < pos.count; i++) {
        const x = rest[i * 3], yy = rest[i * 3 + 1], k = x / 9;
        pos.setXYZ(i, x, yy - 0.25 * k * k, 0.75 * k * Math.sin(x * 0.7 - t * 4.2) + 0.15 * Math.sin(yy * 0.9 + t * 2.3) * k);
      }
      pos.needsUpdate = true;
      geo.computeVertexNormals();
    },
  };
};
