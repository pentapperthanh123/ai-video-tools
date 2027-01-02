// EP16 (Khiêm Lăng): people, things and what they do, one act per row of ep16/phan_canh.json.
// Every motion is a pure function of body time `t` and of the word times `m` from shots.ts.
// Things held by a person are placed first (rodAt, loc); the hands are then solved onto them.
import * as THREE from "three";
import { ctex } from "../engine/paint";
import { Batch, boxC, figure, flat, glow, lam, rng, rod } from "../kit";
import { lanternString } from "../props";
import { clamp01, lerp, smoother, type V3 } from "../spec";
import { FONT_DISPLAY } from "../../tokens";
import { parasol } from "./phatLichKit";
import { Person, type Pose, type Role } from "./phatLichPeople";
import { KL } from "./khiemLang";
import { KL_MAT, khiemLangPart } from "./khiemLangModels";

export type KhiemLangParams = {
  readonly act?: string;
  readonly m?: Readonly<Record<string, number>>;
};

const PI = Math.PI;
const UP = new THREE.Vector3(0, 1, 0);
const COUNT: Record<Role, number> = { van: 4, vo: 2, linh: 10, dan: 8, tho: 9, vua: 1, khach: 0 };

/** v of a person's own frame (feet at 0, front +z) → world */
const loc = (p: V3, yaw: number, v: V3): V3 => {
  const c = Math.cos(yaw), s = Math.sin(yaw);
  return [p[0] + v[0] * c + v[2] * s, p[1] + v[1], p[2] - v[0] * s + v[2] * c];
};
const on = (t: number, a: number, d: number) => smoother(clamp01((t - a) / d));
/** 0 → 1 → 0 blow: slow lift, quick fall */
const blow = (t: number, period: number, ph = 0) => {
  const u = (((t / period + ph) % 1) + 1) % 1;
  return u < 0.62 ? 1 - smoother(u / 0.62) : smoother((u - 0.62) / 0.16 > 1 ? 1 : (u - 0.62) / 0.16);
};
const label = (id: string, w: number, h: number, paint: (g: CanvasRenderingContext2D) => void) =>
  lam(`kl:${id}`, () => ({ map: ctex(`kl_${id}`, w, h, (g) => paint(g)), transparent: true, alphaTest: 0.2, side: THREE.DoubleSide }));
const plate = (w: number, h: number, mat: THREE.Material) => {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
  m.receiveShadow = true;
  return m;
};
const write = (g: CanvasRenderingContext2D, text: string, x: number, y: number, size: number, color: string) => {
  g.fillStyle = color;
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.font = `800 ${size}px ${FONT_DISPLAY}`;
  g.fillText(text, x, y);
};
const group = (fill: (b: Batch) => void) => {
  const g = new THREE.Group(), b = new Batch();
  fill(b);
  b.build(g);
  return g;
};

const makeQuestion = (color: string) =>
  group((b) => {
    const mat = glow(color, 1.25);
    b.add(new THREE.TorusGeometry(0.42, 0.12, 10, 22, PI * 1.45).rotateZ(-0.35).translate(0, 1.05, 0), mat);
    b.add(rod([0, 0.65, 0], [0, 0.35, 0], 0.12, 10), mat);
    b.add(new THREE.SphereGeometry(0.14, 10, 8).translate(0, 0.08, 0), mat);
  });

const WOOD = "#7a4a2c";
/** tools: the origin is between the two hands, +Y runs to the head */
const makePestle = () =>
  group((b) => {
    b.add(rod([0, -0.8, 0], [0, 0.8, 0], 0.036, 10), figure(WOOD));
    for (const s of [-1, 1]) b.add(new THREE.CylinderGeometry(0.085, 0.07, 0.5, 14).translate(0, s * 0.62, 0), figure("#a9713f"));
    b.add(new THREE.CylinderGeometry(0.088, 0.088, 0.12, 14).translate(0, 0.83, 0), figure("#f4efe2"));
  });
const makeHoe = () =>
  group((b) => {
    b.add(rod([0, -0.42, 0], [0, 0.98, 0], 0.028, 8), figure(WOOD));
    b.add(boxC(0, 0.95, 0.17, 0.24, 0.035, 0.34), figure("#8f99a3"));
  });
const makeYoke = () =>
  group((b) => {
    b.add(rod([0, 0, -1.0], [0, 0, 1.0], 0.035, 8), figure("#b98a4a"));
    for (const s of [-1, 1]) {
      for (const k of [-1, 1]) b.add(rod([0, 0, s * 0.95], [k * 0.2, -0.72, s * 0.95], 0.012, 5), figure("#5a4636"));
      b.add(new THREE.CylinderGeometry(0.27, 0.2, 0.26, 16).translate(0, -0.82, s * 0.95), figure("#c99a52"));
      for (const [x, z, r] of [[-0.09, 0.04, 0.14], [0.1, -0.05, 0.13], [0, 0.09, 0.12]] as const) b.add(new THREE.DodecahedronGeometry(r).translate(x, -0.64, s * 0.95 + z), figure("#9aa0a2"));
    }
  });

/** coffin on two poles for four bearers, along z; the poles lie at shoulder height */
/** two hundred figures in one mesh, with one arm and one flame each in instances */
const CROWD_X = 8, CROWD_Z = 25;
const crowdAt = (i: number): V3 => {
  const c = i % CROWD_X, r = Math.floor(i / CROWD_X);
  return [(c - (CROWD_X - 1) / 2) * 0.86 + (r % 2 ? 0.2 : -0.2), 0, -r * 1.15];
};
const makeTorchCrowd = () => {
  const g = new THREE.Group(), b = new Batch(), coat = [figure("#3d3a52"), figure("#4a3d4c"), figure("#37424f")], hat = figure("#8a7448"), skin = figure("#a98465");
  const N = CROWD_X * CROWD_Z;
  for (let i = 0; i < N; i++) {
    const [x, , z] = crowdAt(i), m = coat[(i * 7) % 3];
    for (const s of [-1, 1]) b.add(new THREE.CylinderGeometry(0.08, 0.075, 0.72, 6).translate(x + s * 0.1, 0.36, z), m);
    b.add(new THREE.CylinderGeometry(0.16, 0.24, 0.72, 9).translate(x, 1.0, z), m);
    b.add(new THREE.SphereGeometry(0.16, 10, 8).translate(x, 1.5, z), skin);
    b.add(new THREE.ConeGeometry(0.31, 0.2, 12).translate(x, 1.68, z), hat);
  }
  b.build(g);
  const armG = new THREE.CylinderGeometry(0.045, 0.05, 0.5, 6).translate(0, 0.25, 0), stickG = new THREE.CylinderGeometry(0.025, 0.025, 0.42, 6).translate(0, 0.68, 0);
  const inst = (q: THREE.BufferGeometry, m: THREE.Material) => {
    const o = new THREE.InstancedMesh(q, m, N);
    o.frustumCulled = false;
    g.add(o);
    return o;
  };
  const arms = inst(armG, figure("#3d3a52")), sticks = inst(stickG, figure(WOOD)), flames = inst(new THREE.SphereGeometry(0.15, 10, 8).scale(0.8, 1.35, 0.8).translate(0, 1.0, 0), glow("#ff9a3a", 2.1));
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P = new THREE.Vector3(), S = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1);
  return {
    group: g,
    /** outAt(i): second at which torch i goes out */
    pose: (t: number, outAt: (i: number) => number) => {
      for (let i = 0; i < N; i++) {
        const [x, , z] = crowdAt(i), off = clamp01((t - outAt(i)) / 0.14), down = smoother(clamp01((t - outAt(i) - 0.05) / 0.45));
        Q.setFromEuler(E.set(lerp(0.3, 2.5, down) + 0.05 * Math.sin(t * 2.3 + i), 0, 0));
        P.set(x + 0.2, 1.26, z);
        arms.setMatrixAt(i, M.compose(P, Q, one));
        sticks.setMatrixAt(i, M);
        const f = Math.max(0.001, (1 - off) * (0.9 + 0.16 * Math.sin(t * 13 + i * 2.1)));
        // scaled about the head of the torch, not about the shoulder
        P.add(S.set(0, 1 - f, 0).applyQuaternion(Q));
        flames.setMatrixAt(i, M.compose(P, Q, S.set(f, f, f)));
      }
      arms.instanceMatrix.needsUpdate = sticks.instanceMatrix.needsUpdate = flames.instanceMatrix.needsUpdate = true;
    },
  };
};
/** the guards behind the first row (those are full figures): red coats, pointed hats, spears */
const makeGuardCrowd = () => {
  const b = new Batch(), g = new THREE.Group(), N = CROWD_X * (CROWD_Z - 1);
  b.add(new THREE.CylinderGeometry(0.19, 0.3, 0.66, 10).translate(0, 0.98, 0), figure("#cf3a30"));
  for (const s of [-1, 1]) b.add(new THREE.CylinderGeometry(0.08, 0.075, 0.68, 6).translate(s * 0.11, 0.34, 0), figure("#f4f1ea")).add(rod([s * 0.2, 1.24, 0], [s * 0.3, 0.98, 0.2], 0.055, 6), figure("#cf3a30"));
  b.add(new THREE.SphereGeometry(0.18, 12, 10).translate(0, 1.5, 0), figure("#d9a878")).add(new THREE.ConeGeometry(0.31, 0.22, 16).translate(0, 1.71, 0), figure("#e3bb62"));
  b.add(rod([-0.32, 0, 0.24], [-0.32, 2.35, 0.24], 0.024, 6), figure("#6b3a22")).add(new THREE.ConeGeometry(0.06, 0.3, 6).translate(-0.32, 2.5, 0.24), figure("#d9dee6"));
  const all = b.build(new THREE.Group()).map((m) => {
    const o = new THREE.InstancedMesh(m.geometry, m.material as THREE.Material, N);
    o.frustumCulled = false;
    o.castShadow = o.receiveShadow = true;
    g.add(o);
    return o;
  });
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), P = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1);
  return {
    group: g,
    pose: (yawOf: (row: number) => number) => {
      for (let i = 0; i < N; i++) {
        const p = crowdAt(i + CROWD_X);
        M.compose(P.set(...p), Q.setFromAxisAngle(UP, yawOf(1 + Math.floor(i / CROWD_X))), one);
        all.forEach((o) => o.setMatrixAt(i, M));
      }
      all.forEach((o) => (o.instanceMatrix.needsUpdate = true));
    },
  };
};

