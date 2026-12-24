/**
 * Bể nhà cung cấp LLM: xoay vòng key trong một nhà cung cấp, cho key lỗi nghỉ, hết key thì sang nhà cung cấp kế tiếp.
 * Không biết gì về HTTP. Backend báo lỗi bằng:
 *   KeyError   key này tạm thời không dùng được → cho nghỉ, thử key kế tiếp
 *   CallError  nhà cung cấp không trả lời được yêu cầu này → sang nhà cung cấp kế tiếp
 */
export const KEY_FAILURE = Object.freeze({
  RATE_LIMITED: { id: "rate_limited", label: "429 quá số lần gọi", cooldownSec: 60 },
  NO_CREDIT: { id: "no_credit", label: "402 hết tiền hoặc hết lượt", cooldownSec: 3600 },
  UNAUTHORIZED: { id: "unauthorized", label: "401/403 key sai hoặc bị khóa", cooldownSec: 6 * 3600 },
  TIMEOUT: { id: "timeout", label: "không phản hồi", cooldownSec: 0 },
  SERVER_ERROR: { id: "server_error", label: "lỗi máy chủ 5xx", cooldownSec: 0 },
});

export class CallError extends Error {}

export class KeyError extends CallError {
  constructor(message, failure, retryAfterSec = 0) {
    super(message);
    this.failure = failure;
    this.retryAfterSec = retryAfterSec;
  }
}

export const maskKey = (key) => (key.length < 10 ? "…" : `${key.slice(0, 4)}…${key.slice(-4)}`);

const nameOf = (p, key) => (key ? `${p.name} (${maskKey(key)})` : p.name);

export class ProviderPool {
  #cursors = new Map();
  #cooldowns = new Map();

  constructor(clock = Date.now) {
    this.clock = clock;
  }

  /** Số giây key còn phải nghỉ; 0 là dùng được. */
  cooling(providerId, key) {
    return Math.max(0, Math.ceil(((this.#cooldowns.get(`${providerId}\n${key}`) ?? 0) - this.clock()) / 1000));
  }

  /** Người dùng vừa sửa cấu hình: cho mọi key thử lại từ đầu. */
  reset() {
    this.#cooldowns.clear();
  }

  /** `providers` đã lọc còn loại dùng được; `call(provider, key)` trả kết quả hoặc ném KeyError/CallError. */
  async run(providers, call) {
    const failures = [];
    for (const p of [...providers].sort((a, b) => a.priority - b.priority)) {
      const keys = p.api_keys.length > 0 ? p.api_keys : [""]; // loại chạy trên máy không cần key
      const start = this.#cursors.get(p.id) ?? 0;
      const ready = keys.map((_, i) => keys[(start + i) % keys.length]).filter((k) => this.cooling(p.id, k) === 0);
      if (ready.length === 0) failures.push(`${p.name}: mọi key đang nghỉ`);
      for (const key of ready) {
        this.#cursors.set(p.id, (keys.indexOf(key) + 1) % keys.length);
        try {
          return { result: await call(p, key), provider: p, failures };
        } catch (err) {
          if (err instanceof KeyError) {
            const sec = err.failure.cooldownSec > 0 ? Math.max(err.failure.cooldownSec, err.retryAfterSec) : err.retryAfterSec;
            if (sec > 0) this.#cooldowns.set(`${p.id}\n${key}`, this.clock() + sec * 1000);
            failures.push(`${nameOf(p, key)}: ${err.failure.label}`);
          } else if (err instanceof CallError) {
            failures.push(`${p.name}: ${err.message}`);
            break; // lỗi không do key: key khác của cùng nơi cũng sẽ vậy
          } else throw err;
        }
      }
    }
    throw new CallError(failures.length > 0 ? `Không nơi nào trả lời được. ${failures.join("; ")}` : "Chưa bật nhà cung cấp AI nào. Thêm API key ở nút “AI & API key”.");
  }
}
