// EP14 (lễ phát lịch ở Ngọ Môn): building blocks. Glazed hip roofs with lifted corners, the calendar book, the yellow table and
// dragon chest, litter, drum, bell and flags, all built in code (people: phatLichPeople.ts, animals: phatLichBeasts.ts).
// Metres, front = +z.
import * as THREE from "three";
import { ctex, roofHD } from "../engine/paint";
import { Batch, box, boxC, figure, flat, glow, lam, rod } from "../kit";
import { lerp, type V3 } from "../spec";
import { paintColumn, paintHan } from "./phatLichHan";

export const C = {
  gold: "#f2bd35", yellow: "#f5c93f", red: "#c5342b", dark: "#7a231f", wood: "#8a4a2a", ink: "#241c22", cream: "#f3e6c6", green: "#2f9160", jade: "#4fae8a", stone: "#cfc3ab", bronze: "#8d7a45",
} as const;
export const TAU = Math.PI * 2;

// ---- roofs ---------------------------------------------------------------------------------------------------------------
export const TILE_Y = () => lam("pl:tileY", () => ({ map: roofHD("#efb02c"), side: THREE.DoubleSide }));
export const TILE_G = () => lam("pl:tileG", () => ({ map: roofHD("#2f9a63"), side: THREE.DoubleSide }));

type Roof = { readonly w: number; readonly d: number; readonly y: number; readonly h: number; readonly x?: number; readonly z?: number; readonly w1?: number; readonly d1?: number; readonly up?: number; readonly tile: THREE.Material; readonly ridge?: boolean };
/** hip roof on a w x d eave at height y, rising h to a w1 x d1 top (d1 = 0: a ridge), concave slopes, corners lifted by `up` */
export const roof = (b: Batch, o: Roof) => {
  const { w, d, y, h, x = 0, z = 0, w1 = Math.max(0.2, w - d * 0.92), d1 = 0, up = 0.55, tile, ridge = d1 === 0 } = o;
  const NU = 16, NV = 6, pos: number[] = [], uv: number[] = [], trim: number[] = [];
  const slope = Math.hypot(h, (d - d1) / 2);
  const side = (k: number) => (u: number, v: number): V3 => {
    const s = 2 * u - 1, along = k % 2 ? d : w, along1 = k % 2 ? d1 : w1, out = k % 2 ? w : d, out1 = k % 2 ? w1 : d1;
    const a = (lerp(along, along1, v) / 2) * s, q = lerp(out, out1, v) / 2, hy = y + h * (0.42 * v + 0.58 * v * v) + up * Math.abs(s) ** 5 * (1 - v) ** 2;
    return k === 0 ? [x + a, hy, z + q] : k === 1 ? [x + q, hy, z - a] : k === 2 ? [x - a, hy, z - q] : [x - q, hy, z + a];
  };
  for (let k = 0; k < 4; k++) {
    const P = side(k), L = k % 2 ? d : w;
    for (let i = 0; i < NU; i++) {
      for (let j = 0; j < NV; j++) {
        const u0 = i / NU, u1 = (i + 1) / NU, v0 = j / NV, v1 = (j + 1) / NV;
        for (const [u, v] of [[u0, v0], [u1, v0], [u1, v1], [u0, v0], [u1, v1], [u0, v1]] as const) { pos.push(...P(u, v)); uv.push((u * L) / 4, (v * slope) / 4); }
      }
      const A = P(i / NU, 0), B = P((i + 1) / NU, 0), dn = 0.2;
      trim.push(A[0], A[1] - dn, A[2], B[0], B[1] - dn, B[2], ...B, A[0], A[1] - dn, A[2], ...B, ...A);
    }
    if (up > 0) for (let j = 0; j < NV; j++) b.add(rod(P(0, j / NV), P(0, (j + 1) / NV), 0.13, 6), flat(C.cream));
  }
  const mk = (p: number[], q?: number[]) => { const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); if (q) g.setAttribute("uv", new THREE.Float32BufferAttribute(q, 2)); g.computeVertexNormals(); return g; };
  b.add(mk(pos, uv), tile).add(mk(trim), lam("pl:eave", () => ({ color: C.gold, side: THREE.DoubleSide }))).add(boxC(x, y + 0.02, z, w - 0.4, 0.08, d - 0.4), flat("#8c3a2c"));
  if (ridge) {
    b.add(boxC(x, y + h + 0.1, z, w1 + 0.3, 0.42, 0.3), flat(C.cream));
    for (const s of [-1, 1]) b.add(rod([x + s * (w1 / 2), y + h + 0.2, z], [x + s * (w1 / 2 + 0.55), y + h + 0.95, z], 0.13, 6), flat(C.cream)).add(new THREE.SphereGeometry(0.2, 8, 6).translate(x + s * (w1 / 2 + 0.55), y + h + 1.0, z), flat(C.gold));
    b.add(new THREE.SphereGeometry(0.3, 12, 8).translate(x, y + h + 0.62, z), flat("#e8632c")); // flaming jewel between the two dragons
    for (const s of [-1, 1]) b.add(new THREE.TorusGeometry(0.32, 0.09, 6, 12, Math.PI * 1.2).rotateZ(s > 0 ? -0.3 : 0.5).translate(x + s * 0.85, y + h + 0.42, z), flat(C.jade));
  }
};