type Open = { f: { group: THREE.Group }; hat: THREE.Group; rig: { body: THREE.Group; head: THREE.Group; fores: THREE.Group[] } };
const open = (p: Person) => p as unknown as Open;

/** officials of the protectorate: light or dark suit, sun helmet, moustache (no portrait) */
const makeFrench = (i: number) => {
  const p = new Person("khach", 0), o = open(p), coat = figure(i ? "#39435c" : "#efe6cf"), pants = figure(i ? "#2e3446" : "#d8ccb0");
  const swap = new Map<THREE.Material, THREE.Material>([[figure("#3f8fc8"), coat], [figure("#33415e"), pants], [figure("#f4f1ea"), figure("#4a3022")], [figure("#1f1816"), figure("#8a5a2c")], [figure("#ecc9a2"), figure("#ffe2c2")]]);
  o.f.group.traverse((q) => {
    if (q instanceof THREE.Mesh && swap.has(q.material as THREE.Material)) q.material = swap.get(q.material as THREE.Material) as THREE.Material;
  });
  const h = new Batch(), b = new Batch(), pith = figure("#f5eeda"), hair = figure("#8a5a2c"), gold = figure("#d9a441");
  h.add(new THREE.SphereGeometry(0.235, 24, 12, 0, PI * 2, 0, PI / 2).scale(1, 0.95, 1.12).translate(0, 0.07, -0.01), pith)
    .add(new THREE.CylinderGeometry(0.25, 0.34, 0.05, 28).scale(1, 1, 1.18).translate(0, 0.075, 0), pith)
    .add(new THREE.TorusGeometry(0.238, 0.018, 6, 28).rotateX(PI / 2).scale(1, 1, 1.12).translate(0, 0.115, -0.01), figure("#a9895a"))
    .add(new THREE.SphereGeometry(0.03, 8, 6).translate(0, 0.3, -0.01), pith);
  for (const s of [-1, 1]) h.add(new THREE.SphereGeometry(0.045, 10, 8).scale(1.4, 0.55, 0.6).rotateZ(-s * 0.3).translate(s * 0.045, -0.045, 0.195), hair);
  h.build(o.hat);
  b.add(boxC(0, 1.06, 0.17, 0.02, 0.34, 0.01), figure("#4a4048")).add(new THREE.TorusGeometry(0.2, 0.02, 6, 26).rotateX(PI / 2).scale(1.05, 1, 0.9).translate(0, 0.86, 0), figure("#6b4630"));
  for (let q = 0; q < 4; q++) b.add(new THREE.SphereGeometry(0.016, 8, 6).translate(0.035, 1.18 - q * 0.08, 0.172), gold);
  b.build(o.rig.body);
  return p;
};
/** tuồng actors: painted face, beard, four flags on the back, long white water sleeves */
const makeActor = (i: number) => {
  const p = new Person(i ? "van" : "vo", i ? 1 : 0), o = open(p), h = new Batch(), b = new Batch(), flag = figure(i ? "#2f9a63" : "#e2453c"), gold = figure("#f2bd35");
  for (const s of [-1, 1]) {
    h.add(new THREE.SphereGeometry(0.05, 12, 8).scale(1.1, 1.3, 0.35).translate(s * 0.1, -0.035, 0.168), figure(i ? "#f7f3ea" : "#d2332f"));
    h.add(boxC(0, 0, 0, 0.1, 0.03, 0.02).rotateZ(s * 0.45).translate(s * 0.085, 0.09, 0.185), figure("#1d1b22"));
  }
  h.add(new THREE.ConeGeometry(0.1, 0.42, 12).rotateX(PI).scale(1, 1, 0.45).translate(0, -0.3, 0.17), figure(i ? "#1d1b22" : "#f1ece2"));
  h.build(o.rig.head);
  for (const [x, a] of [[-0.24, 0.5], [-0.09, 0.18], [0.09, -0.18], [0.24, -0.5]] as const) {
    const tip: V3 = [x * 2.6, 2.05 - Math.abs(a) * 0.5, -0.24];
    b.add(rod([x * 0.5, 1.05, -0.2], tip, 0.014, 6), gold);
    b.add(new THREE.ConeGeometry(0.17, 0.44, 3).scale(1, 1, 0.08).rotateZ(PI + a).translate(tip[0] * 0.92, tip[1] - 0.16, -0.25), flag);
  }
  b.build(o.rig.body);
  const ribbons = o.rig.fores.map((f) => {
    const r = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.62, 0.02).translate(0, -0.31, 0), figure("#f7f3ea"));
    r.castShadow = true;
    r.position.y = -0.22;
    f.add(r);
    return r;
  });
  return { p, ribbons };
};

/** shadow picture on the wall: three men with pestles, which becomes a coffin and its bearers */
const shadowMan = (g: CanvasRenderingContext2D, x: number, y: number, s: number) => {
  g.beginPath(); g.arc(x, y - 168 * s, 24 * s, 0, 7); g.fill();
  g.beginPath(); g.moveTo(x - 44 * s, y - 172 * s); g.lineTo(x, y - 212 * s); g.lineTo(x + 44 * s, y - 172 * s); g.fill();
  g.beginPath(); g.moveTo(x - 24 * s, y - 142 * s); g.lineTo(x + 24 * s, y - 142 * s); g.lineTo(x + 32 * s, y - 62 * s); g.lineTo(x - 32 * s, y - 62 * s); g.fill();
  g.lineCap = "round"; g.lineWidth = 19 * s;
  for (const k of [-1, 1]) { g.beginPath(); g.moveTo(x + k * 10 * s, y - 66 * s); g.lineTo(x + k * 27 * s, y); g.stroke(); }
};
const shadowPic = (id: string, paint: (g: CanvasRenderingContext2D) => void) =>
  label(id, 1024, 600, (g) => { g.clearRect(0, 0, 1024, 600); g.fillStyle = g.strokeStyle = "#4a3040"; paint(g); });

