import fs from "node:fs";
import path from "node:path";
import { writeJsonAtomic as writeJson } from "./atomic-write.mjs";
import { EPISODE_FILE_TYPE, HTTP_STATUS, TTS_ENGINE } from "./constants.mjs";
import { STUDIO_ROOT, isSafeEp, isSafeSlug } from "./security.mjs";
import { cleanWatermark } from "./watermark-service.mjs";
import { cleanBgmOverride } from "./bgm-service.mjs";
import { mergePublishKit, normalizePublishKit } from "./publish-kit-service.mjs";
import { cleanDelivery } from "./voice-styles.mjs";
import { inferEngineFromVoice, resolveEngine } from "./tts-engine.mjs";
import { getProjectSummary, listProjects } from "./workspace.mjs";

const readJson = (p, fallback = null) => {
  try {
    return JSON.parse(fs.readFileSync(p, "utf8"));
  } catch {
    return fallback;
  }
};

const readText = (p, fallback = "") => {
  try {
    return fs.readFileSync(p, "utf8");
  } catch {
    return fallback;
  }
};

const resolveEpisodeContext = (projectSlug, epIdOrShort) => {
  if (!isSafeSlug(projectSlug) || !isSafeEp(epIdOrShort)) {
    return { error: "Slug hoặc episode id không hợp lệ", status: HTTP_STATUS.BAD_REQUEST };
  }
  const projectDetail = getProjectSummary(projectSlug, true);
  if (!projectDetail) {
    return { error: `Project '${projectSlug}' không tồn tại`, status: HTTP_STATUS.NOT_FOUND };
  }
  const epInfo = projectDetail.episodes.find((e) => e.id === epIdOrShort || e.short === epIdOrShort);
  if (!epInfo) {
    return { error: `Không tìm thấy tập '${epIdOrShort}' trong '${projectSlug}'`, status: HTTP_STATUS.NOT_FOUND };
  }

  const projectDir = path.join(STUDIO_ROOT, "projects", projectSlug);
  const cfg = projectDetail.config;
  const paths = cfg.paths ?? {};
  const epDir = path.join(projectDir, paths.episodes ?? "episodes", epInfo.id);
  const srcDir = path.join(projectDir, paths.src ?? "src", "episodes", epInfo.short);
  const publicDir = path.join(projectDir, paths.public ?? "assets/public");

  const indexTs = path.join(srcDir, "index.ts");
  const indexTsx = path.join(srcDir, "index.tsx");
  const indexFile = fs.existsSync(indexTs) ? indexTs : fs.existsSync(indexTsx) ? indexTsx : indexTs;

  const srtPreferred = path.join(publicDir, "subtitles", `${epInfo.short}.3d.srt`);
  const srtDefault = path.join(publicDir, "subtitles", `${epInfo.short}.srt`);
  const srtFile = fs.existsSync(srtPreferred) ? srtPreferred : srtDefault;

  const audioCandidates = [
    path.join(publicDir, "audio", `${epInfo.short}-master.mp3`),
    path.join(publicDir, "audio", `${epInfo.short}.mp3`),
    path.join(epDir, "out", `${epInfo.short}_master.mp3`),
    path.join(epDir, "out", `${epInfo.short}_vo.wav`),
    path.join(epDir, "out", `${epInfo.id}_vo.wav`),
  ];
  const existingAudio = audioCandidates.filter((p) => fs.existsSync(p));
  let audioFile = existingAudio[0] ?? null;
  if (existingAudio.length > 1) {
    // If raw VO was regenerated more recently than master mix, surface the fresh VO for immediate preview.
    const newest = [...existingAudio].sort((a, b) => fs.statSync(b).mtimeMs - fs.statSync(a).mtimeMs)[0];
    if (newest) audioFile = newest;
  }

  return {
    projectDetail,
    projectDir,
    cfgPath: path.join(projectDir, "project.config.json"),
    cfg,
    epInfo,
    epDir,
    srcDir,
    publicDir,
    indexFile,
    timingFile: path.join(srcDir, "timing.ts"),
    captionsFile: path.join(epDir, "captions.json"),
    beatsFile: path.join(epDir, "beats.json"),
    voFile: path.join(epDir, "vo.json"),
    voTimingFile: path.join(epDir, "out", "vo_timing.json"),
    voToolFile: path.join(epDir, "tools", "build_vo.py"),
    cueSheetFile: path.join(epDir, epInfo.cueSheetFile),
    srtFile,
    audioFile,
  };
};