// ---- calendars -----------------------------------------------------------------------------------------------------------
const coverTex = () => ctex("plCover", 512, 700, (g) => {
  g.fillStyle = "#f0b72c"; g.fillRect(0, 0, 512, 700);
  g.strokeStyle = "#c5342b"; g.lineWidth = 14; g.strokeRect(24, 24, 464, 652); g.lineWidth = 5; g.strokeRect(46, 46, 420, 608);
  for (const [x, y] of [[95, 95], [417, 95], [95, 605], [417, 605]]) for (const r of [34, 22, 10]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.lineWidth = 5; g.stroke(); }
  g.fillStyle = "#fff3d2"; g.fillRect(146, 190, 220, 320); g.lineWidth = 8; g.strokeRect(146, 190, 220, 320);
  paintHan(g, "lich", 160, 252, 192, "#241c22");
});
const NUM = "一二三四五六七八九十";
/** day of the month as it is written in the calendar: 初一 … 十五 … 二十九 */
export const dayHan = (d: number) => (d <= 10 ? "初" + NUM[d - 1] : d < 20 ? "十" + NUM[d - 11] : d === 20 ? "二十" : d < 30 ? "二十" + NUM[d - 21] : "三十");
/** one page = one month: red heading (正月大: first month, 30 days), then a cell a day read from the right, good 吉 or bad 凶 */
export const pageTex = (i = 0) => ctex(`plPage${i}`, 1024, 1360, (g, r) => {
  const big = i % 2 === 0, head = `${i === 0 ? "正" : NUM[i]}月${big ? "大" : "小"}`;
  g.fillStyle = "#fff6e0"; g.fillRect(0, 0, 1024, 1360);
  g.strokeStyle = "#c5342b"; g.lineWidth = 12; g.strokeRect(48, 48, 928, 1264);
  g.fillStyle = "#c5342b"; g.fillRect(48, 48, 928, 176);
  [...head].reverse().forEach((c, k) => paintHan(g, c, 512 - (head.length * 150) / 2 + k * 150, 66, 140, "#fff6e0"));
  const NX = 6, NY = 5, X = 48, Y = 224, W = 928 / NX, H = 1088 / NY;
  for (let d = 1; d <= (big ? 30 : 29); d++) {
    const x0 = X + (NX - 1 - ((d - 1) % NX)) * W, y0 = Y + Math.floor((d - 1) / NX) * H, name = dayHan(d), good = r() < 0.55, sz = name.length > 2 ? 56 : 72;
    paintColumn(g, name, x0 + W - sz - 12, y0 + 18, sz, "#2b2228");
    paintHan(g, good ? "吉" : "凶", x0 + 12, y0 + 22, 52, good ? "#c5342b" : "#4a4048");
  }
  g.strokeStyle = "#8c6a4a"; g.lineWidth = 4;
  for (let x = 1; x < NX; x++) { g.beginPath(); g.moveTo(X + x * W, Y); g.lineTo(X + x * W, 1312); g.stroke(); }
  for (let y = 1; y < NY; y++) { g.beginPath(); g.moveTo(X, Y + y * H); g.lineTo(976, Y + y * H); g.stroke(); }
});
export const COVER = () => lam("pl:cover", () => ({ map: coverTex() }), 1, true);
export const PAGE = (i = 0) => lam(`pl:page${i}`, () => ({ map: pageTex(i), side: THREE.DoubleSide }), 0.6, true);

/** closed calendar lying flat, cover up, its foot toward +z (0.44 x 0.6 x 0.1 m) */
export const bookGeo = (b: Batch, m?: THREE.Matrix4) => {
  b.add(boxC(0, 0.05, 0, 0.41, 0.075, 0.57), figure("#fff6e0"), m).add(boxC(0, 0.008, 0, 0.44, 0.016, 0.6), figure(C.gold), m).add(boxC(-0.215, 0.05, 0, 0.02, 0.1, 0.6), figure("#c5342b"), m);
  const g = new THREE.PlaneGeometry(0.44, 0.6).rotateX(-Math.PI / 2).translate(0, 0.0945, 0);
  b.add(boxC(0, 0.09, 0, 0.44, 0.008, 0.6), figure(C.gold), m).add(g, COVER(), m);
};
export const makeBook = (s = 1) => { const g = new THREE.Group(), b = new Batch(); bookGeo(b); b.build(g); g.scale.setScalar(s); return g; };

