import fs from "node:fs";
import path from "node:path";
import { writeJsonAtomic as writeJson } from "./atomic-write.mjs";
import { EPISODE_FILE_TYPE, HTTP_STATUS, TTS_ENGINE, VIET_TTS_DEFAULT_URL, VIET_TTS_VOICE_IDS } from "./constants.mjs";
import { STUDIO_ROOT, isSafeEp, isSafeSlug } from "./security.mjs";
import { getProjectSummary } from "./workspace.mjs";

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
    cueSheetFile: path.join(epDir, epInfo.cueSheetFile),
    srtFile,
    audioFile,
  };
};

const inferTtsEngine = (voice, fallbackEngine) => {
  if (fallbackEngine === TTS_ENGINE.VIET_TTS || fallbackEngine === TTS_ENGINE.EDGE_TTS || fallbackEngine === TTS_ENGINE.SAYDI) {
    return fallbackEngine;
  }
  return VIET_TTS_VOICE_IDS.has(String(voice ?? "")) ? TTS_ENGINE.VIET_TTS : TTS_ENGINE.EDGE_TTS;
};

const bootstrapVoConfig = ({ voFile, voTimingFile, cfg, override, epInfo, scenes, captionsData }) => {
  const existing = readJson(voFile, null);
  const timingData = readJson(voTimingFile, null);

  if (existing && typeof existing === "object") {
    const voice = String(existing.voice ?? override.tts_voice ?? cfg.tts_voice ?? "vi-VN-HoaiMyNeural");
    return {
      voExists: true,
      vo: {
        ep: String(existing.ep ?? epInfo.short),
        engine: inferTtsEngine(voice, existing.engine),
        voice,
        tempo: Number.isFinite(Number(existing.tempo)) ? Number(existing.tempo) : 1.0,
        gap_sec: Number.isFinite(Number(existing.gap_sec)) ? Number(existing.gap_sec) : 0.35,
        lead_in_sec: Number.isFinite(Number(existing.lead_in_sec)) ? Number(existing.lead_in_sec) : 0.25,
        tail_sec: Number.isFinite(Number(existing.tail_sec)) ? Number(existing.tail_sec) : 0.7,
        ref_audio: String(existing.ref_audio ?? ""),
        viet_tts_url: String(existing.viet_tts_url ?? VIET_TTS_DEFAULT_URL),
        scenes: Array.isArray(existing.scenes) ? existing.scenes.map((s) => ({ id: String(s?.id ?? ""), text: String(s?.text ?? "") })) : [],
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
      engine: inferTtsEngine(voice, timingData?.engine),
      voice,
      tempo: Number.isFinite(Number(timingData?.tempo)) ? Number(timingData.tempo) : 1.0,
      gap_sec: 0.35,
      lead_in_sec: 0.25,
      tail_sec: 0.7,
      ref_audio: "",
      viet_tts_url: VIET_TTS_DEFAULT_URL,
      scenes: bootstrappedScenes,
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
      },
      episode: epInfo,
      audioRelPath,
      override: {
        qa_profile: override.qa_profile ?? "",
        cue_sheet: override.cue_sheet ?? "",
        note: override.note ?? "",
        tts_voice: override.tts_voice ?? "",
        show_subtitles: override.show_subtitles ?? epInfo.hasSrt,
        audio_enabled: override.audio_enabled ?? true,
        subtitle: override.subtitle ?? null,
      },
      vo,
      voExists,
      scenes,
      beats: Array.isArray(beatsData) ? beatsData.slice(0, 60) : [],
      captions: captionsData,
      files: {
        index: { path: toRel(indexFile), exists: fs.existsSync(indexFile), content: indexCode },
        captions: { path: toRel(captionsFile), exists: fs.existsSync(captionsFile), content: captionsData ? JSON.stringify(captionsData, null, 2) : "" },
        srt: { path: toRel(srtFile), exists: fs.existsSync(srtFile), content: srtContent },
        cue_sheet: { path: toRel(cueSheetFile), exists: fs.existsSync(cueSheetFile), content: cueSheetData ? JSON.stringify(cueSheetData, null, 2) : "" },
        vo: { path: toRel(voFile), exists: voExists, content: JSON.stringify(vo, null, 2) },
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
    const nextVo = {
      ...curVo,
      ep: String(body.vo.ep ?? curVo.ep ?? epInfo.short),
      engine: body.vo.engine ? String(body.vo.engine).trim() : curVo.engine,
      voice: body.vo.voice !== undefined ? String(body.vo.voice).trim() : curVo.voice,
      tempo: Number.isFinite(Number(body.vo.tempo)) ? Math.max(0.5, Math.min(2.0, Number(body.vo.tempo))) : curVo.tempo,
      gap_sec: Number.isFinite(Number(body.vo.gap_sec)) ? Math.max(0, Math.min(3.0, Number(body.vo.gap_sec))) : curVo.gap_sec,
      lead_in_sec: Number.isFinite(Number(body.vo.lead_in_sec)) ? Math.max(0, Math.min(3.0, Number(body.vo.lead_in_sec))) : curVo.lead_in_sec,
      tail_sec: Number.isFinite(Number(body.vo.tail_sec)) ? Math.max(0, Math.min(5.0, Number(body.vo.tail_sec))) : curVo.tail_sec,
      ref_audio: body.vo.ref_audio !== undefined ? String(body.vo.ref_audio).trim() : curVo.ref_audio,
      viet_tts_url: body.vo.viet_tts_url !== undefined ? String(body.vo.viet_tts_url).trim() : curVo.viet_tts_url,
      scenes: Array.isArray(body.vo.scenes)
        ? body.vo.scenes
            .filter((s) => s && typeof s.id === "string" && typeof s.text === "string")
            .map((s) => ({ id: s.id.trim(), text: s.text }))
        : curVo.scenes,
    };
    writeJson(ctx.voFile, nextVo);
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