const num = (value, fallback) => (Number.isFinite(Number(value)) ? Number(value) : fallback);
const normalizeHashtags = (input) => {
  const parts = Array.isArray(input) ? input : String(input ?? "").split(/[\s,;]+/);
  const seen = new Set();
  const out = [];
  for (const raw of parts) {
    const clean = String(raw ?? "").trim().replace(/^#+/, "");
    if (!clean) continue;
    const key = clean.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(clean);
  }
  return out;
};
const clamp = (value, min, max, fallback) => (value !== undefined && value !== null && value !== "" && Number.isFinite(Number(value)) ? Math.max(min, Math.min(max, Number(value))) : fallback);
const seedOf = (value) => Math.max(0, Math.min(2 ** 31 - 1, Math.trunc(num(value, 0))));
const VIENEU_DEFAULTS = { temperature: 0.8, top_k: 25, top_p: 0.95, repetition_penalty: 1.2, use_ref_codes: true, audio_profile: "raw", pause_scale: 1.0 };
const VIENEU_AUDIO_PROFILES = new Set(["raw", "studio", "warm", "intimate", "crisp"]);

/** Thông số đọc riêng của một câu: [nhỏ nhất, lớn nhất, làm tròn số nguyên]. Trùng tên với core/audio/make_episode_vo.py. */
const LINE_PARAMS = {
  temperature: [0.1, 1.5],
  top_k: [1, 100, true],
  top_p: [0.1, 1],
  repetition_penalty: [1, 2],
  pause_scale: [0.5, 1.4],
  speed: [0.85, 1.15],
  take: [0, 9999, true],
  rate: [-30, 30, true],
  pitch: [-40, 40, true],
  volume: [-30, 30, true],
};

/** Các câu của một cảnh: từng mục `phrases` nếu cảnh có tách câu, không thì cả cảnh là một câu. */
const readLines = (scene) =>
  (Array.isArray(scene?.phrases) ? scene.phrases : [scene]).map((p) => {
    const line = { text: String(p?.say ?? p?.text ?? "") };
    for (const key of Object.keys(LINE_PARAMS)) if (Number.isFinite(p?.[key])) line[key] = p[key];
    if (p?.delivery && typeof p.delivery === "object") line.delivery = p.delivery;
    return line;
  });

/** Ghi thông số câu vào `target` (câu hoặc cảnh); null là bỏ, trường không gửi thì giữ nguyên. */
const writeLine = (target, line) => {
  const next = { ...target };
  for (const [key, [min, max, whole]] of Object.entries(LINE_PARAMS)) {
    if (line?.[key] === null) delete next[key];
    const value = clamp(line?.[key], min, max, undefined);
    if (value !== undefined) next[key] = whole ? Math.round(value) : value;
  }
  if (line?.delivery === null) delete next.delivery;
  else if (cleanDelivery(line?.delivery)) next.delivery = cleanDelivery(line.delivery);
  return next;
};

/** Lời đọc có phụ đề hoặc cách đọc tách riêng: sửa mỗi `text` sẽ làm lệch với các trường kia. */
const hasSplitText = (scene) => ["spokenText", "displayText", "captions"].some((k) => scene?.[k] !== undefined);

/** Bỏ trường của engine viet-tts cũ (đã gỡ) và ref_audio rỗng (giọng clone nay nằm trong thư viện giọng). */
const dropRetired = ({ viet_tts_url: _url, ref_audio, ...rest }) => (ref_audio ? { ...rest, ref_audio } : rest);

/**
 * Ghi thay đổi từ giao diện vào vo.json mà giữ mọi trường giao diện không biết (chương, phụ đề từng cảnh, khoảng nghỉ…).
 */
export const mergeVo = (raw, base, patch) => {
  const next = raw ? dropRetired(raw) : { ...base, scenes: base.scenes.map(({ id, text }) => ({ id, text })) };
  if (next.engine === "viet-tts") next.engine = TTS_ENGINE.VIENEU;
  if (patch.voice !== undefined && String(patch.voice).trim()) next.voice = String(patch.voice).trim();
  if (patch.engine) next.engine = resolveEngine(String(patch.engine).trim(), next.voice);
  if (patch.seed !== undefined) {
    if (seedOf(patch.seed) || raw?.seed !== undefined) next.seed = seedOf(patch.seed);
  }
  for (const [key, max, min] of [
    ["tempo", 2, 0.5],
    ["gap_sec", 3, 0],
    ["lead_in_sec", 3, 0],
    ["tail_sec", 5, 0],
    ["temperature", 1.5, 0.1],
    ["top_p", 1.0, 0.1],
    ["repetition_penalty", 2.0, 1.0],
    ["pause_scale", 1.4, 0.5],
  ]) {
    const value = clamp(patch[key], min, max, undefined);
    const defVal = base[key] ?? VIENEU_DEFAULTS[key];
    if (value !== undefined && (next[key] !== undefined || value !== defVal)) next[key] = value;
  }
  const topK = clamp(patch.top_k, 1, 100, undefined);
  if (topK !== undefined) {
    const topKInt = Math.trunc(topK);
    const defTopK = base.top_k ?? VIENEU_DEFAULTS.top_k;
    if (next.top_k !== undefined || topKInt !== defTopK) next.top_k = topKInt;
  }
  if (typeof patch.use_ref_codes === "boolean") {
    const defRef = base.use_ref_codes ?? VIENEU_DEFAULTS.use_ref_codes;
    if (next.use_ref_codes !== undefined || patch.use_ref_codes !== defRef) next.use_ref_codes = patch.use_ref_codes;
  }
  if (typeof patch.audio_profile === "string" && VIENEU_AUDIO_PROFILES.has(patch.audio_profile)) {
    const defProf = base.audio_profile ?? VIENEU_DEFAULTS.audio_profile;
    if (next.audio_profile !== undefined || patch.audio_profile !== defProf) next.audio_profile = patch.audio_profile;
  }
  if (Array.isArray(patch.scenes)) {
    const current = Array.isArray(next.scenes) ? next.scenes : [];
    const incoming = patch.scenes.filter((s) => s && typeof s.id === "string" && typeof s.text === "string");
    const byId = new Map(current.map((s) => [String(s?.id ?? ""), s]));
    const apply = (scene) => {
      const id = scene.id.trim();
      const old = byId.get(id);
      const merged = { ...(old ?? {}), id, text: scene.text };
      if (old && hasSplitText(old) && scene.text !== String(old.text ?? "")) {
        throw Object.assign(new Error(`Cảnh ${id} có phụ đề và cách đọc tách riêng (displayText, spokenText, captions). Sửa lời của cảnh này trực tiếp trong vo.json để các phần khớp nhau.`), { status: HTTP_STATUS.CONFLICT });
      }
      if (scene.seed !== undefined && scene.seed !== null && scene.seed !== "") merged.seed = seedOf(scene.seed);
      else if (scene.seed === null) delete merged.seed;
      if (!Array.isArray(scene.lines)) return merged;
      if (scene.lines.length !== (Array.isArray(merged.phrases) ? merged.phrases.length : 1)) {
        throw Object.assign(new Error(`Cảnh ${id} trong vo.json đã đổi số câu. Tải lại trang rồi phân tích ngữ điệu lại.`), { status: HTTP_STATUS.CONFLICT });
      }
      if (Array.isArray(merged.phrases)) return { ...merged, phrases: merged.phrases.map((p, i) => writeLine(p, scene.lines[i])) };
      return writeLine(merged, scene.lines[0]);
    };
    const updated = incoming.map(apply);
    // Tập có lời tách riêng: chỉ sửa tại chỗ, không bao giờ bỏ cảnh nào.
    next.scenes = current.some(hasSplitText) ? current.map((s) => updated.find((u) => u.id === s.id) ?? s) : updated;
  }
  return next;
};

const bootstrapVoConfig = ({ voFile, voTimingFile, cfg, override, epInfo, scenes, captionsData }) => {
  const existing = readJson(voFile, null);
  const timingData = readJson(voTimingFile, null);

  if (existing && typeof existing === "object") {
    const chapters = new Map((Array.isArray(existing.chapters) ? existing.chapters : []).map((c) => [c?.id, String(c?.title ?? "")]));
    const voice = String(existing.voice ?? override.tts_voice ?? cfg.tts_voice ?? "vi-VN-HoaiMyNeural");
    return {
      voExists: true,
      vo: {
        ep: String(existing.ep ?? epInfo.short),
        engine: resolveEngine(existing.engine, voice),
        voice,
        seed: seedOf(existing.seed),
        tempo: num(existing.tempo, 1.0),
        gap_sec: num(existing.gap_sec, 0.35),
        lead_in_sec: num(existing.lead_in_sec, 0.25),
        tail_sec: num(existing.tail_sec, 0.7),
        temperature: num(existing.temperature, VIENEU_DEFAULTS.temperature),
        top_k: Math.trunc(num(existing.top_k, VIENEU_DEFAULTS.top_k)),
        top_p: num(existing.top_p, VIENEU_DEFAULTS.top_p),
        repetition_penalty: num(existing.repetition_penalty, VIENEU_DEFAULTS.repetition_penalty),
        use_ref_codes: existing.use_ref_codes !== false,
        audio_profile: VIENEU_AUDIO_PROFILES.has(existing.audio_profile) ? existing.audio_profile : VIENEU_DEFAULTS.audio_profile,
        pause_scale: num(existing.pause_scale, VIENEU_DEFAULTS.pause_scale),
        scenes: Array.isArray(existing.scenes)
          ? existing.scenes.map((s) => ({
              id: String(s?.id ?? ""),
              text: String(s?.text ?? ""),
              ...(chapters.has(s?.chapter) ? { chapter: chapters.get(s.chapter) } : {}),
              lines: readLines(s),
              ...(s?.seed !== undefined ? { seed: seedOf(s.seed) } : {}),
              ...(hasSplitText(s) ? { locked: true } : {}),
            }))
          : [],
      },
    };
  }

  let bootstrappedScenes = [];
  if (timingData && Array.isArray(timingData.words) && timingData.words.length > 0) {
    const byScene = new Map();
    const order = [];
    for (const w of timingData.words) {
      const scId = String(w?.scene ?? "s01");
      if (!byScene.has(scId)) {
        byScene.set(scId, []);
        order.push(scId);
      }
      if (w?.w) byScene.get(scId).push(String(w.w));
    }
    bootstrappedScenes = order.map((id) => ({ id, text: byScene.get(id).join(" ") }));
  } else if (Array.isArray(scenes) && scenes.length > 0) {
    const phrases = Array.isArray(captionsData?.phrases) ? captionsData.phrases.map(String) : [];
    bootstrappedScenes = scenes.map((s, idx) => ({
      id: s.id,
      text: idx === 0 && phrases.length > 0 && scenes.length === 1 ? phrases.join(" ") : idx < phrases.length ? phrases[idx] : "",
    }));
  } else {
    const phrases = Array.isArray(captionsData?.phrases) ? captionsData.phrases.map(String) : [];
    bootstrappedScenes = [{ id: `${epInfo.short}-s01`, text: phrases.join(" ") }];
  }

  const voice = String(override.tts_voice || cfg.tts_voice || timingData?.voice || "vi-VN-HoaiMyNeural");
  return {
    voExists: false,
    vo: {
      ep: epInfo.short,
      engine: timingData?.voice === voice ? resolveEngine(timingData?.engine, voice) : inferEngineFromVoice(voice),
      voice,
      seed: 0,
      tempo: num(timingData?.tempo, 1.0),
      gap_sec: 0.35,
      lead_in_sec: 0.25,
      tail_sec: 0.7,
      temperature: VIENEU_DEFAULTS.temperature,
      top_k: VIENEU_DEFAULTS.top_k,
      top_p: VIENEU_DEFAULTS.top_p,
      repetition_penalty: VIENEU_DEFAULTS.repetition_penalty,
      use_ref_codes: VIENEU_DEFAULTS.use_ref_codes,
      audio_profile: VIENEU_DEFAULTS.audio_profile,
      pause_scale: VIENEU_DEFAULTS.pause_scale,
      scenes: bootstrappedScenes.map((s) => ({ ...s, lines: readLines(s) })),
    },
  };
};

const parseTimingScenes = (timingPath) => {
  const txt = readText(timingPath, "");
  if (!txt) return [];
  const scenes = [];
  const rx = /\{\s*id:\s*"([^"]+)"\s*,\s*start:\s*([0-9.]+)\s*,\s*end:\s*([0-9.]+)\s*\}/g;
  for (const m of txt.matchAll(rx)) {
    scenes.push({ id: m[1], start: Number(m[2]), end: Number(m[3]) });
  }
  return scenes;
};