/** the back of a leaf: the same month printed the right way round (a double-sided plane would show it mirrored) */
const PAGE_BACK = (i: number) => lam(`pl:pageBack${i}`, () => { const t = pageTex(i).clone(); t.wrapS = THREE.RepeatWrapping; t.repeat.x = -1; t.offset.x = 1; t.needsUpdate = true; return { map: t, side: THREE.BackSide }; }, 0.6, true);
const PAGE_FRONT = (i: number) => lam(`pl:pageFront${i}`, () => ({ map: pageTex(i), side: THREE.FrontSide }), 0.6, true);
/** open calendar with pages that turn: pose(open 0..1, page 0..n) */
export const makeOpenBook = (w = 2.1, h = 2.8, n = 5) => {
  const g = new THREE.Group(), b = new Batch();
  b.add(boxC(w / 2, 0.02, 0, w + 0.14, 0.05, h + 0.14), figure("#c5342b")).add(boxC(w / 2, 0.11, 0, w, 0.13, h), figure("#fff1d2")).add(boxC(0, 0.05, 0, 0.22, 0.12, h + 0.14), figure("#a32a24"));
  b.build(g);
  const right = new THREE.Mesh(new THREE.PlaneGeometry(w, h).rotateX(-Math.PI / 2).translate(w / 2, 0.181, 0), PAGE(1)); right.receiveShadow = true; g.add(right);
  const cover = new THREE.Group(), cb = new Batch(), cg = new THREE.PlaneGeometry(w + 0.14, h + 0.14).rotateX(-Math.PI / 2).translate(w / 2, 0.026, 0);
  cb.add(boxC(w / 2, 0, 0, w + 0.14, 0.05, h + 0.14), figure(C.gold)).add(cg, COVER()).add(boxC(w / 2, -0.05, 0, w, 0.05, h), figure("#fff1d2"));
  const inside = new THREE.PlaneGeometry(w, h).rotateX(Math.PI / 2).rotateY(Math.PI).translate(w / 2, -0.079, 0);
  cb.add(inside, PAGE(0)); cb.build(cover); cover.position.y = 0.21; g.add(cover);
  // leaves: bent strips, so that a turning page curls
  const leaves = Array.from({ length: n }, (_, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h, 14, 1), PAGE_FRONT((i % 3) + 1)); m.castShadow = m.receiveShadow = true; const k = new THREE.Mesh(m.geometry, PAGE_BACK((i % 3) + 1)); k.receiveShadow = true; m.add(k); g.add(m); return m; });
  return {
    group: g,
    pose: (open: number, page: number) => {
      cover.rotation.z = Math.PI * open;
      leaves.forEach((m, i) => {
        const k = THREE.MathUtils.clamp(page - i, 0, 1), P = m.geometry.getAttribute("position") as THREE.BufferAttribute;
        m.visible = open > 0.9;
        const bend = Math.sin(Math.PI * k) * 0.9;
        for (let q = 0; q < P.count; q++) {
          const u = (q % 15) / 14, row = q < 15 ? -1 : 1, a = Math.PI * k + bend * (u - 0.35) * (k < 0.5 ? -1 : -0.6);
          P.setXYZ(q, Math.cos(a) * u * w, 0.186 + (n - i) * 0.004 * (1 - k) + i * 0.004 * k + Math.max(0, Math.sin(a)) * u * w + 0.125 * k, (row * h) / 2);
        }
        P.needsUpdate = true; m.geometry.computeVertexNormals(); m.geometry.computeBoundingSphere();
      });
    },
  };
};

