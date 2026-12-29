// EP22 (bản khung): khối thô giữ chỗ cho các cảnh. Kích thước là ước chừng; thay bằng cảnh dựng thật trước khi sản xuất.
import * as THREE from "three";
import { ARCHIVE } from "../../three/sets/archive";
import { type Blk, blockout } from "../../three/sets/blockout";
import type { SetDef } from "../../three/sets/types";

const aoDai = (k: Blk, x: number, y: number, color: string, wide: number) => k // a dress form, not a person: wide = 1.3 loose five-panel cut, 1 = fitted cut
  .cyl(x, 0, 0.09, 0.5, "#6d4329", y).cyl(x, 0, 0.34 * wide, 1.1, "#f4f1ea", y + 0.2, 0.3 * wide).geo(new THREE.CylinderGeometry(0.27 * wide, 0.52 * wide, 1.35, 20).scale(1, 1, 0.55).translate(x, y + 1.35, 0), color)
  .geo(new THREE.CylinderGeometry(0.36 * wide, 0.27 * wide, 0.72, 20).scale(1, 1, 0.6).translate(x, y + 2.38, 0), color).cyl(x, 0, 0.12, 0.18, color, y + 2.74).rod([x - 0.32 * wide, y + 2.64, 0], [x - 0.72 * wide, y + 1.6, 0.1], 0.1 * wide, color).rod([x + 0.32 * wide, y + 2.64, 0], [x + 0.72 * wide, y + 1.6, 0.1], 0.1 * wide, color).ball(x, y + 3.12, 0, 0.16, "#d8b48c");

const S_SAN_KHAU = blockout("khung22SanKhau", (k) => {
  k.ground("#e6d3ae", 80).cyl(-2.1, 0, 1.6, 0.4, "#7b4fd0").cyl(2.1, 0, 1.6, 0.4, "#e0533f"); aoDai(k, -2.1, 0.4, "#7b4fd0", 1.3); aoDai(k, 2.1, 0.4, "#e0533f", 1);
  k.box(-6, -12, 9, 3, 3, "#c9a27e").box(-6, -12, 6, 2, 2, "#a63a2c", 3).roof(-6, -12, 7.4, 3, 1.6, 5, "#e2a92f"); k.box(6, -12, 4.4, 2.6, 4.4, "#d8cbb2").box(6, -12, 3.2, 2, 3.2, "#cdbd9f", 2.6).box(6, -12, 2, 1.6, 2, "#c4b291", 4.6).roof(6, -12, 2.6, 2.6, 1.4, 6.2, "#8d826f").box(0, -20, 60, 18, 0.4, "#f0dfb4");
  k.part("rope", (c) => c.rod([-1.4, 2.7, 0.5], [1.4, 2.7, 0.5], 0.05, "#5a3b2a"));
});
const S_PHU_XUAN = blockout("khung22PhuXuan", (k) => {
  k.ground("#d8cbb2").hall(0, -10, 24, 13, 5, "#a8402f", "#8d6a4a").box(-20, -10, 12, 3.4, 1, "#c9b497").box(20, -10, 12, 3.4, 1, "#c9b497").grove([-34, 0, -20], [34, 0, -22], 12, ["round", "areca"], 1.1, 5).hills();
});
const S_NAM_THAN = blockout("khung22NamThan", (k) => {
  k.ground("#e6d3ae", 60).box(0, -6, 30, 14, 0.3, "#c9dbe0"); aoDai(k, 0, 0, "#2f7f8a", 1.35);
  k.part("panels", (c) => { for (let i = 0; i < 5; i++) c.box(-3 + i * 1.5, -1.6, 0.9, 2.6, 0.06, ["#2f7f8a", "#3a929d", "#2f7f8a", "#3a929d", "#e2b04a"][i], 0.6 + (i % 2) * 0.3); });
});
const S_CHO = blockout("khung22Cho", (k) => {
  k.ground("#b9a07a").grove([-30, 0, -18], [30, 0, -20], 12, ["bamboo", "round"], 1.2, 5).hills(); for (const [x, z, c] of [[-6, -4, "#c25a4a"], [0, -6, "#d9a441"], [6, -4, "#4f8a78"]] as const) { for (const q of [-1.6, 1.6]) k.cyl(x + q, z + 1, 0.08, 2.8, "#8a6238").cyl(x + q, z - 1, 0.08, 2.8, "#8a6238"); k.roof(x, z, 4.6, 3.6, 1, 2.8, "#c9a54a").box(x, z + 0.6, 3, 0.8, 1, c); }
});
const S_PHO = blockout("khung22Pho", (k) => {
  k.ground("#8f8c93", 200); for (let i = 0; i < 7; i++) k.box(-15 + i * 5, -6, 4.8, 6 + (i % 3) * 1.4, 6, ["#f0d9a6", "#cfdcc6", "#e6cdb0"][i % 3]).box(-15 + i * 5, -2.8, 3.6, 2.8, 0.2, "#6d4329").box(-15 + i * 5, -2.4, 4.4, 0.2, 1.4, ["#c25a4a", "#4f8a78", "#d9a441"][i % 3], 3.2); aoDai(k, 0, 0, "#f4efe2", 1); k.box(2.4, 0.4, 2, 1, 1, "#8a5a3c").cyl(-6, 2, 0.1, 5, "#3b3640").light(-6, 5.1, 2, 0.28, "#ffe9a8", 1.6);
});

export const SETS: Readonly<Record<string, SetDef>> = Object.fromEntries([S_SAN_KHAU, S_PHU_XUAN, S_NAM_THAN, S_CHO, S_PHO, ARCHIVE].map((s) => [s.id, s]));
