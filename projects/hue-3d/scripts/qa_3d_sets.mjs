#!/usr/bin/env node
/**
 * Automated 3D geometry, winding, support-connectivity & Z-fighting QA for hue-3d sets.
 * Compiles TypeScript sets in-memory with esbuild (no browser required) and extracts
 * triangle islands across normal & Batch-merged meshes.
 *
 * Usage:
 *   node projects/hue-3d/scripts/qa_3d_sets.mjs
 *   node projects/hue-3d/scripts/qa_3d_sets.mjs --set truongTien
 *   node projects/hue-3d/scripts/qa_3d_sets.mjs --json audit/runs/.../qa_3d.json
 */
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PROJECT_ROOT = path.resolve(__dirname, "..");
const REPO_ROOT = path.resolve(PROJECT_ROOT, "../..");
const VIDEO_PKG = path.join(REPO_ROOT, "video", "package.json");

const req = createRequire(VIDEO_PKG);
const threePkgDir = fs.realpathSync(path.join(REPO_ROOT, "video", "node_modules", "three"));
const threeModFile = path.join(threePkgDir, "build", "three.module.js");
const THREE = await import(pathToFileURL(threeModFile).href);
let esbuild;
try {
  esbuild = req("esbuild");
} catch {
  const pnpmDir = path.join(REPO_ROOT, "node_modules", ".pnpm");
  const hit = fs.readdirSync(pnpmDir).find((d) => d.startsWith("esbuild@"));
  if (!hit) throw new Error("Cannot locate esbuild in node_modules");
  esbuild = req(path.join(pnpmDir, hit, "node_modules", "esbuild"));
}

// Stub Canvas2D DOM enough for procedural textures & CanvasTexture creation in headless Node.
function installHeadlessDom() {
  const noop = () => {};
  const grad = () => ({ addColorStop: noop });
  const ctxProxy = () => {
    const fnMap = {
      createLinearGradient: grad,
      createRadialGradient: grad,
      createPattern: () => ({}),
      createImageData: (w = 64, h = 64) => ({ width: w, height: h, data: new Uint8ClampedArray(w * h * 4) }),
      getImageData: (_x, _y, w = 64, h = 64) => ({ width: w, height: h, data: new Uint8ClampedArray(w * h * 4) }),
      measureText: (txt = "") => ({ width: String(txt).length * 10 }),
    };
    return new Proxy(
      { fillStyle: "#000", strokeStyle: "#000", font: "16px sans-serif", lineWidth: 1, globalAlpha: 1, textAlign: "left", textBaseline: "top" },
      {
        get(t, k) {
          if (k in t) return t[k];
          if (k in fnMap) return fnMap[k];
          return noop;
        },
        set(t, k, v) {
          t[k] = v;
          return true;
        },
      },
    );
  };
  const makeCanvas = () => ({
    width: 256,
    height: 256,
    style: {},
    getContext: () => ctxProxy(),
    addEventListener: noop,
    removeEventListener: noop,
  });
  if (!globalThis.document) {
    globalThis.document = {
      createElement: (tag) => (tag === "canvas" ? makeCanvas() : { style: {} }),
    };
  }
}

