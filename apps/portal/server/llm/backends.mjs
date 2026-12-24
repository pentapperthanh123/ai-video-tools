/**
 * Mỗi loại nhà cung cấp là một mục trong BACKENDS. Thêm loại mới: thêm một mục có `label`, `preset`, `needsKey`, `chatJson`, `ping`.
 * Nơi nào nói chuẩn OpenAI (/chat/completions) thì không cần thêm mã, chọn loại openai_compatible rồi đổi Base URL.
 */
import { CallError, KEY_FAILURE, KeyError } from "./provider-pool.mjs";

const TIMEOUT_MS = 90_000;
/** Model chạy bằng CPU đọc một kịch bản dài mất vài phút. */
const LOCAL_TIMEOUT_MS = 280_000;
const PING_TIMEOUT_MS = 20_000;
const INVALID_KEY_RE = /api_key_invalid|invalid api key|api key not valid|invalid_api_key/i;

const failureOf = (status, body) => {
  if (status === 429) return KEY_FAILURE.RATE_LIMITED;
  if (status === 402) return KEY_FAILURE.NO_CREDIT;
  if (status === 401 || status === 403) return KEY_FAILURE.UNAUTHORIZED;
  if (status >= 500) return KEY_FAILURE.SERVER_ERROR;
  return INVALID_KEY_RE.test(body) ? KEY_FAILURE.UNAUTHORIZED : null; // Gemini báo key sai bằng mã 400
};

/** Chỉ lấy câu báo lỗi của nhà cung cấp, bỏ phần còn lại (có thể chứa mã tài khoản). */
const errorText = (body) => {
  try {
    const e = JSON.parse(body)?.error;
    return String(typeof e === "string" ? e : (e?.message ?? "")).slice(0, 200);
  } catch {
    return "";
  }
};

const send = async (url, { headers = {}, body, timeout = TIMEOUT_MS, ...init } = {}) => {
  let res;
  let text;
  try {
    res = await fetch(url, {
      method: body ? "POST" : "GET",
      headers: { ...(body ? { "Content-Type": "application/json" } : {}), ...headers },
      body: body ? JSON.stringify(body) : undefined,
      redirect: "error", // không mang key sang địa chỉ khác
      signal: AbortSignal.timeout(timeout),
      ...init,
    });
    text = await res.text();
  } catch (err) {
    throw new KeyError(err?.name === "TimeoutError" ? "quá lâu không trả lời" : "không kết nối được", KEY_FAILURE.TIMEOUT);
  }
  if (!res.ok) {
    const message = `HTTP ${res.status} ${errorText(text)}`.trim() + (res.status === 404 ? " (kiểm tra lại Model và Base URL)" : "");
    const failure = failureOf(res.status, text);
    if (failure) throw new KeyError(message, failure, Number(res.headers.get("retry-after")) || 0);
    throw new CallError(message);
  }
  try {
    return JSON.parse(text);
  } catch {
    throw new CallError("trả về dữ liệu không phải JSON");
  }
};

const base = (p) => p.base_url.replace(/\/+$/, "");
const bearer = (key) => (key ? { Authorization: `Bearer ${key}` } : {});
const messages = (system, user) => [
  { role: "system", content: system },
  { role: "user", content: user },
];
const modelPath = (p) => `${base(p)}/models/${encodeURIComponent(p.model.replace(/^models\//, ""))}`;

const openai = {
  needsKey: true,
  chatJson: async (p, key, { system, user }) => {
    const data = await send(`${base(p)}/chat/completions`, {
      headers: bearer(key),
      body: { model: p.model, temperature: 0.2, response_format: { type: "json_object" }, messages: messages(system, user) },
    });
    return data?.choices?.[0]?.message?.content;
  },
  ping: (p, key) => send(`${base(p)}/chat/completions`, { headers: bearer(key), body: { model: p.model, max_tokens: 16, messages: [{ role: "user", content: "ping" }] }, timeout: PING_TIMEOUT_MS }),
};

export const BACKENDS = {
  gemini: {
    label: "Google Gemini",
    preset: { base_url: "https://generativelanguage.googleapis.com/v1beta", model: "gemini-3.1-flash-lite" },
    needsKey: true,
    chatJson: async (p, key, { system, user }) => {
      const data = await send(`${modelPath(p)}:generateContent`, {
        headers: { "x-goog-api-key": key },
        body: {
          systemInstruction: { parts: [{ text: system }] },
          contents: [{ role: "user", parts: [{ text: user }] }],
          generationConfig: { temperature: 0.2, responseMimeType: "application/json" },
        },
      });
      return data?.candidates?.[0]?.content?.parts?.filter((x) => !x.thought).map((x) => x.text ?? "").join("");
    },
    ping: (p, key) => send(modelPath(p), { headers: { "x-goog-api-key": key }, timeout: PING_TIMEOUT_MS }),
  },
  openrouter: { ...openai, label: "OpenRouter", preset: { base_url: "https://openrouter.ai/api/v1", model: "" } },
  openai_compatible: { ...openai, label: "Chuẩn OpenAI (tự nhập URL)", preset: { base_url: "", model: "" } },
  ollama: {
    label: "Ollama (chạy trên máy)",
    preset: { base_url: "http://127.0.0.1:11434", model: "qwen3.5:4b" },
    needsKey: false,
    chatJson: async (p, _key, { system, user, schema }) => {
      const ask = (extra) => send(`${base(p)}/api/chat`, { timeout: LOCAL_TIMEOUT_MS, body: { model: p.model, stream: false, format: schema, options: { temperature: 0.1, num_ctx: 8192 }, messages: messages(system, user), ...extra } });
      try {
        return (await ask({ think: false }))?.message?.content;
      } catch (err) {
        if (!/think/i.test(err.message)) throw err;
        return (await ask({}))?.message?.content; // model không có chế độ suy nghĩ
      }
    },
    ping: async (p) => {
      const { models = [] } = await send(`${base(p)}/api/tags`, { timeout: PING_TIMEOUT_MS });
      if (!models.some((m) => m.name === p.model)) throw new CallError(`chưa tải model ${p.model}. Đang có: ${models.map((m) => m.name).join(", ") || "không có model nào"}`);
    },
  },
};

/** Lấy JSON trong câu trả lời, kể cả khi model bọc nó trong ```json. */
export const parseJsonReply = (text) => {
  const raw = String(text ?? "").trim();
  const cut = raw.slice(raw.indexOf("{"), raw.lastIndexOf("}") + 1);
  try {
    return JSON.parse(cut);
  } catch {
    throw new CallError("câu trả lời không đúng định dạng JSON");
  }
};
