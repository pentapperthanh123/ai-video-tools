// The Hương river: one material for every set.
//   colour = body (green by day, near black at night) mixed by Fresnel with a REAL reflection of the scene.
// The reflection is the world drawn once more per frame from a camera mirrored in the water plane. Waves then break it:
//   - resolved waves (a tileable slope map scrolled along the flow) shift the lookup;
//   - waves too small for a pixel blur it, mostly up and down the screen. That is why lamps and lit arches turn into long
//     broken columns on a river instead of sharp copies, and why no painted streaks are needed.
// Everything is a pure function of (camera, shot, t): time only comes from the wTime uniform, the waves are seeded.
import * as THREE from "three";
import { NOINK } from "./ink";
import { LFB, untone } from "./shade";
import { rng } from "../kit";

type C3 = readonly [number, number, number];
export type WaterLook = {
  /** on-screen colour of the water itself seen from above / at a grazing angle */
  readonly near: string; readonly mid: string;
  /** soft light and dark patches of the swell, and the sun sparkle */
  readonly crest: string; readonly trough: string; readonly glint: string;
  /** how strongly the patches / the sparkle show (0..1) */
  readonly swell: number; readonly sparkle: number;
  /** body colour multiplier inside cast shadows */
  readonly shade: C3;
  /** reflection: strength from above, strength at a grazing angle, tint, extra gain for lamps and lit steel */
  readonly refl: readonly [number, number]; readonly tint: C3; readonly lamps: number;
  /** rms slope of the waves you can see / of the ones that only blur (radians) */
  readonly wave: number; readonly rough: number;
};

const N = 512, WAVES = 56;
/** tileable wave map: R, G = slope along x and z (rms 1), B = height (rms 1). Whole wave numbers make it tile. */
const waveMap = (() => {
  let tex: THREE.DataTexture | null = null;
  return () => {
    if (tex) return tex;
    const r = rng(1899), H = new Float32Array(N * N), SX = new Float32Array(N * N), SZ = new Float32Array(N * N);
    const cx = new Float32Array(N), sx = new Float32Array(N), cz = new Float32Array(N), sz = new Float32Array(N);
    for (let w = 0; w < WAVES; w++) {
      const k = 2 * Math.pow(11, r()), a = Math.PI / 2 + (r() + r() - 1) * 1.25; // 2..22 waves per tile, running with the river (+-70 deg)
      const kx = Math.round(k * Math.cos(a)), kz = Math.round(k * Math.sin(a)), kk = Math.hypot(kx, kz);
      if (kk < 1.5) continue;
      const amp = Math.pow(kk, -1.55), ph = r() * Math.PI * 2;
      for (let i = 0; i < N; i++) {
        const u = (i / N) * Math.PI * 2;
        cx[i] = Math.cos(kx * u + ph); sx[i] = Math.sin(kx * u + ph); cz[i] = Math.cos(kz * u); sz[i] = Math.sin(kz * u);
      }
      for (let j = 0, o = 0; j < N; j++) for (let i = 0; i < N; i++, o++) {
        const c = cx[i] * cz[j] - sx[i] * sz[j], s = sx[i] * cz[j] + cx[i] * sz[j];
        H[o] += amp * c; SX[o] -= amp * kx * s; SZ[o] -= amp * kz * s;
      }
    }
    let hh = 0, ss = 0;
    for (let o = 0; o < N * N; o++) { hh += H[o] * H[o]; ss += SX[o] * SX[o] + SZ[o] * SZ[o]; }
    const kh = 1 / Math.sqrt(hh / (N * N)), ks = 1 / Math.sqrt(ss / (2 * N * N)), d = new Uint16Array(N * N * 4);
    const half = THREE.DataUtils.toHalfFloat;
    for (let o = 0; o < N * N; o++) { d[o * 4] = half(SX[o] * ks); d[o * 4 + 1] = half(SZ[o] * ks); d[o * 4 + 2] = half(H[o] * kh); d[o * 4 + 3] = half(1); }
    tex = new THREE.DataTexture(d, N, N, THREE.RGBAFormat, THREE.HalfFloatType);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.minFilter = THREE.LinearMipmapLinearFilter; tex.magFilter = THREE.LinearFilter;
    tex.generateMipmaps = true; tex.anisotropy = 16; tex.colorSpace = THREE.NoColorSpace; tex.needsUpdate = true;
    return tex;
  };
})();