const detectOutroStartSec = ({ scenes, cueSheetData, cfg, durationSec }) => {
  if (Array.isArray(scenes)) {
    const outroScene = scenes.find((s) => /\boutro\b/i.test(String(s?.id ?? "")));
    if (outroScene && Number.isFinite(outroScene.start) && outroScene.start >= 0) {
      return Number(outroScene.start);
    }
  }
  if (cueSheetData && typeof cueSheetData === "object") {
    const cueTimes = [];
    for (const busKey of ["bus2_hero_sfx", "bus3_ui_sfx", "bus4_ambience", "bus5_bgm"]) {
      const list = Array.isArray(cueSheetData[busKey]) ? cueSheetData[busKey] : [];
      for (const c of list) {
        if (!c) continue;
        if (c.anchor === "outro" || /\boutro\b/i.test(String(c.id ?? ""))) {
          const t = Number(c.time_s ?? c.start_s);
          if (Number.isFinite(t) && t > 0) cueTimes.push(t);
        }
      }
    }
    if (cueTimes.length > 0) return Math.min(...cueTimes);
  }
  const outroSec = Number(cfg?.outro_sec ?? 0);
  if (Number.isFinite(outroSec) && outroSec > 0 && Number.isFinite(durationSec) && durationSec > outroSec) {
    return Number((durationSec - outroSec).toFixed(2));
  }
  return null;
};