const DESK = 1.02; // top of the archive desk of khiemLang.ts
const makeDesk = () => {
  const g = new THREE.Group(), z = KL.TL.z, paper = flat("#f7eed8");
  const sheet = (w: number, h: number, mat: THREE.Material, x: number, y: number, pz: number, parent: THREE.Object3D) => {
    const m = plate(w, h, mat);
    m.rotation.x = -PI / 2;
    m.position.set(x, y, pz);
    parent.add(m);
    return m;
  };
  // 1. an open chronicle with an empty page under the heading
  const blank = group((b) => {
    b.add(boxC(0.36, DESK + 0.04, z + 0.5, 1.5, 0.07, 1.2), flat("#8a2a24"));
    for (const s of [-1, 1]) b.add(boxC(0.36 + s * 0.355, DESK + 0.11, z + 0.5, 0.69, 0.07, 1.1), paper);
  });
  const page = (id: string, head: string) => label(id, 512, 800, (c) => {
    c.fillStyle = "#f7eed8"; c.fillRect(0, 0, 512, 800);
    write(c, head, 256, 96, 76, "#8a2a24");
    c.strokeStyle = "#cdbb96"; c.lineWidth = 5;
    for (let i = 0; i < 8; i++) { c.beginPath(); c.moveTo(50, 200 + i * 72); c.lineTo(462, 200 + i * 72); c.stroke(); }
  });
  sheet(0.66, 1.06, page("pgL", "200 NGƯỜI?"), 0.005, DESK + 0.153, z + 0.5, blank);
  sheet(0.66, 1.06, page("pgR", "BẰNG CHỨNG"), 0.715, DESK + 0.153, z + 0.5, blank);
  const mark = sheet(0.5, 0.5, label("qmark", 256, 256, (c) => {
    c.clearRect(0, 0, 256, 256); c.strokeStyle = "#c5342b"; c.lineWidth = 20; c.strokeRect(22, 22, 212, 212); write(c, "?", 128, 138, 180, "#c5342b");
  }), 0.715, DESK + 0.16, z + 0.62, blank);
  const stamp = group((b) => b.add(boxC(0, 0.09, 0, 0.46, 0.16, 0.46), figure("#c5342b")).add(rod([0, 0.15, 0], [0, 0.48, 0], 0.07, 12), figure(WOOD)).add(new THREE.SphereGeometry(0.12, 14, 10).translate(0, 0.52, 0), figure(WOOD)));
  blank.add(stamp);
  g.add(blank);
  // 2. thick books, the middle one open near the back edge, where the reader stands
  const bz = z - 1.62;
  const books = group((b) => {
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) b.add(boxC(s * 1.02 + i * 0.03 * s, DESK + 0.12 + i * 0.22, bz + 0.05, 0.56, 0.2, 0.78), flat(["#8a2a24", "#2f5f6a", "#7a5a2c"][i])).add(boxC(s * 1.02 + i * 0.03 * s, DESK + 0.12 + i * 0.22, bz + 0.08, 0.5, 0.15, 0.77), paper);
    b.add(boxC(0, DESK + 0.035, bz, 1.16, 0.06, 0.76), flat("#8a2a24"));
    for (const s of [-1, 1]) b.add(boxC(s * 0.275, DESK + 0.11, bz, 0.54, 0.09, 0.7), paper);
  });
  const lines = label("bookLines", 400, 512, (c) => {
    c.fillStyle = "#f7eed8"; c.fillRect(0, 0, 400, 512); c.fillStyle = "#6a5a4c";
    const r = rng(77);
    for (let x = 0; x < 7; x++) for (let y = 0; y < 15; y++) if (r() > 0.12) c.fillRect(38 + x * 50, 30 + y * 31, 16, 5 + r() * 16);
  });
  for (const s of [-1, 1]) sheet(0.5, 0.66, lines, s * 0.275, DESK + 0.162, bz, books);
  const leaf = new THREE.Group();
  leaf.position.set(0, DESK + 0.17, bz);
  const leafM = plate(0.5, 0.66, lines);
  leafM.castShadow = true;
  leafM.rotation.x = -PI / 2;
  leafM.position.x = 0.26;
  leaf.add(leafM);
  books.add(leaf);
  g.add(books);
  // 3. plan of the tomb with the red circle; a chest that the rumour puts in it
  const pz = z - 1.52;
  const plan = group((b) => b.add(boxC(0, DESK + 0.02, pz, 1.62, 0.02, 0.94), flat("#d9c79a")));
  sheet(1.56, 0.88, label("plan2", 1024, 578, (c) => {
    c.fillStyle = "#efe0bc"; c.fillRect(0, 0, 1024, 578); c.strokeStyle = "#5a4636"; c.lineWidth = 7;
    c.strokeRect(24, 24, 976, 530);
    c.fillStyle = "#8fc0d0"; c.beginPath(); c.ellipse(240, 400, 150, 76, 0.2, 0, 7); c.fill(); c.stroke();
    for (const [x, y, w, h] of [[400, 90, 170, 90], [400, 220, 170, 110], [150, 110, 150, 110], [620, 380, 130, 90]] as const) { c.fillStyle = "#e3bb7a"; c.fillRect(x, y, w, h); c.strokeRect(x, y, w, h); }
    c.fillStyle = "#6e9a5c"; for (let i = 0; i < 12; i++) { c.beginPath(); c.arc(640 + (i % 6) * 62, 90 + Math.floor(i / 6) * 420, 20, 0, 7); c.fill(); }
    c.strokeRect(715, 175, 170, 170); c.strokeRect(765, 235, 70, 50);
    c.strokeStyle = "#d2332f"; c.lineWidth = 18; c.beginPath(); c.arc(484, 275, 112, 0, 7); c.stroke();
  }), 0, DESK + 0.045, pz, plan);
  const chest = group((b) => {
    b.add(boxC(0, 0.17, 0, 0.62, 0.34, 0.4), figure("#8a4a26"));
    for (const x of [-0.24, 0.24]) b.add(boxC(x, 0.18, 0, 0.06, 0.37, 0.42), figure("#f2bd35"));
    b.add(new THREE.CylinderGeometry(0.2, 0.2, 0.62, 16, 1, false, 0, PI).rotateZ(PI / 2).rotateX(-1.1).translate(0, 0.44, -0.24), figure("#8a4a26"));
    const r = rng(5);
    for (let i = 0; i < 26; i++) b.add(new THREE.SphereGeometry(0.055, 8, 6).scale(1, 0.6, 1).translate((r() - 0.5) * 0.48, 0.36 + r() * 0.09, (r() - 0.5) * 0.28), glow("#ffc83a", 1.15));
  });
  plan.add(chest);
  g.add(plan);
  // 4. relief map: walled tomb yard, lake, palace, pines, five question marks
  const mz = z + 0.15;
  const relief = group((b) => {
    b.add(boxC(0, DESK + 0.06, mz, 2.5, 0.1, 2.7), flat(WOOD)).add(boxC(0, DESK + 0.1, mz, 2.34, 0.12, 2.54), flat("#8fb467"));
    const y = DESK + 0.16;
    // Bửu Thành is a square walled yard with a tiled coping; the stone tomb house stands in it
    b.add(boxC(0.55, y + 0.02, mz - 0.55, 0.74, 0.04, 0.74), flat("#d9ccb4"));
    for (const e of [-1, 1]) {
      b.add(boxC(0.55, y + 0.08, mz - 0.55 + e * 0.35, 0.74, 0.13, 0.05), flat("#9a8f7c")).add(boxC(0.55 + e * 0.35, y + 0.08, mz - 0.55, 0.05, 0.13, 0.74), flat("#9a8f7c"));
      b.add(boxC(0.55, y + 0.155, mz - 0.55 + e * 0.35, 0.8, 0.03, 0.1), flat("#b5603c")).add(boxC(0.55 + e * 0.35, y + 0.155, mz - 0.55, 0.1, 0.03, 0.8), flat("#b5603c"));
    }
    b.add(boxC(0.55, y + 0.06, mz - 0.55, 0.34, 0.05, 0.42), flat("#a59c8c")).add(boxC(0.55, y + 0.13, mz - 0.55, 0.2, 0.12, 0.28), flat("#7a7368")).add(new THREE.ConeGeometry(0.72, 0.1, 4).rotateY(PI / 4).scale(0.27, 1, 0.36).translate(0.55, y + 0.24, mz - 0.55), flat("#8c8477"));
    b.add(new THREE.CylinderGeometry(0.42, 0.42, 0.03, 28).scale(1, 1, 0.66).translate(-0.5, y + 0.012, mz + 0.62), flat("#4a9ab8"));
    for (const [x, pz2, w, d] of [[-0.55, -0.5, 0.5, 0.34], [-0.55, 0.0, 0.42, 0.28], [0.1, 0.05, 0.3, 0.22]] as const) b.add(boxC(x, y + 0.08, mz + pz2, w * 0.8, 0.16, d * 0.8), flat("#9e4d3a")).add(new THREE.ConeGeometry(0.72, 0.18, 4).rotateY(PI / 4).scale(w, 1, d).translate(x, y + 0.25, mz + pz2), flat("#efb02c"));
    for (const [x, q] of [[-1.0, -1.05], [-0.72, -1.1], [0.05, -1.05], [0.35, -1.1], [0.95, -1.0], [1.02, -0.5], [1.0, 0.0], [0.72, 0.35], [1.0, 0.5], [0.5, 0.75], [0.85, 0.95], [0.3, 1.08], [-1.02, 0.25], [-1.02, 1.05]] as const) b.add(rod([x, y, mz + q], [x, y + 0.12, mz + q], 0.022, 6), flat("#6b4630")).add(new THREE.ConeGeometry(0.1, 0.26, 9).translate(x, y + 0.23, mz + q), flat("#2f6b4a"));
  });
  const QS: readonly V3[] = [[-0.85, 0, -0.85], [0.8, 0, -0.15], [0.15, 0, 0.5], [-0.15, 0, -0.75], [0.65, 0, 0.7]];
  const marks = QS.map(() => { const q = makeQuestion("#e2453c"); relief.add(q); return q; });
  g.add(relief);
  // 5. the magazine, open on a stand
  const mag = new THREE.Group();
  mag.add(group((b) => b.add(boxC(0, 0, -0.03, 1.56, 2.02, 0.03), flat("#8a2a24")).add(boxC(0, 0, -0.008, 1.48, 1.94, 0.016), paper).add(rod([-0.5, -0.9, -0.08], [-0.5, -1.02, -0.5], 0.03, 6), flat(WOOD)).add(rod([0.5, -0.9, -0.08], [0.5, -1.02, -0.5], 0.03, 6), flat(WOOD))));
  const ink = plate(1.48, 1.94, label("mag2", 768, 1006, (c) => {
    c.clearRect(0, 0, 768, 1006);
    c.fillStyle = "#8a2a24"; c.fillRect(0, 0, 768, 150); write(c, "TẠP CHÍ SÔNG HƯƠNG", 384, 78, 58, "#fff6e6");
    c.fillStyle = "#a79a86"; for (const y of [205, 245, 285, 325]) c.fillRect(60, y, y === 325 ? 400 : 648, 14);
    write(c, "200", 384, 480, 190, "#241c22"); write(c, "LÍNH CANH BẢO VỆ", 384, 618, 66, "#241c22");
    c.fillStyle = "#a79a86"; for (const y of [735, 775, 815, 855, 895]) c.fillRect(60, y, y === 895 ? 300 : 648, 14);
  }));
  ink.position.z = 0.03;
  const bars = [[-0.0, 0.09, 1.0, 0.36], [0, -0.22, 1.36, 0.17]].map(([x, y, w, h]) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h).translate(w / 2, 0, 0), lam("kl:hl", () => ({ color: "#ffd83a" })));
    m.position.set(x - w / 2, y - 0.045, 0.012);
    mag.add(m);
    return m;
  });
  mag.add(ink);
  mag.position.set(0.34, DESK + 1.0, z + 0.1);
  mag.rotation.x = -0.16;
  g.add(mag);
  return { group: g, parts: { blank, books, plan, relief, mag }, mark, stamp, leaf, bz, chest, pz, marks, QS, mz, bars };
};

