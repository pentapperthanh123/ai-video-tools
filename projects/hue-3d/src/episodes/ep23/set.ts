// EP23 (bản khung): khối thô giữ chỗ cho các cảnh. Kích thước là ước chừng; thay bằng cảnh dựng thật trước khi sản xuất.
import * as THREE from "three";
import { blockout } from "../../three/sets/blockout";
import type { SetDef } from "../../three/sets/types";
import type { V3 } from "../../three/spec";

const S_HO = blockout("khung23Ho", (k) => {
  k.ground("#7f9a63", 900, -1.2).water(-90, 90, -110, 34, 0).cyl(0, -20, 15, 1.4, "#b7b0a2").cyl(0, -20, 11, 4.4, "#d8d2c4", 1.4).geo(new THREE.SphereGeometry(11, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.62, 1).translate(0, 5.8, -20), "#8fb8bd").box(0, 10, 5, 0.6, 34, "#b7b0a2", 0.2);
  const P: V3[] = []; for (let i = 0; i <= 26; i++) { const a = -2.4 + i * 0.36, r = 14.4 - i * 0.24; P.push([Math.sin(a) * r, 1.6 + i * 0.42, -20 + Math.cos(a) * r]); } const e = P[P.length - 1]; P.push([e[0] * 0.7, 15.5, -12], [0, 18, -6]);
  k.geo(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P.map((p) => new THREE.Vector3(...p))), 160, 1.35, 12), "#6f9a86").ball(0, 18.6, -4.2, 2, "#6f9a86", 1, 0.85, 1.3).box(0, -1.4, 2, 0.5, 3, "#5d8674", 18.2).box(0, -1.6, 1.8, 0.4, 2.4, "#5d8674", 16.8).rod([-0.9, 20, -5], [-2, 22.4, -7.6], 0.2, "#e8dcc0").rod([0.9, 20, -5], [2, 22.4, -7.6], 0.2, "#e8dcc0").ball(-1.2, 19.4, -2.8, 0.36, "#f6e27a").ball(1.2, 19.4, -2.8, 0.36, "#f6e27a");
  k.grove([-90, 0, -96], [90, 0, -100], 34, ["pine"], 1.8, 12).grove([-74, 0, 40], [-24, 0, 46], 9, ["pine"], 1.5, 5).grove([26, 0, 46], [74, 0, 40], 9, ["pine"], 1.5, 5).box(0, 46, 200, 1.4, 20, "#cdbb95", -1.2).hills();
  k.part("ball", (c) => c.rod([20, 60, -8], [15, 27, -8], 0.2, "#3b3640").ball(14.6, 25, -8, 3, "#3b3640"));
  k.part("park", (c) => { for (let i = 0; i < 10; i++) c.cyl(-32 + i * 7, 40, 0.12, 4, "#3b3640", 0.2).light(-32 + i * 7, 4.4, 40, 0.32, "#ffe9a8", 1.5); for (let i = 0; i < 8; i++) c.shade(-14 + i * 4, 44 + (i % 3), 1.5 + (i % 3) * 0.2, ["#e0533f", "#3f8fc8", "#f0c04a"][i % 3], 0.2); });
  k.part("moss", (c) => { for (let i = 0; i < 40; i++) c.ball(Math.sin(i * 2.4) * (11 + (i % 5)), 1.6 + (i % 7) * 0.7, -20 + Math.cos(i * 2.4) * (11 + (i % 5)), 0.7, "#5a8a4a", 1.3, 0.5, 1.3); });
});
const S_CONG_VIEN = blockout("khung23CongVien", (k) => {
  k.ground("#a9c98a").water(-14, 14, -8, 10); for (const [x, c] of [[-7, "#e0533f"], [0, "#f0c04a"], [7, "#3f8fc8"]] as const) { k.cyl(x, -12, 0.4, 11, "#f4efe2").box(x, -12, 3, 0.4, 3, "#f4efe2", 11); const q = [[x, 11, -11], [x + 2.4, 8, -7], [x - 1.6, 5, -3], [x, 1.6, 1], [x, 0.5, 4]] as const; k.geo(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(q.map((p) => new THREE.Vector3(...p))), 60, 0.7, 10), c); }
  for (let i = 0; i < 12; i++) k.box(-13 + i * 2.4, 13, 1, 0.5, 1.6, "#f4efe2"); k.grove([-40, 0, -26], [40, 0, -28], 16, ["pine", "round"], 1.4, 6).hills();
});

export const SETS: Readonly<Record<string, SetDef>> = Object.fromEntries([S_HO, S_CONG_VIEN].map((s) => [s.id, s]));