// ---- court furniture -----------------------------------------------------------------------------------------------------
const clothTex = () => ctex("plCloth", 512, 256, (g) => {
  g.fillStyle = "#f3b92f"; g.fillRect(0, 0, 512, 256);
  g.fillStyle = "#c5342b"; g.fillRect(0, 222, 512, 14); g.fillRect(0, 20, 512, 6);
  g.strokeStyle = "#d9822a"; g.lineWidth = 7;
  for (let i = 0; i < 4; i++) { const x = 64 + i * 128; for (const r of [36, 23, 10]) { g.beginPath(); g.arc(x, 122, r, 0.4, 5.6); g.stroke(); } g.beginPath(); g.moveTo(x - 54, 178); g.quadraticCurveTo(x, 146, x + 54, 178); g.stroke(); }
});
export const CLOTH = () => lam("pl:cloth", () => ({ map: clothTex() }), 0.9);
/** table under a yellow cloth down to the ground: w x h x d */
export const clothTable = (b: Batch, w: number, h: number, d: number, m?: THREE.Matrix4) => {
  b.add(boxC(0, h - 0.03, 0, w + 0.16, 0.07, d + 0.16), flat("#e9a823"), m).add(box(-w / 2, 0.04, -d / 2, w / 2, h - 0.06, d / 2, 1.1), CLOTH(), m);
  for (const s of [-1, 1]) for (const q of [-1, 1]) b.add(new THREE.SphereGeometry(0.075, 8, 6).translate(s * (w / 2 + 0.05), h - 0.12, q * (d / 2 + 0.05)), flat(C.red), m).add(rod([s * (w / 2 + 0.05), h - 0.5, q * (d / 2 + 0.05)], [s * (w / 2 + 0.05), h - 0.14, q * (d / 2 + 0.05)], 0.035, 6), flat(C.red), m);
};
const dragonTex = () => ctex("plDragon", 768, 384, (g) => {
  g.fillStyle = "#b52a25"; g.fillRect(0, 0, 768, 384); g.strokeStyle = "#f5c443"; g.lineWidth = 12; g.strokeRect(18, 18, 732, 348); g.lineWidth = 4; g.strokeRect(36, 36, 696, 312);
  g.lineCap = g.lineJoin = "round";
  const body = Array.from({ length: 60 }, (_, i) => { const u = i / 59; return [170 + u * 470, 200 + Math.sin(u * 9.2 + 0.5) * 72 * (1 - 0.25 * u)] as const; });
  const line = (w: number, c: string) => { g.strokeStyle = c; g.beginPath(); body.forEach(([x, y], i) => { g.lineWidth = w; if (i) g.lineTo(x, y); else g.moveTo(x, y); }); g.stroke(); };
  line(44, "#7a1f1b"); line(32, "#f5c443"); g.setLineDash([3, 15]); line(24, "#d98f22"); g.setLineDash([]);
  for (const i of [12, 24, 38, 50]) { const [x, y] = body[i]; g.strokeStyle = "#f5c443"; g.lineWidth = 9; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + 16 * s, y + 50); g.lineTo(x + 36 * s, y + 62); g.stroke(); } }
  const [hx, hy] = body[0]; g.fillStyle = "#f5c443"; g.beginPath(); g.ellipse(hx - 26, hy, 52, 36, 0, 0, 7); g.fill(); g.fillStyle = "#241c22"; g.beginPath(); g.arc(hx - 36, hy - 10, 8, 0, 7); g.fill();
  g.strokeStyle = "#f5c443"; g.lineWidth = 9; for (const q of [[-10, -78], [22, -74], [-96, 34], [-104, -8]]) { g.beginPath(); g.moveTo(hx - 24, hy); g.quadraticCurveTo(hx + q[0] - 16, hy + q[1] * 0.4, hx + q[0], hy + q[1]); g.stroke(); }
  g.fillStyle = "#ffe9a8"; g.beginPath(); g.arc(82, 118, 26, 0, 7); g.fill(); g.strokeStyle = "#f08a2c"; g.lineWidth = 7; g.stroke();
  g.strokeStyle = "#f5c443"; g.lineWidth = 6; for (const [x, y] of [[640, 92], [300, 314], [560, 306], [250, 88]]) for (const r of [24, 13]) { g.beginPath(); g.arc(x, y, r, 2.6, 6.8); g.stroke(); }
});
const DRAGON = () => lam("pl:dragon", () => ({ map: dragonTex() }), 0.8);
/** red lacquer chest with a gold dragon on its front, w wide; open(k) lifts the lid */
export const makeChest = (w = 1.5) => {
  const h = w * 0.5, d = w * 0.6, g = new THREE.Group(), lid = new THREE.Group(), b = new Batch(), l = new Batch(), T = w * 0.045;
  b.add(boxC(0, T / 2, 0, w, T, d), flat("#a32a24")).add(boxC(0, h / 2, -d / 2 + T / 2, w, h, T), flat("#a32a24")).add(boxC(0, h / 2, d / 2 - T / 2, w, h, T), flat("#a32a24"));
  for (const s of [-1, 1]) b.add(boxC(s * (w / 2 - T / 2), h / 2, 0, T, h, d), flat("#a32a24"));
  b.add(new THREE.PlaneGeometry(w * 0.985, h * 0.97).translate(0, h / 2, d / 2 + 0.006), DRAGON());
  for (const s of [-1, 1]) for (const q of [-1, 1]) b.add(boxC(s * (w / 2 + 0.004), h / 2, q * (d / 2 + 0.004), w * 0.07, h * 1.01, w * 0.07), flat(C.gold));
  b.add(boxC(0, -0.05, 0, w * 1.06, 0.1, d * 1.08), flat(C.gold)); b.build(g);
  l.add(new THREE.CylinderGeometry(d / 2, d / 2, w, 20, 1, false, 0, Math.PI).rotateZ(Math.PI / 2).rotateX(-Math.PI / 2).scale(1, 0.5, 1).translate(0, 0, d / 2), flat("#c5342b"));
  for (const s of [-1, 0, 1]) l.add(new THREE.CylinderGeometry(d / 2 + 0.015, d / 2 + 0.015, w * 0.07, 20, 1, false, 0, Math.PI).rotateZ(Math.PI / 2).rotateX(-Math.PI / 2).scale(1, 0.5, 1).translate(s * w * 0.465, 0, d / 2), flat(C.gold));
  l.add(boxC(0, 0.02, d + 0.02, w * 0.16, w * 0.13, 0.05), flat(C.gold)).add(boxC(0, 0.0, d / 2, w, 0.03, d), flat("#7a1f1b"));
  l.build(lid); lid.position.set(0, h, -d / 2); g.add(lid);
  const books = new THREE.Group(), kb = new Batch();
  for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) bookGeo(kb, new THREE.Matrix4().makeTranslation((i - 1) * w * 0.3, h * 0.62 + (j ? 0.02 : 0), 0).multiply(new THREE.Matrix4().makeScale(w * 0.62, 1, (d / 0.6) * 0.9)));
  kb.build(books); g.add(books);
  const shine = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.9, d * 0.9).rotateX(-Math.PI / 2).translate(0, h * 0.6, 0), glow("#ffd45a", 1.5)); g.add(shine);
  return { group: g, h, d, open: (k: number) => { lid.rotation.x = -1.95 * k; books.visible = shine.visible = k > 0.03; } };
};