export const buildKhiemLangStory = (root: THREE.Group) => {
  const g = new THREE.Group();
  root.add(g);

  const pool = Object.fromEntries((Object.keys(COUNT) as Role[]).map((r) => [r, Array.from({ length: COUNT[r] }, (_, i) => new Person(r, i))])) as Record<Role, Person[]>;
  const french = [makeFrench(0), makeFrench(1)], actors = [makeActor(0), makeActor(1)];
  const people = [...Object.values(pool).flat(), ...french, ...actors.map((a) => a.p)];
  people.forEach((p) => g.add(p.f.group));

  /** everything that only some acts show */
  const extras: THREE.Object3D[] = [];
  const add = <T extends THREE.Object3D>(o: T): T => { extras.push(o); g.add(o); return o; };
  const pestles = Array.from({ length: 9 }, () => add(makePestle())), hoes = Array.from({ length: 4 }, () => add(makeHoe())), yokes = Array.from({ length: 8 }, () => add(makeYoke()));
  const coffin = add(khiemLangPart("KL_QuanTai")), royal = add(khiemLangPart("KL_Kieu"));
  const torches = makeTorchCrowd(), guards = makeGuardCrowd();
  add(torches.group); add(guards.group);
  const shade = (r: number, H: number) => add(group((b) => parasol(b, 0, 0, H, r, "#f2bd35", 0)));
  const shades = [shade(0.62, 2.55), shade(0.62, 2.55)], bigShade = shade(1.0, 3.2);
  const qTomb = add(makeQuestion("#f2bd35"));
  const q200 = add(new THREE.Mesh(new THREE.PlaneGeometry(3.2, 1.6), label("200q", 512, 256, (c) => {
    c.clearRect(0, 0, 512, 256); c.textAlign = "center"; c.textBaseline = "middle"; c.font = `900 150px ${FONT_DISPLAY}`; c.lineJoin = "round"; c.lineWidth = 26; c.strokeStyle = "#241c22"; c.strokeText("200?", 256, 132); c.fillStyle = "#f2bd35"; c.fillText("200?", 256, 132);
  })));
  /** ropes: unit cylinders laid between two points */
  const ropes = Array.from({ length: 6 }, () => add(new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 1, 6), figure("#d9c08a"))));
  const A = new THREE.Vector3(), B = new THREE.Vector3();
  const rope = (i: number, a: V3, b: V3) => {
    const r = ropes[i];
    r.visible = true;
    A.set(...a); B.set(...b);
    r.position.copy(A).add(B).multiplyScalar(0.5);
    r.scale.y = A.distanceTo(B);
    r.quaternion.setFromUnitVectors(UP, B.sub(A).normalize());
  };
  // a plain bound book: blue cover, blank title slip
  const plainBook = add(group((b) => b.add(boxC(0, 0, 0, 0.3, 0.4, 0.07), figure("#f7eed8")).add(boxC(0, 0, 0.04, 0.33, 0.43, 0.014), figure("#2f5f8f")).add(boxC(0, 0, -0.04, 0.33, 0.43, 0.014), figure("#2f5f8f")).add(boxC(-0.09, 0.06, 0.05, 0.07, 0.24, 0.006), figure("#f7eed8"))));
  const desk = makeDesk();
  Object.values(desk.parts).forEach((o) => extras.push(o));
  g.add(desk.group);

  // empty throne of 1883
  const throne = add(khiemLangPart("KL_Ngai"));
  // vault of the tunnel: the front ring is laid brick by brick (the rings behind are in khiemLang.ts)
  const [tx, , tz] = KL.CT.toaiDao, NB = 15, RZ = 2.45;
  const order = Array.from({ length: NB }, (_, i) => (i % 2 ? NB - 1 - (i - 1) / 2 : i / 2)); // both sides up to the key
  const bricks = order.map((k) => {
    const a = ((k + 0.5) / NB) * PI, m = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.27, 0.62), flat(k % 2 ? "#b55a44" : "#c76a50"));
    m.castShadow = m.receiveShadow = true;
    m.rotation.z = a;
    m.position.set(tx + Math.cos(a) * 1.36, 1.3 + Math.sin(a) * 1.16, tz + RZ);
    return add(m);
  });
  const handBricks = [0, 1].map(() => add(group((b) => b.add(boxC(0, 0, 0, 0.3, 0.14, 0.17), figure("#c76a50")))));
  // the valley site of 1864: platform, columns, two roofs that come one after another
  const [sx, , sz] = KL.SITE;
  const site = add(new THREE.Group());
  site.position.set(sx, 0, sz);
  site.scale.setScalar(0.86);
  const layers = [0, 1, 2, 3].map((i) => { const o = khiemLangPart(`KL_Dung${i}`); site.add(o); return o; });
  site.add(group((b) => {
    for (const x of [-4.1, 4.1]) { for (const z of [-1, 1.6]) b.add(rod([x, 0, z], [x, 4.6, z], 0.07, 8), flat("#c9a04f")); for (const y of [1.5, 3.0, 4.3]) b.add(rod([x, y, -1.2], [x, y, 1.8], 0.055, 8), flat("#c9a04f")); }
    b.add(boxC(-3.1, 0.25, 4.6, 0.9, 0.5, 0.6), KL_MAT.stone()).add(boxC(-2.9, 0.62, 4.6, 0.6, 0.3, 0.5), KL_MAT.stone());
  }));
  // stone blocks carried or dragged
  const block = add(group((b) => b.add(boxC(0, 0.5, 0, 1.25, 0.85, 0.95), flat("#9aa0a2")).add(boxC(0, 0.06, 0, 1.35, 0.1, 1.3), flat(WOOD)).add(boxC(0, 0.5, 0, 1.29, 0.1, 0.99), flat("#d9c08a"))));
  const stones = Array.from({ length: 3 }, () => add(group((b) => b.add(boxC(0, 0, 0, 0.44, 0.26, 0.32), figure("#b5ab99")))));
  // two seats, one of them empty and small
  const seats = add(new THREE.Group());
  { const big = khiemLangPart("KL_Ghe"), small = khiemLangPart("KL_Ghe", [-0.64, 0, 0], { KL_Gold: () => flat("#d98a3a") }); small.scale.setScalar(0.72); seats.add(big, small); }
  // low table where the king writes, with a lamp; the lines of the text come under the brush
  const table = add(group((b) => {
    b.add(boxC(0, 0.76, 0, 1.7, 0.08, 0.95), figure(WOOD)).add(boxC(0, 0.7, 0, 1.5, 0.06, 0.8), figure("#5a3220"));
    for (const x of [-0.72, 0.72]) for (const z of [-0.36, 0.36]) b.add(boxC(x, 0.36, z, 0.09, 0.72, 0.09), figure("#5a3220"));
    b.add(boxC(0.02, 0.808, -0.02, 1.1, 0.014, 0.72), figure("#f7eed8"));
    b.add(new THREE.CylinderGeometry(0.1, 0.13, 0.05, 16).translate(0.72, 0.825, -0.3), figure("#d9a441")).add(rod([0.72, 0.84, -0.3], [0.72, 1.06, -0.3], 0.025, 8), figure("#d9a441")).add(new THREE.SphereGeometry(0.055, 10, 8).scale(0.8, 1.5, 0.8).translate(0.72, 1.14, -0.3), glow("#ffb040", 2));
    b.add(boxC(-0.7, 0.83, -0.25, 0.2, 0.06, 0.26), figure("#2a2430"));
  }));
  const glyphG = new Batch();
  const rg = rng(1871);
  const glyph = (w: number, h: number) => { for (let k = 0; k < 3; k++) glyphG.add(boxC((rg() - 0.5) * w * 0.3, (k - 1) * h * 0.3, 0, w * (0.5 + rg() * 0.5), h * 0.14, 0.006), figure("#2a2024")); glyphG.add(boxC((rg() - 0.5) * w * 0.4, 0, 0, w * 0.15, h, 0.006), figure("#2a2024")); return group0(glyphG); };
  const group0 = (b: Batch) => { const q = new THREE.Group(); b.build(q, { cast: false }); return q; };
  const COLS = 5, ROWS = 4;
  const strokes = Array.from({ length: COLS * ROWS }, (_, i) => { const q = glyph(0.1, 0.1); q.rotation.x = -PI / 2; q.position.set(0.44 - Math.floor(i / ROWS) * 0.17, 0.819, -0.27 + (i % ROWS) * 0.15); table.add(q); return q; });
  // the stele as the mason finds it: blank face, gold characters cut one by one
  const [bx, , bz] = KL.KC.biDinh;
  const face = add(new THREE.Group());
  face.position.set(bx, 0, bz + 0.25);
  face.add(new THREE.Mesh(new THREE.BoxGeometry(1.5, 3.28, 0.03).translate(0, 2.85, 0), flat("#69727c")));
  const cuts = Array.from({ length: 12 }, (_, i) => {
    const q = new Batch(), w = 0.15, r2 = rng(40 + i);
    for (let k = 0; k < 3; k++) q.add(boxC((r2() - 0.5) * 0.04, (k - 1) * 0.055, 0, w * (0.55 + r2() * 0.45), 0.024, 0.012), figure("#f2c84a"));
    q.add(boxC(0, 0, 0, 0.024, 0.17, 0.012), figure("#f2c84a"));
    const o = group0(q);
    o.position.set(0.42 - Math.floor(i / 6) * 0.3, 2.95 - (i % 6) * 0.25, 0.024);
    face.add(o);
    return o;
  });
  // schedule board
  const [bxp, , bzp] = KL.CT.boardPos;
  const board = add(new THREE.Group());
  board.position.set(bxp, 2.75, bzp + 0.095);
  const six = plate(2.6, 0.75, label("six", 700, 200, (c) => { c.clearRect(0, 0, 700, 200); write(c, "6 NĂM", 350, 104, 150, "#f4e6c8"); })), three = plate(2.6, 0.75, label("three", 700, 200, (c) => { c.clearRect(0, 0, 700, 200); write(c, "3 NĂM", 350, 104, 176, "#ffd23f"); }));
  six.position.y = 0.12;
  three.position.set(0, -0.52, 0.01);
  const strike = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.09, 0.03).translate(1.0, 0, 0), flat("#e2453c"));
  strike.position.set(-1.0, 0.04, 0.03);
  strike.rotation.z = 0.1;
  board.add(six, three, strike);
  // wall of shadows
  const [wx, , wz] = KL.PINE_PATH;
  const wall = add(group((b) => b.add(boxC(wx, 1.9, wz - 1.3, 5.2, 3.8, 0.24), flat("#f1e2c0")).add(boxC(wx, 3.86, wz - 1.3, 5.5, 0.2, 0.5), flat("#9e4d3a")).add(boxC(wx, 0.12, wz - 1.2, 5.4, 0.24, 0.5), flat("#9a8f7c"))));
  const picA = plate(4.0, 2.34, shadowPic("shA", (c) => { [250, 512, 774].forEach((x, i) => { shadowMan(c, x, 590, 1.55); c.lineWidth = 24; c.beginPath(); c.moveTo(x + 30, 420); c.lineTo(x + 112, 250 - i * 8); c.stroke(); c.lineWidth = 52; c.beginPath(); c.moveTo(x + 92, 292 - i * 8); c.lineTo(x + 126, 222 - i * 8); c.stroke(); }); }));
  const picB = plate(4.0, 2.34, shadowPic("shB", (c) => { [130, 320, 704, 894].forEach((x) => shadowMan(c, x, 590, 1.35)); c.fillRect(60, 352, 904, 20); c.beginPath(); c.moveTo(330, 384); c.lineTo(694, 384); c.lineTo(724, 290); c.quadraticCurveTo(512, 225, 300, 290); c.fill(); }));
  const picQ = plate(1.7, 1.9, label("shQ", 400, 450, (c) => { c.clearRect(0, 0, 400, 450); write(c, "?", 200, 240, 420, "#b8502f"); }));
  for (const q of [picA, picB]) { q.position.set(wx, 2.35, wz - 1.165); wall.add(q); }
  picQ.position.set(wx + 0.8, 1.95, wz - 1.165);
  wall.add(picQ);
  const lampP = add(group((b) => b.add(rod([0, 0, 0], [0, 0.5, 0], 0.03, 8), flat(WOOD)).add(new THREE.SphereGeometry(0.16, 14, 10).translate(0, 0.62, 0), glow("#ffb040", 1.9))));
  // two little tombs to compare
  const twins = ["MỘ GIẢ?", "MỘ THẬT?"].map((text, i) => {
    const o = group((b) => {
      b.add(rod([0, 0.2, -0.72], [0, 2.1, -0.72], 0.045, 8), flat(WOOD)).add(boxC(0, 2.0, -0.68, 1.22, 0.46, 0.07), flat(i ? "#2f7f6d" : "#c5342b"));
    });
    const s = plate(1.16, 0.4, label(`twin${i}`, 464, 160, (c) => { c.clearRect(0, 0, 464, 160); write(c, text, 232, 86, 84, "#fff6e6"); }));
    s.position.set(0, 2.0, -0.635);
    o.add(s);
    for (const n of ["KL_Mo", "KL_MoMai"]) { const q = khiemLangPart(n); q.scale.setScalar(0.33); o.add(q); }
    return add(o);
  });
  // two hundred small lights round the tomb
  const lights = add(new THREE.Group()) as THREE.Group;
  const spark = new THREE.InstancedMesh(new THREE.SphereGeometry(0.1, 10, 8).scale(0.8, 1.35, 0.8), glow("#ffa63a", 1.9), 200);
  spark.frustumCulled = false;
  lights.add(spark);
  const spot = (i: number): V3 => { const ring = i < 56 ? 0 : i < 122 ? 1 : 2, n = [56, 66, 78][ring], k = i - [0, 56, 122][ring], a = (k / n) * PI * 2 + ring * 0.03, r = [2.45, 2.8, 3.1][ring], rz = [3.1, 3.8, 4.5][ring]; return [Math.sin(a) * r, KL.BUU.terraceY + 0.3, Math.cos(a) * rz]; };
  const lanterns = add(lanternString([-3.4, 4.3, 0], [3.4, 4.3, 0], 6, { r: 0.22, sag: 0.3, lit: true }));

  const show = <T extends THREE.Object3D>(o: T, p?: V3, yaw?: number, s?: number): T => { o.visible = true; if (p) o.position.set(...p); if (yaw !== undefined) o.rotation.set(0, yaw, 0); if (s !== undefined) o.scale.setScalar(Math.max(0.001, s)); return o; };
  const put = (t: number, role: Role, i: number, p: V3, o: Omit<Pose, "p"> = {}) => pool[role][i].put(t, { p, ...o });
  /** tool in both hands: c = middle of the grip in the person's frame, rx = tilt of the tool toward the front; gives the two hand points */
  const rodAt = (o: THREE.Object3D, p: V3, yaw: number, c: V3, rx: number, grip = 0.17): { at: V3; at2: V3; hands: "reach" } => {
    o.visible = true;
    o.position.set(...loc(p, yaw, c));
    o.rotation.set(rx, yaw, 0, "YXZ");
    const u = (s: number): V3 => [c[0], c[1] + s * Math.cos(rx), c[2] + s * Math.sin(rx)];
    return { at: u(-grip), at2: u(grip), hands: "reach" };
  };
  /** four bearers under the poles of a coffin that moves along its own +z */
  const carry = (t: number, o: THREE.Object3D, role: Role, p: V3, yaw: number, floor: (x: number, z: number) => number) => {
    const bob = 0.02 * Math.abs(Math.cos(2 * PI * 1.15 * t));
    show(o, [p[0], floor(p[0], p[2]) + bob, p[2]], yaw);
    ([[-0.77, 1.45], [0.77, 1.45], [-0.77, -1.45], [0.77, -1.45]] as const).forEach(([x, z], i) => {
      const q = loc(p, yaw, [x, 0, z]);
      put(t, role, i, [q[0], floor(q[0], q[2]), q[2]], { yaw, walk: true, hands: "pole", k: x < 0 ? 1 : 0, bow: 0.06 });
    });
  };
  const buuFloor = (_x: number, z: number) => (z > 14.6 ? 0 : z > 12.4 ? lerp(0.6, 0, (z - 12.4) / 2.2) : 0.62);

  const update = (t: number, kp: KhiemLangParams, _cam: THREE.Camera) => {
    const act = kp.act ?? "", m = kp.m ?? {}, lt = t - (m.a ?? 0), kx = KL.KC.x;
    people.forEach((p) => (p.f.group.visible = false));
    extras.forEach((o) => (o.visible = false));

    switch (act) {
      case "mo_buu_thanh": {
        const k = on(t, m.q ?? 2.1, 0.5);
        if (k > 0.02) show(qTomb, [0.1, lerp(1.7, 3.35, k) + Math.sin(t * 3) * 0.05, 0.85], 0, 0.95 * k);
        break;
      }
      case "chon_cho_khac": {
        const yaw = -0.72, s = lt * 0.95 - 0.5;
        carry(t, coffin, "tho", [wx + Math.sin(yaw) * s, 0, wz + 1 + Math.cos(yaw) * s], yaw, () => 0);
        break;
      }
      case "hai_tram_duoc": {
        show(torches.group, [...KL.PINE_SLOPE]);
        const t0 = m.extinguish ?? 7;
        // row after row from the front; the man in front on the right is the last
        torches.pose(t, (i) => (i === 5 ? (m.last ?? t0 + 3) : t0 + Math.floor(i / CROWD_X) * 0.075 + ((i * 37) % 11) * 0.012));
        break;
      }
      case "chua_chung_minh": {
        desk.parts.blank.visible = true;
        const a = m.stamp ?? 12, hit = a + 0.22, up = on(t, hit + 0.16, 0.35), down = clamp01((t - a) / 0.22) ** 2;
        desk.stamp.visible = t > a - 0.1 && up < 0.98;
        desk.stamp.position.set(0.715 + 0.35 * up, DESK + 0.17 + lerp(lerp(0.75, 0.0, down), 0.7, up), KL.TL.z + 0.62);
        desk.mark.visible = t > hit + 0.05;
        break;
      }
      case "su_lieu_khong_chep": {
        desk.parts.books.visible = true;
        // one leaf each 0.62 s: the hand takes the outer edge, carries it over, comes back
        const u = ((t / 0.62) % 1 + 1) % 1, k = smoother(clamp01(u / 0.66)), back = smoother(clamp01((u - 0.68) / 0.32)), a = PI * k;
        desk.leaf.visible = u < 0.68;
        desk.leaf.rotation.z = a;
        const x = u < 0.67 ? Math.cos(a) * 0.44 : lerp(-0.44, 0.44, back), y = DESK + 0.2 + (u < 0.67 ? Math.sin(a) * 0.44 : 0.12 * Math.sin(back * PI));
        const p: V3 = [0, 0, desk.bz - 0.58];
        put(t, "van", 0, p, { yaw: 0, hands: "reach", bow: 0.26, look: 0.12, turn: 0.16 * Math.sin(t * 2.6), at: [-0.34, DESK + 0.17, 0.42], at2: [x, y, 0.56], expr: "nervous" });
        break;
      }
      case "vua_mat_1883": {
        const k = on(t, m.bow ?? 16.6, 1.1), y = KL.KC.courtY;
        for (let i = 0; i < 6; i++) {
          const s = i % 2 ? 1 : -1, row = Math.floor(i / 2);
          put(t, row === 2 ? "vo" : "van", row === 2 ? i % 2 : i, [kx + s * (1.12 + row * 0.12), y, -8.0 - row * 1.25], { yaw: -s * (PI / 2 + 0.35), bow: lerp(0.05, 0.8, k) + 0.02 * Math.sin(t * 1.6 + i), look: 0.25 * k, hands: "hold" });
        }
        show(throne, [kx, y, -11.3], 0);
        show(bigShade, [kx, y - lerp(0, 0.75, k), -11.9], 0);
        bigShade.rotation.z = 0.16 * k;
        break;
      }
      case "xay_ham_mo": {
        // the vault closes from both feet to the key while two masons hand bricks up
        const n = clamp01((lt - 0.05) / 1.75) * NB;
        bricks.forEach((b, i) => { const k = clamp01(n - i); if (k > 0) show(b, undefined, undefined, 0.55 + 0.45 * smoother(k)); });
        [-1, 1].forEach((s, i) => {
          const p: V3 = [tx + s * 0.62, 0.24, tz + RZ + 0.45], yaw = PI + s * 0.5, u = ((t / 0.8 + i * 0.5) % 1 + 1) % 1, up = u < 0.55 ? smoother(u / 0.55) : 1 - smoother((u - 0.55) / 0.45);
          const c: V3 = [0, lerp(0.86, 1.62, up), 0.33];
          if (u < 0.58) { const h = show(handBricks[i], loc(p, yaw, c)); h.rotation.set(0, yaw, 0); }
          put(t, "tho", i, p, { yaw, hands: "reach", at: [-0.17, c[1], c[2]], at2: [0.17, c[1], c[2]], bow: 0.3 * (1 - up), look: -0.3 * up });
        });
        break;
      }
      case "an_tang_buu_thanh": {
        const z = lerp(17.9, 14.4, clamp01(lt / 3.2));
        carry(t, royal, "linh", [0, 0, z], PI, buuFloor);
        // the coffin follows the steps: its height is that of its middle
        for (const s of [-1, 1]) { const q = z - 3.1; put(t, "van", s < 0 ? 0 : 1, [s * 0.5, buuFloor(0, q), q], { yaw: PI, walk: true, hands: "hold", bow: 0.12 }); }
        break;
      }
      case "xay_1864": {
        const t0 = m.rise ?? 27.6;
        show(site);
        layers.forEach((o, i) => {
          const k = on(t, t0 + i * 0.48, 0.55);
          o.visible = k > 0.01;
          o.position.y = i === 0 ? lerp(-0.7, 0, k) : lerp(1.3, 0, k);
        });
        const kp2 = on(t, t0 + 0.1, 0.5);
        put(t, "vua", 0, [sx - 0.8, 0, sz + 11.0], { yaw: PI - 0.18, hands: "point", k: kp2, look: -0.08 });
        put(t, "van", 0, [sx + 0.85, 0, sz + 10.3], { yaw: PI + 0.45, hands: "hold", bow: 0.16 + 0.14 * Math.max(0, Math.sin(t * 5)) });
        for (let i = 0; i < 3; i++) {
          const x = -2.6 + i * 1.9 + lt * 0.75, p: V3 = [sx + x, 0, sz + 4.4 + (i % 2) * 0.9], c: V3 = [0, 0.98, 0.33];
          show(stones[i], loc(p, PI / 2, c), PI / 2);
          put(t, "tho", i, p, { yaw: PI / 2, walk: true, hands: "reach", at: [-0.2, c[1] - 0.05, c[2]], at2: [0.2, c[1] - 0.05, c[2]], bow: 0.1 });
        }
        break;
      }
      case "xong_1867": {
        const gz = KL.KC.gateZ;
        [-1, 1].forEach((s, i) => {
          const k = on(t, (m.raise ?? 30.9) + i * 0.15, 0.7), p: V3 = [kx + s * 1.42, 0, gz + 3.2], yaw = -s * 0.35;
          const c: V3 = [-s * 0.1, lerp(0.95, 1.18, k), 0.34], foot = loc(p, yaw, [c[0], lerp(-1.0, 0.02, k), c[2]]);
          show(shades[i], foot, 0);
          put(t, "linh", i, p, { yaw, hands: "reach", at: [c[0], c[1] - 0.16, c[2]], at2: [c[0], c[1] + 0.16, c[2]], bow: 0.22 * (1 - k) });
        });
        // the king goes in, seen from behind
        const w = clamp01((t - (m.walk ?? 32.9)) / 2.1);
        if (t > (m.walk ?? 32.9) - 0.05) put(t, "vua", 0, [kx, w > 0.72 ? 0.5 * smoother((w - 0.72) / 0.1 > 1 ? 1 : (w - 0.72) / 0.1) : 0, gz + lerp(6.4, 1.9, w)], { yaw: PI, walk: w < 1, hands: "hold" });
        break;
      }
      case "doc_sach_tho": {
        const [xx, xy, xz] = KL.KC.xungKhiem, s = Math.sin(t * 9);
        put(t, "vua", 0, [xx, xy + 0.01, xz + 0.66], { yaw: PI, sit: 0.85, hands: "write", at: [-0.08 + 0.07 * s, 0.83, 0.5 + 0.05 * Math.cos(t * 5)], at2: [0.26, 0.83, 0.46], look: 0.28 });
        put(t, "van", 1, [xx - 1.25, xy + 0.01, xz + 0.1], { yaw: 0.9, hands: "reach", at: [-0.17, 1.06 + 0.04 * Math.sin(t * 4), 0.4], at2: [0.17, 1.06 + 0.04 * Math.sin(t * 4), 0.4], bow: 0.15 });
        show(plainBook, loc([xx - 1.25, xy + 0.01, xz + 0.1], 0.9, [0, 1.1 + 0.04 * Math.sin(t * 4), 0.44]), 0.9);
        plainBook.rotation.set(-0.5, 0.9, 0, "YXZ");
        break;
      }
      case "xem_hat_tuong": {
        const [mx, , mz] = KL.KC.minhKhiem, y = 0.79;
        actors.forEach(({ p, ribbons }, i) => {
          const s = i ? 1 : -1, c = t * 4.4 + i * PI, a = Math.sin(c), lean = Math.sin(c * 0.5);
          p.put(t, { p: [mx + s * (0.92 + 0.14 * lean), y, mz - 1.5 + 0.25 * Math.cos(c * 0.5)], yaw: -s * 0.35 + 0.5 * lean, walk: true, tilt: 0.05 * a, hands: "reach", at: [-0.44, 1.3 + 0.34 * a, 0.2], at2: [0.44, 1.3 - 0.34 * a, 0.2], look: -0.1, expr: i ? "laugh" : "stern" });
          ribbons.forEach((r, j) => { r.rotation.x = 0.7 * Math.cos(c + j * PI); r.rotation.z = 0.35 * Math.sin(c + j); });
        });
        put(t, "vua", 0, [mx - 0.72, 0.7, mz + 2.45], { yaw: PI - 0.25, sit: 0.9, hands: "hold", look: 0.05 * Math.sin(t * 4.4), turn: 0.2 * Math.sin(t * 2.2) });
        show(lanterns, [mx, 0, mz - 2.6], 0);
        break;
      }
      case "khong_co_con": {
        const [lx, , lz] = KL.KC.luongKhiem, yaw = PI * 0.82, p: V3 = [lx - 0.25, 0.5, lz + 0.2];
        show(seats, p, yaw);
        // out to the back of the empty seat, a stroke along it, and the hand sinks
        const k = on(t, m.a + 0.1, 0.5), s = on(t, m.a + 0.7, 0.6), d = on(t, m.a + 1.45, 0.5);
        const at: V3 = [lerp(lerp(-0.25, -0.5, k) - 0.22 * s, -0.28, d), lerp(lerp(0.6, 0.98, k) + 0.12 * Math.sin(k * PI), 0.62, d), lerp(lerp(0.3, -0.2, k), 0.34, d)];
        put(t, "vua", 0, p, { yaw, sit: 0.85, hands: "reach", at, at2: [0.24, 0.6, 0.34], bow: 0.06 + 0.26 * d, look: 0.1 + 0.35 * d, turn: -0.6 * k * (1 - d) });
        break;
      }
      case "bia_vua_con": {
        face.visible = true;
        const P = 0.42, n = (t - m.a) / P, hit = blow(t - m.a, P);
        cuts.forEach((c, k) => (c.visible = k < 5 || k - 5 < n - 0.75));
        put(t, "tho", 1, [bx + 0.18, 0.5, bz + 0.8], { yaw: PI - 0.1, hands: "carve", k: hit, at: [-0.0, 1.28, 0.5], look: 0.05, bow: 0.05 });
        put(t, "vua", 0, [bx - 1.05, 0.5, bz + 1.5], { yaw: PI - 0.6, hands: "scroll", k: 0.5 + 0.5 * Math.sin(t * 2.2), look: 0.12 + 0.1 * Math.sin(t * 2.2) });
        break;
      }
      case "vua_tu_viet_bia": {
        const [lx, , lz] = KL.KC.luongKhiem, p: V3 = [lx - 2.6, 0.5, lz + 1.1];
        show(table, [p[0], p[1], p[2] - 0.66], 0);
        const n = clamp01((t - m.a - 0.1) / 2.1) * strokes.length, i = Math.min(strokes.length - 1, Math.floor(n)), q = strokes[i].position, u = n - i;
        strokes.forEach((s, k) => (s.visible = k < n - 0.55));
        // the tip of the brush writes at the place of the character under it (king turned to -z: x and z change sign)
        const tip: V3 = [-q.x + 0.035 * Math.sin(u * 12), 0.825 + 0.05 * Math.max(0, u - 0.7), 0.66 - q.z + 0.03 * Math.cos(u * 9)];
        put(t, "vua", 0, p, { yaw: PI, sit: 0.85, hands: "write", at: tip, at2: [0.42, 0.82, 0.5], bow: 0.2, look: 0.3 });
        break;
      }
      case "khiem_cung_ky": {
        const k = on(t, m.bow ?? 47, 0.8), rise = on(t, (m.bow ?? 47) + 1.5, 0.7), b = lerp(0.02, 0.85, k) - 0.55 * rise;
        put(t, "vua", 0, [bx - 0.1, 0.5, bz + 2.1], { yaw: PI - 0.12, hands: "mouth", bow: b, look: 0.3 * k });
        for (const s of [-1, 1]) put(t, s < 0 ? "van" : "vo", 0, [bx + s * 1.35, 0.5, bz + 1.5], { yaw: -s * (PI / 2 + 0.5), hands: "hold", bow: lerp(0.05, 0.6, on(t, (m.bow ?? 47) + 0.15, 0.8)), look: 0.2 * k });
        break;
      }
      case "dan_phu_kho": {
        // two files with loaded yokes, one each way; they come and go outside the frame
        for (let i = 0; i < 8; i++) {
          const far = i > 3, dir = far ? -1 : 1, L = 10.4, x = (((i % 4) * 2.6 + lt * 0.85 + 1.0) % L) - L / 2, yaw = (dir * PI) / 2, p: V3 = [KL.CT.x + x * dir, 0.06, far ? -2.3 : 0.5];
          const bob = 0.03 * Math.abs(Math.cos(2 * PI * 1.15 * t + i)), y = show(yokes[i], loc(p, yaw, [0.17, 1.33 + bob, 0.0]), yaw);
          y.rotation.set(0.035 * Math.sin(2 * PI * 1.15 * t + i), yaw, 0, "YXZ");
          put(t, "tho", i, p, { yaw, walk: true, hands: "pole", k: 1, bow: 0.2, look: 0.12, expr: "nervous" });
        }
        break;
      }
      case "ep_tien_do": {
        show(board);
        const a = m.cut ?? 55, k = on(t, a - 0.3, 0.28), q = on(t, a + 0.02, 0.28);
        strike.scale.x = Math.max(0.001, k);
        three.visible = q > 0.01;
        three.scale.setScalar(0.5 + 0.5 * q + 0.22 * Math.sin(q * PI));
        const jab = Math.abs(Math.sin(t * 6.5));
        put(t, "vo", 0, [bxp - 1.0, 0, bzp + 1.35], { yaw: 0.35, hands: "point", k: jab, bow: 0.06 + 0.1 * jab, expr: "stern" });
        put(t, "tho", 0, [bxp + 0.3, 0, bzp + 1.8], { yaw: -1.0, kneel: 1, hands: "beg", k: 0.5 + 0.5 * Math.sin(t * 7), bow: 0.12, look: -0.15, expr: "nervous" });
        put(t, "tho", 1, [bxp + 1.15, 0, bzp + 1.4], { yaw: -1.1, kneel: 1, hands: "cap", bow: 0.3 + 0.1 * Math.sin(t * 5), expr: "nervous" });
        break;
      }
      case "xuong_linh_mau_dan": {
        // three haul a block by a rope over the shoulder; the second falls to his knees and gets up
        const cx = KL.CT.x, yaw = 0.85, step = 0.5 - 0.5 * Math.cos(t * 4.2), s = lt * 0.24 + 0.05 * step, o: V3 = [cx + 0.3, 0.06, -0.9], at = (x: number, z: number): V3 => loc(o, yaw, [x, 0, z + s]);
        show(block, at(0, -1.9), yaw);
        const fall = on(t, m.fall ?? 58, 0.35) * (1 - on(t, (m.fall ?? 58) + 1.5, 0.5)), lean = 0.3 + 0.12 * step;
        const hold: V3[] = [];
        [0.1, 1.15, 2.2].forEach((z, i) => {
          const d = i === 1 ? fall : 0, p = at(i % 2 ? 0.16 : -0.16, z), b = lean * (1 - d) + 0.5 * d;
          put(t, "tho", i, p, { yaw, walk: d < 0.1, kneel: d, hands: "reach", at: [-0.08, lerp(1.2, 0.62, d), lerp(0.42, 0.45, d)], at2: [0.1, lerp(1.12, 0.6, d), lerp(0.34, 0.4, d)], bow: b, look: -0.15 + 0.5 * d, expr: "nervous" });
          hold.push(loc(p, yaw, [0.1, lerp(1.14, 0.62, d), lerp(0.36, 0.42, d)]));
        });
        const knot = loc(at(0, -1.9), yaw, [0, 0.55, 0.5]);
        rope(0, knot, hold[0]); rope(1, hold[0], hold[1]); rope(2, hold[1], hold[2]);
        // behind them the ditch goes on
        const p3: V3 = [cx - 0.35, 0.06, -3.3], hit = blow(t, 0.95), h = rodAt(hoes[0], p3, 0.35, [0, lerp(1.35, 0.95, hit), 0.34], lerp(0.1, 2.3, hit));
        put(t, "dan", 0, p3, { yaw: 0.35, ...h, bow: 0.1 + 0.4 * hit });
        break;
      }
      case "noi_day_1866": {
        const cx = KL.CT.x, lift = 0.5 + 0.5 * Math.sin(t * 7), rally = on(t, m.rise ?? 61.5, 0.4);
        show(block, [cx, 0.06, 0.6], 0).scale.set(1.9, 0.85, 1);
        const y = 0.06 + 0.925 * 0.85;
        put(t, "dan", 0, [cx - 0.42, y, 0.6], { yaw: 0.12, hands: "up", k: lerp(0.3, 0.6 + 0.4 * lift, rally), expr: "stern" });
        { const p: V3 = [cx + 0.45, y, 0.6]; put(t, "dan", 6, p, { yaw: -0.1, ...rodAt(pestles[8], p, -0.1, [0, lerp(1.1, 1.5 + 0.2 * lift, rally), 0.3], lerp(0.6, 0.1, rally)), expr: "stern" }); }
        for (let i = 0; i < 8; i++) {
          const row = Math.floor(i / 4), c = i % 4, p: V3 = [cx - 1.65 + c * 1.1 + (row ? 0.2 : -0.1), 0.06, 3.0 + row * 1.25], k = rally * (0.5 + 0.5 * Math.sin(t * 7 + i * 1.3)), yaw = PI + (c - 1.5) * 0.12;
          put(t, "tho", i, p, { yaw, ...rodAt(pestles[i], p, yaw, [0, lerp(0.98, 1.35 + 0.28 * k, rally), 0.32], lerp(0.2, -0.12, rally)), expr: "stern" });
        }
        break;
      }
      case "cam_chay_voi": {
        const [nx, , nz] = KL.CT.ngoMon, run = clamp01((lt + 0.15) / 1.5), lose = on(t, m.lose ?? 67.6, 0.55), back = lose * 1.2;
        for (let i = 0; i < 6; i++) {
          const row = Math.floor(i / 3), c = (i % 3) - 1, hit = run < 1 ? 0.5 : blow(t, 0.72, i * 0.31), lunge = run < 1 ? 0 : 0.3 * hit * (1 - lose);
          const p: V3 = [nx + c * 1.05 + (row ? 0.45 : 0), 0, nz + lerp(8.4, 3.3, run) + row * 1.25 + back - lunge], yaw = PI + 0.05 * c;
          const h = rodAt(pestles[i], p, yaw, [0, lerp(1.28, 0.9, lose), 0.33], lerp(lerp(0.1, 1.45, run < 1 ? 0.35 : hit), 1.9, lose));
          put(t, "tho", i, p, { yaw, walk: run < 1 || (lose > 0.05 && lose < 0.95), ...h, bow: 0.1 + 0.16 * (run < 1 ? 0.5 : hit) + 0.2 * lose, look: 0.35 * lose, expr: lose > 0.5 ? "nervous" : "stern" });
        }
        for (let i = 0; i < 4; i++) {
          const push = 0.16 * Math.max(0, Math.sin(t * 4.3 + i)) + 0.55 * lose;
          put(t, "linh", i, [nx - 1.35 + i * 0.9, 0, nz + 1.75 + push], { yaw: 0, hands: "spear", bow: 0.1 + 0.3 * push, expr: "stern" });
        }
        break;
      }
      case "doi_ten_khiem_cung": {
        const gz = KL.KC.gateZ, z = gz + 1.78, yS = m.signY ?? 3.3; // height of the board that hangs now (khiemLang.ts moves it)
        [-1, 1].forEach((s, i) => {
          const p: V3 = [kx + s * 1.5, 0, gz + 3.3], yaw = -s * 0.55 + PI, u = ((t * 1.6 + i * 0.5) % 1 + 1) % 1, a = u < 0.5 ? u * 2 : 2 - u * 2, hi: V3 = [0.05, lerp(1.08, 1.62, a), 0.3], lo: V3 = [-0.05, lerp(1.62, 1.08, a), 0.3];
          put(t, "tho", i, p, { yaw, hands: "reach", at: lo, at2: hi, bow: 0.06 + 0.08 * a, look: -0.35 });
          const ring: V3 = [kx + s * 1.15, 3.92, z + 0.1];
          rope(i * 2, ring, loc(p, yaw, [0, 1.02, 0.3]));
          rope(i * 2 + 1, ring, [kx + s * 1.15, yS + 0.34, z + 0.06]);
        });
        break;
      }
      case "ky_uc_nuoi_don":
      case "minh_doan": {
        wall.visible = true;
        picQ.visible = act === "minh_doan";
        picA.visible = picB.visible = false;
        if (act === "minh_doan") { picQ.scale.setScalar(Math.max(0.001, 0.72 * on(t, m.a + 0.1, 0.4))); break; }
        const k = on(t, m.morph ?? 72, 0.5);
        picA.visible = k < 0.5; picB.visible = k >= 0.5;
        picA.scale.set(1 - 1.9 * Math.min(0.5, k), 1, 1); picB.scale.set(0.05 + 1.9 * Math.max(0, k - 0.5), 1, 1);
        show(lampP, [wx, 0, wz + 1.15]);
        put(t, "dan", 1, [wx - 1.0, 0, wz + 0.75], { yaw: 0.85, hands: "reach", at: [-0.3, 1.25 + 0.16 * Math.sin(t * 8), 0.34], at2: [0.3, 1.25 - 0.16 * Math.sin(t * 8), 0.34], bow: 0.12, expr: "nervous" });
        put(t, "dan", 2, [wx + 0.85, 0, wz + 0.55], { yaw: -0.75, hands: "mouth", bow: 0.18 + 0.05 * Math.sin(t * 6), expr: "shock" });
        break;
      }
      case "kho_bau_phap_thuoc": {
        desk.parts.plan.visible = true;
        const c = on(t, m.chest ?? 75.8, 0.35) * (1 - on(t, (m.chest ?? 75.8) + 1.9, 0.3)), tap = Math.abs(Math.sin(t * 5.2));
        desk.chest.visible = c > 0.02;
        desk.chest.position.set(0.3, DESK + 0.06 + 0.1 * Math.sin(c * PI), desk.pz + 0.2);
        desk.chest.scale.setScalar(Math.max(0.01, 0.72 * c));
        french[0].put(t, { p: [-0.35, 0, desk.pz - 0.68], yaw: 0.12, hands: "reach", at: [-0.3, DESK + 0.06, 0.4], at2: [0.24, DESK + 0.07 + 0.2 * tap, 0.55], bow: 0.16, look: -0.16, expr: "stern" });
        french[1].put(t, { p: [0.72, 0, desk.pz - 0.74], yaw: -0.35, hands: "mouth", bow: 0.04 + 0.09 * Math.sin(t * 3), look: -0.1, turn: -0.15 + 0.25 * Math.sin(t * 2.2), expr: c > 0.4 ? "shock" : "neutral" });
        break;
      }
      case "mahe_dao_1913": {
        const y = KL.KC.courtY, wave = 0.5 + 0.5 * Math.sin(t * 5);
        french[0].put(t, { p: [kx - 1.15, y, -9.2], yaw: 0.35 + 0.1 * wave, hands: "point", k: wave, bow: 0.05 * wave, expr: "stern" });
        for (let i = 0; i < 4; i++) {
          const z = -8.3 - (i % 2) * 0.5 - lt * 0.95 + (i > 1 ? 1.5 : 0), x = 0.1 + (i % 2) * 0.95, p: V3 = [kx + x, lerp(y, 0.66, clamp01((-11.6 - z) / 0.35)), z], c: V3 = [-0.2, 1.38, -0.02], rx = -1.1;
          const tool = hoes[i];
          tool.visible = true;
          tool.position.set(...loc(p, PI, c));
          tool.rotation.set(rx, PI, 0, "YXZ");
          put(t, "tho", i, p, { yaw: PI, walk: true, hands: "reach", at: [c[0], c[1] - 0.34 * Math.cos(rx), c[2] - 0.34 * Math.sin(rx)], at2: [0.26, 0.82, 0.08 * Math.sin(t * 7 + i)] });
        }
        break;
      }
      case "nguyen_huu_bai": {
        const y = KL.KC.courtY, no = Math.sin(t * 6), push = on(t, m.a + 0.15, 0.35);
        put(t, "van", 0, [kx - 0.66, y, -9.0], { yaw: PI / 2 - 0.5, hands: "reach", at: [-0.42, lerp(0.9, 1.34, push), 0.28], at2: [0.16, lerp(0.9, 1.36 + 0.03 * no, push), lerp(0.25, 0.47, push)], turn: 0.28 * no * push, expr: "stern" });
        const back = 0.22 * push;
        french[0].put(t, { p: [kx + 0.72 + back, y, -9.0], yaw: -0.85, hands: "reach", at: [-0.1, 1.28 + 0.12 * Math.sin(t * 7), 0.44], at2: [0.34, 1.2 - 0.1 * Math.sin(t * 7), 0.34], bow: 0.08 + 0.05 * Math.sin(t * 7), look: -0.1, expr: "shock" });
        for (const s of [0, 1]) { const p: V3 = [kx + 0.35 + s * 0.95, y, -11.0], c: V3 = [0, 0.86, 0.3]; put(t, "tho", s, p, { yaw: -0.2, ...rodAt(hoes[s], p, -0.2, c, 3.0), turn: s ? 0.35 : -0.35, expr: "nervous" }); }
        break;
      }
      case "dao_10_ngay_khong": {
        const hz = KL.KC.hoaKhiemZ, stop = on(t, m.empty ?? 89, 0.35);
        [-1, 1].forEach((s, i) => {
          const p: V3 = [kx + s * 0.95, 0.28, hz + 0.25], yaw = -s * 0.7, hit = blow(t, 0.84, i * 0.5) * (1 - stop) + 0.9 * stop;
          put(t, "tho", i, p, { yaw, ...rodAt(hoes[i], p, yaw, [0, lerp(1.34, 0.96, hit), 0.34], lerp(-0.45, 2.35, hit) + 0.55 * stop), bow: 0.08 + 0.36 * hit - 0.2 * stop, look: 0.3 * stop, turn: stop * 0.45 * Math.sin(t * 9), expr: stop > 0.5 ? "nervous" : "neutral" });
        });
        french[0].put(t, { p: [kx - 0.15, 0.67, hz - 2.35], yaw: 0.05, hands: stop > 0.4 ? "cap" : "point", k: 0.5 + 0.5 * Math.sin(t * 5), bow: 0.12 + 0.3 * stop, look: 0.35 * stop, expr: stop > 0.4 ? "shock" : "stern" });
        break;
      }
      case "mo_gia_hay_that": {
        const hop = (a: number) => { const u = clamp01((t - a) / 0.55); return 0.12 * Math.sin(u * PI); }, y = 0.62;
        twins.forEach((o, i) => { const a = (i ? m.real : m.fake) ?? 90.5, h = hop(a) + (i ? 0 : hop(m.again ?? 92.8)); show(o, [i ? 1.02 : -1.02, y, 3.75], i ? -0.12 : 0.12, 1 + h); });
        break;
      }
      case "khong_chi_ra_duoc": {
        desk.parts.relief.visible = true;
        desk.marks.forEach((q, i) => {
          const a = m.a + 0.1 + i * 0.2, d = clamp01((t - a) / 0.22), off = on(t, (m.off ?? 97) + i * 0.05, 0.22), P = desk.QS[i];
          q.visible = d > 0 && off < 0.98;
          q.position.set(P[0], DESK + 0.17 + 0.9 * (1 - d * d), desk.mz + P[2]);
          q.scale.setScalar(Math.max(0.01, 0.34 * (1 - off)));
        });
        break;
      }
      case "so_200_khac": {
        desk.parts.mag.visible = true;
        desk.bars.forEach((b, i) => (b.scale.x = Math.max(0.001, on(t, i ? (m.mark2 ?? 102) : (m.mark ?? 98), 0.5))));
        { const u = clamp01((t - (m.name ?? 101)) / 0.6); desk.parts.mag.scale.setScalar(1 + 0.07 * Math.sin(u * PI)); desk.parts.mag.rotation.z = 0.02 * Math.sin(t * 2.4); }
        break;
      }
      case "hai_tram_linh_canh": {
        const o = KL.PINE_SLOPE, yawOf = (row: number) => 0.9 * on(t, (m.turn ?? 104.5) + row * 0.05, 0.4);
        show(guards.group, [...o]);
        guards.pose(yawOf);
        for (let i = 0; i < CROWD_X; i++) { const p = crowdAt(i), k = Math.max(0, Math.sin((t - m.a) * 5.2)) * (1 - yawOf(0)); put(t, "linh", i, [o[0] + p[0], 0.05 * k, o[2]], { yaw: yawOf(0), hands: "spear", expr: "stern" }); }
        break;
      }
      case "ngoi_mo_rung_thong": {
        // at "hai trăm người" two hundred lights come up round the tomb, at "bị giết" they go out
        lights.visible = t > (m.on ?? 109) - 0.05;
        const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), P = new THREE.Vector3(), S = new THREE.Vector3();
        for (let i = 0; i < 200; i++) {
          const k = clamp01((t - (m.on ?? 109) - i * 0.0035) / 0.14) * (1 - clamp01((t - (m.out ?? 110) - ((i * 73) % 200) * 0.0032) / 0.12)), s = Math.max(0.001, k * (0.95 + 0.12 * Math.sin(t * 12 + i)));
          spark.setMatrixAt(i, M.compose(P.set(...spot(i)), Q, S.set(s, s, s)));
        }
        spark.instanceMatrix.needsUpdate = true;
        break;
      }
      case "ket_con_so_200": {
        const [qx, , qz] = KL.KC.tieuKhiem, k = on(t, m.a + 0.05, 0.35);
        show(q200, [qx, 2.45 + 0.05 * Math.sin(t * 2.2), qz - 9.9], 0, 0.72 * k);
        break;
      }
      default:
        break;
    }
  };
  return { update };
};
