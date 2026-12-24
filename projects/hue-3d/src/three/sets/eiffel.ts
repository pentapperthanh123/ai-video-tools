// Paris 1897 tender / bidding office for BONUS episode ("Có chắc cầu Trường Tiền do hãng Eiffel xây từ đầu?").
// Features warm oak desk with 5 tender dossier folders (winning Schneider-Letellier highlighted),
// drafting easel with bridge blueprint, warm brass desk lamp, and stylized Eiffel-ironwork silhouette behind the tall window.
import * as THREE from "three";
import { NOINK } from "../engine/ink";
import { Batch, box, boxC, flat, glow, metal, rod } from "../kit";
import { clamp01, SetParams } from "../spec";
import type { SetCtx, SetDef, SetInstance } from "./types";

export type EiffelParams = {
  /** 0..1 highlight the winning tender folder among the 5 dossiers */
  readonly winnerHl?: number;
  /** 0..1 highlight the rejected Levallois-Perret (Eiffel) folder */
  readonly loserHl?: number;
};

export const EIFFEL: SetDef = {
  id: "eiffel",
  build: (_ctx: SetCtx): SetInstance => {
    const G = new THREE.Group();
    const oak = flat("#6e472a"), oakD = flat("#4d301b"), wallM = flat("#efe4cc"), trim = flat("#9c835e");
    const iron = metal("#4d5661", "efIron"), brass = metal("#d9a942", "efBrass");
    const paper = flat("#fff8e8"), winCol = flat("#2f8a4f"), loseCol = flat("#c74636");

    const b = new Batch(), lg = new Batch();
    // Floor & rear wall split around tall open studio window bay so Paris Eiffel silhouette is clearly visible outside!
    b.add(box(-42, -0.5, -34, 42, 0, 34), oakD);
    b.add(box(-42, 0, -34, -9, 26, -32), wallM); // left wall pier
    b.add(box(9, 0, -34, 42, 26, -32), wallM); // right wall pier
    b.add(box(-9, 0, -34, 9, 3.5, -32), wallM); // sill wall below window
    b.add(box(-9, 21.5, -34, 9, 26, -32), wallM); // lintel above window
    b.add(box(-42, 0, -34, -40, 26, 34), wallM);
    b.add(box(40, 0, -34, 42, 26, 34), wallM);
    // Window mullions around opening (pane sits in sky background)
    b.add(boxC(0, 12.5, -32.2, 0.45, 18.0, 0.5), trim);
    b.add(boxC(0, 12.5, -32.2, 18.0, 0.45, 0.5), trim);
    // Distant sky backdrop + Eiffel steel tower standing clearly outside window opening at z = -40
    b.add(boxC(0, 13, -52, 46, 34, 0.6), flat("#8db9e0"));
    for (const s of [-1, 1]) {
      b.add(rod([s * 4.5, 0, -40], [s * 0.5, 21.5, -40], 0.35, 6), iron);
    }
    b.add(boxC(0, 9.2, -40, 6.2, 0.65, 0.5), iron);
    b.add(boxC(0, 14.5, -40, 3.6, 0.55, 0.5), iron);

    // Grand oak committee table (holds 5 bidding folders)
    b.add(boxC(0, 4.2, -2, 24, 0.8, 10), oak);
    for (const lx of [-10, 10]) for (const lz of [-5.8, 1.8]) b.add(boxC(lx, 2.0, lz, 0.9, 4.0, 0.9), oakD);

    // Drafting board / blueprint stand on the right (with full 3-leg easel tripod + anchored shelf lines)
    b.add(boxC(14.5, 7.6, -12, 9.5, 6.8, 0.4), trim);
    b.add(boxC(14.5, 7.6, -11.75, 8.6, 5.9, 0.25), flat("#1f4e8c"));
    b.add(boxC(14.5, 6.8, -11.6, 7.0, 0.2, 0.14), paper);
    for (const x of [11.8, 13.6, 15.4, 17.2]) b.add(boxC(x, 7.6, -11.6, 0.14, 1.6, 0.14), paper);
    b.add(rod([10.6, 0, -12.4], [11.6, 4.8, -12], 0.22, 6), oakD);
    b.add(rod([18.4, 0, -12.4], [17.4, 4.8, -12], 0.22, 6), oakD);
    b.add(rod([14.5, 0, -15.6], [14.5, 7.6, -12.2], 0.22, 6), oakD);

    // Brass hanging lamp above table (open-bottom cone shade + DoubleSide so glowing bulb shines underneath)
    b.add(rod([0, 13.6, -2], [0, 26, -2], 0.18, 6), brass);
    const shadeM = new THREE.MeshLambertMaterial({ color: "#d9a942", side: THREE.DoubleSide });
    b.add(new THREE.ConeGeometry(2.6, 1.4, 12, 1, true).translate(0, 13.0, -2), shadeM);
    lg.add(new THREE.SphereGeometry(0.9, 8, 6).translate(0, 12.1, -2), glow("#ffe6a0", 3.2));

    // 5 bidding dossier folders resting flush on oak table top (y = 4.60, half-height = 0.21 -> y = 4.81)
    const folders: THREE.Mesh[] = [];
    const folderGeo = new THREE.BoxGeometry(3.4, 0.42, 4.6);
    const cols = [winCol, flat("#e8dec6"), loseCol, flat("#e8dec6"), flat("#e8dec6")];
    for (let i = 0; i < 5; i++) {
      const m = new THREE.Mesh(folderGeo, cols[i]);
      m.position.set(-8 + i * 4.0, 4.81, -2);
      m.castShadow = true;
      G.add(m);
      folders.push(m);
    }

    b.build(G);
    const lightG = new THREE.Group();
    lg.build(lightG, { cast: false, receive: false });
    G.add(lightG);

    // Glowing highlight rings over winning folder (index 0) and Levallois-Perret folder (index 2)
    const makeFrame = (x: number, color: string) => {
      const m = new THREE.Mesh(
        new THREE.BoxGeometry(4.0, 0.65, 5.2),
        new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(1.7), transparent: true, opacity: 0.72 }),
      );
      m.position.set(x, 5.05, -2);
      m.layers.set(NOINK);
      m.visible = false;
      G.add(m);
      return m;
    };
    const winRing = makeFrame(-8, "#52df7e");
    const loseRing = makeFrame(0, "#ff6854");

    return {
      group: G,
      fogScale: 3.0,
      update: (t: number, p: SetParams) => {
        const q = p as EiffelParams;
        const w = clamp01(q.winnerHl ?? 0);
        winRing.visible = w > 0.05;
        winRing.position.y = 5.05 + 0.12 * Math.sin(t * 6);
        folders[0].position.y = 4.81 + w * 0.65;

        const l = clamp01(q.loserHl ?? 0);
        loseRing.visible = l > 0.05;
        loseRing.position.y = 5.05 + 0.12 * Math.sin(t * 6 + 1);
        folders[2].position.y = 4.81 + l * 0.65;
      },
    };
  },
};
