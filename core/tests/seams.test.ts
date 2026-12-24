// Unit tests for the extension seams. Self-contained harness (no test framework dependency): each test throws
// on failure. Bundled + run by scripts/test_core_seams.mjs; type-checked by `pnpm typecheck` (video tsconfig).
import { z } from "zod";
import { CAPABILITIES, CONTRACT_SCHEMA_VERSION, EpisodeSpecSchema, requiredCapabilities, type LayerEnvelopeInput } from "../contracts/extensions";
import { applyPronunciation, deepMerge, DEFAULT_NARRATOR_ID, migrateJob, normalizeAudioCueSheet, normalizeEpisodeScript, normalizeLayer, normalizeScene } from "../contracts/normalize";
import { captionChunks, createCoreRegistry, jobFrames, makeCalculateMetadata, sceneWindows, timedTurns, validateJob } from "../engine/universal";
import { fitTextWith } from "../layout/AutoFitText";
import { applyOrientation } from "../layout/OrientationLayout";
import { watermarkFromConfig } from "../watermark/schema";
import { CapabilityError, ExtensionRegistry, StageRunner, assertCapabilities, loggingStageHooks, type LayerRenderer } from "../engine/registry";

export type TestCase = { readonly name: string; readonly run: () => void | Promise<void> };

const ok = (cond: unknown, msg: string): void => {
  if (!cond) throw new Error(`assert: ${msg}`);
};
const eq = (a: unknown, b: unknown, msg: string): void => {
  const ja = JSON.stringify(a);
  const jb = JSON.stringify(b);
  if (ja !== jb) throw new Error(`assert ${msg}: ${ja} !== ${jb}`);
};
const throws = (fn: () => unknown, check: (e: unknown) => boolean, msg: string): void => {
  try {
    fn();
  } catch (e) {
    if (check(e)) return;
    throw new Error(`assert ${msg}: wrong error ${String(e)}`);
  }
  throw new Error(`assert ${msg}: did not throw`);
};

/** Legacy single-voice episode script (shape of episodes/<ep>/vo.json; neutral sample text). */
const LEGACY_VO = {
  ep: "ep07",
  engine: "edge-tts",
  voice: "vi-VN-HoaiMyNeural",
  tempo: 1.1,
  gap_sec: 0.3,
  scenes: [
    { id: "ep07-s01-hook", text: "  Một câu   mở đầu  ngắn. " },
    { id: "ep07-s02", vo: "Một câu dùng trường vo cũ." },
  ],
};

/** Mock pack layer, registered ONLY inside this test (never in the runtime). */
const mockPlatePayload = z.object({ assetId: z.string().min(1), inMs: z.number().int().nonnegative().optional(), rect: z.array(z.number().min(0).max(1)).length(4) });
const mockExternalPlate: LayerRenderer = {
  id: "mock_external_plate",
  layerKind: "mock_external_plate",
  capabilities: [CAPABILITIES.EXTERNAL_MEDIA],
  payloadSchema: mockPlatePayload,
};

/** Neutral job used by the render tests (numbers chosen to differ from every studio profile). */
const PROFILE = { id: "test", width: 900, height: 1600, fps: 30, safeZone: { top: 0.1, bottom: 0.2, left: 0.05, right: 0.1 }, audio: { lufs: -16, tp: -1.5 } };
const THEME = {
  id: "t",
  palette: { canvas: "#fff", ink: "#000" },
  typography: { displayFont: "Inter", bodyFont: "Inter", displayWeights: ["700"], bodyWeights: ["400"], subsets: ["vietnamese"] },
  stroke: { main: 2, thin: 1 },
  shadow: { mode: "none", offsetX: 0, offsetY: 0, blur: 0, color: "#000" },
  radius: { card: 0, chip: 0 },
  motionPreset: { enterDamping: 10, enterStiffness: 100, cameraEaseSec: 0.5 },
};
const job = (): Record<string, unknown> => ({
  schemaVersion: CONTRACT_SCHEMA_VERSION,
  id: "job",
  profile: PROFILE,
  theme: THEME,
  scenes: [{ id: "s1", durationMs: 2000, layers: [{ id: "title", kind: "text", plane: "chrome", rect: { x: 0, y: 0, w: 1, h: 0.2 }, payload: { text: "A" } }] }],
});

