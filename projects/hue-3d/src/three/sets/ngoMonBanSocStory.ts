// EP14 (Lễ Ban Sóc tại Ngọ Môn): pure functions animating 5-lane royal march, elephants/horses, 1840 calendar handoff,
// 1889 guard disorder (no beating depicted), modern recreation, and Khâm Thiên Giám writing brush / blank page turn.
import * as THREE from "three";
import { Folk3DInstance, type FolkPose } from "../folk3d";
import { Batch, boxC, figure, flat, glow, rod } from "../kit";
import { clamp01, lerp, smoother, type V3 } from "../spec";

export type NgoMonBanSocStoryParams = {
  /** Royal court formation standing neatly before Ngọ Môn (c1 / c4) */
  readonly formation?: boolean;
  /** 0..1: Golden palanquin + 4 bearers advancing down central Ngự Đạo */
  readonly kingPalanquin?: number;
  /** 0..1: Civil/military mandarins through side Giáp Môn + guards, elephants & horses through outer Dịch Môn */
  readonly fiveLanes?: number;
  /** 0..1: Calendar stacks handed from Bàn Vàng -> mandarins -> townsfolk */
  readonly handoff?: number;
  /** 0..1: Larger 1840 crowd gathering on South plaza receiving calendars */
  readonly crowd1840?: number;
  /** 0..1: 1889 soldiers cutting across ranks causing mandarin panic (never depicts corporal punishment) */
  readonly chaos1889?: number;
  /** 0..1: Modern 2026 recreation attendants & tourists taking photos with calendars */
  readonly modern2026?: number;
  /** 0..1: Writing brush stroke progress on Khâm Thiên Giám desk */
  readonly brushWrite?: number;
};

const TAU = Math.PI * 2;

const makeBrush = (): THREE.Group => {
  const g = new THREE.Group();
  const b = new Batch();
  b.add(rod([0, 0.04, 0], [0, 0.58, 0], 0.022, 8), figure("#5a3220"));
  b.add(new THREE.ConeGeometry(0.032, 0.12, 10).rotateX(Math.PI).translate(0, 0.02, 0), figure("#1b1a20"));
  b.build(g);
  return g;
};

const makeSpearSoldier = (seed: number): { group: THREE.Group; walk: (t: number, p: V3, yaw: number, moving: boolean, alert?: boolean) => void } => {
  const f = new Folk3DInstance(100 + (seed % 4));
  const spear = new THREE.Group();
  const sb = new Batch();
  sb.add(rod([0, 0, 0], [0, 2.05, 0], 0.026, 8), flat("#5a3622"));
  sb.add(new THREE.ConeGeometry(0.055, 0.24, 6).translate(0, 2.15, 0), flat("#c8cfd8"));
  sb.build(spear);
  spear.position.set(0.28, 0, 0.18);
  f.group.add(spear);
  return {
    group: f.group,
    walk: (t, p, yaw, moving, alert = false) => {
      f.group.visible = true;
      f.group.position.set(p[0], p[1], p[2]);
      f.group.rotation.set(0, yaw, 0);
      f.group.scale.setScalar(1.0);
      f.pose({ t, mode: "stand", expr: alert ? "stern" : "neutral", walking: moving });
    },
  };
};

const makeInkLines = (): THREE.Group => {
  const g = new THREE.Group();
  const b = new Batch();
  for (let row = 0; row < 5; row++) {
    for (let seg = 0; seg < 4; seg++) {
      b.add(boxC(-0.34 + row * 0.17, 1.132, -0.76 + seg * 0.16, 0.055, 0.014, 0.12), flat("#141118"));
    }
  }
  b.build(g);
  return g;
};

type StoryRefs = {
  readonly kieu: THREE.Object3D | null;
  readonly voiL: THREE.Object3D | null;
  readonly voiR: THREE.Object3D | null;
  readonly nguaL: THREE.Object3D | null;
  readonly nguaR: THREE.Object3D | null;
  readonly lichHand: THREE.Object3D | null;
};