// ---- parasols, flags, litter ---------------------------------------------------------------------------------------------
/** Rich 2-tier fringed Vietnamese imperial royal parasol (`Lộng vàng cung đình`) */
export const parasol = (b: Batch, x: number, z: number, H = 3.4, r = 1.0, col: string = C.yellow, y = 0) => {
  b.add(rod([x, y, z], [x, y + H, z], 0.048, 8), flat(C.red))
    .add(new THREE.SphereGeometry(0.11, 10, 8).translate(x, y + H + 0.30, z), flat(C.gold))
    .add(new THREE.ConeGeometry(r * 0.62, 0.30, 24, 1).translate(x, y + H + 0.16, z), flat("#ffd23f"))
    .add(new THREE.ConeGeometry(r, 0.40, 28, 1).translate(x, y + H - 0.04, z), flat(col))
    .add(new THREE.CylinderGeometry(r * 1.01, r * 1.04, 0.34, 28, 1, true).translate(x, y + H - 0.38, z), lam(`pl:frill${col}`, () => ({ color: col, side: THREE.DoubleSide })))
    .add(new THREE.CylinderGeometry(r * 1.03, r * 1.05, 0.16, 28, 1, true).translate(x, y + H - 0.62, z), lam(`pl:tassel${col}`, () => ({ color: "#ffda4c", side: THREE.DoubleSide })))
    .add(new THREE.TorusGeometry(r, 0.04, 6, 28).rotateX(Math.PI / 2).translate(x, y + H - 0.24, z), flat(C.red))
    .add(new THREE.TorusGeometry(r * 1.02, 0.03, 6, 28).rotateX(Math.PI / 2).translate(x, y + H - 0.54, z), flat(C.gold));
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU;
    b.add(new THREE.SphereGeometry(0.042, 6, 6).translate(x + Math.cos(a) * r * 1.02, y + H - 0.69, z + Math.sin(a) * r * 1.02), flat(C.red));
  }
};
/** Vermilion & gold vertical imperial standard tablet (`Lỗ bộ / Bài / Quạt tàn`) flanking royal canopies */
export const standard = (b: Batch, x: number, z: number, H = 2.8, y = 0) => {
  b.add(rod([x, y, z], [x, y + H, z], 0.036, 8), flat("#6b3a22"))
    .add(new THREE.SphereGeometry(0.08, 8, 6).translate(x, y + H + 0.04, z), flat(C.gold))
    .add(boxC(x, y + H - 0.42, z, 0.34, 0.72, 0.045), flat(C.red))
    .add(boxC(x, y + H - 0.42, z, 0.24, 0.60, 0.055), flat(C.gold));
};
/** row of square festival flags on tall poles; wave(t) ripples the cloth */
export const makeFlags = (at: ReadonlyArray<readonly [number, number, number, number]>, H = 6.4) => {
  const g = new THREE.Group(), b = new Batch(), cloth: THREE.PlaneGeometry[] = [], COL = ["#e2453c", "#f5c93f", "#3f8fc8", "#f4efe2", "#3aa36a"];
  at.forEach(([x, y, z, s], i) => {
    b.add(rod([x, y, z], [x, y + H * s, z], 0.06 * s, 8), flat("#a8322a")).add(new THREE.SphereGeometry(0.13 * s, 8, 6).translate(x, y + H * s, z), flat(C.gold));
    for (const [k, w] of [[0, 1], [1, 0.62]] as const) {
      const geo = new THREE.PlaneGeometry(1.7 * s * w, 1.7 * s * w, 8, 2); geo.userData.s = s; geo.userData.w = w; cloth.push(geo);
      const m = new THREE.Mesh(geo, lam(`pl:flag${COL[(i + k * 2) % 5]}`, () => ({ color: COL[(i + k * 2) % 5], side: THREE.DoubleSide }), 1.4)); m.position.set(x, y + H * s - 1.05 * s, z + k * 0.02); m.castShadow = true; g.add(m);
      geo.userData.home = (geo.getAttribute("position") as THREE.BufferAttribute).clone(); geo.userData.k = k; geo.userData.i = i;
    }
  });
  b.build(g);
  return { group: g, wave: (t: number) => { for (const geo of cloth) { const P = geo.getAttribute("position") as THREE.BufferAttribute, Q = geo.userData.home as THREE.BufferAttribute, { s, w, k, i } = geo.userData, off = 0.85 * s; for (let q = 0; q < P.count; q++) { const x = Q.getX(q) + 0.85 * s * w, u = (x + (k ? 0.32 * s : 0)) / (1.7 * s); P.setXYZ(q, x + (k ? 0.32 * s : 0), Q.getY(q) - u * u * 0.22 * s, Math.sin(t * 5.2 - u * 4.5 + i) * 0.2 * s * u + (k ? 0.03 : 0)); } void off; P.needsUpdate = true; geo.computeVertexNormals(); } } };
};
/** the king's litter: closed yellow curtains, gold roof, two long poles along z (the king is never shown) */
export const makeLitter = () => {
  const g = new THREE.Group(), b = new Batch();
  b.add(boxC(0, 1.12, 0, 1.5, 0.14, 1.7), flat(C.red)).add(boxC(0, 1.24, 0, 1.56, 0.08, 1.76), flat(C.gold));
  for (const x of [-0.68, 0.68]) { for (const z of [-0.78, 0.78]) b.add(rod([x, 1.2, z], [x, 2.7, z], 0.055, 8), flat(C.red)); b.add(rod([x, 1.02, -2.7], [x, 1.02, 2.7], 0.065, 8), flat(C.dark)); for (const s of [-1, 1]) b.add(new THREE.SphereGeometry(0.11, 10, 8).translate(x, 1.02, 2.7 * s), flat(C.gold)); }
  for (const s of [-1, 1]) { b.add(boxC(0, 1.98, s * 0.76, 1.26, 1.4, 0.05, 0), flat("#f7cf4a")); for (let i = -2; i <= 2; i++) b.add(rod([i * 0.25, 1.3, s * 0.79], [i * 0.25, 2.66, s * 0.79], 0.03, 6), flat("#e0a324")); b.add(boxC(s * 0.66, 1.98, 0, 0.05, 1.4, 1.46), flat("#f7cf4a")); }
  roof(b, { w: 2.2, d: 2.4, y: 2.72, h: 0.75, w1: 0.5, d1: 0, up: 0.22, tile: flat("#f0b02a"), ridge: false });
  b.add(new THREE.SphereGeometry(0.17, 12, 10).translate(0, 3.58, 0), flat("#e8632c")).add(boxC(0, 2.62, 0.84, 1.5, 0.16, 0.05), flat(C.red)); b.build(g);
  return g;
};