async function bundleSets() {
  const tmpOut = path.join(REPO_ROOT, "node_modules", ".cache", "hue3d_qa_sets.mjs");
  fs.mkdirSync(path.dirname(tmpOut), { recursive: true });
  const entryCode = `
    export { SETS } from "./projects/hue-3d/src/three/sets/index.ts";
    export { TT, ttX, ttMid, TRUONG_TIEN } from "./projects/hue-3d/src/three/sets/truongTien.ts";
    export { NB_ANCHOR } from "./projects/hue-3d/src/three/sets/hueLandmarks.ts";
    export { EP03_BRIDGE } from "./projects/hue-3d/src/episodes/ep03/set.ts";
    export { EP04_BRIDGE } from "./projects/hue-3d/src/episodes/ep04/set.ts";
  `;
  const remotionStubPlugin = {
    name: "stub-runtime-only-deps",
    setup(build) {
      build.onResolve({ filter: /^three$/ }, () => ({
        path: pathToFileURL(threeModFile).href,
        external: true,
      }));
      build.onResolve({ filter: /^three\// }, (args) => {
        const sub = args.path.slice("three/".length);
        const resolved = sub.endsWith(".js") ? path.join(threePkgDir, sub) : path.join(threePkgDir, sub + ".js");
        return { path: pathToFileURL(resolved).href, external: true };
      });
      build.onResolve({ filter: /^(remotion|postprocessing)$/ }, (args) => ({ path: args.path, namespace: "stub-dep" }));
      build.onLoad({ filter: /.*/, namespace: "stub-dep" }, (args) => {
        if (args.path === "postprocessing") {
          return {
            contents: `export class Pass {} export class Effect {} export const EffectAttribute = {}; export const BlendFunction = {}; export const KernelSize = {};`,
            loader: "js",
          };
        }
        return {
          contents: `export const staticFile = (p) => p; export const spring = () => 1; export const useCurrentFrame = () => 0;`,
          loader: "js",
        };
      });
    },
  };
  await esbuild.build({
    stdin: { contents: entryCode, resolveDir: REPO_ROOT, loader: "ts" },
    bundle: true,
    platform: "node",
    format: "esm",
    outfile: tmpOut,
    plugins: [remotionStubPlugin],
    logLevel: "silent",
  });
  return import(pathToFileURL(tmpOut).href);
}

function makeSetCtx() {
  return {
    water: (g) => {
      const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ name: "__WATER__" }));
      m.name = "__WATER__";
      return m;
    },
    hills: (parent, o) => {
      const g = new THREE.ConeGeometry(40, 22, 6);
      const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: o.color || "#9ab", name: "__HILLS__" }));
      m.name = "__HILLS__";
      m.position.set(0, o.y ?? -1, o.r ?? 400);
      parent.add(m);
    },
  };
}

class UF {
  constructor(n) {
    this.p = new Int32Array(n);
    for (let i = 0; i < n; i++) this.p[i] = i;
  }
  find(x) {
    while (this.p[x] !== x) {
      this.p[x] = this.p[this.p[x]];
      x = this.p[x];
    }
    return x;
  }
  union(a, b) {
    const ra = this.find(a);
    const rb = this.find(b);
    if (ra !== rb) this.p[rb] = ra;
  }
}