export const buildNgoMonBanSocStory = (ceremonyRoot: THREE.Group, deskRoot: THREE.Group, refs: StoryRefs) => {
  const actorRoot = new THREE.Group();
  ceremonyRoot.add(actorRoot);

  // Studio Folk3D characters strictly typed by outfit role:
  // Civil mandarins (113 blue, 125 green, 126 violet), Military mandarins (111 crimson, 127 coral)
  const civilIds = [113, 125, 126, 113, 125, 113];
  const milIds = [111, 127, 111, 127, 111, 127];
  const civils = civilIds.map((v) => new Folk3DInstance(v));
  const mils = milIds.map((v) => new Folk3DInstance(v));
  const bearers = [0, 1, 2, 3].map((i) => makeSpearSoldier(i));
  const soldiers = [0, 1, 2, 3, 4, 5].map((i) => makeSpearSoldier(10 + i));
  const folkIds = [117, 118, 0, 1, 2, 3, 4, 5, 119, 120];
  const folk = folkIds.map((v) => new Folk3DInstance(v));

  for (const a of [...civils, ...mils, ...folk]) actorRoot.add(a.group);
  for (const s of [...bearers, ...soldiers]) actorRoot.add(s.group);

  // Carried calendar stack glow/box for handoff beats
  const carriedStack = new THREE.Group();
  const csb = new Batch();
  csb.add(boxC(0, 0, 0, 0.34, 0.18, 0.26), figure("#f2cb58"));
  csb.add(boxC(0, 0.10, 0, 0.34, 0.04, 0.12), figure("#b8352c"));
  csb.build(carriedStack);
  carriedStack.visible = false;
  actorRoot.add(carriedStack);

  // Desk calligraphy brush & written ink strips
  const brush = makeBrush();
  const inkLines = makeInkLines();
  brush.visible = false;
  inkLines.visible = false;
  deskRoot.add(brush, inkLines);

  // Five-lane luminous lane ribbons in ceremony courtyard
  const laneGlows: THREE.Mesh[] = [];
  for (const [lz, w, col] of [
    [0, 3.6, "#ffda55"],
    [-7.0, 2.4, "#58a6ff"],
    [7.0, 2.4, "#ff7654"],
    [-24.5, 2.6, "#7ce38b"],
    [24.5, 2.6, "#7ce38b"],
  ] as const) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(22, 0.06, w), glow(col, 1.35));
    m.position.set(lz === -24.5 || lz === 24.5 ? -13.0 : -8.0, 0.04, lz);
    m.visible = false;
    actorRoot.add(m);
    laneGlows.push(m);
  }

  const placeFolk = (inst: Folk3DInstance, p: V3, yaw: number, pose: FolkPose) => {
    inst.group.visible = true;
    inst.group.position.set(p[0], p[1], p[2]);
    inst.group.rotation.set(0, yaw, 0);
    inst.group.scale.setScalar(1.0);
    inst.pose(pose);
  };

  return {
    setLanesVisible: (lit: boolean) => {
      for (const m of laneGlows) m.visible = lit;
    },
    update: (t: number, q: NgoMonBanSocStoryParams) => {
      for (const a of [...civils, ...mils, ...folk]) a.group.visible = false;
      for (const s of [...bearers, ...soldiers]) s.group.visible = false;
      carriedStack.visible = false;
      if (refs.lichHand) refs.lichHand.visible = false;
      if (refs.kieu) refs.kieu.visible = false;
      if (refs.voiL) refs.voiL.visible = false;
      if (refs.voiR) refs.voiR.visible = false;
      if (refs.nguaL) refs.nguaL.visible = false;
      if (refs.nguaR) refs.nguaR.visible = false;

      // 1. Court formation standing neatly before Ngọ Môn (civil -Z left facing South, military +Z right)
      if (q.formation) {
        for (let i = 0; i < 4; i++) {
          placeFolk(civils[i], [-13.5 - (i % 2) * 2.2, 0, -4.5 - Math.floor(i / 2) * 2.2], Math.PI * 0.5, {
            t, mode: "stand", expr: "neutral", walking: false,
          });
          placeFolk(mils[i], [-13.5 - (i % 2) * 2.2, 0, 4.5 + Math.floor(i / 2) * 2.2], -Math.PI * 0.5, {
            t, mode: "stand", expr: "stern", walking: false,
          });
        }
      }

      // 2. King palanquin emerging through central Ngự Đạo (z = 0)
      if (q.kingPalanquin !== undefined) {
        const u = smoother(clamp01(q.kingPalanquin));
        const px = lerp(5.0, -24.5, u);
        if (refs.kieu) {
          refs.kieu.visible = true;
          refs.kieu.position.set(px, 0.06 * Math.abs(Math.sin(t * 7.0)), 0);
        }
        const bOffsets: readonly V3[] = [[-2.3, 0, -0.82], [-2.3, 0, 0.82], [2.3, 0, -0.82], [2.3, 0, 0.82]];
        bearers.forEach((b, i) => {
          b.walk(t, [px + bOffsets[i][0], 0.15, bOffsets[i][2]], -Math.PI * 0.5, u > 0.01 && u < 0.99);
        });
      }

      // 3. Side Giáp Môn (civil & military mandarins) + Outer Dịch Môn (guards, elephants, horses)
      if (q.fiveLanes !== undefined) {
        const u = smoother(clamp01(q.fiveLanes));
        const mx = lerp(4.0, -17.0, u);
        placeFolk(civils[0], [mx, 0, -7.0], -Math.PI * 0.5, { t, mode: "stand", expr: "neutral", walking: true });
        placeFolk(civils[1], [mx + 2.2, 0, -7.0], -Math.PI * 0.5, { t, mode: "stand", expr: "neutral", walking: true });
        placeFolk(mils[0], [mx, 0, 7.0], -Math.PI * 0.5, { t, mode: "stand", expr: "stern", walking: true });
        placeFolk(mils[1], [mx + 2.2, 0, 7.0], -Math.PI * 0.5, { t, mode: "stand", expr: "stern", walking: true });

        // Guards + ceremonial elephants & horses emerging from outer Tả/Hữu Dịch Môn
        const wx = lerp(-10.5, -24.0, u);
        const step = 0.08 * Math.abs(Math.sin(t * 6.0));
        if (refs.voiL) {
          refs.voiL.visible = true;
          refs.voiL.position.set(wx, step, -18.5 + u * 2.5);
          refs.voiL.rotation.y = 0.22;
        }
        if (refs.voiR) {
          refs.voiR.visible = true;
          refs.voiR.position.set(wx, step, 18.5 - u * 2.5);
          refs.voiR.rotation.y = -0.22;
        }
        if (refs.nguaL) {
          refs.nguaL.visible = true;
          refs.nguaL.position.set(wx - 3.6, step * 1.1, -15.5 + u * 2.0);
          refs.nguaL.rotation.y = 0.18;
        }
        if (refs.nguaR) {
          refs.nguaR.visible = true;
          refs.nguaR.position.set(wx - 3.6, step * 1.1, 15.5 - u * 2.0);
          refs.nguaR.rotation.y = -0.18;
        }
        soldiers[0].walk(t, [wx + 3.2, 0, -20.5 + u * 2.5], -Math.PI * 0.45, true);
        soldiers[1].walk(t, [wx + 3.2, 0, 20.5 - u * 2.5], -Math.PI * 0.55, true);
      }

      // 4. Mandarins picking calendar chests from Bàn Vàng & handing to townsfolk
      if (q.handoff !== undefined) {
        const u = smoother(clamp01(q.handoff));
        const mx = lerp(-16.0, -19.2, u);
        placeFolk(civils[0], [mx, 0, -1.6], -Math.PI * 0.5, {
          t, mode: u > 0.45 ? "holdR" : "stand", expr: "grin", walking: u < 0.45,
        });
        placeFolk(mils[0], [mx, 0, 1.6], -Math.PI * 0.5, {
          t, mode: u > 0.45 ? "holdL" : "stand", expr: "neutral", walking: u < 0.45,
        });
        // Townsfolk stepping up on center bridge receiving calendars
        placeFolk(folk[0], [-21.4, 0.98, -1.6], Math.PI * 0.5, { t, mode: u > 0.5 ? "holdL" : "stand", expr: "relief", walking: false });
        placeFolk(folk[1], [-21.4, 0.98, 1.6], Math.PI * 0.5, { t, mode: u > 0.5 ? "holdR" : "stand", expr: "grin", walking: false });
        placeFolk(folk[2], [-23.4, 0.98, -0.4], Math.PI * 0.5, { t, mode: "cheer", expr: "laugh", walking: false });
        carriedStack.visible = true;
        carriedStack.position.set(lerp(-15.5, mx - 0.35, u), lerp(1.05, 0.90, u), -1.6);
        if (refs.lichHand) {
          refs.lichHand.visible = true;
          refs.lichHand.position.set(lerp(-15.5, mx - 0.35, u), lerp(1.05, 0.88, u), 1.6);
        }
      }

      // 5. 1840 expansion crowd gathering across South Ngọ Môn square
      if (q.crowd1840 !== undefined) {
        const u = smoother(clamp01(q.crowd1840));
        for (let i = 0; i < 8; i++) {
          const z = -9.5 + i * 2.7;
          const x = lerp(-46.0 - (i % 3) * 3.0, -37.2 - (i % 2) * 1.8, u);
          placeFolk(folk[i], [x, 0, z], Math.PI * 0.5, {
            t, mode: u > 0.72 ? "cheer" : "stand", expr: u > 0.72 ? "grin" : "neutral", walking: u < 0.72,
          });
        }
      }

      // 6. 1889 disorder: rows of mandarins startled as undisciplined soldiers barge across lines
      if (q.chaos1889 !== undefined) {
        const u = clamp01(q.chaos1889);
        const chaosHit = u > 0.35;
        for (let i = 0; i < 4; i++) {
          const off = chaosHit ? Math.sin(u * Math.PI * 2 + i) * 0.45 : 0;
          placeFolk(civils[i], [-12.5 - i * 1.35, 0, -3.4 + off], Math.PI * 0.5, {
            t, mode: chaosHit ? "tell" : "stand", expr: chaosHit ? (i % 2 ? "shock" : "nervous") : "neutral", walking: false,
          });
          placeFolk(mils[i], [-12.5 - i * 1.35, 0, 3.4 - off], -Math.PI * 0.5, {
            t, mode: chaosHit ? "order" : "stand", expr: chaosHit ? "shock" : "stern", walking: false,
          });
        }
        // Soldiers striding diagonally & cutting clumsily right between the ranks (stay on dry courtyard x > -20)
        for (let j = 0; j < 4; j++) {
          const sx = lerp(-19.2, -11.5, (u + j * 0.14) % 1);
          const sz = lerp(j % 2 ? -6.5 : 6.5, j % 2 ? 6.5 : -6.5, u);
          soldiers[j].walk(t, [sx, 0, sz], j % 2 ? 0.3 : Math.PI - 0.3, true, true);
        }
      }

      // 7. Modern 2026 New Year Ban Sóc reenactment before Ngọ Môn
      if (q.modern2026 !== undefined) {
        const u = smoother(clamp01(q.modern2026));
        placeFolk(civils[0], [-15.8, 0, -1.5], -Math.PI * 0.5, { t, mode: "holdR", expr: "grin", walking: false });
        placeFolk(folk[8], [-18.2, 0, -1.8], Math.PI * 0.45, { t, mode: "cheer", expr: "laugh", walking: false });
        placeFolk(folk[9], [-18.5, 0, 1.5], Math.PI * 0.55, { t, mode: "holdL", expr: "grin", walking: false });
        placeFolk(folk[3], [-21.8, 0.98, lerp(-4.0, -1.7, u)], Math.PI * 0.5, { t, mode: "stand", expr: "grin", walking: u < 0.8 });
        placeFolk(folk[5], [-21.8, 0.98, lerp(4.0, 1.7, u)], Math.PI * 0.5, { t, mode: "cheer", expr: "laugh", walking: u < 0.8 });
      }

      // 8. Khâm Thiên Giám calligraphy brush motion in desk mode
      if (q.brushWrite !== undefined) {
        const w = clamp01(q.brushWrite);
        brush.visible = true;
        inkLines.visible = true;
        const row = Math.min(4, Math.floor(w * 5));
        const prog = (w * 5) % 1;
        brush.position.set(-0.34 + row * 0.17, 1.13 + Math.sin(w * TAU * 4) * 0.02, -0.76 + prog * 0.55);
        brush.rotation.set(0.42, 0, -0.35);
        inkLines.scale.set(1, 1, Math.max(0.08, w));
      } else {
        brush.visible = false;
        inkLines.visible = false;
      }
    },
  };
};

