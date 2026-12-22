import { VIET_TTS_DEFAULT_URL } from "./constants.mjs";

const HEALTH_TIMEOUT_MS = 1800;

export const normalizeVietTtsUrl = (rawUrl) => {
  const txt = String(rawUrl ?? "").trim() || VIET_TTS_DEFAULT_URL;
  try {
    const parsed = new URL(txt);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return VIET_TTS_DEFAULT_URL;
    }
    return parsed.toString().replace(/\/+$/, "");
  } catch {
    return VIET_TTS_DEFAULT_URL;
  }
};

export const checkVietTtsHealth = async (rawUrl) => {
  const url = normalizeVietTtsUrl(rawUrl);
  const endpoints = [`${url}/v1/models`, `${url}/health`, `${url}/`];
  for (const endpoint of endpoints) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), HEALTH_TIMEOUT_MS);
      const res = await fetch(endpoint, { signal: controller.signal });
      clearTimeout(timer);
      if (res.ok) {
        let models = [];
        if (endpoint.endsWith("/v1/models")) {
          const data = await res.json().catch(() => null);
          if (Array.isArray(data?.data)) {
            models = data.data.map((m) => String(m?.id ?? "")).filter(Boolean);
          }
        }
        return { online: true, url, models, error: null };
      }
    } catch {
      // try next probe endpoint
    }
  }
  return {
    online: false,
    url,
    models: [],
    error: `Không kết nối được VietTTS server tại ${url}`,
  };
};
