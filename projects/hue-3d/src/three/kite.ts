// The Huế kite that carries Mèo Mệ in shots with no ground near the lens: a painted paper butterfly on a bamboo frame, two
// ribbon tails, a string, and a lantern after dark. Unit = height of the rider, origin = under the feet, +z = the front.
// Pure function of t: no clocks, no state.
import * as THREE from "three";
import { NOINK } from "./engine/ink";
import { twoTone } from "./engine/shade";
import { Batch, figure, glow, rod } from "./kit";

const INK = "#1d1b22", RED = "#d8432f", GOLD = "#f6c445", TEAL = "#1f8f96", VIOLET = "#6a45ad", PAPER = "#fff1d6";
const CW = 1024, CH = 800;
const SAIL_W = 1.5;

const paper = (cv: HTMLCanvasElement) => {
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  return twoTone(new THREE.MeshLambertMaterial({ map: tex, alphaTest: 0.5, side: THREE.DoubleSide }), 1.15, true);
};
const canvas = (w: number, h: number) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return [c, c.getContext("2d")!] as const; };

/** both wings and the body of the butterfly, drawn once with the ink line of the series */
const paintSail = () => {
  const [cv, g] = canvas(CW, CH);
  g.lineJoin = "round"; g.lineCap = "round";
  const shape = (pts: ReadonlyArray<readonly [number, number]>) => { // closed smooth curve through the midpoints
    g.beginPath();
    pts.forEach(([x, y], i) => { const [nx, ny] = pts[(i + 1) % pts.length], mx = (x + nx) / 2, my = (y + ny) / 2; if (i === 0) g.moveTo(mx, my); else g.quadraticCurveTo(x, y, mx, my); });
    const [x0, y0] = pts[0], [x1, y1] = pts[1]; g.quadraticCurveTo(x0, y0, (x0 + x1) / 2, (y0 + y1) / 2); g.closePath();
  };
  const fill = (c: string, line = 10) => { g.fillStyle = c; g.fill(); if (line) { g.lineWidth = line; g.strokeStyle = INK; g.stroke(); } };
  const shrink = (pts: ReadonlyArray<readonly [number, number]>, k: number) => {
    const cx = pts.reduce((n, p) => n + p[0], 0) / pts.length, cy = pts.reduce((n, p) => n + p[1], 0) / pts.length;
    return pts.map(([x, y]) => [cx + (x - cx) * k, cy + (y - cy) * k] as const);
  };
  const upper = [[10, 40], [40, -120], [190, -330], [420, -390], [520, -250], [470, -60], [330, 60], [130, 90]] as const;
  const lower = [[10, 60], [150, 70], [330, 90], [430, 210], [370, 350], [230, 390], [120, 300], [30, 190]] as const;
  for (const s of [1, -1]) {
    g.setTransform(s, 0, 0, 1, CW / 2, 400);
    shape(lower); fill(TEAL); shape(shrink(lower, 0.66)); fill(PAPER, 6);
    g.beginPath(); g.arc(255, 235, 44, 0, Math.PI * 2); fill(RED, 6);
    shape(upper); fill(RED); shape(shrink(upper, 0.72)); fill(GOLD, 6);
    g.beginPath(); g.ellipse(300, -165, 92, 78, -0.4, 0, Math.PI * 2); fill(PAPER, 6);
    g.beginPath(); g.ellipse(304, -165, 52, 44, -0.4, 0, Math.PI * 2); fill(VIOLET, 6);
    g.strokeStyle = INK; g.lineWidth = 5;
    for (const [x, y] of [[470, -300], [492, -190], [430, -40]]) { g.beginPath(); g.moveTo(60, -20); g.lineTo(x, y); g.globalAlpha = 0.28; g.stroke(); g.globalAlpha = 1; }
  }
  return paper(cv);
};
const paintTail = () => {
  const [cv, g] = canvas(64, 640);
  for (let i = 0; i < 10; i++) { g.fillStyle = i % 2 ? GOLD : RED; g.fillRect(0, i * 64, 64, 64); }
  g.fillStyle = INK; g.fillRect(0, 0, 6, 640); g.fillRect(58, 0, 6, 640); g.fillRect(0, 632, 64, 8);
  return paper(cv);
};
let mats: { sail: THREE.Material; tail: THREE.Material } | null = null;