/** Split any Mesh (including Batch-merged BufferGeometry) into individual triangle islands with world AABB and signed volume. */
function extractIslands(mesh, waterRef) {
  const geom = mesh.geometry;
  const pos = geom?.getAttribute?.("position");
  if (!pos || pos.count < 3) return [];
  const idx = geom.getIndex();
  const triCount = idx ? Math.floor(idx.count / 3) : Math.floor(pos.count / 3);
  if (triCount === 0) return [];

  const getIdx = (k) => (idx ? idx.getX(k) : k);
  const uf = new UF(triCount);
  const vMap = new Map();
  const Q = 500; // 2 mm spatial weld tolerance across triangles belonging to the same primitive

  const v = new THREE.Vector3();
  const mWorld = mesh.matrixWorld;
  const triVerts = new Float64Array(triCount * 9);

  for (let t = 0; t < triCount; t++) {
    for (let k = 0; k < 3; k++) {
      const vi = getIdx(t * 3 + k);
      v.fromBufferAttribute(pos, vi).applyMatrix4(mWorld);
      const base = t * 9 + k * 3;
      triVerts[base] = v.x;
      triVerts[base + 1] = v.y;
      triVerts[base + 2] = v.z;
      const key = `${Math.round(v.x * Q)},${Math.round(v.y * Q)},${Math.round(v.z * Q)}`;
      const prev = vMap.get(key);
      if (prev === undefined) vMap.set(key, t);
      else uf.union(prev, t);
    }
  }

  const groups = new Map();
  for (let t = 0; t < triCount; t++) {
    const r = uf.find(t);
    let arr = groups.get(r);
    if (!arr) {
      arr = [];
      groups.set(r, arr);
    }
    arr.push(t);
  }

  const islands = [];
  const isWater = mesh === waterRef || mesh.name === "__WATER__";
  const isHills = mesh.name === "__HILLS__";
  const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
  const anyDouble = mats.some((m) => m && m.side === THREE.DoubleSide);
  const anyTransparent = mats.some((m) => m && m.transparent);
  const anyPolyOffset = mats.some((m) => m && m.polygonOffset);

  const a = new THREE.Vector3();
  const b = new THREE.Vector3();
  const c = new THREE.Vector3();
  const e1 = new THREE.Vector3();
  const e2 = new THREE.Vector3();
  const fn = new THREE.Vector3();

  for (const tris of groups.values()) {
    let minX = Infinity, minY = Infinity, minZ = Infinity;
    let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
    let signedVol = 0;
    let area = 0;
    let sumX = 0, sumY = 0, sumZ = 0;

    for (const t of tris) {
      const o = t * 9;
      a.set(triVerts[o], triVerts[o + 1], triVerts[o + 2]);
      b.set(triVerts[o + 3], triVerts[o + 4], triVerts[o + 5]);
      c.set(triVerts[o + 6], triVerts[o + 7], triVerts[o + 8]);
      for (const p of [a, b, c]) {
        if (p.x < minX) minX = p.x;
        if (p.y < minY) minY = p.y;
        if (p.z < minZ) minZ = p.z;
        if (p.x > maxX) maxX = p.x;
        if (p.y > maxY) maxY = p.y;
        if (p.z > maxZ) maxZ = p.z;
      }
      e1.subVectors(b, a);
      e2.subVectors(c, a);
      fn.crossVectors(e1, e2);
      const triArea = 0.5 * fn.length();
      area += triArea;
      const cx = (a.x + b.x + c.x) / 3;
      const cy = (a.y + b.y + c.y) / 3;
      const cz = (a.z + b.z + c.z) / 3;
      sumX += cx * triArea;
      sumY += cy * triArea;
      sumZ += cz * triArea;
      signedVol += a.dot(fn) / 6;
    }

    if (!Number.isFinite(minX) || area < 1e-6) continue;
    const cent = new THREE.Vector3(sumX / area, sumY / area, sumZ / area);

    // Outward normal radial consistency check (detects inside-out open LatheGeometry like bells or shades)
    let outDot = 0;
    let outCount = 0;
    for (const t of tris) {
      const o = t * 9;
      a.set(triVerts[o], triVerts[o + 1], triVerts[o + 2]);
      b.set(triVerts[o + 3], triVerts[o + 4], triVerts[o + 5]);
      c.set(triVerts[o + 6], triVerts[o + 7], triVerts[o + 8]);
      e1.subVectors(b, a);
      e2.subVectors(c, a);
      fn.crossVectors(e1, e2);
      const cx = (a.x + b.x + c.x) / 3 - cent.x;
      const cy = (a.y + b.y + c.y) / 3 - cent.y;
      const cz = (a.z + b.z + c.z) / 3 - cent.z;
      const d = cx * fn.x + cy * fn.y + cz * fn.z;
      if (Math.abs(d) > 1e-6) {
        outDot += d;
        outCount++;
      }
    }

    islands.push({
      meshName: mesh.name || "(unnamed)",
      triCount: tris.length,
      minX, minY, minZ, maxX, maxY, maxZ,
      cx: (minX + maxX) / 2,
      cy: (minY + maxY) / 2,
      cz: (minZ + maxZ) / 2,
      sx: maxX - minX,
      sy: maxY - minY,
      sz: maxZ - minZ,
      signedVol,
      outDot: outCount ? outDot / area : 0,
      isWater,
      isHills,
      anyDouble,
      anyTransparent,
      anyPolyOffset,
      isLine: Boolean(mesh.isLine),
    });
  }
  return islands;
}