export const getEpisodeFullDetail = (projectSlug, epIdOrShort) => {
  const ctx = resolveEpisodeContext(projectSlug, epIdOrShort);
  if (ctx.error) return ctx;

  const { projectDetail, projectDir, cfg, epInfo, indexFile, timingFile, captionsFile, beatsFile, voFile, voTimingFile, cueSheetFile, srtFile, audioFile } = ctx;
  const override = cfg.episode_overrides?.[epInfo.id] ?? {};

  const captionsData = readJson(captionsFile, null);
  const beatsData = readJson(beatsFile, []);
  const cueSheetData = readJson(cueSheetFile, null);
  const indexCode = readText(indexFile, "");
  const srtContent = readText(srtFile, "");
  const scenes = parseTimingScenes(timingFile);
  const { vo, voExists } = bootstrapVoConfig({ voFile, voTimingFile, cfg, override, epInfo, scenes, captionsData });

  const toRel = (p) => path.relative(STUDIO_ROOT, p).replaceAll("\\", "/");
  const audioRelPath = audioFile ? path.relative(projectDir, audioFile).replaceAll("\\", "/") : null;
  const outroStartSec = detectOutroStartSec({ scenes, cueSheetData, cfg, durationSec: epInfo.durationSec });

  return {
    data: {
      project: {
        slug: projectDetail.slug,
        title: projectDetail.title,
        category: projectDetail.category,
        theme: projectDetail.theme,
        defaultProfile: projectDetail.defaultProfile,
        profiles: projectDetail.profiles,
        ttsVoice: projectDetail.ttsVoice,
        subtitle: projectDetail.subtitle,
        watermark: projectDetail.watermark,
        outroSec: projectDetail.outroSec ?? 0,
      },
      episode: epInfo,
      audioRelPath,
      outroStartSec,
      override: {
        qa_profile: override.qa_profile ?? "",
        cue_sheet: override.cue_sheet ?? "",
        note: override.note ?? "",
        description: override.description ?? "",
        hashtags: normalizeHashtags(override.hashtags),
        tts_voice: override.tts_voice ?? "",
        show_subtitles: override.show_subtitles ?? epInfo.hasSrt,
        audio_enabled: override.audio_enabled ?? true,
        subtitle: override.subtitle ?? null,
        watermark: override.watermark ?? null,
        bgm: override.bgm ?? null,
        publish_kit: normalizePublishKit(override.publish_kit),
      },
      vo,
      voExists,
      voTool: fs.existsSync(ctx.voToolFile) ? toRel(ctx.voToolFile) : null,
      scenes,
      beats: Array.isArray(beatsData) ? beatsData.slice(0, 60) : [],
      captions: captionsData,
      files: {
        index: { path: toRel(indexFile), exists: fs.existsSync(indexFile), content: indexCode },
        captions: { path: toRel(captionsFile), exists: fs.existsSync(captionsFile), content: captionsData ? JSON.stringify(captionsData, null, 2) : "" },
        srt: { path: toRel(srtFile), exists: fs.existsSync(srtFile), content: srtContent },
        cue_sheet: { path: toRel(cueSheetFile), exists: fs.existsSync(cueSheetFile), content: cueSheetData ? JSON.stringify(cueSheetData, null, 2) : "" },
        vo: { path: toRel(voFile), exists: voExists, content: voExists ? readText(voFile, "") : JSON.stringify({ ...vo, scenes: vo.scenes.map(({ lines: _lines, ...s }) => s) }, null, 2) },
      },
    },
  };
};

