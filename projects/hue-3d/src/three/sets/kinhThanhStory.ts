// EP25 (Kinh Thành Huế): Animated people, boats, horses, flood collapse & traffic events — pure functions of `t` and shot params.
import * as THREE from "three";
import { Batch, boxC, figure, flat, glow, rod } from "../kit";
import { clamp01, lerp, smoother, type V3 } from "../spec";

export type KinhThanhStoryParams = {
  /** 1805 laborers building earthworks on macro citadel (seconds) */
  readonly laborers?: number;
  /** 1:1 laborers tamping and carrying earth up 21m wall ramp (seconds) */
  readonly rampLaborers?: number;
  /** Cửa Ngăn guards stretching rope across gate while townsfolk wait */
  readonly guards?: boolean;
  /** Front ceremonial guards flanking Phu Văn Lâu & Kỳ Đài plaza */
  readonly frontGuards?: boolean;
  /** 1953 flood debris fall progress (0 = intact, >0..1 = falling into floodwater) */
  readonly collapse?: number;
  /** 1885 royal exit procession at Cửa Hữu (seconds) */
  readonly exit1885?: number;
  /** 2026 commuters walking/driving through reopened Cửa Kẻ Trài (seconds) */
  readonly traffic2026?: number;
  /** Townspeople walking through outer streets on macro view (seconds) */
  readonly cityWalkers?: number;
  /** Thủy Quan sampan boat gliding through canal (0..1) */
  readonly boat?: number;
  /** Ngọ Môn 5-lane royal / mandarin / guard march (0..1) */
  readonly march?: number;
};

const DEG = Math.PI / 180;
const TAU = Math.PI * 2;
const ball = (r: number, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1, seg = 10) =>
  new THREE.SphereGeometry(r, seg, Math.max(6, Math.round(seg * 0.75))).scale(sx, sy, sz).translate(x, y, z);

type RoleLook = { readonly coat: string; readonly pants: string; readonly skin: string; readonly hat: "nonla" | "cap" | "turban" | "helmet" };
const LABORER: RoleLook = { coat: "#7a5e44", pants: "#3a322c", skin: "#d9a878", hat: "nonla" };
const GUARD: RoleLook = { coat: "#a8382c", pants: "#262834", skin: "#d9a878", hat: "helmet" };
const MANDARIN_CIVIL: RoleLook = { coat: "#285c8f", pants: "#1f2b3d", skin: "#e0b48a", hat: "turban" };
const MANDARIN_MIL: RoleLook = { coat: "#9c3228", pants: "#26242c", skin: "#d9a878", hat: "helmet" };
const LOCAL_A: RoleLook = { coat: "#e8b23c", pants: "#38405a", skin: "#ecc9a2", hat: "nonla" };
const LOCAL_B: RoleLook = { coat: "#3f8fa3", pants: "#2e2f3a", skin: "#e0b48a", hat: "cap" };

class Walker {
  readonly group = new THREE.Group();
  private readonly legs: THREE.Group[] = [];
  private readonly arms: THREE.Group[] = [];
  constructor(o: RoleLook, private readonly seed: number) {
    const b = new Batch();
    b.add(new THREE.CylinderGeometry(0.16, 0.21, 0.56, 12).translate(0, 1.02, 0), figure(o.coat));
    b.add(ball(0.18, 0, 1.50, 0, 0.98, 1.05, 0.98, 12), figure(o.skin));
    if (o.hat === "nonla") b.add(new THREE.ConeGeometry(0.38, 0.24, 16).translate(0, 1.72, 0), figure("#e3bb62"));
    else if (o.hat === "helmet") b.add(new THREE.ConeGeometry(0.24, 0.22, 12).translate(0, 1.72, 0), figure("#3a404c"));
    else if (o.hat === "turban") b.add(new THREE.CylinderGeometry(0.20, 0.21, 0.16, 12).translate(0, 1.66, 0), figure("#1d2638"));
    else b.add(new THREE.SphereGeometry(0.20, 12, 6, 0, TAU, 0, Math.PI * 0.5).translate(0, 1.54, 0), figure("#e0533c"));
    b.build(this.group);

    for (const s of [-1, 1]) {
      const l = new THREE.Group(), lb = new Batch(), a = new THREE.Group(), ab = new Batch();
      lb.add(rod([0, 0, 0], [0, -0.72, 0], 0.08, 8), figure(o.pants));
      lb.build(l);
      l.position.set(s * 0.09, 0.76, 0);
      ab.add(rod([0, 0, 0], [0, -0.40, 0], 0.05, 8), figure(o.coat));
      ab.build(a);
      a.position.set(s * 0.21, 1.24, 0);
      this.group.add(l, a);
      this.legs.push(l);
      this.arms.push(a);
    }
    this.group.visible = false;
  }
  at(t: number, p: V3, yaw: number, walk = true, armRaise = 0, scale = 1.0) {
    const ph = this.seed * 1.6, w = TAU * 1.6 * t + ph, sw = walk ? Math.sin(w) : 0;
    this.group.visible = true;
    this.group.scale.setScalar(scale);
    this.group.position.set(p[0], p[1] + (walk ? 0.03 * Math.abs(Math.cos(w)) : 0), p[2]);
    this.group.rotation.set(0, yaw, 0);
    this.legs.forEach((l, i) => { l.rotation.x = (i ? -1 : 1) * 28 * DEG * sw; });
    this.arms.forEach((a, i) => { a.rotation.x = -(armRaise + (i ? 1 : -1) * 24 * sw) * DEG; });
  }
}

