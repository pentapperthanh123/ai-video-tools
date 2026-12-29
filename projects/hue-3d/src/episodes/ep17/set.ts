// EP17 (bản khung): khối thô giữ chỗ cho các cảnh. Kích thước là ước chừng; thay bằng cảnh dựng thật trước khi sản xuất.
import * as THREE from "three";
import { ARCHIVE } from "../../three/sets/archive";
import { type Blk, blockout } from "../../three/sets/blockout";
import type { SetDef } from "../../three/sets/types";

const elephant = (k: Blk, x: number, z: number, yaw: number) => { // stand-in mass, about 2.8 m at the back
  const c = "#8d8a94", s = Math.sin(yaw), q = Math.cos(yaw), p = (f: number, r: number) => [x + s * f + q * r, z + q * f - s * r] as const;
  const [bx, bz] = p(0, 0); k.ball(bx, 2, bz, 1.25, c, 1, 0.95, 1).ball(...three(p(-0.9, 0), 1.9), 1.1, c).ball(...three(p(1.7, 0), 2.6), 0.78, c);
  for (const f of [-1.1, 0.7]) for (const r of [-0.6, 0.6]) { const [lx, lz] = p(f, r); k.cyl(lx, lz, 0.3, 1.5, c); }
  for (const r of [-0.85, 0.85]) k.ball(...three(p(1.45, r), 2.6), 0.5, "#a19ea8", 0.8, 1.1, 0.5);
  const [t0, u0] = p(2.4, 0), [t1, u1] = p(2.75, 0); k.rod([t0, 2.4, u0], [t1, 0.7, u1], 0.17, c);
};
const three = (a: readonly [number, number], y: number) => [a[0], y, a[1]] as const;
const tiger = (k: Blk, x: number, z: number, yaw: number) => {
  const s = Math.sin(yaw), q = Math.cos(yaw), p = (f: number, r: number) => [x + s * f + q * r, z + q * f - s * r] as const;
  for (let i = 0; i < 6; i++) k.ball(...three(p(-0.8 + i * 0.32, 0), 0.86), 0.4, i % 2 ? "#3b2a24" : "#e8923a");
  k.ball(...three(p(1.25, 0), 1.1), 0.36, "#e8923a");
  for (const f of [-0.7, 0.7]) for (const r of [-0.22, 0.22]) { const [lx, lz] = p(f, r); k.cyl(lx, lz, 0.12, 0.7, "#e8923a"); }
};

const S_HO_QUYEN = blockout("khung17HoQuyen", (k) => {
  k.ground("#86a566").geo(new THREE.CylinderGeometry(22, 22, 0.1, 48).translate(0, 0.06, 0), "#d8bd8a").ring(0, 0, 23.4, 5.2, 2.8, "#b98f6c", 0, [83, 97]).ring(0, 0, 24.4, 0.7, 0.5, "#cfa882", 5.2, [83, 97]);
  for (let i = 0; i < 5; i++) { const a = Math.PI + (i - 2) * 0.24; k.box(Math.sin(a) * 21.9, Math.cos(a) * 21.9, 2.2, 2.4, 0.3, "#3b2a24", 0, a); }
  k.box(0, -24.6, 9, 1, 4, "#cfa882", 5.2).roof(0, -24.6, 9.6, 5, 2, 9, "#8c2f39"); for (const x of [-4, 4]) for (const z of [-26.2, -23]) k.cyl(x, z, 0.18, 2.9, "#a8322a", 6.2);
  k.grove([-60, 0, -44], [60, 0, -46], 18, ["round", "tall"], 1.3, 8).hills();
  k.part("beasts", (c) => { elephant(c, -3.7, -3, 0.9); tiger(c, 3.4, 1, -1.9); });
  k.part("elephant", (c) => elephant(c, -3, -3, 0.5));
  k.part("tiger", (c) => tiger(c, 3, 4, -0.6));
});
const S_DA_VIEN = blockout("khung17DaVien", (k) => {
  k.ground("#9dbb74", 900, -3).water(-500, 500, -60, 60, 0).geo(new THREE.CylinderGeometry(20, 22, 1.2, 40).scale(1.8, 1, 0.7).translate(0, 0.2, -20), "#d8c08c");
  k.box(16, 14, 4.4, 1.2, 15, "#8c2f39", 0.1, 0.3).box(16, 13, 3.4, 2.2, 6, "#d9a441", 1.3, 0.3).roof(16, 13, 5, 8, 1.6, 3.5, "#e2a92f", 0.3);
  k.ball(4, 0.35, 6, 0.8, "#e08a34", 0.9, 0.7, 1).grove([-24, 0.8, -26], [24, 0.8, -26], 8, ["bamboo", "round"], 0.9, 3).box(0, -180, 900, 2, 220, "#86a566").hills();
});

export const SETS: Readonly<Record<string, SetDef>> = Object.fromEntries([S_HO_QUYEN, S_DA_VIEN, ARCHIVE].map((s) => [s.id, s]));