const DECL = /* glsl */ `#include <common>
varying vec3 vWP;
uniform vec3 wNearC, wMidC, wCrest, wTrough, wGlint, wShade, wTint, wSun;
uniform vec2 wRefl, wProj, wMark;   // reflection from above / grazing; projection scales; patches, sparkle
uniform float wTime, wWave, wRough, wMirOn, wLamps;
uniform sampler2D wMap, wMir;
uniform mat4 wMirM;
vec3 wReflC; float wF;
vec3 wTap(vec2 uv, float lod) {
  vec3 c = textureLod(wMir, clamp(uv, vec2(0.002), vec2(0.998)), lod).rgb;
  float hi = max(c.r, max(c.g, c.b)), lamp = smoothstep(0.08, 0.5, hi - min(c.r, min(c.g, c.b)));          // coloured and bright = a light
  return c * min(1.0 + wLamps * lamp, max(1.0, 1.1 / max(hi, 1e-3)));
}`;

// axes: +x = north, +y = up, +z = east. The Hương flows toward +z, so every layer drifts toward +z (uv moves the other way).
const COLOUR = /* glsl */ `
  vec3 wV = vWP - cameraPosition;
  float wd = length(wV); wV /= wd;
  float cosV = clamp(-wV.y, 0.0, 1.0);
  vec2 wp = vWP.xz;
  vec3 m1 = texture2D(wMap, (wp + vec2(0.06, -0.42) * wTime) / 13.0).xyz;
  vec3 m2 = texture2D(wMap, (vec2(-wp.x, wp.y) + vec2(0.16, -0.55) * wTime) / 5.3 + 0.31).xyz; m2.x = -m2.x;
  vec3 m3 = texture2D(wMap, (wp + vec2(-0.10, -0.30) * wTime) / 61.0 + 0.57).xyz;
  float fine = 1.0 - 0.8 * smoothstep(35.0, 170.0, wd);              // small waves melt into the blur before they turn into grain
  vec2 slope = (0.62 * mix(0.6, 1.0, fine) * m1.xy + 0.55 * fine * m2.xy + 0.45 * m3.xy) * wWave;
  // ---- reflection ----
  vec2 vd = wV.xz / max(length(wV.xz), 1e-4);
  float along = dot(slope, vd), cross_ = dot(slope, vec2(-vd.y, vd.x));
  float far_ = smoothstep(15.0, 260.0, wd);
  vec4 q = wMirM * vec4(vWP, 1.0);
  vec2 uv0 = q.xy / q.w;
  float sig = mix(wRough, wRough * 1.7, far_) * wProj.y;             // half length of a light column, in screen heights
  float wide = (0.25 + cosV) * wProj.x;
  uv0 += vec2(cross_ * wide, along * wProj.y);
  float lod = clamp(log2(max(sig * 0.15 * float(textureSize(wMir, 0).y), 1.0)), 0.5, 3.0);
  vec3 acc = vec3(0.0); float ws = 0.0;
  for (int i = -14; i <= 14; i++) {
    float f = float(i) / 7.0, g = exp(-0.5 * f * f);                 // +-2 sigma
    float j = sin(f * 5.0) * m2.x + cos(f * 7.0) * m1.x;             // the columns sway as they get longer
    acc += g * wTap(uv0 + vec2(j * fine * wRough * 0.3 * wide, f * sig), lod); ws += g;
  }
  wReflC = mix(wMidC, acc / ws, wMirOn) * wTint;
  float cosN = clamp(cosV - along * 0.6, 0.0, 1.0);
  wF = mix(wRefl.x, wRefl.y, pow(1.0 - cosN, 3.0));
  // ---- the water itself ----
  vec3 wc = mix(wNearC, wMidC, smoothstep(0.75, 0.08, cosV));
  wc = mix(wc, m3.z > 0.0 ? wCrest : wTrough, min(abs(m3.z), 2.0) * 0.16 * wMark.x);
  float h = 0.5 * m1.z + 0.75 * m2.z, aa = fwidth(h) + 0.12;
  float keep = 1.0 - 0.75 * smoothstep(60.0, 420.0, wd);
  float up = smoothstep(0.95 - aa, 0.95 + aa, h) * 0.5 + smoothstep(1.6 - aa, 1.6 + aa, h) * 0.5;
  float dn = smoothstep(0.9 - aa, 0.9 + aa, -h) * 0.5 + smoothstep(1.6 - aa, 1.6 + aa, -h) * 0.5;
  wc = mix(wc, wCrest, up * wMark.x * keep);
  wc = mix(wc, wTrough, dn * wMark.x * keep);
  // sun sparkle: small dots, only on crests that also mirror the sun
  vec3 wn = normalize(vec3(-slope.x * 2.2, 1.0, -slope.y * 2.2));
  float sp = max(dot(reflect(wV, wn), wSun), 0.0);
  float tip = smoothstep(1.35 - aa, 1.35 + aa, 0.35 * m1.z + 0.95 * m2.z);
  vec3 wSpark = wGlint * wMark.y * smoothstep(0.96, 0.995, sp) * tip;
  diffuseColor.rgb = wc;`;

