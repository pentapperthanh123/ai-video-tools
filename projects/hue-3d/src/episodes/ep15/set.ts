// EP15 (bản khung): khối thô giữ chỗ cho các cảnh. Kích thước là ước chừng; thay bằng cảnh dựng thật trước khi sản xuất.
import { blockout, MAP_TABLE, NGO_MON } from "../../three/sets/blockout";
import type { SetDef } from "../../three/sets/types";

const S_AN = blockout("khung15An", (k) => {
  k.ground("#6b5140", 60).box(0, -7, 40, 16, 0.4, "#3f2f45").box(0, 0, 3.4, 1.4, 3.4, "#8c2f39").box(0, 0, 3.7, 0.16, 3.7, "#d9a441", 1.4);
  k.box(0, 0, 2, 0.62, 2, "#f0b93a", 1.56).box(0, 0, 1.6, 0.16, 1.6, "#d99a26", 2.18).ball(0, 2.62, 0, 0.42, "#f0b93a", 1.7, 1, 0.9).ball(0.62, 3, 0, 0.3, "#f0b93a", 1.2, 1, 1).rod([-0.6, 2.6, 0], [-0.95, 3.2, 0], 0.09, "#d99a26");
  k.part("balance", (c) => c.cyl(0, -3, 0.14, 5.4, "#d9a441").rod([-3, 5.2, -3], [3, 5.2, -3], 0.09, "#d9a441").cyl(-3, -3, 0.9, 0.14, "#d9a441", 3.6).cyl(3, -3, 0.9, 0.14, "#d9a441", 3.6));
});
const S_NEN_NHA = blockout("khung15NenNha", (k) => {
  k.ground("#9a8a70", 200).box(0, 0, 3.4, 0.06, 2.6, "#4a3628", 0.01).box(-0.7, 0, 0.9, 0.5, 0.6, "#8f98a0", 0.02).box(0.7, 0.1, 1.7, 0.34, 0.4, "#8f98a0", 0.02, 0.2);
  k.box(0, -4.4, 9, 2.6, 0.4, "#b5775a").box(-4.4, -1.6, 0.4, 1.7, 5.4, "#b5775a").box(4.4, -2.6, 0.4, 0.9, 3.4, "#b5775a");
  for (let i = 0; i < 22; i++) k.box(-3.4 + ((i * 37) % 70) / 10, -2.8 + ((i * 23) % 56) / 10 + (i % 2 ? 0 : 2.2), 0.42, 0.2, 0.24, i % 2 ? "#b5775a" : "#c98a66", 0, i);
  k.grove([-26, 0, -18], [26, 0, -20], 9, ["bamboo", "round"], 1, 4).hills();
});

export const SETS: Readonly<Record<string, SetDef>> = Object.fromEntries([S_AN, S_NEN_NHA, MAP_TABLE, NGO_MON].map((s) => [s.id, s]));