// ---- drum and bell -------------------------------------------------------------------------------------------------------
export const makeDrum = () => {
  const g = new THREE.Group(), s = new THREE.Group(), b = new Batch(), f = new Batch();
  const prof = [[0.82, -0.7], [0.94, -0.4], [0.99, 0], [0.94, 0.4], [0.82, 0.7]].map(([r, y]) => new THREE.Vector2(r, y));
  b.add(new THREE.LatheGeometry(prof, 32).rotateX(Math.PI / 2), flat("#c5342b"));
  for (const q of [-1, 1]) { b.add(new THREE.CylinderGeometry(0.83, 0.83, 0.03, 32).rotateX(Math.PI / 2).translate(0, 0, q * 0.705), flat("#fbeecb")).add(new THREE.TorusGeometry(0.83, 0.05, 8, 36).translate(0, 0, q * 0.68), flat(C.gold)); for (let i = 0; i < 20; i++) { const a = (i / 20) * TAU; b.add(new THREE.SphereGeometry(0.035, 6, 5).translate(Math.cos(a) * 0.9, Math.sin(a) * 0.9, q * 0.56), flat(C.gold)); } b.add(new THREE.TorusGeometry(0.3, 0.03, 6, 26).translate(0, 0, q * 0.725), flat("#c5342b")); }
  b.build(s); s.position.y = 1.75; g.add(s);
  for (const x of [-1.08, 1.08]) f.add(boxC(x, 1.05, 0, 0.16, 2.1, 0.2), flat(C.dark)).add(boxC(x, 0.08, 0, 0.3, 0.16, 1.4), flat(C.dark)).add(new THREE.SphereGeometry(0.13, 10, 8).translate(x, 2.2, 0), flat(C.gold));
  f.add(boxC(0, 0.55, 0, 2.1, 0.14, 0.16), flat(C.dark)); f.build(g);
  return { group: g, skin: s };
};
export const makeBell = () => {
  const g = new THREE.Group(), s = new THREE.Group(), b = new Batch(), f = new Batch(), br = lam("pl:bronze", () => ({ color: "#b98f3c" }), 0.8);
  b.add(new THREE.LatheGeometry([[0.02, 0], [0.34, -0.02], [0.5, -0.16], [0.56, -0.5], [0.6, -1.0], [0.68, -1.3], [0.78, -1.45], [0.7, -1.47]].map(([r, y]) => new THREE.Vector2(r, y)).reverse(), 32), br);
  for (const y of [-0.42, -0.96, -1.22]) b.add(new THREE.TorusGeometry(y === -0.42 ? 0.56 : y === -0.96 ? 0.6 : 0.67, 0.03, 6, 32).rotateX(Math.PI / 2).translate(0, y, 0), flat("#8a6526"));
  for (let i = 0; i < 4; i++) { const a = (i / 4) * TAU + Math.PI / 4; b.add(boxC(0, 0, 0, 0.05, 0.5, 0.03).translate(0, -0.7, 0.58).rotateY(a), flat("#8a6526")); }
  b.add(new THREE.SphereGeometry(0.15, 12, 8).scale(1, 1, 0.4).translate(0, -1.12, 0.66), flat("#e6c060")).add(new THREE.TorusGeometry(0.16, 0.05, 8, 16).translate(0, 0.12, 0), br); b.build(s); s.position.y = 2.5; g.add(s);
  for (const x of [-1.08, 1.08]) f.add(boxC(x, 1.4, 0, 0.17, 2.8, 0.2), flat("#a8322a")).add(boxC(x, 0.08, 0, 0.3, 0.16, 1.2), flat(C.dark));
  f.add(boxC(0, 2.78, 0, 2.7, 0.2, 0.24), flat("#a8322a")); for (const x of [-1.38, 1.38]) f.add(new THREE.SphereGeometry(0.15, 10, 8).translate(x, 2.84, 0), flat(C.gold)); f.build(g);
  return { group: g, bell: s };
};

