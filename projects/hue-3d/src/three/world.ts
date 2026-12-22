// The Huế world: sky dome, camera-relative sun + shadows, fog, clouds, river water, distant hills, plus the sets
// (src/three/sets) built lazily the first time a shot uses them. update(shot, t, cam, scene) poses everything as a
// pure function of (shot, t). Sky / water / light handling follows the cartoon-3d-short template world.ts (MIT).
import * as THREE from "three";
import { ctex, waterNear, waterFar, cloudHD } from "./engine/paint";
import { LIGHTS, LOOK, LightPreset } from "./engine/lights";
import { TONE, CHAR, LFB, untone } from "./engine/shade";
import { NOINK } from "./engine/ink";
import { Cast } from "./cast";
import { applyCam, camAt, MascotPose, ShotSpec, V3 } from "./spec";
import type { SetCtx, SetDef, SetInstance } from "./sets/types";
import { Batch, flat, rng } from "./kit";

const discTex = () => ctex("sunDisc", 128, 128, (g) => {
  const gr = g.createRadialGradient(64, 64, 58, 64, 64, 64); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
});
const haloTex = () => ctex("sunHalo", 256, 256, (g) => {
  const im = g.createImageData(256, 256);
  for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) {
    const u = Math.hypot(x - 127.5, y - 127.5) / 128;
    const a = (0.55 * Math.exp(-((u / 0.25) ** 2)) + 0.35 * Math.exp(-((u / 0.6) ** 2))) * (1 - Math.min(1, Math.max(0, (u - 0.8) / 0.2)));
    const i = (y * 256 + x) * 4; im.data[i] = im.data[i + 1] = im.data[i + 2] = 255; im.data[i + 3] = Math.round(255 * Math.min(1, a));
  }
  g.putImageData(im, 0, 0);
});

const WATER_DECL = `#include <common>
varying vec3 vWP;
uniform vec3 wNearC, wMidC, wFarC, wCrest, wTrough, wGlint, wShade;
uniform sampler2D wNearTex, wFarTex;
uniform float wTime;`;
// axes: +x = north, +y = up, +z = east. The Hương flows toward +z (west → east): the uv offset below scrolls the
// pattern toward +z. Upstream = -z.
const WATER_COL = `
  vec3 wV = vWP - cameraPosition;
  float wd = length(wV);
  float wDep = asin(clamp(-wV.y / wd, 0.0, 1.0));
  float wf = 1.0 - smoothstep(0.0, 0.42, wDep);
  vec3 wc = mix(mix(wNearC, wMidC, smoothstep(0.0, 0.55, wf)), wFarC, smoothstep(0.55, 1.0, wf));
  vec2 wp = vWP.xz + vec2(0.0, -0.35 * wTime);
  vec4 mk = mix(texture2D(wNearTex, wp / 8.0), texture2D(wFarTex, wp / 40.0 + 0.37), smoothstep(25.0, 90.0, wd));
  wc = mix(wc, wTrough, mk.g * 0.6);
  wc = mix(wc, wCrest, mk.r * 0.7);
  wc = mix(wc, wGlint, mk.b * (0.3 + 0.5 * wf));
  diffuseColor.rgb = wc;`;

export class HueWorld {
  root = new THREE.Group();
  private hemi: THREE.HemisphereLight;
  private sun: THREE.DirectionalLight;
  private sky: THREE.Mesh;
  private skyMat: THREE.ShaderMaterial;
  private fog = new THREE.Fog("#bccbec", 25, 420);
  private sunDisc: THREE.Sprite;
  private sunHalo: THREE.Sprite;
  private clouds: THREE.Mesh[] = [];
  private cloudMaps: Record<string, THREE.Texture[]> = {};
  private WU: Record<string, THREE.IUniform>;
  private waterMat: THREE.MeshLambertMaterial;
  private sunCache = new Map<string, THREE.Vector3>();
  private shadowCache = new Map<string, { c: THREE.Vector3; r: number }>();
  private sets = new Map<string, SetInstance>();
  private cast: Cast;
  private ctx: SetCtx;

