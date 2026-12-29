// EP16 (bản khung): khối thô giữ chỗ cho các cảnh. Kích thước là ước chừng; thay bằng cảnh dựng thật trước khi sản xuất.
import * as THREE from "three";
import { ARCHIVE } from "../../three/sets/archive";
import { blockout } from "../../three/sets/blockout";
import type { SetDef } from "../../three/sets/types";

const S_BUU_THANH = blockout("khung16BuuThanh", (k) => {
  k.ground("#7f9a63").box(0, 14, 22, 0.5, 14, "#cfc5b5").ring(0, 0, 15, 4.2, 0.8, "#c9b497", 0, [350, 360]).ring(0, 0, 9, 3, 0.6, "#d8c8ac", 0, [350, 360]);
  k.box(-2.1, 15, 1, 5.6, 1.2, "#b9a383").box(2.1, 15, 1, 5.6, 1.2, "#b9a383").roof(0, 15, 6.6, 2.4, 1.4, 5.6, "#6f6a5c").box(0, 0, 4.6, 1, 2.8, "#a69a86").roof(0, 0, 5.2, 3.4, 1.2, 1, "#8d826f");
  k.grove([-40, 0, -20], [40, 0, -22], 16, ["pine"], 1.5, 8).grove([-34, 0, 12], [-24, 0, 26], 5, ["pine"], 1.3, 4).grove([24, 0, 26], [34, 0, 12], 5, ["pine"], 1.3, 4).hills();
  k.part("torch", (c) => { for (let i = 0; i < 7; i++) c.shade(19 + i * 1.7, 20 - i * 2.4, 1.7).light(19.5 + i * 1.7, 2.3, 20 - i * 2.4, 0.2, "#ff9a3a", 2.4); });
});
const S_HO = blockout("khung16Ho", (k) => {
  k.ground("#86a566").water(-26, 26, -18, 10).box(-30, -4, 8, 0.8, 34, "#cfc5b5").hall(-13, -6, 12, 9, 3.4, "#a8402f", "#6f6a5c", 0.4).box(-19, -6, 8, 0.4, 3, "#cfc5b5", 0.4);
  for (let i = 0; i < 26; i++) k.cyl(-6 + ((i * 41) % 290) / 10, -14 + ((i * 29) % 210) / 10, 0.7, 0.06, i % 3 ? "#4f8a4a" : "#6aa556", 0.12);
  k.box(0, 14, 60, 0.3, 8, "#cfc5b5").grove([-10, 0, -26], [34, 0, -24], 12, ["pine", "round"], 1.3, 6).hills();
});
const S_CONG_TRUONG = blockout("khung16CongTruong", (k) => {
  k.ground("#b9a07a", 300).ring(0, -6, 11, 2.2, 0.8, "#c9b497", 0, [330, 360]);
  for (const [x, z, r] of [[-5, 6, 1.5], [-2.4, 7.4, 1.1], [5.4, 6.4, 1.6]] as const) k.geo(new THREE.ConeGeometry(r, r * 1.1, 18).translate(x, r * 0.55, z), "#f4efe2");
  for (const x of [-9, -5, 5, 9]) k.rod([x, 0, -3], [x, 5, -3], 0.12, "#8a6238"); k.rod([-9.4, 3.2, -3], [9.4, 3.2, -3], 0.12, "#8a6238").rod([-9.4, 5, -3], [9.4, 5, -3], 0.12, "#8a6238");
  for (const x of [-1, 1.2, 3]) k.cyl(x, 5, 0.5, 0.6, "#a69a86").rod([x, 0.4, 5], [x + 0.3, 2.6, 5], 0.11, "#6d4329");
  k.grove([-30, 0, -26], [30, 0, -26], 12, ["pine"], 1.4, 6).hills();
});

export const SETS: Readonly<Record<string, SetDef>> = Object.fromEntries([S_BUU_THANH, S_HO, S_CONG_TRUONG, ARCHIVE].map((s) => [s.id, s]));
