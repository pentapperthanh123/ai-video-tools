import { execFile } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { promisify } from "node:util";
import { HTTP_STATUS, OLLAMA_DEFAULT_URL } from "./constants.mjs";
import { STUDIO_ROOT, isSafeEp, isSafeSlug, safeResolveUnder } from "./security.mjs";
import { getProjectSummary } from "./workspace.mjs";

const execFileAsync = promisify(execFile);

export const PUBLISH_STATUS_VALUES = Object.freeze(["todo", "scheduled", "published"]);
export const PUBLISH_PLATFORMS = Object.freeze(["yt", "tt", "fb"]);

export const DEFAULT_PLATFORM_STATE = Object.freeze({
  status: "todo",
  scheduled_at: "",
  url: "",
  pinned_done: false,
});

export const createDefaultPublishKit = () => ({
  title: "",
  description: "",
  pinned_comment: "",
  append_hashtags_on_copy: true,
  platforms: {
    yt: { ...DEFAULT_PLATFORM_STATE },
    tt: { ...DEFAULT_PLATFORM_STATE },
    fb: { ...DEFAULT_PLATFORM_STATE },
  },
});

const cleanStr = (val, maxLen = 12000) => (typeof val === "string" ? val.replace(/\r\n/g, "\n").slice(0, maxLen) : "");

const normalizePlatformEntry = (raw) => {
  const src = raw && typeof raw === "object" ? raw : {};
  const status = PUBLISH_STATUS_VALUES.includes(src.status) ? src.status : "todo";
  const scheduled_at = typeof src.scheduled_at === "string" ? src.scheduled_at.trim().slice(0, 40) : "";
  const url = typeof src.url === "string" ? src.url.trim().slice(0, 600) : "";
  const pinned_done = Boolean(src.pinned_done);
  return { status, scheduled_at, url, pinned_done };
};

export const normalizePublishKit = (raw) => {
  const base = createDefaultPublishKit();
  if (!raw || typeof raw !== "object") return base;
  const platformsRaw = raw.platforms && typeof raw.platforms === "object" ? raw.platforms : {};
  return {
    title: cleanStr(raw.title, 300).trim(),
    description: cleanStr(raw.description, 8000),
    pinned_comment: cleanStr(raw.pinned_comment, 12000),
    append_hashtags_on_copy: raw.append_hashtags_on_copy !== undefined ? Boolean(raw.append_hashtags_on_copy) : true,
    platforms: {
      yt: normalizePlatformEntry(platformsRaw.yt),
      tt: normalizePlatformEntry(platformsRaw.tt),
      fb: normalizePlatformEntry(platformsRaw.fb),
    },
  };
};

/** Merge a partial or full publish_kit patch onto an existing publish_kit object without losing sibling fields. */
export const mergePublishKit = (currentRaw, patchRaw) => {
  if (patchRaw === null) return null;
  const cur = normalizePublishKit(currentRaw);
  if (!patchRaw || typeof patchRaw !== "object" || Array.isArray(patchRaw)) {
    throw Object.assign(new Error("publish_kit không hợp lệ"), { status: HTTP_STATUS.BAD_REQUEST });
  }

  const next = {
    ...cur,
    platforms: {
      yt: { ...cur.platforms.yt },
      tt: { ...cur.platforms.tt },
      fb: { ...cur.platforms.fb },
    },
  };

  if (patchRaw.title !== undefined) next.title = cleanStr(patchRaw.title, 300).trim();
  if (patchRaw.description !== undefined) next.description = cleanStr(patchRaw.description, 8000);
  if (patchRaw.pinned_comment !== undefined) next.pinned_comment = cleanStr(patchRaw.pinned_comment, 12000);
  if (patchRaw.append_hashtags_on_copy !== undefined) next.append_hashtags_on_copy = Boolean(patchRaw.append_hashtags_on_copy);

  if (patchRaw.platforms && typeof patchRaw.platforms === "object") {
    for (const key of PUBLISH_PLATFORMS) {
      const pPatch = patchRaw.platforms[key];
      if (!pPatch || typeof pPatch !== "object") continue;
      if (pPatch.status !== undefined) {
        if (!PUBLISH_STATUS_VALUES.includes(pPatch.status)) {
          throw Object.assign(new Error(`Trạng thái nền tảng '${key}' không hợp lệ: ${String(pPatch.status)}`), { status: HTTP_STATUS.BAD_REQUEST });
        }
        next.platforms[key].status = pPatch.status;
      }
      if (pPatch.scheduled_at !== undefined) {
        next.platforms[key].scheduled_at = typeof pPatch.scheduled_at === "string" ? pPatch.scheduled_at.trim().slice(0, 40) : "";
      }
      if (pPatch.url !== undefined) {
        const rawUrl = typeof pPatch.url === "string" ? pPatch.url.trim().slice(0, 600) : "";
        if (rawUrl && !/^https?:\/\//i.test(rawUrl)) {
          throw Object.assign(new Error(`Link bài đăng (${key.toUpperCase()}) phải bắt đầu bằng http:// hoặc https://`), { status: HTTP_STATUS.BAD_REQUEST });
        }
        next.platforms[key].url = rawUrl;
      }
      if (pPatch.pinned_done !== undefined) {
        next.platforms[key].pinned_done = Boolean(pPatch.pinned_done);
      }
    }
  }

  return next;
};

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

