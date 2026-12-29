// EP13 (bản khung): khối thô giữ chỗ cho các cảnh. Kích thước là ước chừng; thay bằng cảnh dựng thật trước khi sản xuất.
import { blockout } from "../../three/sets/blockout";
import type { SetDef } from "../../three/sets/types";

const S_DIEN = blockout("khung13Dien", (k) => {
  k.ground("#7d5a48", 60).box(0, -9, 40, 16, 0.4, "#7a2620");
  for (const x of [-10, -5.6, 5.6, 10]) for (const z of [-6, 1, 8]) k.cyl(x, z, 0.42, 13, "#b5342a");
  k.box(0, 0, 9, 0.5, 7, "#a8322a").box(0, -0.4, 7, 0.5, 5.4, "#c9973a", 0.5).box(0, -0.8, 5, 0.5, 4, "#a8322a", 1);
  k.box(0, -1, 2.3, 0.95, 1.7, "#d9a441", 1.5).box(0, -1.75, 2.3, 2.1, 0.25, "#e2b04a", 2.45).box(0, -1.6, 1.5, 1.3, 0.1, "#a8322a", 2.7).box(1.05, -0.95, 0.22, 0.75, 1.5, "#e2b04a", 2.45);
  for (const [x, z] of [[-2.2, -2.6], [2.2, -2.6]] as const) k.cyl(x, z, 0.09, 5, "#d9a441", 1.5);
  k.box(0, -0.95, 5, 0.6, 3.9, "#d9a441", 6.5);
  k.part("arm", (c) => c.box(-1.05, -0.95, 0.22, 0.75, 1.5, "#e2b04a", 2.45));
  k.part("shards", (c) => { for (let i = 0; i < 14; i++) c.box(-1.5 - (i % 4) * 0.34 + (i % 3) * 0.1, 0.1 - Math.floor(i / 4) * 0.42, 0.2, 0.16 + (i % 3) * 0.06, 0.26, i % 3 ? "#e2b04a" : "#a8322a", 2.3 + ((i * 5) % 7) * 0.24, i); });
  k.part("rope", (c) => { for (const x of [-3, 0, 3]) c.cyl(x, 4.6, 0.07, 1, "#d9a441"); c.rod([-3, 0.9, 4.6], [3, 0.9, 4.6], 0.04, "#8c2f39"); });
  k.part("seam", (c) => c.box(-1.18, -0.95, 0.03, 0.8, 0.06, "#fff2c0", 2.43));
});
const S_XUONG = blockout("khung13Xuong", (k) => {
  k.ground("#9a7656", 40).box(0, -5, 24, 10, 0.3, "#e6d3ae").box(0, 0, 6, 0.2, 2.8, "#8a5a3c", 1.3);
  for (const [x, z] of [[-2.7, 1.1], [2.7, 1.1], [-2.7, -1.1], [2.7, -1.1]] as const) k.box(x, z, 0.2, 1.3, 0.2, "#6d4329");
  for (let i = 0; i < 14; i++) k.box(-1.9 + (i % 7) * 0.42, -0.4 + Math.floor(i / 7) * 0.7, 0.28, 0.14, 0.4, i % 3 ? "#e2b04a" : "#a8322a", 1.5, i * 0.4);
  k.cyl(1.7, 0.2, 0.26, 0.35, "#3b2a24", 1.5).cyl(2.3, -0.3, 0.2, 0.3, "#d9a441", 1.5).rod([1.7, 1.8, 0.2], [2, 2.5, 0.1], 0.03, "#6d4329").light(0, 4.6, 0, 0.25, "#ffdf9a", 1.6);
});

export const SETS: Readonly<Record<string, SetDef>> = Object.fromEntries([S_DIEN, S_XUONG].map((s) => [s.id, s]));