const makePalankin = (): THREE.Group => {
  const g = new THREE.Group(), b = new Batch();
  b.add(boxC(0, 1.2, 0, 2.2, 1.2, 1.2), flat("#a3352b"));
  b.add(new THREE.ConeGeometry(1.4, 0.65, 4).rotateY(Math.PI / 4).translate(0, 2.1, 0), flat("#e2a92f"));
  for (const sz of [-0.75, 0.75]) {
    b.add(rod([-2.2, 0.9, sz], [2.2, 0.9, sz], 0.07, 6), flat("#5a3b2a"));
    b.add(new THREE.SphereGeometry(0.18, 10, 8).translate(-1.35, 1.55, sz), glow("#ffd066", 1.8));
  }
  b.build(g);
  return g;
};

const makeMotorbike = (col: string): THREE.Group => {
  const g = new THREE.Group(), b = new Batch();
  b.add(boxC(0, 0.62, 0, 1.65, 0.45, 0.46), flat(col));
  b.add(boxC(0.55, 0.98, 0, 0.35, 0.45, 0.38), flat(col));
  for (const wx of [-0.58, 0.58]) b.add(new THREE.CylinderGeometry(0.28, 0.28, 0.16, 12).rotateX(Math.PI / 2).translate(wx, 0.28, 0), flat("#24262e"));
  b.build(g);
  return g;
};

