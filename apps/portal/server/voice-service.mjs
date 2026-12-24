/**
 * Cầu nối Portal ↔ máy chủ giọng đọc (apps/voice, VieNeu-TTS) và việc gán giọng vào kênh/tập.
 * Trình duyệt chỉ nói chuyện với Portal; Portal gọi máy chủ giọng đọc trên 127.0.0.1.
 */
import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { Readable } from "node:stream";
import { HTTP_STATUS, TTS_ENGINE, VIENEU_DEFAULT_URL } from "./constants.mjs";
import { listVoiceUsage, patchEpisodeConfig } from "./episode-service.mjs";
import { STUDIO_ROOT, streamFileWithRange } from "./security.mjs";
import { patchProjectConfig } from "./workspace.mjs";

const VOICE_DIR = path.join(STUDIO_ROOT, "apps", "voice");
const VOICE_PY = path.join(VOICE_DIR, ".venv", ...(process.platform === "win32" ? ["Scripts", "python.exe"] : ["bin", "python"]));
const INDEX_FILE = path.join(VOICE_DIR, "data", "voices_index.json");
const VOICES_DIR = path.join(VOICE_DIR, "data", "voices");
const LOG_FILE = path.join(VOICE_DIR, "data", "server.log");
const HEALTH_TIMEOUT_MS = 1500;
/** Đọc một câu mất vài giây; lần đầu còn phải tải mô hình. */
const CALL_TIMEOUT_MS = 10 * 60 * 1000;
/** Portal bật hộ thì máy chủ tự tắt sau chừng này phút không dùng, để trả lại bộ nhớ. */
const IDLE_EXIT_MIN = 30;
export const VOICE_ID_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const MAX_UPLOAD_BYTES = 21 * 1024 * 1024;

