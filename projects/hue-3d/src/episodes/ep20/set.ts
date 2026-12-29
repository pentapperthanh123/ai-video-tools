// EP20 (bản khung): khối thô giữ chỗ cho các cảnh. Kích thước là ước chừng; thay bằng cảnh dựng thật trước khi sản xuất.
import * as THREE from "three";
import { type Blk, blockout, NGO_MON } from "../../three/sets/blockout";
import type { SetDef } from "../../three/sets/types";

const cannon = (k: Blk, x: number, z: number, y: number) => { // stand-in: 5.1 m bronze barrel on a wooden carriage, muzzle toward +z
  const c = "#7c6a45"; k.box(x, z, 1.7, 0.9, 3.4, "#7a4a2e", y);
  k.geo(new THREE.CylinderGeometry(0.42, 0.62, 5.1, 20).rotateX(Math.PI / 2).translate(x, y + 1.45, z + 0.3), c).geo(new THREE.CylinderGeometry(0.56, 0.5, 0.4, 20).rotateX(Math.PI / 2).translate(x, y + 1.45, z + 2.8), c).geo(new THREE.CylinderGeometry(0.28, 0.28, 0.1, 16).rotateX(Math.PI / 2).translate(x, y + 1.45, z + 3), "#2a2228").ball(x, y + 1.45, z - 2.4, 0.42, c);
};

const S_SUNG = blockout("khung20Sung", (k) => {
  k.ground("#cbbd9f").box(0, -14, 120, 6, 5, "#b98f6c").box(0, 0, 46, 0.5, 11, "#cfc5b5").grove([-60, 0, -22], [60, 0, -22], 14, ["round", "phuong"], 1.2, 4).hills();
  for (let i = 0; i < 9; i++) cannon(k, -18.4 + i * 4.6, 0, 0.5);
  k.part("altar", (c) => c.box(0, 7.6, 3, 1.3, 1.2, "#a8322a").cyl(0, 7.6, 0.3, 0.4, "#d9a441", 1.3).light(-0.9, 1.7, 7.6, 0.1).light(0.9, 1.7, 7.6, 0.1));
  k.part("shed", (c) => { for (let i = 0; i < 6; i++) for (const z of [-5, 5]) c.cyl(-22 + i * 8.8, z, 0.25, 4.6, "#8a5a3c", 0.5); c.roof(0, 0, 52, 14, 3.2, 5, "#8c5a45"); });
});
const S_LO = blockout("khung20Lo", (k) => {
  k.ground("#a58a66", 200).box(0, -9, 40, 6, 0.6, "#b98f6c").cyl(0, -3, 2.4, 3.6, "#6b4a3a", 0, 1.6).light(0, 1.2, -0.9, 0.8, "#ff8a2a", 2.6).light(0, 3.7, -3, 1.2, "#ffb03a", 2.2);
  for (let i = 0; i < 9; i++) k.box(-6 + i * 1.5, 3.6, 0.9, 0.5, 3.4, "#5a4238").light(-6 + i * 1.5, 0.52, 3.6, 0.2, "#ff9a3a", 2);
  for (let i = 0; i < 18; i++) k.cyl(-6 + ((i * 17) % 30) / 10, -2 + ((i * 11) % 30) / 10, 0.16, 1.6, i % 2 ? "#a9793a" : "#8a6a3a", (i % 4) * 0.25); k.grove([-40, 0, -20], [40, 0, -20], 10, ["round"], 1.2, 5).hills();
});

export const SETS: Readonly<Record<string, SetDef>> = Object.fromEntries([S_SUNG, S_LO, NGO_MON].map((s) => [s.id, s]));