export const buildKinhThanhStory = (G: THREE.Group, refs: { shatter: THREE.Object3D | null; boat: THREE.Object3D | null }) => {
  const root = new THREE.Group();
  G.add(root);

  const laborers = Array.from({ length: 8 }, (_, i) => new Walker(LABORER, i));
  const guards = Array.from({ length: 4 }, (_, i) => new Walker(GUARD, 10 + i));
  const civils = Array.from({ length: 4 }, (_, i) => new Walker(MANDARIN_CIVIL, 20 + i));
  const mils = Array.from({ length: 4 }, (_, i) => new Walker(MANDARIN_MIL, 30 + i));
  const locals = Array.from({ length: 6 }, (_, i) => new Walker(i % 2 ? LOCAL_A : LOCAL_B, 40 + i));
  [...laborers, ...guards, ...civils, ...mils, ...locals].forEach((w) => root.add(w.group));

  const palankin = makePalankin();
  const bikes = [makeMotorbike("#d94b3b"), makeMotorbike("#3b78b8"), makeMotorbike("#e2a92f"), makeMotorbike("#3f8a68")];
  root.add(palankin, ...bikes);

  const shatterHome = refs.shatter ? refs.shatter.position.clone() : new THREE.Vector3();
  const boatHome = refs.boat ? refs.boat.position.clone() : new THREE.Vector3();

  return {
    update: (t: number, q: KinhThanhStoryParams) => {
      [...laborers, ...guards, ...civils, ...mils, ...locals].forEach((w) => { w.group.visible = false; });
      palankin.visible = false;
      bikes.forEach((bk) => { bk.visible = false; });

      // 1805 laborers building on macro ramparts
      if (q.laborers !== undefined) {
        const u = q.laborers;
        for (let i = 0; i < laborers.length; i++) {
          const lx = -96 + ((i * 27 + u * 18) % 192);
          const lz = (i % 2 === 0 ? -1 : 1) * (96 - (i % 3) * 4);
          laborers[i].at(t, [lx, 0, lz], Math.PI * 0.5, true, 35, 3.2); // visible at macro scale!
        }
      }

      // 1805 laborers building on dry +X inner masonry ramp & ground (`wall21` shot)
      if (q.rampLaborers !== undefined) {
        const u = q.rampLaborers;
        for (let i = 0; i < 6; i++) {
          const step = ((i * 0.19 + u * 0.24) % 1);
          const lx = lerp(19.5, 11.2, step);
          const lz = -7.0 + i * 2.8;
          laborers[i].at(t, [lx, 0, lz], -Math.PI * 0.5, true, 30, 1.05);
        }
        laborers[6].at(t, [13.5, 1.8, 8.5], -Math.PI * 0.5, true, 35, 1.05);
        laborers[7].at(t, [11.6, 0.4, 8.5], -Math.PI * 0.5, true, 25, 1.05);
      }

      // Outer street townsfolk strolling (`pho_xa_ngoai_thanh` / `dong_ba`)
      if (q.cityWalkers !== undefined) {
        const u = q.cityWalkers;
        for (let i = 0; i < locals.length; i++) {
          const lx = -72 + ((i * 25 + u * 16) % 144);
          const lz = (i % 2 === 0 ? -1 : 1) * (46 + (i % 3) * 14);
          locals[i].at(t, [lx, 0, lz], Math.PI * 0.5, true, 10, 2.8);
        }
      }

      // Ceremonial guards flanking Phu Văn Lâu & Kỳ Đài plaza
      if (q.frontGuards) {
        guards[0].at(t, [-17.5, 0, -4.5], -Math.PI * 0.5, false, 10, 1.05);
        guards[1].at(t, [-17.5, 0, 4.5], -Math.PI * 0.5, false, 10, 1.05);
        guards[2].at(t, [11.0, 0, -3.5], -Math.PI * 0.5, false, 10, 1.05);
        guards[3].at(t, [11.0, 0, 3.5], -Math.PI * 0.5, false, 10, 1.05);
      }

      // Cửa Ngăn guards stretching rope barrier while waiting townsfolk watch royal palankin pass
      if (q.guards) {
        guards[0].at(t, [-8.8, 0, -3.7], -Math.PI * 0.5, false, 15, 1.0);
        guards[1].at(t, [-8.8, 0, 3.7], -Math.PI * 0.5, false, 15, 1.0);
        locals[0].at(t, [-11.5, 0, -2.1], Math.PI * 0.5, false, 5, 1.0);
        locals[1].at(t, [-12.2, 0, 1.8], Math.PI * 0.5, false, 5, 1.0);
        locals[2].at(t, [-10.8, 0, 2.5], Math.PI * 0.5, false, 5, 1.0);
        palankin.visible = true;
        palankin.position.set(lerp(4.0, -14.0, (t * 0.25) % 1), 0, 0);
      }

      // 1953 Cửa Sập falling roof chunks
      if (refs.shatter) {
        const c = smoother(clamp01(q.collapse ?? 0));
        refs.shatter.visible = c > 0.01;
        refs.shatter.position.set(shatterHome.x, shatterHome.y - c * 2.8, shatterHome.z);
        refs.shatter.rotation.z = -c * 0.28;
      }

      // 1885 royal exit at Cửa Hữu
      if (q.exit1885 !== undefined) {
        const u = clamp01(q.exit1885);
        const px = lerp(10, -24, u);
        palankin.visible = true;
        palankin.position.set(px, 0, 0);
        guards[0].at(t, [px - 3.2, 0, -0.9], -Math.PI * 0.5, true, 20);
        guards[1].at(t, [px - 3.2, 0, 0.9], -Math.PI * 0.5, true, 20);
        guards[2].at(t, [px + 3.2, 0, -0.9], -Math.PI * 0.5, true, 10);
        guards[3].at(t, [px + 3.2, 0, 0.9], -Math.PI * 0.5, true, 10);
      }

      // 2026 Cửa Kẻ Trài commuters & motorbikes (centered inside road lanes z = +-1.1, clear of sidewalk)
      if (q.traffic2026 !== undefined) {
        const s = q.traffic2026;
        for (let i = 0; i < bikes.length; i++) {
          const dir = i % 2 === 0 ? 1 : -1;
          const u = ((s * (0.28 + (i % 3) * 0.06) + i * 0.23) % 1);
          const bx = dir > 0 ? lerp(-34, 22, u) : lerp(22, -34, u);
          bikes[i].visible = true;
          bikes[i].position.set(bx, 0.05, dir * 1.15);
          bikes[i].rotation.y = dir > 0 ? 0 : Math.PI;
          locals[i].at(t, [bx - dir * 0.1, 0.35, dir * 1.15], dir > 0 ? Math.PI * 0.5 : -Math.PI * 0.5, false, 65, 0.95);
        }
      }

      // Thủy Quan boat gliding along Ngự Hà
      if (refs.boat) {
        const u = q.boat ?? 0.35;
        refs.boat.visible = true;
        refs.boat.position.set(lerp(-20, 14, clamp01(u)), boatHome.y + 0.06 * Math.sin(t * 2.4), boatHome.z);
      }

      // Ngọ Môn 5-lane march: center = emperor palankin, sides = civil & military mandarins, outer wings = guards
      if (q.march !== undefined) {
        const u = clamp01(q.march);
        const mx = lerp(-24, 2, u);
        palankin.visible = true;
        palankin.position.set(mx, 0, 0);
        for (let i = 0; i < 2; i++) {
          civils[i].at(t, [mx - i * 2.4, 0, -7.0], Math.PI * 0.5, true, 10);
          mils[i].at(t, [mx - i * 2.4, 0, 7.0], Math.PI * 0.5, true, 10);
          guards[i].at(t, [-9.5, 0, (i === 0 ? -24.5 : 24.5) - (i === 0 ? -1 : 1) * u * 5.0], i === 0 ? 0 : Math.PI, true, 20);
        }
      }
    },
  };
};