const LIGHT = /* glsl */ `#include <lights_fragment_end>
  reflectedLight.directDiffuse = mix(diffuseColor.rgb * mix(wShade, vec3(1.0), sunVis), wReflC, wF) + wSpark * mix(0.3, 1.0, sunVis);
  reflectedLight.indirectDiffuse = vec3(0.0);`;

/** the mirrored view is drawn this much wider than the frame: light columns near the border would otherwise read past
 *  the edge of the reflection and flicker as lamps cross it */
const OVERSCAN = 1.4;

/** program key; sets look their river mesh up with it */
export const RIVER_KEY = "hueRiver2";

export class River {
  readonly material: THREE.MeshLambertMaterial;
  private U: Record<string, THREE.IUniform>;
  private rt = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter });
  private cam = new THREE.PerspectiveCamera();
  private stamp = 0;
  private drawn = -1;
  private size = new THREE.Vector2();
  private clearCol = new THREE.Color();
  private frustum = new THREE.Frustum();
  private projScreenM = new THREE.Matrix4();
  private riverBox = new THREE.Box3();
  private eyeV = new THREE.Vector3();
  private dirV = new THREE.Vector3();
  private upV = new THREE.Vector3();
  private clipPlane = new THREE.Plane();
  private clipNormal = new THREE.Vector3(0, 1, 0);
  private clipC = new THREE.Vector4();
  private clipQ = new THREE.Vector4();

  constructor() {
    const col = () => ({ value: new THREE.Color() });
    this.U = {
      wNearC: col(), wMidC: col(), wCrest: col(), wTrough: col(), wGlint: col(),
      wShade: { value: new THREE.Vector3(1, 1, 1) }, wTint: { value: new THREE.Vector3(1, 1, 1) }, wSun: { value: new THREE.Vector3(0, 1, 0) },
      wRefl: { value: new THREE.Vector2() }, wProj: { value: new THREE.Vector2(1, 1) }, wMark: { value: new THREE.Vector2() },
      wTime: { value: 0 }, wWave: { value: 0 }, wRough: { value: 0 }, wLamps: { value: 0 }, wMirOn: { value: 1 },
      wMap: { value: waveMap() }, wMir: { value: this.rt.texture }, wMirM: { value: new THREE.Matrix4() },
    };
    const m = new THREE.MeshLambertMaterial({ color: 0xffffff });
    m.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, this.U);
      sh.vertexShader = sh.vertexShader
        .replace("#include <common>", "#include <common>\nvarying vec3 vWP;")
        .replace("#include <project_vertex>", "#include <project_vertex>\nvWP = (modelMatrix * vec4(transformed, 1.0)).xyz;");
      sh.fragmentShader = sh.fragmentShader
        .replace("#include <common>", DECL)
        .replace("#include <map_fragment>", COLOUR)
        .replace("#include <lights_fragment_begin>", "float sunVis = 1.0;\n" + LFB)
        .replace("#include <lights_fragment_end>", LIGHT);
    };
    m.customProgramCacheKey = () => RIVER_KEY;
    this.material = m;
  }

  mesh(g: THREE.BufferGeometry): THREE.Mesh {
    const m = new THREE.Mesh(g, this.material);
    m.receiveShadow = true;
    m.onBeforeRender = (renderer, scene, camera) => this.mirror(renderer as THREE.WebGLRenderer, scene as THREE.Scene, camera as THREE.PerspectiveCamera, m);
    return m;
  }

  /** once per posed frame, before anything is drawn */
  update(look: WaterLook, t: number, sun: THREE.Vector3, cam: THREE.PerspectiveCamera) {
    const U = this.U, e = cam.projectionMatrix.elements;
    untone(look.near, U.wNearC.value); untone(look.mid, U.wMidC.value); untone(look.crest, U.wCrest.value);
    untone(look.trough, U.wTrough.value); untone(look.glint, U.wGlint.value);
    U.wShade.value.set(...look.shade); U.wTint.value.set(...look.tint); U.wSun.value.copy(sun);
    U.wRefl.value.set(...look.refl); U.wProj.value.set(e[0] / OVERSCAN, e[5] / OVERSCAN); U.wMark.value.set(look.swell, look.sparkle);
    U.wTime.value = t; U.wWave.value = look.wave; U.wRough.value = look.rough; U.wLamps.value = look.lamps;
    this.stamp++;
  }

  /** Exact clip-space Sutherland-Hodgman visibility test for a flat horizontal quad against all 6 frustum planes.
   *  Unlike Box3-vs-Frustum (which has false positives for 3.2 km wide river quads straddling the frustum planes),
   *  this returns false iff zero pixels of the quad can intersect the camera view volume. */
  private quadInFrustum(box: THREE.Box3, mvp: THREE.Matrix4): boolean {
    const e = mvp.elements, y = (box.min.y + box.max.y) * 0.5;
    const pts: Array<[number, number, number, number]> = [
      [box.min.x, y, box.min.z], [box.max.x, y, box.min.z], [box.max.x, y, box.max.z], [box.min.x, y, box.max.z],
    ].map(([px, py, pz]) => [
      e[0] * px + e[4] * py + e[8] * pz + e[12],
      e[1] * px + e[5] * py + e[9] * pz + e[13],
      e[2] * px + e[6] * py + e[10] * pz + e[14],
      e[3] * px + e[7] * py + e[11] * pz + e[15],
    ]);
    let poly = pts;
    const evalPlane = (v: [number, number, number, number], p: number) =>
      p === 0 ? v[0] + v[3] : p === 1 ? -v[0] + v[3] : p === 2 ? v[1] + v[3] : p === 3 ? -v[1] + v[3] : p === 4 ? v[2] + v[3] : -v[2] + v[3];
    for (let plane = 0; plane < 6; plane++) {
      const next: Array<[number, number, number, number]> = [];
      const n = poly.length;
      if (n === 0) return false;
      for (let i = 0; i < n; i++) {
        const a = poly[i], b = poly[(i + 1) % n];
        const da = evalPlane(a, plane), db = evalPlane(b, plane);
        if (da >= 0) next.push(a);
        if ((da >= 0) !== (db >= 0)) {
          const t = da / (da - db);
          next.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t, a[3] + (b[3] - a[3]) * t]);
        }
      }
      poly = next;
    }
    return poly.length > 0;
  }

  /** draws the world from below the water plane, the first time the river itself is about to be drawn in this frame */
  private mirror(renderer: THREE.WebGLRenderer, scene: THREE.Scene, main: THREE.PerspectiveCamera, river: THREE.Mesh) {
    if (this.drawn === this.stamp) return; // the ink pass draws the river a second time
    this.drawn = this.stamp;
    // Exact frustum cull for wide river quads: skip the off-screen MSAA-4 reflection pass when zero pixels of the
    // river lie inside the camera frustum (e.g. ep11 looking away from the Hương river) — zero visual difference.
    if (!river.geometry.boundingBox) river.geometry.computeBoundingBox();
    if (river.geometry.boundingBox) {
      this.riverBox.copy(river.geometry.boundingBox).applyMatrix4(river.matrixWorld);
      this.projScreenM.multiplyMatrices(main.projectionMatrix, main.matrixWorldInverse);
      if (Math.abs(this.riverBox.max.y - this.riverBox.min.y) < 0.05) {
        if (!this.quadInFrustum(this.riverBox, this.projScreenM)) return;
      } else {
        this.frustum.setFromProjectionMatrix(this.projScreenM);
        if (!this.frustum.intersectsBox(this.riverBox)) return;
      }
    }
    const y = river.matrixWorld.elements[13], cam = this.cam;
    const eye = this.eyeV.setFromMatrixPosition(main.matrixWorld);
    this.U.wMirOn.value = eye.y > y + 0.05 ? 1 : 0;
    if (!this.U.wMirOn.value) return;
    const dir = this.dirV.set(0, 0, -1).transformDirection(main.matrixWorld), up = this.upV.set(0, 1, 0).transformDirection(main.matrixWorld);
    cam.position.set(eye.x, 2 * y - eye.y, eye.z);
    cam.up.set(up.x, -up.y, up.z);
    cam.lookAt(eye.x + dir.x, 2 * y - eye.y - dir.y, eye.z + dir.z);
    cam.near = main.near; cam.far = main.far; cam.layers.mask = main.layers.mask; cam.layers.enable(NOINK);
    cam.updateMatrixWorld();
    cam.projectionMatrix.copy(main.projectionMatrix);
    cam.projectionMatrix.elements[0] /= OVERSCAN; cam.projectionMatrix.elements[5] /= OVERSCAN;
    (this.U.wMirM.value as THREE.Matrix4).set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1)
      .multiply(cam.projectionMatrix).multiply(cam.matrixWorldInverse);
    // near plane = the water plane, so nothing below the surface shows up in the reflection (Lengyel's oblique frustum)
    const pl = this.clipPlane.set(this.clipNormal, -y).applyMatrix4(cam.matrixWorldInverse), P = cam.projectionMatrix.elements;
    const c = this.clipC.set(pl.normal.x, pl.normal.y, pl.normal.z, pl.constant);
    const qv = this.clipQ.set((Math.sign(c.x) + P[8]) / P[0], (Math.sign(c.y) + P[9]) / P[5], -1, (1 + P[10]) / P[14]);
    c.multiplyScalar(2 / c.dot(qv));
    P[2] = c.x; P[6] = c.y; P[10] = c.z + 1; P[14] = c.w;
    cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();

    renderer.getDrawingBufferSize(this.size);
    const w = Math.max(1, Math.round((this.size.x * OVERSCAN) / 2)), h = Math.max(1, Math.round((this.size.y * OVERSCAN) / 2));
    if (this.rt.width !== w || this.rt.height !== h) this.rt.setSize(w, h);

    const target = renderer.getRenderTarget(), auto = renderer.shadowMap.autoUpdate, clear = renderer.autoClear, over = scene.overrideMaterial;
    // a steep wave can look past the horizon, where the mirrored view is empty: fill it with the haze, not with black
    const alpha = renderer.getClearAlpha();
    renderer.getClearColor(this.clearCol);
    if (scene.fog) renderer.setClearColor(scene.fog.color, 1);
    river.visible = false;
    scene.overrideMaterial = null;
    renderer.shadowMap.autoUpdate = false; // the shadow map of this frame is already there
    renderer.autoClear = true;
    renderer.setRenderTarget(this.rt);
    renderer.render(scene, cam);
    renderer.setRenderTarget(target);
    renderer.setClearColor(this.clearCol, alpha);
    renderer.autoClear = clear;
    renderer.shadowMap.autoUpdate = auto;
    scene.overrideMaterial = over;
    river.visible = true;
  }

  dispose() { this.rt.dispose(); }
}