  constructor(private defs: Readonly<Record<string, SetDef>>, mascots: Record<MascotPose, THREE.Texture>) {
    const R = this.root;
    this.skyMat = new THREE.ShaderMaterial({
      uniforms: { c0: { value: new THREE.Color() }, c1: { value: new THREE.Color() }, c2: { value: new THREE.Color() },
        c3: { value: new THREE.Color() }, c4: { value: new THREE.Color() }, e: { value: new THREE.Vector4() } },
      vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: `uniform vec3 c0, c1, c2, c3, c4; uniform vec4 e; varying vec3 vP;
        void main(){ float el = asin(clamp(normalize(vP).y, -1.0, 1.0));
          vec3 c = mix(c0, c1, smoothstep(0.0, e.x, el));
          c = mix(c, c2, smoothstep(e.x, e.y, el));
          c = mix(c, c3, smoothstep(e.y, e.z, el));
          c = mix(c, c4, smoothstep(e.z, e.w, el));
          gl_FragColor = vec4(c, 1.0); }`,
      side: THREE.BackSide, depthWrite: false, fog: false,
    });
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(2000, 48, 24), this.skyMat);
    this.sky.renderOrder = -1; this.sky.frustumCulled = false; this.sky.layers.set(NOINK);
    R.add(this.sky);
    this.sunDisc = new THREE.Sprite(new THREE.SpriteMaterial({ map: discTex(), color: new THREE.Color(6.0, 4.4, 2.4), fog: false, depthWrite: false }));
    this.sunHalo = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex(), color: new THREE.Color(1, 1, 1), fog: false, depthWrite: false, transparent: true, blending: THREE.AdditiveBlending }));
    this.sunDisc.renderOrder = -0.5; this.sunHalo.renderOrder = 5;
    for (const m of [this.sunDisc, this.sunHalo]) { m.frustumCulled = false; m.layers.set(NOINK); R.add(m); }
    this.hemi = new THREE.HemisphereLight("#cfe6ff", "#6c5c8c", 1.1);
    this.sun = new THREE.DirectionalLight("#fff0d6", 2.6);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(4096, 4096);
    R.add(this.hemi, this.sun, this.sun.target);
    for (const k of Object.keys(LOOK) as (keyof typeof LOOK)[]) this.cloudMaps[k] = [0, 1, 2, 3].map((i) => cloudHD(i, LOOK[k].cloud));
    for (let i = 0; i < 11; i++) {
      const a = (i / 11) * Math.PI * 2 + 0.3, d = 1250 + (i % 3) * 120;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: this.cloudMaps.day[i % 4], color: new THREE.Color(1.1, 1.1, 1.1), transparent: true, depthWrite: false, fog: false }));
      const w = 260 + (i % 4) * 60;
      m.position.set(Math.cos(a) * d, 230 + (i % 4) * 70, Math.sin(a) * d); m.scale.set(w, w / 2, 1);
      m.layers.set(NOINK); m.renderOrder = -0.8;
      this.clouds.push(m); R.add(m);
    }
    // river water (one material for every set; the set gives the geometry)
    const wNear = waterNear(), wFar = waterFar();
    for (const tx of [wNear, wFar]) { tx.colorSpace = THREE.NoColorSpace; tx.anisotropy = 16; tx.needsUpdate = true; }
    this.WU = {
      wNearC: { value: new THREE.Color() }, wMidC: { value: new THREE.Color() }, wFarC: { value: new THREE.Color() },
      wCrest: { value: new THREE.Color() }, wTrough: { value: new THREE.Color() }, wGlint: { value: new THREE.Color() },
      wShade: { value: new THREE.Vector3(0.5, 0.56, 0.72) }, wNearTex: { value: wNear }, wFarTex: { value: wFar }, wTime: { value: 0 },
    };
    const wm = new THREE.MeshLambertMaterial({ color: 0xffffff });
    wm.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, this.WU);
      sh.vertexShader = sh.vertexShader
        .replace("#include <common>", "#include <common>\nvarying vec3 vWP;")
        .replace("#include <project_vertex>", "#include <project_vertex>\nvWP = (modelMatrix * vec4(transformed, 1.0)).xyz;");
      sh.fragmentShader = sh.fragmentShader
        .replace("#include <common>", WATER_DECL)
        .replace("#include <map_fragment>", WATER_COL)
        .replace("#include <lights_fragment_begin>", "float sunVis = 1.0;\n" + LFB)
        .replace("#include <lights_fragment_end>", "#include <lights_fragment_end>\n  reflectedLight.directDiffuse = diffuseColor.rgb * mix(wShade, vec3(1.0), sunVis);\n  reflectedLight.indirectDiffuse = vec3(0.0);");
    };
    wm.customProgramCacheKey = () => "hueRiver1";
    this.waterMat = wm;
    this.ctx = {
      water: (g) => { const m = new THREE.Mesh(g, this.waterMat); m.receiveShadow = true; return m; },
      hills: (parent, o) => hills(parent, o),
    };
    this.cast = new Cast(R, mascots);
  }

  private set(id: string): SetInstance {
    let s = this.sets.get(id);
    if (!s) {
      const def = this.defs[id];
      if (!def) throw new Error(`hue-3d: unknown set "${id}" (known: ${Object.keys(this.defs).join(", ")})`);
      s = def.build(this.ctx);
      s.group.visible = false;
      this.root.add(s.group);
      this.sets.set(id, s);
    }
    return s;
  }

  /** camera-relative sun, frozen per shot: the shot's mean view direction turned by az toward screen right, lifted by el */
  private shotSun(s: ShotSpec, L: LightPreset) {
    let v = this.sunCache.get(s.id);
    if (v) return v;
    let fx = 0, fz = 0;
    for (let t = s.a; t <= s.b; t += 0.25) {
      const c = camAt(s, t), x = c.look[0] - c.pos[0], z = c.look[2] - c.pos[2], n = Math.hypot(x, z) || 1;
      fx += x / n; fz += z / n;
    }
    const n = Math.hypot(fx, fz) || 1; fx /= n; fz /= n;
    const az = THREE.MathUtils.degToRad(s.sunAz ?? L.az), el = THREE.MathUtils.degToRad(s.sunEl ?? L.el);
    const hx = fx * Math.cos(az) - fz * Math.sin(az), hz = fz * Math.cos(az) + fx * Math.sin(az);
    v = new THREE.Vector3(hx * Math.cos(el), Math.sin(el), hz * Math.cos(el)).normalize();
    this.sunCache.set(s.id, v);
    return v;
  }

  /** poses the world for `shot` at body time t; returns the camera's look target (for the depth of field focus) */
  update(shot: ShotSpec, t: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene, aspect: number): V3 {
    const c = camAt(shot, t);
    applyCam(cam, c, aspect);
    cam.layers.enable(NOINK);
    const L = LIGHTS[shot.light], K = LOOK[shot.light];
    const focus = new THREE.Vector3(...c.look), dist = cam.position.distanceTo(focus);
    // ---- light rig ----
    const sunDir = this.shotSun(shot, L);
    this.hemi.color.set(L.sky); this.hemi.groundColor.set(L.ground); this.hemi.intensity = L.hemiI;
    this.sun.color.set(L.sunCol); this.sun.intensity = L.sunI;
    // shadow box: ONE centre + size for the whole shot (covers every look target of the glide), so the shadow
    // map texels stay put while the camera moves; a per-frame box made shadow edges crawl and shimmer
    let sb = this.shadowCache.get(shot.id);
    if (!sb) {
      const box = new THREE.Box3(); let dmax = 0;
      for (let tt = shot.a; tt <= shot.b; tt += 0.25) {
        const k = camAt(shot, tt); box.expandByPoint(new THREE.Vector3(...k.look));
        dmax = Math.max(dmax, new THREE.Vector3(...k.pos).distanceTo(new THREE.Vector3(...k.look)));
      }
      const c = box.getCenter(new THREE.Vector3()), half = box.getSize(new THREE.Vector3()).length() / 2;
      sb = { c, r: THREE.MathUtils.clamp(dmax * 1.1 + 10 + half, 16, 240) };
      this.shadowCache.set(shot.id, sb);
    }
    const Rr = sb.r;
    void dist;
    this.sun.position.copy(sb.c).addScaledVector(sunDir, 500); this.sun.target.position.copy(sb.c);
    const sc = this.sun.shadow.camera;
    sc.left = -Rr; sc.right = Rr; sc.top = Rr; sc.bottom = -Rr; sc.near = 50; sc.far = 1100; sc.updateProjectionMatrix();
    this.sun.shadow.bias = L.bias; this.sun.shadow.normalBias = L.normalBias * (Rr / 12);
    TONE.uLitCol.value.set(...L.lit); TONE.uShadeCol.value.set(...L.shade); TONE.uShadeLift.value.set(...L.lift);
    TONE.uLambert.value = L.lambert; TONE.uSideK.value = L.sideK; TONE.uTerm.value = L.term; TONE.uBounce.value.set(...K.bounce); TONE.uSat.value = K.sat;
    CHAR.uCharTint.value.set(...L.charTint); CHAR.uCharShade.value = L.charShade; CHAR.uGrad.value = L.charGrad;
    CHAR.uBodyGrad.value = L.bodyGrad; CHAR.uSideTint.value.set(...L.sideTint);
    // ---- sky, fog, sun disc, clouds ----
    const su = this.skyMat.uniforms;
    K.sky.c.forEach((h, i) => untone(h, su["c" + i].value));
    const e = K.sky.e.map((deg) => THREE.MathUtils.degToRad(deg));
    su.e.value.set(e[1], e[2], e[3], e[4]);
    this.sky.position.copy(cam.position);
    const set = this.set(shot.set), fogK = set.fogScale ?? 1;
    untone(L.fog, this.fog.color); this.fog.near = L.fogNear * fogK; this.fog.far = L.fogFar * fogK;
    scene.fog = this.fog; scene.background = null;
    const showSun = shot.light === "golden";
    this.sunDisc.visible = this.sunHalo.visible = showSun;
    if (showSun) {
      this.sunDisc.position.copy(cam.position).addScaledVector(sunDir, 1800);
      this.sunDisc.scale.setScalar(2 * 1800 * Math.tan(THREE.MathUtils.degToRad(1.7)));
      this.sunHalo.position.copy(this.sunDisc.position); this.sunHalo.scale.setScalar(2 * 1800 * Math.tan(THREE.MathUtils.degToRad(24)));
      (this.sunHalo.material as THREE.SpriteMaterial).color.set(L.sunDisc).multiplyScalar(1.3);
    }
    for (let i = 0; i < this.clouds.length; i++) {
      const m = this.clouds[i], mat = m.material as THREE.MeshBasicMaterial;
      m.position.x += 0; // static clouds; they face the camera
      m.lookAt(cam.position.x, m.position.y, cam.position.z);
      mat.map = this.cloudMaps[shot.light][i % 4];
      m.visible = shot.light !== "night";
    }
    // ---- water ----
    const W = this.WU, wc = K.water;
    untone(wc.near, W.wNearC.value); untone(wc.mid, W.wMidC.value); untone(wc.far, W.wFarC.value);
    untone(wc.crest, W.wCrest.value); untone(wc.trough, W.wTrough.value); untone(wc.glint, W.wGlint.value);
    W.wShade.value.set(...wc.shade); W.wTime.value = t;
    // ---- sets ----
    for (const [id, s] of this.sets) s.group.visible = id === shot.set;
    set.update?.(t, shot.params ? shot.params(t) : {}, cam, shot.light);
    // ---- cast ----
    this.cast.update(t, shot.cast ?? [], shot.fx ?? [], cam);
    return c.look;
  }
}

/** a ring of soft low hills on the horizon (Huế is ringed by green hills); flat shaded, fogged */
function hills(parent: THREE.Object3D, o: { r: number; y?: number; color?: string; seed?: number; skip?: [number, number] }) {
  const r = rng(o.seed ?? 7), b = new Batch(), m = flat(o.color ?? "#5f8f6a");
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * Math.PI * 2 + r() * 0.1;
    if (o.skip && a > o.skip[0] && a < o.skip[1]) continue;
    const d = o.r * (0.92 + r() * 0.16), h = 30 + r() * 55, w = 160 + r() * 160;
    const g = new THREE.SphereGeometry(1, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2);
    g.scale(w, h, w * 0.6);
    g.translate(Math.cos(a) * d, (o.y ?? 0) - 4, Math.sin(a) * d);
    b.add(g, m);
  }
  b.build(parent, { cast: false, receive: false });
}