export const patchEpisodeConfig = (projectSlug, epIdOrShort, body) => {
  const ctx = resolveEpisodeContext(projectSlug, epIdOrShort);
  if (ctx.error) return ctx;

  const { cfgPath, cfg, epInfo, indexFile } = ctx;
  const nextCfg = { ...cfg };
  const overrides = { ...(cfg.episode_overrides ?? {}) };
  const cur = { ...(overrides[epInfo.id] ?? {}) };

  if (body?.qa_profile !== undefined) {
    if (body.qa_profile) cur.qa_profile = String(body.qa_profile).trim();
    else delete cur.qa_profile;
  }
  if (body?.cue_sheet !== undefined) {
    if (body.cue_sheet) cur.cue_sheet = String(body.cue_sheet).trim();
    else delete cur.cue_sheet;
  }
  if (body?.note !== undefined) {
    if (body.note) cur.note = String(body.note).trim();
    else delete cur.note;
  }
  if (body?.description !== undefined) {
    const desc = String(body.description).trim();
    if (desc) cur.description = desc;
    else delete cur.description;
  }
  if (body?.hashtags !== undefined) {
    const tags = normalizeHashtags(body.hashtags);
    if (tags.length > 0) cur.hashtags = tags;
    else delete cur.hashtags;
  }
  if (body?.tts_voice !== undefined) {
    if (body.tts_voice) cur.tts_voice = String(body.tts_voice).trim();
    else delete cur.tts_voice;
  }
  if (body?.show_subtitles !== undefined) {
    cur.show_subtitles = Boolean(body.show_subtitles);
  }
  if (body?.audio_enabled !== undefined) {
    cur.audio_enabled = Boolean(body.audio_enabled);
  }
  if (body?.subtitle !== undefined) {
    if (body.subtitle && typeof body.subtitle === "object") cur.subtitle = body.subtitle;
    else delete cur.subtitle;
  }
  if (body?.watermark !== undefined) {
    const watermark = cleanWatermark(body.watermark);
    if (watermark) cur.watermark = watermark;
    else delete cur.watermark;
  }
  if (body?.bgm !== undefined) {
    let bgm;
    try {
      bgm = cleanBgmOverride(body.bgm);
    } catch (err) {
      return { error: err.message, status: err.status ?? HTTP_STATUS.BAD_REQUEST };
    }
    if (bgm) cur.bgm = bgm;
    else delete cur.bgm;
  }
  if (body?.publish_kit !== undefined) {
    let nextKit;
    try {
      nextKit = mergePublishKit(cur.publish_kit, body.publish_kit);
    } catch (err) {
      return { error: err.message, status: err.status ?? HTTP_STATUS.BAD_REQUEST };
    }
    if (nextKit) cur.publish_kit = nextKit;
    else delete cur.publish_kit;
  }

  if (body?.vo && typeof body.vo === "object") {
    const { vo: curVo } = bootstrapVoConfig({
      voFile: ctx.voFile,
      voTimingFile: ctx.voTimingFile,
      cfg,
      override: cur,
      epInfo,
      scenes: parseTimingScenes(ctx.timingFile),
      captionsData: readJson(ctx.captionsFile, null),
    });
    const rawVo = readJson(ctx.voFile, null);
    if (!rawVo && fs.existsSync(ctx.voFile)) {
      return { error: `${path.basename(ctx.voFile)} đang lỗi cú pháp JSON, chưa ghi gì. Sửa file rồi lưu lại.`, status: HTTP_STATUS.CONFLICT };
    }
    let nextVo;
    try {
      nextVo = mergeVo(rawVo, curVo, body.vo);
    } catch (err) {
      return { error: err.message, status: err.status ?? HTTP_STATUS.BAD_REQUEST };
    }
    if (!rawVo || JSON.stringify(nextVo) !== JSON.stringify(dropRetired(rawVo))) writeJson(ctx.voFile, nextVo);
    if (nextVo.voice && body?.tts_voice === undefined) {
      if (nextVo.voice !== (cfg.tts_voice ?? "")) cur.tts_voice = nextVo.voice;
      else delete cur.tts_voice;
    }
  }

  overrides[epInfo.id] = cur;
  nextCfg.episode_overrides = overrides;
  writeJson(cfgPath, nextCfg);

  if (typeof body?.title === "string" && body.title.trim() && fs.existsSync(indexFile)) {
    const src = readText(indexFile, "");
    const safeTitle = body.title.trim().replaceAll('"', '\\"');
    const updatedSrc = src.replace(/(title:\s*)"([^"]*)"/, `$1"${safeTitle}"`);
    if (updatedSrc !== src) {
      fs.writeFileSync(indexFile, updatedSrc, "utf8");
    }
  }

  return getEpisodeFullDetail(projectSlug, epIdOrShort);
};

