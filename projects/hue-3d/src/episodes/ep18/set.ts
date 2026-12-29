// EP18 (bản khung): khối thô giữ chỗ cho các cảnh. Kích thước là ước chừng; thay bằng cảnh dựng thật trước khi sản xuất.
import * as THREE from "three";
import { ARCHIVE } from "../../three/sets/archive";
import { blockout } from "../../three/sets/blockout";
import type { SetDef } from "../../three/sets/types";

const S_QUAN = blockout("khung18Quan", (k) => {
  k.ground("#a9a39b", 200).box(0, -4, 12, 7, 5, "#f0d9a6").box(0, -1.4, 10, 3.4, 0.2, "#6d4329").box(0, -0.9, 11.4, 1.5, 0.3, "#e0533f", 4).box(-9.6, -4, 7, 6, 5, "#cfdcc6").box(9.6, -4, 7, 8, 5, "#e6cdb0");
  k.box(-1.4, 1.4, 4, 1.1, 1.2, "#b7bec4").cyl(-2.4, 1.4, 0.55, 0.8, "#8f98a0", 1.1).cyl(-1, 1.4, 0.42, 0.6, "#8f98a0", 1.1);
  for (const [x, z] of [[3, 2.4], [3.8, 4.6]] as const) { k.box(x, z, 1.4, 0.08, 1, "#e0533f", 0.7).box(x, z, 0.16, 0.7, 0.16, "#8f98a0"); for (const d of [-1, 1]) k.box(x + d * 1.1, z, 0.45, 0.45, 0.45, "#3f8fc8"); }
  k.tree(-6.4, 3, "round", 0.8).tree(8, 2, "phuong", 0.8).light(-3.8, 3.3, -0.6, 0.18).light(3.8, 3.3, -0.6, 0.18);
});
const S_TO = blockout("khung18To", (k) => {
  k.ground("#7a5238", 40).box(0, -6, 30, 12, 0.3, "#f0d9a6").cyl(0, 0, 1.2, 0.3, "#f4efe2").cyl(0, 0, 1.3, 1.5, "#f4efe2", 0.3, 2.5).cyl(0, 0, 2.3, 0.06, "#c8461f", 1.62);
  for (let i = 0; i < 26; i++) { const a = i * 0.7; k.geo(new THREE.TorusGeometry(0.5 + (i % 5) * 0.2, 0.06, 6, 20, 4).rotateX(Math.PI / 2).rotateY(a).translate(Math.cos(a) * 0.7, 1.7 + (i % 3) * 0.04, Math.sin(a) * 0.7), "#fff6e0"); }
  k.box(3.3, 0.8, 0.12, 0.1, 4, "#6d4329", 0.02, 0.3).box(3.6, 0.8, 0.12, 0.1, 4, "#6d4329", 0.02, 0.24).ball(-3.1, 0.3, 1.2, 0.4, "#7fae4a", 1.3, 0.6, 1).ball(-3.4, 0.2, 0.3, 0.26, "#d2332f");
  for (let i = 0; i < 9; i++) k.ball(0.9 * Math.sin(i * 2.4), 1.86, 0.9 * Math.cos(i * 2.4), 0.13, "#5f9f45");
  k.part("gio", (c) => c.cyl(-0.8, -0.3, 0.62, 0.5, "#e8b08a", 1.75).cyl(-0.8, -0.3, 0.2, 0.52, "#fff6e6", 1.76));
  k.part("bo", (c) => { for (let i = 0; i < 4; i++) c.box(0.5 + (i % 2) * 0.6, -0.5 + i * 0.36, 0.9, 0.07, 0.6, "#8a4a38", 1.8 + i * 0.05, i * 0.5); });
  k.part("goi", (c) => c.box(4.6, -0.6, 2.2, 3, 0.7, "#d9a441", 0, -0.3));
});

export const SETS: Readonly<Record<string, SetDef>> = Object.fromEntries([S_QUAN, S_TO, ARCHIVE].map((s) => [s.id, s]));