const rootEnv = (name) => {
  if (process.env[name]) return process.env[name];
  try {
    const m = new RegExp(`^\\s*${name}\\s*=\\s*(.+?)\\s*$`, "m").exec(fs.readFileSync(path.join(STUDIO_ROOT, ".env"), "utf8"));
    return m ? m[1].replace(/^["']|["']$/g, "") : "";
  } catch {
    return "";
  }
};

export const voiceServerUrl = () => (rootEnv("VIENEU_URL") || VIENEU_DEFAULT_URL).replace(/\/+$/, "");

const readIndex = () => {
  try {
    return JSON.parse(fs.readFileSync(INDEX_FILE, "utf8"));
  } catch {
    return null;
  }
};

let startedAt = 0;
let startError = null;

export const getVoiceStatus = async () => {
  const url = voiceServerUrl();
  const base = { url, installed: fs.existsSync(VOICE_PY), online: false, state: "off", engine: null, precision: null, voices: 0, error: null };
  try {
    const res = await fetch(`${url}/health`, { signal: AbortSignal.timeout(HEALTH_TIMEOUT_MS) });
    const data = await res.json().catch(() => null);
    if (data?.service !== "studio-voice") {
      return { ...base, state: "conflict", error: `Cổng của ${url} đang có chương trình khác dùng. Đặt VIENEU_URL trong .env sang cổng trống.` };
    }
    startedAt = 0;
    return { ...base, online: true, state: data.state, engine: data.engine, precision: data.precision, voices: data.voices, error: data.error };
  } catch {
    if (startError) return { ...base, state: "error", error: startError };
    if (startedAt && Date.now() - startedAt < 30_000) return { ...base, state: "starting" };
    return base;
  }
};

export const startVoiceServer = async () => {
  const status = await getVoiceStatus();
  if (status.online || status.state === "starting") return { data: status };
  if (status.state === "conflict") return { error: status.error, status: HTTP_STATUS.CONFLICT };
  if (!status.installed) {
    return { error: "Chưa cài môi trường giọng đọc. Chạy `pnpm voice:setup` một lần rồi bật lại.", status: HTTP_STATUS.CONFLICT };
  }
  const target = new URL(status.url);
  if (!["127.0.0.1", "localhost"].includes(target.hostname)) {
    return { error: `VIENEU_URL trỏ tới máy khác (${target.host}); hãy bật máy chủ trên máy đó.`, status: HTTP_STATUS.CONFLICT };
  }
  fs.mkdirSync(path.dirname(LOG_FILE), { recursive: true });
  const log = fs.openSync(LOG_FILE, "w");
  startError = null;
  startedAt = Date.now();
  const child = spawn(VOICE_PY, ["voice_server.py", "--port", target.port || "80", "--idle-exit", String(IDLE_EXIT_MIN)], {
    cwd: VOICE_DIR,
    env: { ...process.env, PYTHONIOENCODING: "utf-8" },
    stdio: ["ignore", log, log],
    detached: true, // sống qua lần Portal khởi động lại; tắt bằng nút trên trang hoặc tự tắt khi rảnh
    windowsHide: true,
    shell: false,
  });
  fs.closeSync(log);
  const fail = (why) => {
    if (!startedAt) return;
    startedAt = 0;
    startError = `Máy chủ giọng đọc không chạy được: ${why}. Xem apps/voice/data/server.log`;
  };
  child.on("error", (err) => fail(err.message));
  child.on("exit", (code) => code && fail(`mã thoát ${code}`));
  child.unref();
  return { data: await getVoiceStatus() };
};

const callServer = async (pathname, init = {}) => {
  try {
    return await fetch(`${voiceServerUrl()}${pathname}`, { signal: AbortSignal.timeout(CALL_TIMEOUT_MS), ...init });
  } catch (err) {
    const offline = err?.name !== "TimeoutError";
    throw Object.assign(new Error(offline ? "Máy chủ giọng đọc đang tắt. Bấm “Bật máy chủ” ở trang Giọng đọc." : "Máy chủ giọng đọc phản hồi quá lâu."), {
      status: HTTP_STATUS.SERVICE_UNAVAILABLE,
    });
  }
};

const callJson = async (pathname, init) => {
  const res = await callServer(pathname, init);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(data?.error || `Máy chủ giọng đọc trả lỗi ${res.status}`), { status: res.status });
  return data;
};

export const stopVoiceServer = async () => {
  const status = await getVoiceStatus();
  if (status.online) await callJson("/shutdown", { method: "POST" });
  startError = null;
  startedAt = 0;
  return { stopping: status.online };
};

/** Danh sách giọng + nơi đang dùng. Máy chủ tắt thì đọc bản lưu gần nhất. */
export const listVoices = async () => {
  const status = await getVoiceStatus();
  let lib = null;
  if (status.online && status.state === "ready") lib = await callJson("/v1/voices");
  const src = lib ?? readIndex();
  const usage = listVoiceUsage();
  return {
    live: Boolean(lib),
    defaultVoice: src?.default ?? null,
    demoText: lib?.demoText ?? null,
    voices: (src?.voices ?? []).map((v) => ({ ...v, usedBy: usage.get(v.id) ?? [] })),
  };
};

const pipeAudio = async (req, res, upstream) => {
  if (!upstream.ok) {
    const data = await upstream.json().catch(() => ({}));
    throw Object.assign(new Error(data?.error || `Máy chủ giọng đọc trả lỗi ${upstream.status}`), { status: upstream.status });
  }
  const buf = Buffer.from(await upstream.arrayBuffer());
  res.setHeader("Content-Type", "audio/wav");
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("Accept-Ranges", "bytes");
  const range = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range ?? "");
  const start = range ? Number(range[1]) : 0;
  const end = range && range[2] ? Math.min(Number(range[2]), buf.length - 1) : buf.length - 1;
  if (range && start <= end) {
    res.statusCode = HTTP_STATUS.PARTIAL_CONTENT;
    res.setHeader("Content-Range", `bytes ${start}-${end}/${buf.length}`);
  } else {
    res.statusCode = HTTP_STATUS.OK;
  }
  const part = range && start <= end ? buf.subarray(start, end + 1) : buf;
  res.setHeader("Content-Length", part.length);
  res.end(req.method === "HEAD" ? undefined : part);
};

const CLONE_CLIPS = { demo: "demo.wav", reference: "ref.wav" };

/** Giọng clone có sẵn bản đọc mẫu và đoạn gốc trong thư mục của nó, nghe được cả khi máy chủ tắt. */
export const cloneClipPath = (voiceId, kind, root = VOICES_DIR) => {
  if (!voiceId.startsWith("clone-") || !VOICE_ID_RE.test(voiceId) || !Object.hasOwn(CLONE_CLIPS, kind)) return null;
  const file = path.join(root, voiceId, CLONE_CLIPS[kind]);
  return fs.existsSync(file) ? file : null;
};