function aabbTouch(a, b, tol = 0.06) {
  return (
    a.minX <= b.maxX + tol &&
    a.maxX >= b.minX - tol &&
    a.minY <= b.maxY + tol &&
    a.maxY >= b.minY - tol &&
    a.minZ <= b.maxZ + tol &&
    a.maxZ >= b.minZ - tol
  );
}

function collectVisibleIslands(root) {
  root.updateMatrixWorld(true);
  const all = [];
  root.traverse((obj) => {
    // Check ancestor visibility manually
    let cur = obj;
    while (cur) {
      if (cur.visible === false) return;
      cur = cur.parent;
    }
    if (obj.isMesh) {
      const m = obj.matrixWorld.elements;
      for (let i = 0; i < 16; i++) {
        if (!Number.isFinite(m[i])) {
          all.push({ nanMatrix: true, meshName: obj.name });
          return;
        }
      }
      all.push(...extractIslands(obj, null));
    }
  });
  return all;
}

/** Find disconnected floating structural islands above `groundY` that don't touch any component anchored <= groundY. */
function findFloatingIslands(islands, { groundY = 0.25, tol = 0.07, ignoreTransparent = true, minSize = 0.04 } = {}) {
  const solid = islands.filter(
    (p) =>
      !p.nanMatrix &&
      !p.isWater &&
      !p.isHills &&
      !(ignoreTransparent && p.anyTransparent) &&
      Math.max(p.sx, p.sy, p.sz) >= minSize,
  );
  const n = solid.length;
  const grounded = new Uint8Array(n);
  const queue = [];
  for (let i = 0; i < n; i++) {
    if (solid[i].minY <= groundY) {
      grounded[i] = 1;
      queue.push(i);
    }
  }
  let head = 0;
  while (head < queue.length) {
    const u = queue[head++];
    const bu = solid[u];
    for (let v = 0; v < n; v++) {
      if (!grounded[v] && aabbTouch(bu, solid[v], tol)) {
        grounded[v] = 1;
        queue.push(v);
      }
    }
  }
  const floating = [];
  for (let i = 0; i < n; i++) {
    if (!grounded[i]) floating.push(solid[i]);
  }
  return { solidCount: n, floating };
}

function findInvertedClosedMeshes(islands) {
  return islands.filter(
    (p) =>
      !p.nanMatrix &&
      !p.anyDouble &&
      !p.isWater &&
      !p.isHills &&
      p.triCount >= 24 &&
      p.outDot < -0.05 &&
      p.signedVol < -0.02,
  );
}

function findCoplanarZFighting(islands) {
  const slabs = islands.filter(
    (p) =>
      !p.nanMatrix &&
      !p.anyTransparent &&
      !p.anyPolyOffset &&
      !p.isWater &&
      !p.isHills &&
      p.sx > 0.8 &&
      p.sz > 0.8 &&
      p.sy < 0.35 &&
      p.triCount <= 24, // flat horizontal plates/slabs only, skip rotated diagonal slender rods/rails
  );
  const hits = [];
  for (let i = 0; i < slabs.length; i++) {
    const a = slabs[i];
    for (let j = i + 1; j < slabs.length; j++) {
      const b = slabs[j];
      const ox = Math.min(a.maxX, b.maxX) - Math.max(a.minX, b.minX);
      const oz = Math.min(a.maxZ, b.maxZ) - Math.max(a.minZ, b.minZ);
      if (ox > 0.4 && oz > 0.4) {
        const dyTop = Math.abs(a.maxY - b.maxY);
        const dyBot = Math.abs(a.minY - b.minY);
        if (dyTop < 0.005 && (dyBot < 0.005 || Math.abs(a.sy - b.sy) < 0.01)) {
          hits.push({
            a: `[${a.cx.toFixed(1)},${a.cy.toFixed(2)},${a.cz.toFixed(1)}] (${a.sx.toFixed(1)}x${a.sy.toFixed(2)}x${a.sz.toFixed(1)})`,
            b: `[${b.cx.toFixed(1)},${b.cy.toFixed(2)},${b.cz.toFixed(1)}] (${b.sx.toFixed(1)}x${b.sy.toFixed(2)}x${b.sz.toFixed(1)})`,
            dyTop: Number(dyTop.toFixed(4)),
          });
        }
      }
    }
  }
  return hits;
}