export const saveEpisodeFile = (projectSlug, epIdOrShort, fileType, content) => {
  const ctx = resolveEpisodeContext(projectSlug, epIdOrShort);
  if (ctx.error) return ctx;

  if (typeof content !== "string") {
    return { error: "Nội dung file phải là chuỗi văn bản", status: HTTP_STATUS.BAD_REQUEST };
  }

  const targetMap = {
    [EPISODE_FILE_TYPE.INDEX]: { path: ctx.indexFile, json: false },
    [EPISODE_FILE_TYPE.CAPTIONS]: { path: ctx.captionsFile, json: true },
    [EPISODE_FILE_TYPE.SRT]: { path: ctx.srtFile, json: false },
    [EPISODE_FILE_TYPE.CUE_SHEET]: { path: ctx.cueSheetFile, json: true },
    [EPISODE_FILE_TYPE.VO]: { path: ctx.voFile, json: true },
  };
  const target = targetMap[fileType];
  if (!target) {
    return { error: `Loại file '${fileType}' không hỗ trợ`, status: HTTP_STATUS.BAD_REQUEST };
  }

  if (target.json) {
    try {
      const parsed = JSON.parse(content);
      writeJson(target.path, parsed);
    } catch (err) {
      return { error: `JSON không hợp lệ: ${err instanceof Error ? err.message : String(err)}`, status: HTTP_STATUS.BAD_REQUEST };
    }
  } else {
    fs.mkdirSync(path.dirname(target.path), { recursive: true });
    fs.writeFileSync(target.path, content, "utf8");
  }

  return getEpisodeFullDetail(projectSlug, epIdOrShort);
};