const toPosix = (p) => p.replaceAll("\\", "/");

const resolveEpDirs = (projectSlug, epIdOrShort) => {
  if (!isSafeSlug(projectSlug) || !isSafeEp(epIdOrShort)) {
    return { error: "Slug hoặc mã tập không hợp lệ", status: HTTP_STATUS.BAD_REQUEST };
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
  const paths = projectDetail.config?.paths ?? {};
  const epDir = path.join(projectDir, paths.episodes ?? "episodes", epInfo.id);
  return { projectDetail, projectDir, epInfo, epDir, paths };
};

/** Parse PNG IHDR width & height directly from the first 24 bytes (zero external deps). */
export const readPngDimensions = (filePath) => {
  try {
    const fd = fs.openSync(filePath, "r");
    const buf = Buffer.alloc(24);
    const bytesRead = fs.readSync(fd, buf, 0, 24, 0);
    fs.closeSync(fd);
    if (bytesRead < 24) return null;
    // PNG magic: 89 50 4E 47 0D 0A 1A 0A, followed by 4-byte chunk len + "IHDR"
    if (buf[0] !== 0x89 || buf[1] !== 0x50 || buf[2] !== 0x4e || buf[3] !== 0x47) return null;
    const width = buf.readUInt32BE(16);
    const height = buf.readUInt32BE(20);
    return width > 0 && height > 0 ? { width, height } : null;
  } catch {
    return null;
  }
};

/**
 * Extract 1 clean frame from the episode's MP4 at `timestampSec` via ffmpeg and save to
 * `projects/<slug>/episodes/<epId>/out/<epId>_cover.png`.
 */
export const exportEpisodeCover = async (projectSlug, epIdOrShort, body = {}) => {
  const ctx = resolveEpDirs(projectSlug, epIdOrShort);
  if (ctx.error) return ctx;
  const { projectDir, epInfo, epDir } = ctx;

  const rawTime = Number(body?.timestampSec ?? 0);
  const timestampSec = Number.isFinite(rawTime) && rawTime >= 0 ? Number(rawTime.toFixed(3)) : 0;

  // Locate source MP4 safely inside projectDir
  let mp4Path = null;
  if (typeof body?.videoRelPath === "string" && body.videoRelPath.trim()) {
    const candidate = safeResolveUnder(projectDir, body.videoRelPath.trim());
    if (candidate && fs.existsSync(candidate) && /\.(mp4|mov|webm)$/i.test(candidate)) {
      mp4Path = candidate;
    }
  }
  if (!mp4Path && epInfo.videos.length > 0) {
    const candidate = safeResolveUnder(projectDir, epInfo.videos[0].relPath);
    if (candidate && fs.existsSync(candidate)) mp4Path = candidate;
  }
  if (!mp4Path) {
    return { error: `Tập '${epInfo.short}' chưa có file MP4 để trích xuất ảnh bìa.`, status: HTTP_STATUS.NOT_FOUND };
  }

  const outDir = path.join(epDir, "out");
  fs.mkdirSync(outDir, { recursive: true });
  const fileName = `${epInfo.id}_cover.png`;
  const outPngPath = path.join(outDir, fileName);

  const ffmpegBin = process.env.FFMPEG_BIN || "ffmpeg";
  try {
    await execFileAsync(
      ffmpegBin,
      ["-y", "-ss", String(timestampSec), "-i", mp4Path, "-frames:v", "1", "-update", "1", outPngPath],
      { timeout: 25000, windowsHide: true },
    );
  } catch (err) {
    if (err && err.code === "ENOENT") {
      return {
        data: {
          fallbackCanvas: true,
          reason: "Không tìm thấy ffmpeg trên máy chủ — chuyển sang chụp khung hình trực tiếp từ trình phát.",
        },
      };
    }
    return {
      error: `Không trích xuất được frame bằng ffmpeg: ${err instanceof Error ? err.message : String(err)}`,
      status: HTTP_STATUS.INTERNAL_ERROR,
    };
  }

  if (!fs.existsSync(outPngPath)) {
    return { error: "ffmpeg chạy xong nhưng không tạo được file ảnh (kiểm tra mốc thời gian vượt quá độ dài video).", status: HTTP_STATUS.BAD_REQUEST };
  }

  const stat = fs.statSync(outPngPath);
  const dims = readPngDimensions(outPngPath);
  return {
    data: {
      fallbackCanvas: false,
      fileName,
      savedRelPath: toPosix(path.relative(STUDIO_ROOT, outPngPath)),
      mediaRelPath: toPosix(path.relative(projectDir, outPngPath)),
      width: dims?.width ?? null,
      height: dims?.height ?? null,
      sizeBytes: stat.size,
      timestampSec,
    },
  };
};

/** Parse sections of markdown (`## Heading`) while ignoring hashtag-only lines when requested. */
const extractCaptionParts = (mdText) => {
  const clean = mdText.replace(/\r\n/g, "\n").trim();
  if (!clean) return { shortTitle: "", body: "" };

  const stripHashtagLines = (txt) =>
    txt
      .split("\n")
      .filter((line) => {
        const t = line.trim();
        if (!t) return true;
        // Pure hashtag line like "#Hue #CauTruongTien"
        const tokens = t.split(/\s+/);
        return !tokens.every((tok) => /^#[\p{L}\p{N}_-]+$/u.test(tok));
      })
      .join("\n")
      .replace(/\n{3,}/g, "\n\n")
      .trim();

  if (!/^##\s+/m.test(clean)) {
    return { shortTitle: "", body: stripHashtagLines(clean.replace(/^#\s+[^\n]+\n+/, "")) };
  }

  const sections = new Map();
  let curKey = "__top__";
  for (const line of clean.split("\n")) {
    const m = /^##\s+(.+)$/.exec(line.trim());
    if (m) {
      curKey = m[1].trim().toLowerCase();
      sections.set(curKey, []);
      continue;
    }
    if (/^#\s+/.test(line.trim()) && curKey === "__top__") continue;
    if (!sections.has(curKey)) sections.set(curKey, []);
    sections.get(curKey).push(line);
  }

  let body = "";
  let shortTitle = "";
  for (const [k, lines] of sections.entries()) {
    const content = stripHashtagLines(lines.join("\n"));
    if (!content) continue;
    if (!body && (k.includes("caption đăng") || k.includes("mô tả") || k === "__top__")) {
      body = content;
    } else if (!shortTitle && (k.includes("tiêu đề ngắn") || k.includes("caption ngắn"))) {
      shortTitle = content.split("\n")[0].trim();
    }
  }
  if (!body) {
    const firstNonEmpty = [...sections.values()].map((l) => stripHashtagLines(l.join("\n"))).find(Boolean) ?? "";
    body = firstNonEmpty;
  }
  return { shortTitle, body };
};

const extractPinnedCommentFromMd = (mdText) => {
  const clean = mdText.replace(/\r\n/g, "\n").trim();
  if (!clean) return "";
  // Prefer "## Bản đầy đủ" if multi-section markdown exists; otherwise clean top `# ` header
  const fullIdx = clean.search(/^##\s+Bản đầy đủ[^\n]*/im);
  if (fullIdx >= 0) {
    const slice = clean.slice(fullIdx).replace(/^##\s+[^\n]+\n+/, "").trim();
    if (slice) return slice;
  }
  return clean.replace(/^#\s+[^\n]+\n+/, "").trim();
};

/**
 * Synthesize structured publish draft (`title`, `description`, `pinned_comment`) purely from real episode files on disk.
 */
export const buildPublishDraftFromEpisode = (projectSlug, epIdOrShort) => {
  const ctx = resolveEpDirs(projectSlug, epIdOrShort);
  if (ctx.error) return ctx;
  const { projectDetail, projectDir, epInfo, epDir, paths } = ctx;

  const usedSources = [];
  const track = (filePath) => {
    if (fs.existsSync(filePath)) {
      usedSources.push(toPosix(path.relative(STUDIO_ROOT, filePath)));
      return true;
    }
    return false;
  };

  const captionMdPath = path.join(epDir, "dist_final", "caption.md");
  const pinnedMdPath = path.join(epDir, "dist_final", "pinned_comment.md");
  const sourcesFactsPath = path.join(epDir, "sources.facts.json");
  const distSourcesPath = path.join(epDir, "dist_final", "sources.json");
  const voPath = path.join(epDir, "vo.json");
  const captionsJsonPath = path.join(epDir, "captions.json");
  const cueSheetPath = path.join(epDir, epInfo.cueSheetFile || "audio_cue_sheet.json");
  const factsLockPath = path.join(projectDir, paths.facts_lock ?? "data/facts_lock.json");

  const captionMd = track(captionMdPath) ? readText(captionMdPath) : "";
  const pinnedMd = track(pinnedMdPath) ? readText(pinnedMdPath) : "";
  const sourcesFacts = track(sourcesFactsPath)
    ? readJson(sourcesFactsPath, null)
    : track(distSourcesPath)
      ? readJson(distSourcesPath, null)
      : null;
  const voData = track(voPath) ? readJson(voPath, null) : null;
  const captionsData = !voData && track(captionsJsonPath) ? readJson(captionsJsonPath, null) : null;
  const cueSheetData = track(cueSheetPath) ? readJson(cueSheetPath, null) : null;

  let lockEntry = null;
  if (fs.existsSync(factsLockPath)) {
    const lockJson = readJson(factsLockPath, null);
    const list = Array.isArray(lockJson?.facts) ? lockJson.facts : [];
    lockEntry =
      list.find((f) => f?.episode === epInfo.id || f?.episode === epInfo.short || f?.id === `${epInfo.short}_lock` || f?.id === `${epInfo.id}_lock`) ??
      null;
    if (lockEntry) usedSources.push(toPosix(path.relative(STUDIO_ROOT, factsLockPath)));
  }

  // 1. Title
  const parsedCaption = extractCaptionParts(captionMd);
  const draftTitle = parsedCaption.shortTitle || epInfo.title;

  // 2. Description
  let draftDescription = parsedCaption.body;
  if (!draftDescription) {
    const hookScene = Array.isArray(voData?.scenes) ? voData.scenes[0] : null;
    const hookLine = String(hookScene?.displayText ?? hookScene?.text ?? "").trim();
    const chapterTitles = Array.isArray(voData?.chapters)
      ? voData.chapters.map((c) => String(c?.title ?? "").trim()).filter(Boolean)
      : [];
    const fallbackPhrases = Array.isArray(captionsData?.phrases) ? captionsData.phrases.slice(0, 3).join(" ") : "";
    const parts = [];
    if (hookLine) parts.push(hookLine);
    else if (fallbackPhrases) parts.push(fallbackPhrases);
    else parts.push(epInfo.title);

    if (chapterTitles.length > 1) {
      parts.push(`Các lát cắt trong tập: ${chapterTitles.join(" · ")}.`);
    } else if (lockEntry?.claim) {
      parts.push(String(lockEntry.claim).trim());
    }
    draftDescription = parts.join("\n\n").trim();
  }

  // 3. Pinned Comment (Facts + Caveats/Divergences + Named Sources)
  const sourcesList = Array.isArray(sourcesFacts?.sources) ? sourcesFacts.sources : [];
  const factsList = Array.isArray(sourcesFacts?.facts) ? sourcesFacts.facts : [];

  const caveats = factsList.filter(
    (f) =>
      f &&
      ( (f.status && f.status !== "verified") ||
        (typeof f.note === "string" && /(lệch|khác nhau|chưa khớp|dị bản|cần xác minh|ý kiến|lời kể)/i.test(f.note)) ),
  );

  let draftPinned = extractPinnedCommentFromMd(pinnedMd);

  // Build structured blocks from sources.facts.json when pinned_comment.md is absent or lacks source attribution/caveats
  const buildStructuredSourcesBlock = () => {
    const lines = [];
    for (let i = 0; i < sourcesList.length; i++) {
      const s = sourcesList[i];
      if (!s) continue;
      const pieces = [s.author, s.title ? `“${s.title}”` : null, s.publisher, s.date].filter(Boolean);
      const urlSuffix = s.url ? ` — ${s.url}` : "";
      if (pieces.length > 0) lines.push(`${i + 1}. ${pieces.join(", ")}${urlSuffix}`);
    }
    return lines.join("\n");
  };

  if (!draftPinned) {
    const sections = [];
    const verifiedFacts = factsList.filter((f) => f?.claim && (!f.status || f.status === "verified")).slice(0, 6);
    if (verifiedFacts.length > 0) {
      sections.push(
        "Dữ kiện & mốc năm chính:\n" +
          verifiedFacts.map((f) => `- ${String(f.claim).trim()}${f.note ? ` (${String(f.note).trim()})` : ""}`).join("\n"),
      );
    } else if (lockEntry?.claim) {
      sections.push(`Dữ kiện chính:\n- ${String(lockEntry.claim).trim()}`);
    }

    if (caveats.length > 0) {
      sections.push(
        "Lưu ý & chỗ các nguồn còn lệch nhau:\n" +
          caveats
            .map((c) => {
              const tag = c.status && c.status !== "verified" ? `[${c.status}] ` : "";
              return `- ${tag}${String(c.claim ?? "").trim()}${c.note ? `: ${String(c.note).trim()}` : ""}`;
            })
            .join("\n"),
      );
    } else if (Array.isArray(lockEntry?.open_questions) && lockEntry.open_questions.length > 0) {
      sections.push("Điểm bỏ ngỏ / cần xác minh thêm:\n" + lockEntry.open_questions.map((q) => `- ${String(q).trim()}`).join("\n"));
    }

    const srcBlock = buildStructuredSourcesBlock();
    if (srcBlock) {
      sections.push(`Nguồn tham khảo:\n${srcBlock}`);
    }

    if (cueSheetData && Array.isArray(sourcesFacts?.audio)) {
      const ccByAudio = sourcesFacts.audio.filter((a) => a?.author && a?.license && !/original/i.test(a.license));
      if (ccByAudio.length > 0 && sections.length === 0) {
        sections.push(`Âm thanh tư liệu: ${ccByAudio.map((a) => `${a.author} (${a.license})`).join(", ")}.`);
      }
    }

    draftPinned = sections.join("\n\n").trim();
  } else {
    // If pinned_comment.md exists (e.g. short 3-bullet summary in ep05/bonus) and lacks caveats or named sources present in sources.facts.json, append them cleanly
    const hasSourceWord = /nguồn/i.test(draftPinned);
    if (caveats.length > 0 && !/(chưa khớp|lệch nhau|cần xác minh)/i.test(draftPinned)) {
      const caveatLines = caveats
        .map((c) => `- ${c.status && c.status !== "verified" ? `${c.status}: ` : ""}${String(c.claim ?? "").trim()}${c.note ? ` (${String(c.note).trim()})` : ""}`)
        .join("\n");
      draftPinned = `${draftPinned}\n\nLưu ý nguồn:\n${caveatLines}`;
    }
    if (!hasSourceWord && sourcesList.length > 0) {
      const srcBlock = buildStructuredSourcesBlock();
      if (srcBlock) draftPinned = `${draftPinned}\n\nNguồn tham khảo:\n${srcBlock}`;
    }
  }

  return {
    data: {
      title: draftTitle,
      description: draftDescription,
      pinned_comment: draftPinned,
      usedSources,
      channelTitle: projectDetail.channelTitle ?? "",
    },
  };
};

const getOllamaConnection = async () => {
  const baseUrl = process.env.OLLAMA_URL || OLLAMA_DEFAULT_URL;
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 2000);
    const res = await fetch(`${baseUrl}/api/tags`, { signal: controller.signal });
    clearTimeout(timer);
    if (!res.ok) return { available: false, baseUrl, models: [] };
    const data = await res.json();
    const models = Array.isArray(data?.models) ? data.models.map((m) => m.name).filter(Boolean) : [];
    return { available: true, baseUrl, models };
  } catch {
    return { available: false, baseUrl, models: [] };
  }
};

/**
 * Use local Ollama (preferring qwen3.5:4b) to polish wording/keywords of description & pinned_comment
 * strictly preserving all numbers, years, caveats, and source names from episode materials.
 */
export const rewritePublishDraftWithOllama = async (projectSlug, epIdOrShort, body = {}) => {
  const baseDraftRes = buildPublishDraftFromEpisode(projectSlug, epIdOrShort);
  if (baseDraftRes.error) return baseDraftRes;

  const ollama = await getOllamaConnection();
  if (!ollama.available || ollama.models.length === 0) {
    return {
      error: `Chưa kết nối được Ollama local tại ${ollama.baseUrl}. Hãy bật Ollama (vd model qwen3.5:4b) trước khi viết lại.`,
      status: HTTP_STATUS.SERVICE_UNAVAILABLE,
    };
  }

  const requestedModel = typeof body?.model === "string" ? body.model.trim() : "";
  const preferred =
    (requestedModel && ollama.models.includes(requestedModel) ? requestedModel : null) ??
    ollama.models.find((m) => m.toLowerCase().startsWith("qwen3.5:4b")) ??
    ollama.models.find((m) => m.toLowerCase().includes("qwen")) ??
    ollama.models[0];

  const inputTitle = cleanStr(body?.title, 300).trim() || baseDraftRes.data.title;
  const inputDesc = cleanStr(body?.description, 8000).trim() || baseDraftRes.data.description;
  const inputPinned = cleanStr(body?.pinned_comment, 12000).trim() || baseDraftRes.data.pinned_comment;

  const systemPrompt = [
    "Bạn là biên tập viên xuất bản video ngắn lịch sử – văn hóa Huế (giọng gần gũi, tự nhiên, rõ ý, dễ đọc trên TikTok / YouTube Shorts / Facebook Reels).",
    "NHIỆM VỤ: Chỉ chuốt lại câu chữ và từ khóa cho mượt, dễ đọc dựa trên bản nháp đầu vào.",
    "QUY TẮC BẮT BUỘC (TUYỆT ĐỐI TUÂN THỦ):",
    "1. KHÔNG ĐƯỢC TỰ BỊA thêm bất kỳ số liệu, kích thước, mốc năm, ngày tháng, địa danh, nhân vật hoặc tên nguồn tham khảo nào không có trong dữ liệu đầu vào.",
    "2. BẢO TOÀN NGUYÊN VẸN mọi con số, mốc năm, tên tác giả/báo/sách, đường link URL, nhãn [CẦN XÁC MINH] và ghi chú về chỗ các nguồn còn lệch nhau.",
    "3. Không dùng câu mở đầu/kết thúc sáo rỗng kiểu AI ('Trong video hôm nay...', 'Hãy để lại bình luận nhé!'). Không gắn khối #hashtag vào cuối mô tả (hệ thống tự nối hashtag riêng).",
    '4. Trả về ĐÚNG MỘT JSON object hợp lệ với 3 trường chuỗi: {"title": "...", "description": "...", "pinned_comment": "..."} và không kèm giải thích ngoài JSON.',
  ].join("\n");

  const userPrompt = [
    `Dữ liệu gốc của tập (chỉ được phép dùng thông tin có trong đây):`,
    `--- TIÊU ĐỀ ---`,
    inputTitle,
    `--- MÔ TẢ VIDEO ---`,
    inputDesc,
    `--- BÌNH LUẬN GHIM (NGUỒN & SỐ LIỆU) ---`,
    inputPinned,
  ].join("\n");

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 60000);
    const res = await fetch(`${ollama.baseUrl}/api/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: controller.signal,
      body: JSON.stringify({
        model: preferred,
        stream: false,
        format: "json",
        options: { temperature: 0.25 },
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
      }),
    });
    clearTimeout(timer);
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return { error: data?.error || `Ollama trả về HTTP ${res.status}`, status: HTTP_STATUS.INTERNAL_ERROR };
    }
    const rawContent = String(data?.message?.content ?? "").trim();
    let parsed = null;
    try {
      parsed = JSON.parse(rawContent);
    } catch {
      const m = /\{[\s\S]*\}/.exec(rawContent);
      if (m) parsed = JSON.parse(m[0]);
    }
    if (!parsed || typeof parsed !== "object") {
      return { error: "Ollama trả về định dạng không phải JSON hợp lệ.", status: HTTP_STATUS.INTERNAL_ERROR };
    }
    return {
      data: {
        title: cleanStr(parsed.title, 300).trim() || inputTitle,
        description: cleanStr(parsed.description, 8000).trim() || inputDesc,
        pinned_comment: cleanStr(parsed.pinned_comment, 12000).trim() || inputPinned,
        model: preferred,
      },
    };
  } catch (err) {
    return {
      error: `Lỗi khi gọi Ollama (${preferred}): ${err instanceof Error ? err.message : String(err)}`,
      status: HTTP_STATUS.SERVICE_UNAVAILABLE,
    };
  }
};