export const TESTS: readonly TestCase[] = [
  {
    name: "watermark: default → channel → episode, aliases, bad values rejected",
    run: () => {
      const at = watermarkFromConfig({
        watermark: { enabled: true, text: "Kênh mẫu", x: 0.8 },
        episode_aliases: { long_cut_name: "bonus" },
        episode_overrides: { long_cut_name: { watermark: { enabled: false } }, ep02: { watermark: { x: 0.2 } }, ep03: {} },
      });
      eq([at("ep01").enabled, at("ep01").text, at("ep01").x, at("ep01").opacity], [true, "Kênh mẫu", 0.8, 0.6], "channel layer");
      eq([at("ep02").text, at("ep02").x], ["Kênh mẫu", 0.2], "episode layer keeps the rest");
      eq([at("bonus").enabled, at("ep03").enabled], [false, true], "alias and empty override");
      eq(watermarkFromConfig({})("ep01").enabled, false, "off unless configured");
      throws(() => watermarkFromConfig({ watermark: { image: "../secret.png" } })("ep01"), () => true, "path outside brand/");
    },
  },
  {
    name: "normalize: legacy scene with single `text` → exactly one narrator turn",
    run: () => {
      const r = normalizeScene({ id: "s1", text: "Xin chào   các bạn" });
      ok(r.upgraded, "upgraded flag");
      eq(r.value.turns, [{ speakerId: DEFAULT_NARRATOR_ID, displayText: "Xin chào các bạn", spokenText: "Xin chào các bạn" }], "turns");
      eq(r.value.schemaVersion, CONTRACT_SCHEMA_VERSION, "schemaVersion");
    },
  },
  {
    name: "normalize: legacy vo.json → cast[narrator] + one turn per scene, legacy fields kept, input untouched",
    run: () => {
      const before = JSON.stringify(LEGACY_VO);
      const r = normalizeEpisodeScript(LEGACY_VO);
      eq(JSON.stringify(LEGACY_VO), before, "input not mutated");
      eq(r.value.cast, [{ id: "narrator", role: "narrator", voice: { provider: "edge-tts", voiceId: "vi-VN-HoaiMyNeural", tempo: 1.1 } }], "cast");
      eq(r.value.scenes.map((s) => s.turns.length), [1, 1], "one turn per scene");
      eq(r.value.scenes[1].turns[0].displayText, "Một câu dùng trường vo cũ.", "`vo` string accepted");
      eq(r.value.legacy, { engine: "edge-tts", voice: "vi-VN-HoaiMyNeural", tempo: 1.1, gap_sec: 0.3 }, "legacy kept");
      ok(EpisodeSpecSchema.safeParse(r.value).success, "matches EpisodeSpecSchema");
      eq(requiredCapabilities(r.value), [CAPABILITIES.SINGLE_VOICE], "single voice requirement");
    },
  },
  {
    name: "normalize: idempotent on already-extended data",
    run: () => {
      const once = normalizeEpisodeScript(LEGACY_VO).value;
      const twice = normalizeEpisodeScript(once);
      ok(!twice.upgraded, "second pass is not an upgrade");
      eq(twice.value, once, "same value");
    },
  },
  {
    name: "normalize: multi-speaker turns → multi_voice requirement; unknown speaker gets placeholder + warning",
    run: () => {
      const r = normalizeEpisodeScript({
        ep: "ep08",
        schemaVersion: CONTRACT_SCHEMA_VERSION,
        cast: [{ id: "a", role: "narrator" }],
        scenes: [{ id: "s1", turns: [{ speakerId: "a", text: "x" }, { speakerId: "b", text: "y", overlapMs: 120, emotion: "surprised" }] }],
      });
      eq(r.value.cast.map((c) => c.id), ["a", "b"], "placeholder cast");
      ok(r.warnings.some((w) => w.includes("'b'")), "warning for unknown speaker");
      eq(requiredCapabilities(r.value), [CAPABILITIES.MULTI_VOICE], "multi voice");
    },
  },
  {
    name: "normalize: legacy layer {type,…} → LayerEnvelope; cue sheet episode_id alias",
    run: () => {
      const l = normalizeLayer({ type: "actor", id: "cat", x: 0.4, pose: "point" });
      eq(l.value, { id: "cat", kind: "actor", startMs: 0, zLayer: 0, plane: "stage", payload: { x: 0.4, pose: "point" } }, "envelope");
      const c = normalizeAudioCueSheet({ episode_id: "ep01", bus1_vo: { asset: "a.wav", start_s: 0, gain_db: 0 }, bus2_hero_sfx: [] });
      eq([c.value.episode, c.value.title, c.value.total_duration_s], ["ep01", "ep01", "auto"], "cue sheet fields");
    },
  },
  {
    name: "registry: mock_external_plate registers in a test-only registry and validates its payload",
    run: () => {
      const reg = new ExtensionRegistry().register("layers", mockExternalPlate);
      ok(reg.capabilities().includes(CAPABILITIES.EXTERNAL_MEDIA), "capability exported");
      ok(reg.capabilities().includes("layer:mock_external_plate"), "layer capability");
      const good: LayerEnvelopeInput = { id: "p1", kind: "mock_external_plate", payload: { assetId: "clip01", rect: [0, 0, 1, 0.5] }, requires: [CAPABILITIES.EXTERNAL_MEDIA] };
      eq(reg.validateLayer(normalizeLayer(good).value), { ok: true }, "valid payload");
      const bad = reg.validateLayer({ kind: "mock_external_plate", payload: { assetId: "", rect: [0, 0, 2] } });
      ok(!bad.ok && bad.error.includes("assetId") && bad.error.includes("rect"), "invalid payload reports paths");
      ok(!reg.validateLayer({ kind: "unknown_kind", payload: {} }).ok, "unknown kind rejected");
      throws(() => reg.register("layers", mockExternalPlate), (e) => String(e).includes("duplicate"), "duplicate rejected");
      ok(!new ExtensionRegistry().has("layers", "mock_external_plate"), "no global side effect");
    },
  },
  {
    name: "capabilities: assertCapabilities blocks a job needing multi_voice when only single_voice exists",
    run: () => {
      throws(
        () => assertCapabilities([CAPABILITIES.MULTI_VOICE, CAPABILITIES.CAPTIONS], [CAPABILITIES.SINGLE_VOICE, CAPABILITIES.CAPTIONS], "job ep09"),
        (e) => e instanceof CapabilityError && JSON.stringify(e.missing) === JSON.stringify(["multi_voice"]) && e.message.includes("job ep09"),
        "CapabilityError(missing=[multi_voice])",
      );
      assertCapabilities([CAPABILITIES.MULTI_VOICE], [CAPABILITIES.MULTI_VOICE, CAPABILITIES.SINGLE_VOICE]);
      const reg = new ExtensionRegistry().provide(CAPABILITIES.SINGLE_VOICE);
      throws(() => reg.assert([CAPABILITIES.MULTI_VOICE]), (e) => e instanceof CapabilityError, "registry.assert");
      reg.register("ttsProviders", { id: "mock-multi", capabilities: [CAPABILITIES.MULTI_VOICE] });
      reg.assert([CAPABILITIES.MULTI_VOICE]);
    },
  },
  {
    name: "stage hooks: before/after run in order, error outcome reported, no hooks = plain call",
    run: async () => {
      const log: string[] = [];
      const reg = new ExtensionRegistry();
      reg.stages.addHooks(loggingStageHooks((l) => log.push(l)));
      const out = await reg.stages.run({ stage: "vo", project: "demo", ep: "ep01", inputHash: "abcdef0123456789" }, () => 42);
      eq(out, 42, "result");
      ok(log[0].includes("▶ vo demo/ep01 #abcdef01") && log[1].includes("✔ vo"), `log ${JSON.stringify(log)}`);
      let failed = false;
      await reg.stages.run({ stage: "mix" }, () => {
        throw new Error("boom");
      }).catch(() => (failed = true));
      ok(failed && log[3].includes("✖ mix"), "error path");
      eq(await new StageRunner().run({ stage: "noop" }, () => "x"), "x", "no hooks");
      let calls = 0;
      const once = () => new Promise<number>((r) => r(++calls));
      await reg.stages.run({ stage: "tts", idempotencyKey: "k1" }, once);
      eq(await reg.stages.run({ stage: "tts", idempotencyKey: "k1" }, once), 1, "same idempotencyKey returns the first result");
      eq(calls, 1, "side effect ran once");
    },
  },
  {
    name: "normalize: pronunciation dictionary changes spokenText only (whole tokens)",
    run: () => {
      const dict = { entries: [{ display: "TS.", spoken: "tiến sĩ" }, { display: "UNESCO", spoken: "u nét cô" }] };
      const t = normalizeScene({ id: "s", text: "TS. An và UNESCO, UNESCOX" }, { pronunciation: dict }).value.turns[0];
      eq([t.displayText, t.spokenText], ["TS. An và UNESCO, UNESCOX", "tiến sĩ An và u nét cô, UNESCOX"], "display vs spoken");
      eq(applyPronunciation("đệ TS.", dict), "đệ tiến sĩ", "end of string");
    },
  },
  {
    name: "deepMerge: nested keys survive a partial patch, arrays replace, base untouched",
    run: () => {
      const base = { a: { x: 1, y: { z: 2 } }, l: [1, 2] };
      eq(deepMerge(base, { a: { y: { w: 3 } }, l: [9] }, { a: { x: undefined } }), { a: { x: 1, y: { z: 2, w: 3 } }, l: [9] }, "merged");
      eq(base, { a: { x: 1, y: { z: 2 } }, l: [1, 2] }, "base untouched");
    },
  },
  {
    name: "migrateJob: 0.x job → 1.0; unknown version and bad schema are rejected with a path",
    run: () => {
      const r = migrateJob({ id: "old", theme: "t1", profile: PROFILE, engine: "edge", scenes: [{ id: "s1", vo: "Xin chào", layers: [{ type: "text", text: "A" }] }] });
      eq([r.value.schemaVersion, r.value.theme, r.value.scenes[0].turns.length, r.value.scenes[0].layers[0].kind], ["1.0", { ref: "t1" }, 1, "text"], "migrated");
      throws(() => migrateJob({ ...job(), schemaVersion: "9.0" }), (e) => String(e).includes("9.0"), "unknown version");
      throws(() => migrateJob({ ...job(), profile: { ...PROFILE, fps: -1 } }), (e) => String(e).includes("profile.fps"), "bad fps");
      throws(() => migrateJob({ ...job(), theme: { id: "x" } }), (e) => String(e).includes("theme"), "bad theme");
    },
  },
  {
    name: "validateJob: unknown kind = warning, or error when strict; overflow, theme ref, multi_voice are errors",
    run: () => {
      const reg = createCoreRegistry();
      const codes = (j: unknown) => validateJob(migrateJob(j).value, reg).map((i) => `${i.level}:${i.code}`);
      const layers = (l: unknown) => ({ ...job(), scenes: [{ id: "s1", durationMs: 1000, layers: [l] }] });
      eq(codes(job()), [], "clean job");
      eq(codes(layers({ id: "x", kind: "nope" })), ["warn:unknown_kind"], "lenient");
      eq(codes({ ...layers({ id: "x", kind: "nope" }), strict: true }), ["error:unknown_kind"], "strict");
      eq(codes(layers({ id: "x", kind: "text", plane: "chrome", rect: { x: 0.5, y: 0, w: 0.7, h: 0.1 }, payload: { text: "a" } })), ["error:safe_zone_overflow"], "chrome overflow");
      eq(codes(layers({ id: "x", kind: "text", plane: "stage", rect: { x: 0, y: 0.9, w: 1, h: 0.1 }, payload: { text: "a" } })), ["warn:safe_zone_overflow"], "stage text under platform UI");
      eq(codes(layers({ id: "x", kind: "text", payload: { text: 5 }, rect: { x: 0.2, y: 0.2, w: 0.5, h: 0.1 } })), ["error:payload"], "bad payload");
      eq(codes({ ...job(), theme: { ref: "missing" } }), ["error:theme"], "unknown theme");
      const two = { ...job(), cast: [{ id: "a" }, { id: "b" }], scenes: [{ id: "s1", turns: [{ speakerId: "a", displayText: "x", spokenText: "x" }, { speakerId: "b", displayText: "y", spokenText: "y" }] }] };
      eq(codes(two), ["error:capability"], "multi_voice");
      eq(codes({ ...two, audio: { masterSrc: "jobs/x/master.wav" } }), [], "voices already mixed");
      reg.provide(CAPABILITIES.MULTI_VOICE);
      eq(codes(two), [], "multi_voice provided");
    },
  },
  {
    name: "calculateMetadata: size/fps/duration from the job; throws on schema errors and semantic errors",
    run: async () => {
      const calc = makeCalculateMetadata(createCoreRegistry());
      const call = async (props: unknown) => calc({ props, defaultProps: props, abortSignal: new AbortController().signal, compositionId: "studio-render", isRendering: false } as never);
      const m = await call(job());
      eq([m.width, m.height, m.fps, m.durationInFrames], [900, 1600, 30, 60], "metadata");
      const rejects = async (props: unknown, needle: string) => {
        let msg = "";
        await call(props).catch((e: unknown) => (msg = String(e)));
        ok(msg.includes(needle), `rejects with ${needle}: ${msg}`);
      };
      await rejects({ ...job(), scenes: [] }, "scenes");
      await rejects({ ...job(), theme: { ref: "missing" } }, "missing");
    },
  },
  {
    name: "timeline: scene windows are contiguous at any fps; turns fill the scene; captions keep order and breaks",
    run: () => {
      const scenes = [333, 777, 1001, 1234].map((durationMs, i) => ({ id: `s${i}`, durationMs }));
      for (const fps of [24, 30, 60]) {
        const j = migrateJob({ ...job(), profile: { ...PROFILE, fps }, scenes }).value;
        const w = sceneWindows(j);
        for (let i = 1; i < w.length; i++) eq(w[i].from, w[i - 1].from + w[i - 1].dur, `contiguous @${fps}`);
        eq(jobFrames(j), Math.round((3345 * fps) / 1000), `total @${fps}`);
      }
      const sc = normalizeScene({ id: "s", turns: [{ text: "một hai ba bốn" }, { text: "năm sáu" }] }).value;
      const t = timedTurns(sc, 6000);
      eq(t.map((x) => [x.startMs, x.endMs]), [[0, 4000], [4000, 6000]], "proportional turns");
      eq(captionChunks(t[0], 3).map((c) => c.text), ["một hai", "ba bốn"], "maxWords, no orphan word");
      eq(captionChunks({ ...t[0], captionBreaks: [2] }, 9).map((c) => c.text), ["một hai", "ba bốn"], "captionBreaks");
    },
  },
  {
    name: "layout: orientationVariants patch by layer id; fitTextWith shrinks until the text fits",
    run: () => {
      const sc = normalizeScene({
        id: "s",
        layers: [{ id: "a", kind: "text", rect: { x: 0, y: 0, w: 1, h: 0.2 }, payload: { text: "A", align: "center" } }, { id: "b", kind: "shape" }],
        orientationVariants: { landscape: { layers: { a: { rect: { x: 0, y: 0, w: 0.5, h: 1 }, payload: { align: "left" } }, b: { hidden: true } } } },
      }).value;
      eq(applyOrientation(sc, "portrait").layers.length, 2, "portrait untouched");
      const land = applyOrientation(sc, "landscape").layers;
      eq(land.map((l) => [l.id, l.rect?.w, l.payload]), [["a", 0.5, { text: "A", align: "left" }]], "landscape patched");
      // fake metrics: every glyph is 0.5em wide
      const measure = (text: string, px: number) => text.length * px * 0.5;
      const r = fitTextWith({ text: "Đỗ Thị Ẩn — ộ ẵ ệ ủ dài hơn nhiều", fontFamily: "x", fontWeight: 400, maxWidth: 300, maxHeight: 120, maxPx: 200, minPx: 8, lineHeight: 1.2 }, measure);
      ok(!r.overflow && r.fontSize < 200 && r.lines.every((l) => measure(l, r.fontSize) <= 300) && r.lines.length * r.fontSize * 1.2 <= 120, JSON.stringify(r));
    },
  },
];