/** plaster / lacquer panels with gold frames (doors and walls of the pavilion) */
export const panelTex = () => ctex("plPanel", 512, 512, (g) => {
  g.fillStyle = "#9c2f26"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 4; i++) { const x = i * 128; g.fillStyle = "#7a231f"; g.fillRect(x, 0, 6, 512); g.strokeStyle = "#e5ad3a"; g.lineWidth = 6; g.strokeRect(x + 18, 24, 92, 250); g.strokeRect(x + 18, 300, 92, 180); g.lineWidth = 3; for (let k = 1; k < 6; k++) { g.beginPath(); g.moveTo(x + 18, 24 + k * 42); g.lineTo(x + 110, 24 + k * 42); g.moveTo(x + 18 + k * 15.4, 24); g.lineTo(x + 18 + k * 15.4, 274); g.stroke(); } }
});
/** green & gold glazed openwork tiles between stone rails (tile=1.6 maps V=0..0.4875 -> canvas y=131..256, X:Y = 2:1) */
export const parapetTex = () => ctex("plParapet", 512, 256, (g) => {
  g.fillStyle = "#e0d2b2"; g.fillRect(0, 0, 512, 256);
  g.fillStyle = "#c8b999"; g.fillRect(0, 142, 512, 4); g.fillRect(0, 240, 512, 4);
  g.fillStyle = "#4d433b"; g.fillRect(0, 146, 512, 94);
  for (let i = 0; i < 4; i++) {
    const cx = 64 + i * 128, cy = 193;
    const col = i % 2 ? "#2f9a63" : "#efb02c";
    g.strokeStyle = "#dfd2b4"; g.lineWidth = 6;
    g.strokeRect(i * 128 + 5, 149, 118, 88);
    g.strokeStyle = col; g.lineWidth = 7;
    g.beginPath(); g.ellipse(cx, cy, 42, 21, 0, 0, Math.PI * 2); g.stroke();
    g.lineWidth = 5;
    g.strokeRect(cx - 14, cy - 7, 28, 14);
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) {
      g.beginPath();
      g.moveTo(cx + sx * 29, cy + sy * 15);
      g.lineTo(cx + sx * 48, cy + sy * 24);
      g.stroke();
    }
  }
});
export const boardTex = () => ctex("plBoard", 640, 300, (g) => {
  g.fillStyle = "#1f3a6e"; g.fillRect(0, 0, 640, 300); g.strokeStyle = "#f2bd35"; g.lineWidth = 26; g.strokeRect(13, 13, 614, 274);
  paintHan(g, "mon", 80, 42, 216, "#f7cf52"); paintHan(g, "ngo", 344, 42, 216, "#f7cf52"); // read from right to left
});
/** name board of the calendar office: 欽天監, read from right to left */
export const officeTex = () => ctex("plOffice", 900, 300, (g) => {
  g.fillStyle = "#7a231f"; g.fillRect(0, 0, 900, 300); g.strokeStyle = "#f2bd35"; g.lineWidth = 26; g.strokeRect(13, 13, 874, 274);
  [..."監天欽"].forEach((c, i) => paintHan(g, c, 74 + i * 262, 40, 220, "#f7cf52"));
});

