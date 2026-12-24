// Chùa Thiên Mụ on Đồi Hà Khê (EP09-EP12):
//   - Curved Hương River bend + stone boat dock leading up grand stairs through Tam Quan gate
//   - Tháp Phước Duyên (1844, original name Từ Nhân): 7-story octagonal tower (21 m), golden spire, tier highlight
//   - Đình Hương Nguyện: square timber pavilion with golden Dharma wheel (Pháp luân) on its roof (`pavilion: 0..1` collapses in 1904)
//   - Lầu Chuông (right pavilion) housing Đại Hồng Chung (1710) + separate 1815 bell highlight
//   - Nhà Bia (left pavilion) housing stone turtle & stele "Ngự kiến Thiên Mụ tự" (1715)
//   - Main sanctuary (Đại Hùng Bảo Điện) courtyard behind
//   - Light-blue Austin A95 Westminster car with plate DBA 599 (`showCar: 0..1` for EP11)
import * as THREE from "three";
import { cobbleHD, grassHD, roofHD, stoneHD } from "../engine/paint";
import { NOINK } from "../engine/ink";
import { Batch, at, box, boxC, flat, glow, lam, metal, quadUp, rng, rod } from "../kit";
import { clamp01, SetParams } from "../spec";
import type { SetCtx, SetDef, SetInstance } from "./types";

export const TM = {
  HILL_Y: 9,
  TOWER: [0, 9, -8] as const,
  PAVILION: [0, 9, -28] as const, // Đình Hương Nguyện (collapsed 1904)
  BELL: [18, 9, -28] as const, // Lầu Chuông (east/right side)
  STELE: [-18, 9, -28] as const, // Nhà Bia (west/left side)
  HALL: [0, 9, -62] as const, // Đại Hùng Bảo Điện
  CAR: [14, 9, -46] as const, // Austin A95 DBA 599 courtyard spot
} as const;

export type ThienMuParams = {
  /** 1 = Đình Hương Nguyện intact, 0 = collapsed after 1904 storm */
  readonly pavilion?: number;
  /** 0..1 light up the 7 octagonal tiers of Tháp Phước Duyên from base to top */
  readonly towerLit?: number;
  /** 0..1 show golden glow around Đại Hồng Chung (1710) */
  readonly bellGlow?: number;
  /** 0..1 highlight the 1815 bell separately (EP12) */
  readonly bell1815?: number;
  /** 0..1 highlight the 1715 stele + turtle */
  readonly steleGlow?: number;
  /** 0..1 show Austin A95 light-blue car DBA 599 (EP11) */
  readonly showCar?: number;
  /** 0..1 gentle lantern glow across the courtyard */
  readonly lanterns?: number;
  /** 0..1 storm rain for 1904 collapse (EP10) */
  readonly rain?: number;
};

const hipRoof = (w: number, d: number, h: number, y: number) => {
  const g = new THREE.CylinderGeometry(0.18, Math.SQRT2 / 2, 1, 4, 1);
  g.rotateY(Math.PI / 4);
  g.scale(w, h, d);
  g.translate(0, y + h / 2, 0);
  return g;
};

