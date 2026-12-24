/**
 * Lõi gọi AI của Portal. Chỗ nào cần AI thì gọi `askJson({ system, user, schema, validate })`, không gọi thẳng nhà cung cấp.
 * Cấu hình ở config/llm_providers.local.json (không lên Git); mẫu ở config/llm_providers.example.json.
 */
import fs from "node:fs";
import path from "node:path";
import { writeJsonAtomic } from "../atomic-write.mjs";
import { HTTP_STATUS } from "../constants.mjs";
import { STUDIO_ROOT } from "../security.mjs";
import { BACKENDS, parseJsonReply } from "./backends.mjs";
import { CallError, maskKey, ProviderPool } from "./provider-pool.mjs";

const LOCAL_FILE = path.join(STUDIO_ROOT, "config", "llm_providers.local.json");
const EXAMPLE_FILE = path.join(STUDIO_ROOT, "config", "llm_providers.example.json");
const MAX_PROVIDERS = 20;
const MAX_KEYS = 50;
const LOCAL_HOSTS = new Set(["127.0.0.1", "localhost", "[::1]"]);
const ID_RE = /^[a-z0-9][a-z0-9-]{0,39}$/;

const pool = new ProviderPool();
const bad = (message) => Object.assign(new Error(message), { status: HTTP_STATUS.BAD_REQUEST });

export const loadProviders = () => {
  const file = fs.existsSync(LOCAL_FILE) ? LOCAL_FILE : EXAMPLE_FILE;
  try {
    const list = JSON.parse(fs.readFileSync(file, "utf8")).providers;
    if (Array.isArray(list)) return list;
  } catch {
    // báo chung bên dưới
  }
  throw Object.assign(new Error(`${path.basename(file)} đang lỗi cú pháp, chưa đọc được danh sách AI.`), { status: HTTP_STATUS.CONFLICT });
};

const isUsable = (p) => Boolean(p.enabled && BACKENDS[p.type] && p.base_url && p.model && (p.api_keys?.length > 0 || !BACKENDS[p.type].needsKey));

/** Bản cho trình duyệt: key chỉ còn 4 ký tự đầu và cuối. */
export const publicProviders = (providers = loadProviders()) => ({
  types: Object.entries(BACKENDS).map(([type, b]) => ({ type, label: b.label, needsKey: b.needsKey, preset: b.preset })),
  providers: providers.map(({ api_keys = [], ...p }) => ({ ...p, usable: isUsable({ ...p, api_keys }), keys: api_keys.map((k) => ({ masked: maskKey(k), coolingSec: pool.cooling(p.id, k) })) })),
});

const cleanUrl = (raw, name) => {
  let url;
  try {
    url = new URL(String(raw ?? "").trim());
  } catch {
    throw bad(`${name}: Base URL chưa hợp lệ.`);
  }
  if (url.username || url.password || url.search || url.hash) throw bad(`${name}: Base URL chỉ gồm địa chỉ, không kèm key hay tham số.`);
  if (url.protocol !== "https:" && !(url.protocol === "http:" && LOCAL_HOSTS.has(url.hostname))) throw bad(`${name}: Base URL phải là https (http chỉ dùng cho máy này).`);
  return url.href.replace(/\/+$/, "");
};

/**
 * Trình duyệt không bao giờ có key đầy đủ, nên gửi `keep` (vị trí các key cũ giữ lại) và `add` (key mới).
 * Đổi địa chỉ máy chủ thì phải nhập lại key, để key cũ không bị gửi sang nơi khác.
 */
export const mergeProviders = (current, incoming) => {
  if (!Array.isArray(incoming) || incoming.length > MAX_PROVIDERS) throw bad("Danh sách AI không hợp lệ.");
  const seen = new Set();
  return incoming.map((raw) => {
    const id = String(raw?.id ?? "");
    const name = String(raw?.name ?? "").trim().slice(0, 60) || id;
    if (!ID_RE.test(id) || seen.has(id)) throw bad("Mã nhà cung cấp bị trùng hoặc không hợp lệ.");
    seen.add(id);
    if (!Object.hasOwn(BACKENDS, String(raw.type))) throw bad(`${name}: không hỗ trợ loại này.`);
    const base_url = cleanUrl(raw.base_url, name);
    const old = current.find((p) => p.id === id);
    const keep = (Array.isArray(raw.keep) ? raw.keep : []).map((i) => old?.api_keys?.[i]).filter(Boolean);
    if (keep.length > 0 && new URL(old.base_url).origin !== new URL(base_url).origin) throw bad(`${name}: đã đổi địa chỉ máy chủ, hãy xóa key cũ rồi nhập lại key.`);
    const add = (Array.isArray(raw.add) ? raw.add : []).map((k) => String(k).trim()).filter(Boolean);
    if (add.some((k) => !/^[\x21-\x7e]{8,400}$/.test(k))) throw bad(`${name}: có key sai định dạng (mỗi dòng một key, không có khoảng trắng).`);
    return {
      ...(old ?? {}),
      id,
      name,
      type: String(raw.type),
      base_url,
      model: String(raw.model ?? "").trim().slice(0, 120),
      api_keys: [...new Set([...keep, ...add])].slice(0, MAX_KEYS),
      enabled: Boolean(raw.enabled),
      priority: Math.max(1, Math.min(99, Math.trunc(Number(raw.priority)) || 1)),
    };
  });
};

export const saveProviders = (incoming) => {
  const providers = mergeProviders(loadProviders(), incoming);
  writeJsonAtomic(LOCAL_FILE, { providers });
  pool.reset();
  return publicProviders(providers);
};

/** Thử từng key bằng lệnh rẻ nhất của nhà cung cấp. */
export const checkProvider = async (id) => {
  const p = loadProviders().find((x) => x.id === id);
  if (!p || !BACKENDS[p.type]) throw Object.assign(new Error("Không có nhà cung cấp này. Lưu trước rồi kiểm tra."), { status: HTTP_STATUS.NOT_FOUND });
  const { needsKey, ping } = BACKENDS[p.type];
  if (needsKey && !p.api_keys?.length) throw bad(`${p.name}: chưa có key nào.`);
  const results = [];
  for (const key of p.api_keys?.length ? p.api_keys : [""]) {
    try {
      await ping(p, key);
      results.push({ masked: key ? maskKey(key) : "", ok: true, message: "Dùng được" });
    } catch (err) {
      if (!(err instanceof CallError)) throw err;
      results.push({ masked: key ? maskKey(key) : "", ok: false, message: err.failure ? `${err.failure.label}: ${err.message}` : err.message });
    }
  }
  return { results };
};

/**
 * Hỏi AI và nhận JSON. `validate(json)` ném CallError nếu câu trả lời không dùng được, khi đó tự chuyển sang nơi kế tiếp.
 * Trả `{ data, by, skipped }`: kết quả, nơi đã trả lời, và các nơi đã bỏ qua kèm lý do.
 */
export const askJson = async ({ system, user, schema, validate = (x) => x }) => {
  const providers = loadProviders().filter(isUsable);
  try {
    const { result, provider, failures } = await pool.run(providers, async (p, key) => validate(parseJsonReply(await BACKENDS[p.type].chatJson(p, key, { system, user, schema }))));
    return { data: result, by: { id: provider.id, name: provider.name, model: provider.model }, skipped: failures };
  } catch (err) {
    if (err instanceof CallError) throw Object.assign(new Error(err.message), { status: HTTP_STATUS.SERVICE_UNAVAILABLE });
    throw err;
  }
};
