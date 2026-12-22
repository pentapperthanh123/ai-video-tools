// Placeholder set used by stub modules until the real landmark is modelled: a river between two grassy banks.
import * as THREE from "three";
import { grassHD } from "../engine/paint";
import { Batch, lam, quadUp } from "../kit";
import type { SetCtx, SetInstance } from "./types";

export const placeholderSet = (ctx: SetCtx): SetInstance => {
  const G = new THREE.Group(), b = new Batch(), grass = lam("grassHD", () => ({ map: grassHD() }));
  G.add(ctx.water(quadUp(-120, 120, -1600, 1600, 0)));
  b.add(quadUp(-1800, -120, -1600, 1600, 4, 6), grass).add(quadUp(120, 1800, -1600, 1600, 4, 6), grass);
  b.build(G);
  ctx.hills(G, { r: 950 });
  return { group: G, fogScale: 3 };
};