/** Traditional 2-over-5 wooden abacus (bàn tính gảy) with Blender frame + synchronized bead flicking */
export const makeAbacus = (frameModel: THREE.Object3D | null = null) => {
  const g = new THREE.Group();
  if (frameModel) {
    g.add(frameModel);
  } else {
    const b = new Batch(), wood = flat("#4a2918"), rodMat = flat("#d4a454"), brass = flat("#d9b44a");
    for (const s of [-1, 1]) {
      b.add(boxC(s * 0.268, 0.022, 0, 0.026, 0.044, 0.38), wood);
      b.add(boxC(0, 0.022, s * 0.178, 0.562, 0.044, 0.024), wood);
      b.add(boxC(s * 0.228, 0.042, -0.056, 0.092, 0.006, 0.025), brass);
      b.add(boxC(s * 0.268, 0.045, -0.056, 0.028, 0.006, 0.072), brass);
    }
    b.add(boxC(0, 0.022, -0.056, 0.514, 0.036, 0.022), wood);
    for (let i = 0; i < 9; i++) {
      const x = (i - 4) * 0.054;
      b.add(rod([x, 0.022, -0.166], [x, 0.022, 0.166], 0.0042, 8), rodMat);
    }
    b.build(g);
  }

  // a blank sheet under the frame: the beads stand out one by one against it
  const under = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.47).rotateX(-Math.PI / 2).translate(0, 0.002, 0.004), flat("#f4e8cc")); under.receiveShadow = false; g.add(under);

  const beadMat = flat("#a8341f");
  const beadGeo = new THREE.SphereGeometry(0.0225, 14, 10).scale(1.0, 0.72, 0.58);
  const heaven: THREE.Mesh[][] = [];
  const earth: THREE.Mesh[][] = [];
  for (let i = 0; i < 9; i++) {
    const x = (i - 4) * 0.054;
    const hR: THREE.Mesh[] = [];
    for (let j = 0; j < 2; j++) {
      const m = new THREE.Mesh(beadGeo, beadMat);
      m.position.set(x, 0.024, -0.148 + j * 0.026);
      m.castShadow = true;
      g.add(m);
      hR.push(m);
    }
    heaven.push(hR);
    const eR: THREE.Mesh[] = [];
    for (let j = 0; j < 5; j++) {
      const m = new THREE.Mesh(beadGeo, beadMat);
      m.position.set(x, 0.024, 0.042 + j * 0.026);
      m.castShadow = true;
      g.add(m);
      eR.push(m);
    }
    earth.push(eR);
  }

  // Bead rows along z: the bar is at -0.056, upper beads (5 each) beyond it, lower beads (1 each) before it. A bead counts when it touches the bar.
  const H = (j: number, on: boolean) => (j && on ? -0.082 : -0.153 + j * 0.026), E = (j: number, on: boolean) => (on ? -0.03 : 0.049) + j * 0.026;
  /** the sum being worked: one move per step, either the upper bead of a rod (on/off) or its lower beads (how many count) */
  const START = { h: [0, 1, 0, 0, 1, 0, 0, 1, 0], e: [0, 1, 3, 0, 2, 1, 4, 0, 2] };
  const MOVES: ReadonlyArray<readonly [rod: number, kind: "h" | "e", to: number]> = [[5, "e", 3], [5, "h", 1], [4, "e", 4], [3, "e", 2], [4, "h", 0], [6, "e", 1], [3, "h", 1], [5, "e", 0], [2, "e", 1], [6, "h", 1], [4, "e", 1], [5, "h", 0]];
  const STEP = 0.42, sm = (u: number) => { const k = Math.min(1, Math.max(0, u)); return k * k * (3 - 2 * k); };
  /** beads after t seconds of work and the point (in the abacus' own frame) where the index finger is: down on the bead it pushes, lifted between two moves */
  const pose = (t: number): { readonly x: number; readonly y: number; readonly z: number } => {
    const h = [...START.h], e = [...START.e], n = Math.max(0, Math.floor(t / STEP)), u = Math.max(0, t / STEP - n), X = (i: number) => (i - 4) * 0.054;
    const path = (i: number, kind: "h" | "e", to: number): readonly [number, number, number] => {
      if (kind === "h") return [1, H(1, !to), H(1, Boolean(to))];
      const from = e[i], j = to > from ? to - 1 : to; // pushed towards the bar from behind, or drawn back from the front
      return [j, E(j, to < from), E(j, to > from)];
    };
    let last: readonly [number, number] = [X(MOVES[0][0]), 0.1];
    for (let q = 0; q < n; q++) { const [i, kind, to] = MOVES[q % MOVES.length]; last = [X(i), path(i, kind, to)[2]]; if (kind === "h") h[i] = to; else e[i] = to; }
    const [i, kind, to] = MOVES[n % MOVES.length], [, z0, z1] = path(i, kind, to), go = sm(u / 0.36), push = sm((u - 0.46) / 0.36), lift = 0.03 * (1 - sm((u - 0.3) / 0.16)) * sm(u / 0.14);
    for (let r = 0; r < 9; r++) {
      for (let j = 0; j < 2; j++) heaven[r][j].position.z = H(j, Boolean(h[r]));
      for (let j = 0; j < 5; j++) earth[r][j].position.z = E(j, j < e[r]);
    }
    if (kind === "h") heaven[i][1].position.z = lerp(z0, z1, push);
    else for (let j = Math.min(e[i], to); j < Math.max(e[i], to); j++) earth[i][j].position.z = lerp(E(j, j < e[i]), E(j, j < to), push);
    return { x: lerp(last[0], X(i), go), y: 0.037 + lift, z: lerp(last[1], z0, go) + (z1 - z0) * push };
  };
  return { group: g, pose };
};