const TAIL_N = 18, TAIL_L = 1.0, TAIL_W = 0.075;

export class Kite {
  readonly group = new THREE.Group();
  private readonly tails: THREE.Mesh[] = [];
  private readonly lantern = new THREE.Group();

  constructor() {
    mats ??= { sail: paintSail(), tail: paintTail() };
    this.group.rotation.order = "YXZ";
    this.group.visible = false;
    // the sail stands behind the rider and leans back; the wings bend away from the wind
    const g = new THREE.PlaneGeometry(SAIL_W, (SAIL_W * CH) / CW, 20, 8), p = g.getAttribute("position") as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) p.setZ(i, -0.34 * p.getX(i) * p.getX(i));
    g.rotateX(-0.3); g.translate(0, 0.5, -0.33); g.computeVertexNormals();
    this.group.add(new THREE.Mesh(g, mats.sail));
    // bamboo: foot bar, two struts to the wings, spine; the string goes down out of the picture
    const b = new Batch(), wood = figure("#c79a4e");
    b.add(rod([-0.4, -0.025, 0.02], [0.4, -0.025, 0.02], 0.02, 10), wood);
    for (const s of [-1, 1]) b.add(rod([s * 0.34, -0.025, 0.02], [s * 0.46, 0.4, -0.36], 0.011), wood);
    b.add(rod([0, 0.0, -0.26], [0, 0.78, -0.44], 0.014), wood);
    b.add(rod([0, -0.03, 0.02], [0.5, -3.6, 0.7], 0.0045, 5), figure(INK));
    b.build(this.group, { cast: false, receive: false });
    for (const s of [-1, 1]) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(TAIL_W, TAIL_L, 1, TAIL_N), mats.tail);
      m.layers.set(NOINK); m.frustumCulled = false; m.userData.side = s;
      this.tails.push(m); this.group.add(m);
    }
    this.group.children[0].layers.set(NOINK);
    const lb = new Batch(), body = new THREE.SphereGeometry(0.075, 14, 10).scale(1, 1.18, 1).translate(0, -0.2, 0);
    lb.add(body, glow("#ff9d42", 1.7));
    for (const y of [-0.115, -0.285]) lb.add(new THREE.CylinderGeometry(0.036, 0.036, 0.022, 10).translate(0, y, 0), figure("#7a2f22"));
    lb.add(rod([0, 0, 0], [0, -0.11, 0], 0.006, 5), figure(INK));
    lb.build(this.lantern, { cast: false, receive: false });
    this.lantern.position.set(0.36, -0.03, 0.02);
    this.group.add(this.lantern);
  }

  pose(t: number, lamp: boolean) {
    this.lantern.visible = lamp;
    this.lantern.rotation.set(0.1 * Math.sin(t * 2.3), 0, 0.2 * Math.sin(t * 2.9 + 1));
    for (const m of this.tails) {
      const s = m.userData.side as number, p = m.geometry.getAttribute("position") as THREE.BufferAttribute;
      for (let i = 0; i <= TAIL_N; i++) {
        const u = i / TAIL_N, a = 0.015 + 0.11 * u;
        const x = s * (0.13 + 0.16 * u) + a * Math.sin(6.4 * u - 5.6 * t + s), y = -0.04 - TAIL_L * u * 0.94, z = -0.3 + 0.12 * u * Math.cos(5.2 * u - 4.7 * t + s);
        const w = (TAIL_W / 2) * (1 - 0.25 * u);
        p.setXYZ(2 * i, x - w, y, z); p.setXYZ(2 * i + 1, x + w, y, z);
      }
      p.needsUpdate = true; m.geometry.computeVertexNormals();
    }
  }
}
