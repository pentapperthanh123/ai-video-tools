// EP03 only. Wraps the shared TRUONG_TIEN set (read-only) to show:
//   - 1900 layout (inside walkways) vs 1937-1939 overhaul (outside walkways sliding out + 10 balconies)
//   - bright highlight strips comparing roadway width (4.5m -> 5.6m) and outside walkways (1.95m)
//   - 1995 cut (balconies hidden) and 2017 half-hexagon restoration highlight
import * as THREE from "three";
import { NOINK } from "../../three/engine/ink";
import { TRUONG_TIEN, TT, ttX } from "../../three/sets/truongTien";
import type { SetCtx, SetDef, SetInstance } from "../../three/sets/types";
import { clamp01, SetParams } from "../../three/spec";

export const SET_ID = "ep03Bridge";

export type Ep03BridgeParams = {
  /** 0 = 1900 inside, 1 = 1939 outside */
  readonly walkOut?: number;
  /** 0..1 highlight roadway */
  readonly roadHl?: number;
  /** 0..1 highlight outside walkways */
  readonly walkHl?: number;
  /** 0..1 highlight the 10 balconies (5 piers x 2 sides) */
  readonly balHl?: number;
  /** show 10 half-hex balconies (true in 1939 & 2017, false in 1900 & 1995) */
  readonly balconies?: boolean;
};

export const EP03_BRIDGE: SetDef = {
  id: SET_ID,
  build: (ctx: SetCtx): SetInstance => {
    const base = TRUONG_TIEN.build(ctx);
    const G = base.group;

    const makeStrip = (color: string, z0: number, z1: number, y: number) => {
      const mat = new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(1.6), transparent: true, opacity: 0.9 });
      const m = new THREE.Mesh(new THREE.BoxGeometry(-2 * TT.X0, 0.1, Math.abs(z1 - z0)), mat);
      m.position.set(0, y, (z0 + z1) / 2);
      m.layers.set(NOINK);
      m.visible = false;
      G.add(m);
      return { m, mat };
    };

    const roadStrip = makeStrip("#46b5ff", -TT.TZ + 0.56, TT.TZ - 0.56, TT.DECK + 0.34);
    const walkStrips = [-1, 1].map((s) => makeStrip("#f6c445", s * TT.WALK0, s * TT.WALK1, TT.DECK + 0.36));

    // 10 glowing half-hexagon rings over piers 1..5 (both sides)
    const balMat = new THREE.MeshBasicMaterial({ color: new THREE.Color("#f6c445").multiplyScalar(1.75), transparent: true, opacity: 0.92 });
    const balRings: THREE.Mesh[] = [];
    for (let i = 1; i < TT.N; i++) {
      for (const s of [-1, 1]) {
        const g = new THREE.CylinderGeometry(1.94, 1.94, 0.08, 6, 1, false, 0, Math.PI);
        g.rotateY(s > 0 ? -Math.PI / 2 : Math.PI / 2);
        const m = new THREE.Mesh(g, balMat);
        m.position.set(ttX(i), TT.DECK + 0.27, s * TT.WALK1);
        m.layers.set(NOINK);
        m.visible = false;
        G.add(m);
        balRings.push(m);
      }
    }

    return {
      group: G,
      fogScale: base.fogScale,
      update: (t: number, p: SetParams, cam, light) => {
        const q = p as Ep03BridgeParams;
        const walkOut = q.walkOut ?? 1;
        const walk = walkOut < 0.5 ? "inside" : "outside";
        base.update?.(t, { ...p, walk, kerb: true, balconies: q.balconies ?? walkOut >= 0.5 }, cam, light);

        const rh = clamp01(q.roadHl ?? 0);
        roadStrip.m.visible = rh > 0.02;
        roadStrip.mat.opacity = 0.85 * rh;

        const wh = clamp01(q.walkHl ?? 0);
        for (const ws of walkStrips) {
          ws.m.visible = wh > 0.02;
          ws.mat.opacity = 0.9 * wh;
        }

        const bh = clamp01(q.balHl ?? 0);
        balRings.forEach((m, idx) => {
          m.visible = bh > 0.02 && idx < Math.ceil(bh * balRings.length);
          const pulse = 1 + 0.06 * Math.sin(t * 6 + idx);
          m.scale.set(pulse, 1, pulse);
        });
      },
    };
  },
};