export const streamVoiceClip = async (req, res, voiceId, kind) => {
  const saved = cloneClipPath(voiceId, kind);
  if (!saved) return pipeAudio(req, res, await callServer(`/v1/voices/${voiceId}/${kind}`));
  res.setHeader("Cache-Control", "no-store");
  return streamFileWithRange(req, res, saved);
};

const AUDIO_PROFILES = new Set(["raw", "studio", "warm", "intimate", "crisp"]);

export const speakPreview = async (req, res, body) => {
  const payload = {
    input: String(body?.text ?? ""),
    voice: String(body?.voice ?? ""),
    seed: Math.max(0, Math.trunc(Number(body?.seed)) || 0),
  };
  if (Number.isFinite(Number(body?.temperature))) {
    payload.temperature = Math.max(0.1, Math.min(1.5, Number(body.temperature)));
  }
  if (Number.isFinite(Number(body?.top_k))) {
    payload.top_k = Math.max(1, Math.min(100, Math.trunc(Number(body.top_k))));
  }
  if (Number.isFinite(Number(body?.top_p))) {
    payload.top_p = Math.max(0.1, Math.min(1.0, Number(body.top_p)));
  }
  if (Number.isFinite(Number(body?.repetition_penalty))) {
    payload.repetition_penalty = Math.max(1.0, Math.min(2.0, Number(body.repetition_penalty)));
  }
  if (typeof body?.use_ref_codes === "boolean") {
    payload.use_ref_codes = body.use_ref_codes;
  }
  if (typeof body?.audio_profile === "string" && AUDIO_PROFILES.has(body.audio_profile)) {
    payload.audio_profile = body.audio_profile;
  }
  if (Number.isFinite(Number(body?.pause_scale))) {
    payload.pause_scale = Math.max(0.5, Math.min(1.4, Number(body.pause_scale)));
  }
  return pipeAudio(
    req,
    res,
    await callServer("/v1/audio/speech", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }),
  );
};

/** Chuyển nguyên form multipart sang máy chủ giọng đọc; việc kiểm file và xác nhận quyền làm ở đó. */
export const cloneVoice = async (req) => {
  const type = String(req.headers["content-type"] ?? "");
  if (!type.startsWith("multipart/form-data")) throw Object.assign(new Error("Cần gửi form kèm file âm thanh"), { status: HTTP_STATUS.BAD_REQUEST });
  if (Number(req.headers["content-length"] ?? 0) > MAX_UPLOAD_BYTES) throw Object.assign(new Error("File quá 20 MB. Chỉ cần một đoạn 6–8 giây."), { status: 413 });
  return callJson("/v1/voices", { method: "POST", headers: { "Content-Type": type }, body: Readable.toWeb(req), duplex: "half" });
};

export const updateVoice = (voiceId, body) =>
  callJson(`/v1/voices/${voiceId}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body ?? {}) });

export const deleteVoice = async (voiceId) => {
  const usedBy = listVoiceUsage().get(voiceId) ?? [];
  if (usedBy.length > 0) {
    throw Object.assign(new Error(`Giọng đang dùng ở: ${usedBy.map((u) => u.label).join(", ")}. Đổi giọng ở đó trước rồi mới xóa.`), { status: HTTP_STATUS.CONFLICT });
  }
  return callJson(`/v1/voices/${voiceId}`, { method: "DELETE" });
};

/** Gán giọng cho cả kênh (mặc định cho tập chưa chọn giọng) hoặc cho một tập. */
export const applyVoice = async (body) => {
  const voice = String(body?.voice ?? "");
  if (!VOICE_ID_RE.test(voice)) return { error: "Giọng không hợp lệ", status: HTTP_STATUS.BAD_REQUEST };
  const { voices } = await listVoices();
  if (!voices.some((v) => v.id === voice)) return { error: `Không có giọng '${voice}' trong thư viện`, status: HTTP_STATUS.NOT_FOUND };
  const project = String(body?.project ?? "");
  if (body?.ep) {
    const tuning = body?.vo && typeof body.vo === "object" ? body.vo : {};
    const res = patchEpisodeConfig(project, String(body.ep), { vo: { ...tuning, engine: TTS_ENGINE.VIENEU, voice } });
    return res.error ? res : { data: { target: "episode", project, ep: res.data.episode.id, voice } };
  }
  const res = patchProjectConfig(project, { tts_voice: voice });
  return res.error ? res : { data: { target: "project", project, voice } };
};
