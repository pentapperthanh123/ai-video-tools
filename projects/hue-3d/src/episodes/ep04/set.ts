// EP04 only. Wraps the shared TRUONG_TIEN set (read-only).
// Strictly respects data/era_rules.json#collapse_north_bank: only spans 3..6 (+x side, north bank / tả ngạn) collapse or highlight.
import * as THREE from "three";
import { NOINK } from "../../three/engine/ink";
import { TRUONG_TIEN, TT, ttMid, ttX } from "../../three/sets/truongTien";
import type { SetCtx, SetDef, SetInstance } from "../../three/sets/types";
import { clamp01, SetParams } from "../../three/spec";

export const SET_ID = "ep04Bridge";

export type Ep04BridgeParams = {
  /** 0..1 highlight the 4 north-bank spans (spans 3, 4, 5, 6) */
  readonly northBand?: number;
  /** 0..1 highlight illustrative pier marker (pier 3 = x = 0, mid-bridge) */
  readonly pierRing?: number;
  /** collapse progress for selected north-bank spans (never south bank 1..2!) */
  readonly collapse?: { readonly spans: readonly number[]; readonly k: number };
  /** "vn" = today's national flag on Kỳ Đài. Default none: the 1904, 1946 and 1968 scenes must not show it. */
  readonly flag?: "vn" | "none";
  /** 0..1 rain streak visibility for the 1904 storm */
  readonly rain?: number;
};

export const EP04_BRIDGE: SetDef = {
  id: SET_ID,
  build: (ctx: SetCtx): SetInstance => {
    const base = TRUONG_TIEN.build(ctx);
    const G = base.group;

    // Tight red/amber band hugging the 4 north-bank spans (spans 3..6) so sky, river & Mèo Mệ stay un-tinted
    const bandMat = new THREE.MeshBasicMaterial({ color: new THREE.Color("#e0533f").multiplyScalar(1.2), transparent: true, opacity: 0.22, depthWrite: false });
    const band = new THREE.Mesh(new THREE.BoxGeometry(4 * TT.SPAN - 2, 7.6, 8.6), bandMat);
    band.position.set(ttX(2) + 2 * TT.SPAN, TT.DECK + 3.0, 0);
    band.layers.set(NOINK);
    band.visible = false;
    G.add(band);

    // Subtle illustrative ring around pier 3 (x = ttX(3) = 0)
    const ringMat = new THREE.MeshBasicMaterial({ color: new THREE.Color("#f6c445").multiplyScalar(1.8), transparent: true, opacity: 0.9 });
    const pierRing = new THREE.Mesh(new THREE.TorusGeometry(6.8, 0.38, 8, 28).rotateX(Math.PI / 2), ringMat);
    pierRing.position.set(ttX(3), 1.2, 0);
    pierRing.layers.set(NOINK);
    pierRing.visible = false;
    G.add(pierRing);

    // Stylized diagonal rain sheets for the 1904 Giáp Thìn storm
    const rainG = new THREE.Group();
    const dropGeo = new THREE.BoxGeometry(0.14, 4.8, 0.14);
    const dropMat = new THREE.MeshBasicMaterial({ color: "#dcecff", transparent: true, opacity: 0.52 });
    const drops: Array<{ m: THREE.Mesh; x0: number; y0: number; z0: number; spd: number }> = [];
    for (let i = 0; i < 90; i++) {
      const m = new THREE.Mesh(dropGeo, dropMat);
      const x0 = -160 + ((i * 37) % 340);
      const y0 = (i * 19) % 58;
      const z0 = -80 + ((i * 53) % 160);
      m.position.set(x0, y0, z0);
      m.rotation.z = 0.24;
      m.layers.set(NOINK);
      rainG.add(m);
      drops.push({ m, x0, y0, z0, spd: 32 + (i % 5) * 6 });
    }
    rainG.visible = false;
    G.add(rainG);

    // Span midpoints for reference
    void ttMid;

    return {
      group: G,
      fogScale: base.fogScale,
      update: (t: number, p: SetParams, cam, light) => {
        const q = p as Ep04BridgeParams;
        const safeCollapse = q.collapse
          ? { spans: q.collapse.spans.filter((s) => s >= 3 && s <= 6), k: q.collapse.k }
          : undefined;
        base.update?.(t, { ...p, collapse: safeCollapse, flag: q.flag ?? "none" }, cam, light);

        const nb = clamp01(q.northBand ?? 0);
        band.visible = nb > 0.02;
        bandMat.opacity = nb * (0.18 + 0.05 * Math.sin(t * 5));

        const pr = clamp01(q.pierRing ?? 0);
        pierRing.visible = pr > 0.02;
        const s = 1 + 0.1 * Math.sin(t * 7);
        pierRing.scale.set(s * 0.8, 1, s * 1.15);

        const rn = clamp01(q.rain ?? 0);
        rainG.visible = rn > 0.02;
        if (rainG.visible) {
          dropMat.opacity = 0.5 * rn;
          for (const d of drops) {
            const prog = ((60 - d.y0) + d.spd * t) % 60;
            d.m.position.set(d.x0 - 0.24 * prog, 60 - prog, d.z0);
          }
        }
      },
    };
  },
};