/** Script sinh giọng riêng của tập (đường dẫn tương đối từ gốc repo), hoặc null nếu dùng bản chung của core. */
export const episodeVoTool = (projectSlug, epIdOrShort) => {
  const ctx = resolveEpisodeContext(projectSlug, epIdOrShort);
  if (ctx.error || !fs.existsSync(ctx.voToolFile)) return null;
  return path.relative(STUDIO_ROOT, ctx.voToolFile).replaceAll("\\", "/");
};

/** voice id → [{project, ep, label}]: nơi đang chọn giọng đó (mặc định kênh, vo.json của tập, tts_voice riêng). */
export const listVoiceUsage = () => {
  const usage = new Map();
  const add = (voice, entry) => {
    if (!voice) return;
    const list = usage.get(voice) ?? [];
    if (!list.some((u) => u.label === entry.label)) usage.set(voice, [...list, entry]);
  };
  for (const { slug } of listProjects()) {
    const detail = getProjectSummary(slug, true);
    if (!detail) continue;
    add(detail.config.tts_voice, { project: slug, ep: null, label: `${slug} (mặc định)` });
    const epRoot = path.join(STUDIO_ROOT, "projects", slug, detail.config.paths?.episodes ?? "episodes");
    for (const ep of detail.episodes) {
      const vo = readJson(path.join(epRoot, ep.id, "vo.json"), null);
      add(vo?.voice ?? detail.config.episode_overrides?.[ep.id]?.tts_voice, { project: slug, ep: ep.id, label: `${slug}/${ep.short}` });
    }
  }
  return usage;
};
