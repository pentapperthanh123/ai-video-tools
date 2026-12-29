// EP24 (bản khung): khối thô giữ chỗ cho các cảnh. Kích thước là ước chừng; thay bằng cảnh dựng thật trước khi sản xuất.
import { type Blk, blockout, NGO_MON } from "../../three/sets/blockout";
import type { SetDef } from "../../three/sets/types";

const offering = (k: Blk, x: number, z: number) => { // table with bowls of thin gruel, rice balls, salt, incense
  k.box(x, z, 2, 0.08, 1.2, "#a8322a", 0.8); for (const q of [-0.85, 0.85]) for (const w of [-0.45, 0.45]) k.box(x + q, z + w, 0.09, 0.8, 0.09, "#6d3327");
  for (let i = 0; i < 6; i++) k.cyl(x - 0.7 + (i % 3) * 0.34, z - 0.25 + Math.floor(i / 3) * 0.4, 0.09, 0.1, "#f4efe2", 0.88, 0.14); for (let i = 0; i < 3; i++) k.ball(x + 0.45 + (i % 2) * 0.24, 0.98, z + 0.1 + i * 0.12, 0.11, "#fff6e0"); k.cyl(x + 0.55, z - 0.35, 0.11, 0.2, "#d9a441", 0.88).light(x + 0.55, 1.36, z - 0.35, 0.045, "#ff7a3a", 3);
};
const fire = (k: Blk, x: number, z: number) => k.flame(x, z, 1.5);

const S_XOM = blockout("khung24Xom", (k) => {
  k.ground("#7d7468", 200).box(0, 0, 7, 0.06, 90, "#968c7d");
  for (let i = 0; i < 9; i++) for (const s of [-1, 1]) { const z = 14 - i * 7.4 + (s > 0 ? 3 : 0); k.box(s * 8.4, z, 6, 3.4, 6, ["#e6cdb0", "#cfdcc6", "#f0d9a6"][(i + (s > 0 ? 1 : 0)) % 3]).roof(s * 8.4, z, 7.6, 7.6, 2.2, 3.4, "#8c5a45", Math.PI / 2).box(s * 5.36, z, 0.1, 2.4, 1.6, "#5a3b2a").light(s * 5.2, 2.9, z + 1.4, 0.14); if (i % 2 === 0) k.tree(s * 6.4, z + 3.6, "areca", 0.8); }
  k.part("tables", (c) => { for (let i = 0; i < 6; i++) for (const s of [-1, 1]) offering(c, s * 3.7, 9 - i * 7.4 + (s > 0 ? 3 : 0)); });
  k.part("fire", (c) => fire(c, 0, 4));
});
const S_MAM = blockout("khung24Mam", (k) => {
  k.ground("#7d7468", 60).box(0, -7, 20, 5, 0.3, "#e6cdb0").box(0, -6.8, 3, 3.6, 0.1, "#5a3b2a"); offering(k, 0, 0); k.cyl(2.2, 0.6, 0.42, 0.7, "#6f7780").cyl(2.2, 0.6, 0.36, 0.04, "#8fc4d8", 0.7).cyl(-2.2, 0.6, 0.45, 0.6, "#5a4238").cyl(-2.2, 0.6, 0.4, 0.04, "#8a6a2a", 0.6);
  k.part("fire", (c) => fire(c, 0, 3.4));
});
const S_DAN = blockout("khung24Dan", (k) => {
  k.ground("#7f8a5c").box(0, 0, 18, 0.7, 14, "#b7a68c").box(0, -3, 11, 0.7, 7, "#c4b49a", 0.7).box(0, -5, 7, 4.4, 0.7, "#a8573f", 1.4).box(0, -4.5, 3, 2.6, 0.2, "#7a2620", 1.9).roof(0, -5, 8.6, 2.6, 1.4, 5.8, "#6f6a5c").box(0, -2, 3.4, 1, 1.2, "#a8322a", 1.4).cyl(0, -2, 0.4, 0.5, "#d9a441", 2.4); for (const x of [-1.1, 1.1]) k.light(x, 2.8, -2, 0.12); k.grove([-24, 0, -14], [24, 0, -16], 10, ["round", "tall"], 1.2, 5).hills();
});

export const SETS: Readonly<Record<string, SetDef>> = Object.fromEntries([S_XOM, S_MAM, S_DAN, NGO_MON].map((s) => [s.id, s]));
