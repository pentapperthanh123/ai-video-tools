// EP19 (bản khung): khối thô giữ chỗ cho các cảnh. Kích thước là ước chừng; thay bằng cảnh dựng thật trước khi sản xuất.
import { ARCHIVE } from "../../three/sets/archive";
import { blockout } from "../../three/sets/blockout";
import type { SetDef } from "../../three/sets/types";

const S_LANG = blockout("khung19Lang", (k) => {
  k.ground("#7f9a63").hills(); const g = "#8f8c93", d = "#75727a";
  for (let i = 0; i < 4; i++) k.box(0, -i * 17, 40 - i * 4, 3 + i * 3.4, 17, i % 2 ? d : g).box(0, 9.4 - i * 17, 11, 3 + i * 3.4 - 1.6, 2.2, "#a7a4ac");
  for (let i = 0; i < 3; i++) for (const s of [-1, 1]) k.box(s * (17 - i * 2), 7 - i * 17, 1.1, 5, 1.1, d, 3 + i * 3.4);
  k.box(0, -53, 24, 9, 12, g, 13.2).box(0, -46.8, 26, 1, 1.4, d, 21).box(0, -53, 14, 4, 8, d, 22.2).roof(0, -53, 17, 11, 3, 26.2, "#5d5a62"); for (const x of [-9, -4.5, 4.5, 9]) k.cyl(x, -46.6, 0.6, 7.8, "#a7a4ac", 13.2); k.box(0, -46.9, 4, 6, 0.2, "#3b3640", 13.2);
  k.grove([-60, 0, -60], [-30, 0, 10], 14, ["pine", "round"], 1.5, 8).grove([30, 0, 10], [60, 0, -60], 14, ["pine", "round"], 1.5, 8);
  k.part("queue", (c) => { for (let i = 0; i < 16; i++) c.shade(-5 + Math.sin(i) * 0.8 + i * 0.7, 13 + i * 1.3, 1.6, ["#e0533f", "#3f8fc8", "#f0c04a", "#5a9c4a"][i % 4]); });
});
const S_CUNG = blockout("khung19Cung", (k) => {
  k.ground("#5a4a52", 40).box(0, -8, 26, 14, 0.4, "#2f5f6a").box(-9, 0, 0.4, 14, 18, "#2f5f6a").box(9, 0, 0.4, 14, 18, "#2f5f6a"); const C = ["#e8b23c", "#f4efe2", "#3f8fc8", "#d2553f", "#5a9c6a", "#8fc4c9"];
  for (let i = 0; i < 230; i++) { const x = -8.4 + ((i * 53) % 168) / 10, y = 0.8 + ((i * 31) % 104) / 10; k.box(x, -7.74, 0.5, 0.42, 0.12, C[(i * 7) % 6], y, 0); }
  for (let i = 0; i < 90; i++) for (const s of [-1, 1]) k.box(s * 8.74, -7 + ((i * 47) % 140) / 10, 0.12, 0.4, 0.5, C[(i * 5) % 6], 0.8 + ((i * 29) % 100) / 10);
  k.box(0, -3.4, 6, 1, 4.4, "#8a5a7a").box(0, -3.4, 5, 0.6, 3.4, "#e8b23c", 1).cyl(0, -3.6, 0.9, 1, "#d99a26", 1.6).cyl(0, -3.6, 0.6, 1.3, "#d99a26", 2.6, 0.4).ball(0, 4.3, -3.6, 0.42, "#d99a26").box(0, -3.8, 5.4, 0.4, 3.6, "#e8b23c", 6.6);
  k.part("dragon", (c) => { for (let i = 0; i < 34; i++) c.box(-5.6 + i * 0.34, -5.6 + Math.cos(i * 0.4) * 0.5, 0.42, 0.42, 0.14, C[i % 6], 5.6 + Math.sin(i * 0.5) * 0.9, i * 0.3); c.ball(6.2, 6.3, -5.4, 0.55, "#e8b23c", 1.3, 1, 1); });
});
const S_BEN = blockout("khung19Ben", (k) => {
  k.ground("#9dbb74", 900, -3).water(-600, 600, -300, 8, 0).box(0, 18, 120, 1.6, 20, "#b7a68c", 0).box(-4, -4, 34, 5, 9, "#3b4a63", 0.2, 0.05).box(-12, -4, 7, 5, 6, "#f4efe2", 5.2, 0.05).cyl(-12, -4, 1.2, 4, "#c8322c", 10.2);
  for (let i = 0; i < 9; i++) k.box(2 + (i % 4) * 3, 13 + Math.floor(i / 4) * 2.6, 2.2, 1.8, 1.8, i % 2 ? "#a8764a" : "#8a5a3c", 1.6); for (let i = 0; i < 7; i++) k.rod([-12, 1.8 + i * 0.2, 13 + i * 0.3], [-2, 1.8 + i * 0.2, 13.4 + i * 0.3], 0.1, "#6f7780"); k.hills();
});

export const SETS: Readonly<Record<string, SetDef>> = Object.fromEntries([S_LANG, S_CUNG, S_BEN, ARCHIVE].map((s) => [s.id, s]));