export const THIEN_MU: SetDef = {
  id: "thienMu",
  build: (ctx: SetCtx): SetInstance => {
    const G = new THREE.Group(), r = rng(1601);
    const grass = lam("grassHD", () => ({ map: grassHD() }));
    const brick = lam("tmBrick", () => ({ map: stoneHD("tmBrickHD", ["#c77a6a", "#bd6f60", "#d18778", "#b36556"], "#8f5247") }));
    const stone = lam("tmStone", () => ({ map: stoneHD("tmStoneHD", ["#d2c9ba", "#c7beaf", "#dbd2c3", "#bdb4a5"], "#9c9385") }));
    const cobble = lam("cobble", () => ({ map: cobbleHD() }));
    const roofR = lam("tmRoofR", () => ({ map: roofHD("#b04731") }));
    const roofG = lam("roofGold", () => ({ map: roofHD("#d9a62e") }));
    const darkWood = flat("#5e3628"), gold = metal("#f2be35", "tmGold"), bronze = metal("#8a6838", "tmBronze");
    const turtleM = flat("#73787d"), carBlue = metal("#96c5dc", "tmAustin");

    // River in front (+z)
    G.add(ctx.water(quadUp(-1600, 1600, 48, 1600, 0)));

    const env = new Batch();
    // Base bank + Đồi Hà Khê plateau (elevated at y = TM.HILL_Y)
    env.add(quadUp(-1800, 1800, -1800, 48, 4.0, 6), grass);
    env.add(box(-120, -2, -135, 120, TM.HILL_Y, 28, 6), grass);
    env.add(box(-46, TM.HILL_Y - 0.1, -88, 46, TM.HILL_Y + 0.15, 22, 4), cobble);
    // Stone quay + grand staircase climbing from river dock (z=46) to hilltop (z=18)
    env.add(box(-18, -2, 28, 18, 2.2, 49, 3), stone);
    for (let s = 0; s < 14; s++) {
      const z = 44 - s * 1.9, y = 2.2 + (s + 1) * ((TM.HILL_Y - 2.2) / 14);
      env.add(box(-8, 0, z - 1.9, 8, y, z, 2), stone);
    }
    // Riverside wall flanking the stairs
    for (const sx of [-1, 1]) {
      env.add(box(Math.min(sx * 9, sx * 52), TM.HILL_Y, 16, Math.max(sx * 9, sx * 52), TM.HILL_Y + 1.8, 18, 3), stone);
      env.add(box(Math.min(sx * 44, sx * 46), TM.HILL_Y, -90, Math.max(sx * 44, sx * 46), TM.HILL_Y + 2.4, 18, 3), stone);
    }
    // Pine / frangipani trees around Đồi Hà Khê
    for (let k = 0; k < 48; k++) {
      const x = (r() - 0.5) * 190, z = -110 + r() * 124;
      if (Math.abs(x) < 42 && z > -86 && z < 16) continue;
      env.add(rod([x, TM.HILL_Y, z], [x, TM.HILL_Y + 4.8, z], 0.28, 6), flat("#644632"));
      const foliage = new THREE.ConeGeometry(2.6 + r() * 1.2, 6.2 + r() * 2, 7);
      foliage.translate(x, TM.HILL_Y + 6.8 + r(), z);
      env.add(foliage, flat(r() < 0.5 ? "#3f6f44" : "#518551"));
    }
    // Main sanctuary courtyard wall + Đại Hùng Bảo Điện (hall behind, recessed upper drum supporting tier-2 roof)
    const [hx, hy, hz] = TM.HALL;
    env.add(boxC(hx, hy + 0.8, hz, 34, 1.6, 20, 3), stone);
    env.add(boxC(hx, hy + 5.2, hz, 28, 7.2, 14, 3), flat("#ead9b7"));
    env.add(hipRoof(34, 20, 5.4, hy + 8.6).translate(hx, 0, hz), roofR);
    env.add(boxC(hx, hy + 12.2, hz, 16, 2.8, 8.5), flat("#ead9b7"), undefined);
    env.add(hipRoof(24, 12, 3.6, hy + 13.0).translate(hx, 0, hz), roofR);
    // Tam Quan triple gate facing the tower at z = -42
    env.add(boxC(0, TM.HILL_Y + 4.2, -40, 22, 8.4, 3.2, 3), brick);
    env.add(hipRoof(24, 6.2, 2.8, TM.HILL_Y + 8.2).translate(0, 0, -40), roofR);
    // Doorways in Tam Quan
    for (const dx of [-6, 0, 6]) env.add(boxC(dx, TM.HILL_Y + 2.8, -38.3, 3.2, 5.0, 0.5), flat("#3c2620"));

    // ---- Lầu Chuông (right/east pavilion at TM.BELL) ----
    const [bx, by, bz] = TM.BELL;
    const bellM = at(bx, by, bz);
    env.add(boxC(0, 0.6, 0, 9.6, 1.2, 9.6, 2), stone, bellM);
    for (const cx of [-3.6, 3.6]) for (const cz of [-3.6, 3.6]) env.add(rod([cx, 1.2, cz], [cx, 6.8, cz], 0.34, 8), darkWood, bellM);
    env.add(boxC(0, 6.7, 0, 8.4, 0.5, 0.6), darkWood, bellM); // heavy timber bell suspension crossbeam
    env.add(rod([0, 4.4, 0], [0, 6.7, 0], 0.22, 6), metal("#3c2a24", "bellYoke"), bellM);
    env.add(hipRoof(12.2, 12.2, 3.2, 6.6), roofR, bellM);
    env.add(boxC(0, 8.9, 0, 5.2, 1.8, 5.2), darkWood, bellM);
    env.add(hipRoof(7.4, 7.4, 2.2, 9.4), roofR, bellM);
    // Đại Hồng Chung (1710): profile ordered bottom-to-top for outward normals!
    const dhcGeo = new THREE.LatheGeometry([
      new THREE.Vector2(1.26, 0.0), new THREE.Vector2(1.42, 0.0), new THREE.Vector2(1.25, 0.8),
      new THREE.Vector2(1.18, 2.1), new THREE.Vector2(0.95, 2.85), new THREE.Vector2(0.05, 3.1),
    ], 18);
    dhcGeo.translate(0, 1.5, 0);
    env.add(dhcGeo, bronze, bellM);

    // ---- Nhà Bia (left/west pavilion at TM.STELE) ----
    const [sx, sy, sz] = TM.STELE;
    const steleM = at(sx, sy, sz);
    env.add(boxC(0, 0.6, 0, 9.6, 1.2, 9.6, 2), stone, steleM);
    for (const cx of [-3.6, 3.6]) for (const cz of [-3.6, 3.6]) env.add(rod([cx, 1.2, cz], [cx, 6.8, cz], 0.34, 8), darkWood, steleM);
    env.add(hipRoof(12.2, 12.2, 3.2, 6.6), roofR, steleM);
    env.add(boxC(0, 8.9, 0, 5.2, 1.8, 5.2), darkWood, steleM);
    env.add(hipRoof(7.4, 7.4, 2.2, 9.4), roofR, steleM);
    // Stone turtle (rùa đá 2,24 m resting directly on plinth top y=1.2) + Stele (1715)
    env.add(boxC(0, 1.80, 0, 2.5, 1.2, 3.6), turtleM, steleM);
    env.add(new THREE.SphereGeometry(0.65, 8, 6).translate(0, 1.95, 2.1), turtleM, steleM);
    env.add(boxC(0, 4.4, 0, 2.2, 4.4, 0.55), stone, steleM);
    env.add(new THREE.CylinderGeometry(1.1, 1.1, 0.55, 12, 1, false, -Math.PI / 2, Math.PI).rotateX(Math.PI / 2).translate(0, 6.6, 0), stone, steleM);

    // Courtyard evening lamp posts grounding each lantern onto TM.HILL_Y plateau
    for (const [lx, lz] of [[-12, -16], [12, -16], [-12, -36], [12, -36], [-24, -20], [24, -20]] as const) {
      env.add(rod([lx, TM.HILL_Y, lz], [lx, TM.HILL_Y + 4.4, lz], 0.14, 6), metal("#3d414c", "tmPost"));
    }

    env.build(G);
    ctx.hills(G, { r: 980, color: "#689275", seed: 16 });

    // ---- Tháp Phước Duyên (7-story octagonal tower, flat side facing +z courtyard) ----
    const towerG = new THREE.Group();
    const [tx, ty, tz] = TM.TOWER;
    towerG.position.set(tx, ty, tz);
    const tierMeshes: THREE.Mesh[] = [];
    const tierHlMats: THREE.MeshBasicMaterial[] = [];
    const tb = new Batch();
    tb.add(new THREE.CylinderGeometry(6.8, 7.5, 1.4, 8).rotateY(Math.PI / 8).translate(0, 0.7, 0), stone);
    let cy = 1.4;
    for (let i = 0; i < 7; i++) {
      const rBot = 5.4 - i * 0.44, rTop = 5.2 - i * 0.44, h = 3.1 - i * 0.14;
      tb.add(new THREE.CylinderGeometry(rTop, rBot, h, 8).rotateY(Math.PI / 8).translate(0, cy + h / 2, 0), brick);
      // Curved green-gold octagonal eaves per tier
      tb.add(new THREE.CylinderGeometry(rTop * 0.85, rBot * 1.24, 0.65, 8).rotateY(Math.PI / 8).translate(0, cy + h + 0.15, 0), roofR);
      // Highlight ring for counting 1..7
      const hMat = new THREE.MeshBasicMaterial({ color: new THREE.Color("#f6c445").multiplyScalar(1.8), transparent: true, opacity: 0.9 });
      const hm = new THREE.Mesh(new THREE.CylinderGeometry(rBot * 1.15, rBot * 1.15, 0.36, 8).rotateY(Math.PI / 8), hMat);
      hm.position.y = cy + h * 0.5;
      hm.layers.set(NOINK);
      hm.visible = false;
      towerG.add(hm);
      tierMeshes.push(hm);
      tierHlMats.push(hMat);
      // Arched doorway on river-facing (+z) side of tier 1
      if (i === 0) tb.add(boxC(0, cy + 1.1, rBot * 0.94, 1.6, 2.2, 0.4), flat("#3c2620"));
      cy += h + 0.25;
    }
    // Gilded stupa finial
    tb.add(new THREE.ConeGeometry(1.1, 3.6, 8).translate(0, cy + 1.8, 0), gold);
    tb.add(new THREE.SphereGeometry(0.65, 8, 6).translate(0, cy + 3.8, 0), gold);
    tb.build(towerG);
    G.add(towerG);

    // ---- Đình Hương Nguyện (collapsed in 1904 storm) with golden Dharma wheel (Pháp luân) ----
    const pavG = new THREE.Group(), pb = new Batch();
    pb.add(boxC(0, 0.5, 0, 8.8, 1.0, 8.8, 2), stone);
    for (const cx of [-3.3, 3.3]) for (const cz of [-3.3, 3.3]) pb.add(rod([cx, 1.0, cz], [cx, 5.8, cz], 0.3, 8), flat("#a3352b"));
    pb.add(hipRoof(11.4, 11.4, 3.0, 5.6), roofG);
    // Iconic golden Pháp luân (Dharma wheel) atop roof!
    const wheel = new THREE.TorusGeometry(1.35, 0.2, 8, 16);
    wheel.translate(0, 9.9, 0);
    pb.add(wheel, gold);
    for (let s = 0; s < 4; s++) {
      const a = (s * Math.PI) / 4;
      pb.add(rod([Math.cos(a) * -1.35, 9.9 + Math.sin(a) * -1.35, 0], [Math.cos(a) * 1.35, 9.9 + Math.sin(a) * 1.35, 0], 0.1, 5), gold);
    }
    pb.build(pavG);
    pavG.position.set(TM.PAVILION[0], TM.PAVILION[1], TM.PAVILION[2]);
    G.add(pavG);

    // ---- Glowing indicator rings for bell (1710), 1815 bell, stele (1715) ----
    const makeRing = (x: number, y: number, z: number, color: string, rad = 3.2) => {
      const m = new THREE.Mesh(
        new THREE.TorusGeometry(rad, 0.26, 8, 24).rotateX(Math.PI / 2),
        new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(1.8), transparent: true, opacity: 0.9 }),
      );
      m.position.set(x, y, z);
      m.layers.set(NOINK);
      m.visible = false;
      G.add(m);
      return m;
    };
    const bellRing = makeRing(bx, by + 2.5, bz, "#f6c445", 3.6);
    const bell1815Ring = makeRing(bx, by + 4.8, bz, "#29d4c5", 4.4);
    const steleRing = makeRing(sx, sy + 2.8, sz, "#e0533f", 3.6);

    // ---- Austin A95 Westminster light blue car (DBA 599) for EP11 ----
    const carG = new THREE.Group(), cb = new Batch();
    cb.add(boxC(0, 0.95, 0, 5.2, 1.05, 2.2), carBlue);
    cb.add(boxC(-0.2, 1.85, 0, 2.9, 0.85, 1.95), flat("#d8eef7"));
    cb.add(boxC(0, 1.0, 0, 5.3, 0.24, 2.26), metal("#eef3f7", "tmChrome"));
    for (const wx of [-1.55, 1.55]) for (const wz of [-1.1, 1.1]) {
      const wg = new THREE.CylinderGeometry(0.48, 0.48, 0.28, 12);
      wg.rotateX(Math.PI / 2);
      wg.translate(wx, 0.48, wz);
      cb.add(wg, flat("#23252a"));
    }
    // Front/back plate blocks
    cb.add(boxC(2.64, 0.78, 0, 0.1, 0.28, 0.9), flat("#1d1b22"));
    cb.build(carG);
    carG.position.set(TM.CAR[0], TM.CAR[1], TM.CAR[2]);
    carG.rotation.y = -0.6;
    carG.visible = false;
    G.add(carG);

    // Courtyard evening lanterns
    const lanG = new THREE.Group(), lg = new Batch();
    for (const [lx, lz] of [[-12, -16], [12, -16], [-12, -36], [12, -36], [-24, -20], [24, -20]] as const) {
      lg.add(new THREE.SphereGeometry(0.42, 8, 6).translate(lx, TM.HILL_Y + 4.4, lz), glow("#ffcb6e", 3.2));
    }
    lg.build(lanG, { cast: false, receive: false });
    G.add(lanG);

    // Storm rain streaks for 1904 collapse (EP10)
    const rainG = new THREE.Group();
    const dropGeo = new THREE.BoxGeometry(0.14, 4.4, 0.14);
    const dropMat = new THREE.MeshBasicMaterial({ color: "#dcecff", transparent: true, opacity: 0.5 });
    const drops = Array.from({ length: 70 }, (_, i) => {
      const m = new THREE.Mesh(dropGeo, dropMat);
      m.position.set(-60 + ((i * 23) % 120), (i * 13) % 52, -70 + ((i * 31) % 110));
      m.rotation.z = 0.24;
      m.layers.set(NOINK);
      rainG.add(m);
      return { m, x0: m.position.x, y0: m.position.y, z0: m.position.z, spd: 32 + (i % 4) * 6 };
    });
    rainG.visible = false;
    G.add(rainG);

    return {
      group: G,
      fogScale: 3.4,
      update: (t: number, p: SetParams, _cam, light) => {
        const q = p as ThienMuParams;
        const pk = clamp01(q.pavilion ?? 1);
        pavG.visible = pk > 0.04;
        pavG.scale.set(1, Math.max(0.05, pk), 1);
        pavG.rotation.z = (1 - pk) * 0.42;

        const tl = clamp01(q.towerLit ?? 0);
        tierMeshes.forEach((m, i) => {
          m.visible = tl > 0.02 && i < Math.ceil(tl * 7);
          tierHlMats[i].opacity = 0.72 + 0.2 * Math.sin(t * 5 - i);
        });

        bellRing.visible = (q.bellGlow ?? 0) > 0.05;
        bellRing.scale.setScalar(1 + 0.08 * Math.sin(t * 6));
        bell1815Ring.visible = (q.bell1815 ?? 0) > 0.05;
        bell1815Ring.scale.setScalar(1 + 0.08 * Math.sin(t * 4));
        steleRing.visible = (q.steleGlow ?? 0) > 0.05;
        steleRing.scale.setScalar(1 + 0.08 * Math.sin(t * 6));

        carG.visible = (q.showCar ?? 0) > 0.05;
        lanG.visible = (q.lanterns ?? (light === "night" || light === "golden" ? 1 : 0)) > 0.2;

        const rn = clamp01(q.rain ?? 0);
        rainG.visible = rn > 0.05;
        if (rainG.visible) {
          for (const d of drops) {
            d.m.position.y = 54 - (((54 - d.y0) + d.spd * t) % 54);
            d.m.position.x = d.x0 - ((d.spd * 0.24 * t) % 24);
          }
        }
      },
    };
  },
};