/** Run structural domain checks matching specific Huế 3D set contracts + general physical grounding. */
function auditSetPose(setId, label, setDef, params, mod, checksOut) {
  const ctx = makeSetCtx();
  const dummyCam = new THREE.PerspectiveCamera(45, 9 / 16, 0.1, 2000);
  dummyCam.position.set(0, 20, 80);
  dummyCam.lookAt(0, 0, 0);
  const inst = setDef.build(ctx);
  inst.group.visible = true;
  if (inst.update) inst.update(1.2, params, dummyCam, "day");
  const islands = collectVisibleIslands(inst.group);

  const nanCount = islands.filter((p) => p.nanMatrix).length;
  if (nanCount) checksOut.push({ set: `${setId}:${label}`, severity: "ERROR", code: "NAN_MATRIX", msg: `${nanCount} meshes have NaN transform` });

  const inverted = findInvertedClosedMeshes(islands);
  for (const inv of inverted) {
    checksOut.push({
      set: `${setId}:${label}`,
      severity: "ERROR",
      code: "INVERTED_NORMALS",
      msg: `Inside-out mesh near [${inv.cx.toFixed(1)},${inv.cy.toFixed(1)},${inv.cz.toFixed(1)}] (${inv.sx.toFixed(2)}x${inv.sy.toFixed(2)}x${inv.sz.toFixed(2)}), outDot=${inv.outDot.toFixed(2)}`,
    });
  }

  const coplanar = findCoplanarZFighting(islands);
  for (const c of coplanar.slice(0, 6)) {
    checksOut.push({
      set: `${setId}:${label}`,
      severity: "WARN",
      code: "COPLANAR_ZFIGHT",
      msg: `Overlapping horizontal surfaces Δy=${c.dyTop}m: ${c.a} vs ${c.b}`,
    });
  }

  // Tight indoor tolerance for archive/eiffel, wider structural ground check for bridges
  const tol = setId === "archive" || setId === "eiffel" ? 0.015 : 0.08;
  const groundY = setId === "archive" || setId === "eiffel" ? 0.12 : setId === "thienMu" ? 10.0 : setId === "truongTien" || setId === "ep03Bridge" || setId === "ep04Bridge" ? 0.35 : 0.5;
  const { floating } = findFloatingIslands(islands, { groundY, tol });
  if (floating.length > 0) {
    const sample = floating
      .slice(0, 4)
      .map((f) => `[${f.cx.toFixed(1)},y=${f.minY.toFixed(2)}..${f.maxY.toFixed(2)},z=${f.cz.toFixed(1)}](${f.sx.toFixed(2)}x${f.sy.toFixed(2)}x${f.sz.toFixed(2)})`)
      .join("; ");
    checksOut.push({
      set: `${setId}:${label}`,
      severity: "ERROR",
      code: "FLOATING_PARTS",
      msg: `${floating.length} floating/detached island(s) (tol=${tol}m): ${sample}`,
    });
  }

  // ---------------- Targeted per-set geometric assertions ----------------
  const nonWater = islands.filter((p) => !p.isWater && !p.isHills);
  if (setId === "truongTien" && params.walk === "inside") {
    // Wind-braces near bridge top (~y=18..20m) in 1900 inside mode must span truss width (~8.6m in Z, |z| >= 4.0)
    const highCross = nonWater.filter((p) => p.minY > 17.5 && p.maxY < 21.5 && p.sz > 3.0 && p.sx < 0.8 && Math.abs(p.cz) < 0.5);
    const shortBraces = highCross.filter((p) => p.sz < 8.1);
    if (shortBraces.length > 0) {
      checksOut.push({
        set: `${setId}:${label}`,
        severity: "ERROR",
        code: "TRUSS_BRACES_SHORT",
        msg: `${shortBraces.length} top wind-brace(s) only span ${shortBraces[0].sz.toFixed(2)}m in Z instead of >=8.2m to meet inside trusses at z=±4.3m`,
      });
    }
  }
  if (setId === "truongTien") {
    // Sampan bow/stern cones sit near water (y < 2.2) with sx < 1.3 and small volume, must touch nearby boat hull within 0.05m
    const cones = nonWater.filter((p) => p.minY >= 0 && p.maxY < 1.8 && p.sz > 0.7 && p.sz < 1.8 && p.sx > 0.25 && p.sx < 1.1 && Math.abs(p.cz) > 8);
    const hulls = nonWater.filter((p) => p.minY >= -0.2 && p.maxY < 2.2 && p.sx >= 2.5 && p.sx <= 9 && Math.abs(p.cz) > 8);
    let detachedCones = 0;
    let maxGap = 0;
    for (const cn of cones) {
      let best = Infinity;
      for (const h of hulls) {
        if (Math.abs(cn.cz - h.cz) < 1.2) {
          const gap = Math.max(0, Math.max(cn.minX - h.maxX, h.minX - cn.maxX));
          if (gap < best) best = gap;
        }
      }
      if (best > 0.06 && best < 3.0) {
        detachedCones++;
        maxGap = Math.max(maxGap, best);
      }
    }
    if (detachedCones > 0) {
      checksOut.push({
        set: `${setId}:${label}`,
        severity: "ERROR",
        code: "DETACHED_BOAT_ENDS",
        msg: `${detachedCones} sampan bow/stern cone(s) detached from boat hulls (gap up to ${maxGap.toFixed(2)}m)`,
      });
    }
    // Check balconies protrude radially in Z when balconies=true
    if (params.balconies === true && !params.collapse) {
      const bals = nonWater.filter((p) => p.minY > 8.0 && p.maxY < 10.6 && Math.abs(p.cz) > 6.3 && p.sx < 5.5);
      const wrongOrient = bals.filter((p) => p.sx > p.sz * 1.4 && p.sz < 1.8);
      if (wrongOrient.length > 0) {
        checksOut.push({
          set: `${setId}:${label}`,
          severity: "ERROR",
          code: "BALCONY_ROTATED_90",
          msg: `${wrongOrient.length} balcony deck(s) oriented sideways along X (${wrongOrient[0].sx.toFixed(2)}x${wrongOrient[0].sz.toFixed(2)}m)`,
        });
      }
    }
    // Collapse check: collapsed spans shouldn't have floating intact outer walkways above fallen slabs
    if (params.collapse?.k >= 0.9) {
      const northSlabs = nonWater.filter((p) => p.minX > -40 && p.maxX < 120 && p.sz > 1.2 && Math.abs(p.cz) < 8);
      const veryDeep = northSlabs.filter((p) => p.maxY < -1.5);
      if (veryDeep.length > 4) {
        checksOut.push({
          set: `${setId}:${label}`,
          severity: "WARN",
          code: "COLLAPSE_SUBMERGED",
          msg: `${veryDeep.length} collapsed north elements plunged completely below y=-1.5m`,
        });
      }
    }
  }
  if (setId === "phuXuan" && params.pontoon === true) {
    // Pontoon shore ramps sit strictly at x ≈ ±126, z = 22 bridging y=1.35..5.0 (never >5.8 or <0.8)
    const ramps = nonWater.filter(
      (p) => Math.abs(p.cz - 22) < 4 && Math.abs(p.cx) > 112 && Math.abs(p.cx) < 142 && p.sx > 8 && p.sx < 22 && (p.maxY > 5.8 || p.minY < 0.8),
    );
    if (ramps.length > 0) {
      checksOut.push({
        set: `${setId}:${label}`,
        severity: "ERROR",
        code: "PONTOON_RAMP_INVERTED",
        msg: `${ramps.length} pontoon ramp(s) outside [0.8..5.8m]: y=${ramps[0].minY.toFixed(2)}..${ramps[0].maxY.toFixed(2)}m`,
      });
    }
  }
  if (setId === "nguyenHoang") {
    const chordStrips = nonWater.filter((p) => p.sx > 30 && p.sy < 0.4 && p.minY > 23);
    if (chordStrips.length > 0 && label === "night") {
      checksOut.push({
        set: `${setId}:${label}`,
        severity: "WARN",
        code: "NGUYEN_HOANG_FLAT_LIGHT",
        msg: `Flat horizontal arch LED bar at y=${chordStrips[0].cy.toFixed(2)}m instead of following arch curve`,
      });
    }
  }
  if (setId === "bachHo") {
    // Bridge of Lợi Tế around x ≈ 189, z ≈ -120 shouldn't orbit high > 7m above water
    const loiTeParts = nonWater.filter((p) => p.cx > 140 && p.cz < -90 && p.cz > -150 && p.minY > 7.0);
    if (loiTeParts.length > 0) {
      checksOut.push({
        set: `${setId}:${label}`,
        severity: "ERROR",
        code: "BACH_HO_ORBIT_FLY",
        msg: `${loiTeParts.length} Lợi Tế bridge element(s) at x>140, z≈-120 orbiting high at y=${loiTeParts[0].minY.toFixed(2)}..${loiTeParts[0].maxY.toFixed(2)}m`,
      });
    }
  }
  if (setId === "eiffel") {
    const wall = nonWater.find((p) => p.sx > 12 && p.sy > 5 && p.sz < 1.2);
    const towerParts = nonWater.filter((p) => p.sy > 3.5 && p.sx < 4.5 && p.sz < 4.5 && p.maxY > 4.5 && p.cz < -30);
    if (wall && towerParts.length > 0 && towerParts.every((tp) => tp.minZ >= wall.minZ - 0.5 && tp.maxZ <= wall.maxZ + 0.5)) {
      checksOut.push({
        set: `${setId}:${label}`,
        severity: "ERROR",
        code: "EIFFEL_INSIDE_WALL",
        msg: `Eiffel tower model buried inside studio wall depth range z=[${wall.minZ.toFixed(2)},${wall.maxZ.toFixed(2)}]`,
      });
    }
    // Check 5 folders sit flush on desk top y = 4.60
    const badFolders = nonWater.filter((p) => p.cz > -5 && p.cz < 1 && p.sy > 0.3 && p.sy < 0.6 && p.sx > 2.5 && p.sx < 4.5 && Math.abs(p.minY - 4.6) > 0.015);
    if (badFolders.length > 0) {
      checksOut.push({
        set: `${setId}:${label}`,
        severity: "ERROR",
        code: "FLOATING_FOLDERS",
        msg: `${badFolders.length} tender dossier folder(s) not resting on desk (minY=${badFolders[0].minY.toFixed(3)}m vs 4.60m)`,
      });
    }
  }
  if (setId === "archive") {
    // Check open book sits flush on desk top y = 4.40
    const openBook = nonWater.filter((p) => p.cz > -5 && p.cz < 1 && p.sy > 0.3 && p.sy < 0.6 && p.sx > 3 && p.sx < 5 && Math.abs(p.minY - 4.4) > 0.015);
    if (openBook.length > 0) {
      checksOut.push({
        set: `${setId}:${label}`,
        severity: "ERROR",
        code: "FLOATING_ARCHIVE_BOOK",
        msg: `Open archive book not resting on desk (minY=${openBook[0].minY.toFixed(3)}m vs 4.40m)`,
      });
    }
  }
  if (setId === "hueLandmarks") {
    // Placeholder check: handled inside truongTien since buildNorthBank is embedded in truongTien.ts
  }
  if (setId === "truongTienHistory") {
    if (nonWater.length <= 4) {
      checksOut.push({
        set: `${setId}:${label}`,
        severity: "WARN",
        code: "PLACEHOLDER_SET",
        msg: `truongTienHistory is still using placeholder geometry (${nonWater.length} parts)`,
      });
    }
  }
}

