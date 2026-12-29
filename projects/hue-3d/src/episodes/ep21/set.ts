// EP21 (bản khung): khối thô giữ chỗ cho các cảnh. Kích thước là ước chừng; thay bằng cảnh dựng thật trước khi sản xuất.
import { type Blk, blockout } from "../../three/sets/blockout";
import type { SetDef } from "../../three/sets/types";

const grave = (k: Blk, x: number, z: number, y: number, s: number) => k.box(x, z, 1.5 * s, 0.5 * s, 2.6 * s, "#a69f90", y).ball(x, y + 0.5 * s, z - 0.2, 0.62 * s, "#8b8f7c", 1, 0.6, 1.5).box(x, z + 1.5 * s, 0.8 * s, 1.2 * s, 0.16, "#77817e", y);

const S_KHU_MO = blockout("khung21KhuMo", (k) => {
  k.ground("#6f8a58"); const s = "#a69f90", m = "#8b8f7c";
  for (let i = 0; i < 3; i++) k.box(0, -i * 8, 30, 0.6 + i * 0.9, 8, i % 2 ? "#8f9a76" : "#9aa681"); k.box(-15.4, -8, 0.6, 3.4, 26, s).box(15.4, -8, 0.6, 3.4, 26, s).box(0, -21, 31, 5, 0.6, s);
  k.box(-9.6, 5, 12, 2.4, 0.6, s).box(9.6, 5, 12, 2.4, 0.6, s).box(-2.6, 5, 0.9, 5, 0.9, m).box(2.6, 5, 0.9, 5, 0.9, m).roof(0, 5, 7.6, 2, 1.2, 5, "#6f6a5c");
  let n = 0; for (const [row, c] of [[0, 9], [1, 9], [2, 5]] as const) for (let i = 0; i < c; i++, n++) { const x = (i - (c - 1) / 2) * (row === 2 ? 4.4 : 3), y = 0.6 + row * 0.9, z = -row * 8; grave(k, x, z, y, row === 2 ? 1.35 : 1); }
  k.part("empty", (c) => { for (const x of [-12.9, 12.9]) grave(c, x, -16, 2.4, 1); });
  k.box(0, 1.6, 2, 2.6, 0.4, "#5e6a6a").grove([-46, 0, -30], [46, 0, -32], 22, ["pine"], 1.6, 8).grove([-32, 0, -20], [-22, 0, 14], 8, ["pine"], 1.4, 4).grove([22, 0, 14], [32, 0, -20], 8, ["pine"], 1.4, 4).hills();
  k.part("incense", (c) => { for (let i = 0; i < 9; i++) c.light((i - 4) * 3, 0.95, 1.3, 0.09, "#ff7a3a", 3); });
});
const S_CUNG = blockout("khung21Cung", (k) => {
  k.ground("#8f6a4e", 60).box(-5, -6, 0.4, 8, 40, "#c94a38").box(5, -6, 0.4, 8, 40, "#e6d3ae"); for (let i = 0; i < 7; i++) for (const x of [-3.6, 3.6]) k.cyl(x, 8 - i * 5, 0.3, 7, "#b5342a"); k.box(0, -6, 10.4, 0.4, 40, "#6d3327", 7).box(0, -26, 10, 8, 0.4, "#d9a441"); for (let i = 0; i < 4; i++) k.light(0, 5.8, 4 - i * 7, 0.3, "#ffb03a", 1.8);
});
const S_THAO_AM = blockout("khung21ThaoAm", (k) => {
  k.ground("#7f9a63").grove([-26, 0, -14], [26, 0, -16], 14, ["pine", "bamboo"], 1.2, 5).hills();
  k.part("hut", (c) => c.box(0, 0, 8, 0.4, 6, "#a58a66").box(0, 0, 6, 2.6, 4, "#d8c08c", 0.4).roof(0, 0, 9, 7, 2.6, 3, "#b08a4a").box(0, 2.05, 1.4, 2, 0.1, "#5a3b2a", 0.4)); k.part("pagoda", (c) => c.hall(0, -14, 20, 12, 5, "#a8573f", "#6f6a5c").box(0, -7, 6, 1.1, 0.2, "#3a2f3f", 4.6));
});

export const SETS: Readonly<Record<string, SetDef>> = Object.fromEntries([S_KHU_MO, S_CUNG, S_THAO_AM].map((s) => [s.id, s]));