async function main() {
  const args = process.argv.slice(2);
  const onlySetIdx = args.indexOf("--set");
  const onlySet = onlySetIdx >= 0 ? args[onlySetIdx + 1] : null;
  const jsonIdx = args.indexOf("--json");
  const jsonOut = jsonIdx >= 0 ? args[jsonIdx + 1] : null;

  installHeadlessDom();
  const mod = await bundleSets();
  const checks = [];

  const suite = [
    ["truongTien", "outside", mod.SETS.truongTien, { walk: "outside", balconies: true, flag: "vn" }],
    ["truongTien", "inside_1900", mod.SETS.truongTien, { walk: "inside", balconies: false, flag: "daiNam" }],
    ["truongTien", "collapse_1904", mod.SETS.truongTien, { walk: "inside", balconies: false, collapse: { spans: [3, 4, 5, 6], k: 1 } }],
    ["phuXuan", "modern", mod.SETS.phuXuan, { pontoon: false }],
    ["phuXuan", "pontoon_1968", mod.SETS.phuXuan, { pontoon: true }],
    ["bachHo", "default", mod.SETS.bachHo, {}],
    ["bachHo", "loiTe_tilting", mod.SETS.bachHo, { kimLongRebuilt: 0.25 }],
    ["thaoLong", "open", mod.SETS.thaoLong, { gate: 0 }],
    ["thaoLong", "closed", mod.SETS.thaoLong, { gate: 1 }],
    ["nguyenHoang", "day", mod.SETS.nguyenHoang, {}],
    ["thuanAn", "default", mod.SETS.thuanAn, {}],
    ["thienMu", "default", mod.SETS.thienMu, {}],
    ["eiffel", "default", mod.SETS.eiffel, {}],
    ["archive", "default", mod.SETS.archive, {}],
    ["workshop", "default", mod.SETS.workshop, {}],
    ["ep03Bridge", "outside", mod.EP03_BRIDGE, { walkOut: 1, balconies: true, walkHl: 1, balHl: 1 }],
    ["ep03Bridge", "inside", mod.EP03_BRIDGE, { walkOut: 0, balconies: false }],
    ["ep04Bridge", "collapse", mod.EP04_BRIDGE, { collapse: { spans: [3, 4, 5, 6], k: 1 }, rain: 1, northBand: 1, pierRing: 1 }],
    ["truongTienHistory", "default", mod.SETS.truongTienHistory, {}],
  ];

  // Also check NB_ANCHOR alignment in hueLandmarks (flagpole is at kx - 2 = 212)
  const kyDaiDiff = Math.abs((mod.NB_ANCHOR?.kyDai?.[0] ?? 0) - 212);
  if (kyDaiDiff > 0.1) {
    checks.push({
      set: "hueLandmarks",
      severity: "WARN",
      code: "KY_DAI_ANCHOR_OFFSET",
      msg: `NB_ANCHOR.kyDai[0]=${mod.NB_ANCHOR?.kyDai?.[0]} vs flagstaff kx=212 (diff ${kyDaiDiff.toFixed(2)}m)`,
    });
  }

  for (const [id, label, def, params] of suite) {
    if (onlySet && id !== onlySet) continue;
    auditSetPose(id, label, def, params, mod, checks);
  }

  const errors = checks.filter((c) => c.severity === "ERROR");
  const warns = checks.filter((c) => c.severity === "WARN");
  const report = {
    passed: errors.length === 0,
    errorCount: errors.length,
    warnCount: warns.length,
    checks,
  };

  if (jsonOut) {
    fs.mkdirSync(path.dirname(path.resolve(jsonOut)), { recursive: true });
    fs.writeFileSync(path.resolve(jsonOut), JSON.stringify(report, null, 2) + "\n", "utf-8");
  }

  for (const c of checks) {
    console.log(`[${c.severity}] ${c.set} | ${c.code}: ${c.msg}`);
  }
  console.log(`\nQA 3D Sets Summary: ${errors.length} ERROR(s), ${warns.length} WARN(s) -> ${report.passed ? "PASS" : "FAIL"}`);
  process.exit(report.passed ? 0 : 1);
}

main().catch((err) => {
  console.error(err);
  process.exit(2);
});
