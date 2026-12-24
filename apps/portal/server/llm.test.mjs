import assert from "node:assert/strict";
import http from "node:http";
import test from "node:test";
import { BACKENDS, parseJsonReply } from "./llm/backends.mjs";
import { mergeProviders, publicProviders } from "./llm/index.mjs";
import { CallError, KEY_FAILURE, KeyError, ProviderPool } from "./llm/provider-pool.mjs";
import { buildScript, readDirections } from "./voice-direction.mjs";

const provider = (id, priority, api_keys) => ({ id, name: id, priority, api_keys });

test("xoay vòng key; key 429 nghỉ 60 giây; hết key thì sang nơi kế tiếp", async () => {
  let now = 0;
  const pool = new ProviderPool(() => now);
  const list = [provider("b", 2, []), provider("a", 1, ["key-one-111", "key-two-222"])];
  const used = [];
  const ok = async (p, k) => used.push(`${p.id}:${k}`);
  await pool.run(list, ok);
  await pool.run(list, ok);
  await pool.run(list, ok);
  assert.deepEqual(used, ["a:key-one-111", "a:key-two-222", "a:key-one-111"]);

  const limited = async (p) => {
    if (p.id === "a") throw new KeyError("quá nhiều", KEY_FAILURE.RATE_LIMITED);
    return "xong";
  };
  const first = await pool.run(list, limited);
  assert.deepEqual([first.result, first.provider.id, first.failures.length], ["xong", "b", 2]);
  assert.doesNotMatch(first.failures.join(), /key-one-111|key-two-222/);
  assert.deepEqual((await pool.run(list, limited)).failures, ["a: mọi key đang nghỉ"]);
  now = 61_000;
  assert.equal((await pool.run(list, async (p) => p.id)).result, "a");
});

test("lỗi không do key thì không thử key còn lại; lỗi lập trình thì ném thẳng", async () => {
  const pool = new ProviderPool();
  let calls = 0;
  const bad = async () => {
    calls += 1;
    throw new CallError("sai định dạng");
  };
  await assert.rejects(pool.run([provider("a", 1, ["k1", "k2"])], bad), /sai định dạng/);
  assert.equal(calls, 1);
  await assert.rejects(pool.run([provider("a", 1, ["k1"])], async () => null.x), TypeError);
  await assert.rejects(pool.run([], bad), /Chưa bật/);
});

const SAVED = [{ id: "g", name: "G", type: "gemini", base_url: "https://a.example/v1", model: "m", api_keys: ["AAAA-secret-one-1111", "BBBB-secret-two-2222"], enabled: true, priority: 1, ghi_chu: "giữ" }];
const INPUT = { id: "g", name: "G", type: "gemini", base_url: "https://a.example/v1", model: "m", enabled: true, priority: 1 };

test("trình duyệt chỉ thấy key đã che; lưu lại giữ đúng key được chọn và trường lạ", () => {
  assert.doesNotMatch(JSON.stringify(publicProviders(SAVED)), /secret/);
  const [p] = mergeProviders(SAVED, [{ ...INPUT, keep: [1], add: ["CCCC-secret-333", "  "] }]);
  assert.deepEqual(p.api_keys, ["BBBB-secret-two-2222", "CCCC-secret-333"]);
  assert.equal(p.ghi_chu, "giữ");
});

test("không gửi key cũ sang máy chủ khác, không nhận http ngoài máy này", () => {
  assert.throws(() => mergeProviders(SAVED, [{ ...INPUT, base_url: "https://b.example/v1", keep: [0] }]), /nhập lại key/);
  assert.throws(() => mergeProviders(SAVED, [{ ...INPUT, base_url: "http://a.example/v1" }]), /https/);
  assert.throws(() => mergeProviders(SAVED, [{ ...INPUT, type: "constructor" }]), /không hỗ trợ/);
  assert.equal(mergeProviders([], [{ ...INPUT, type: "ollama", base_url: "http://127.0.0.1:11434/" }])[0].base_url, "http://127.0.0.1:11434");
});

test("gọi Gemini và chuẩn OpenAI đúng khuôn; mã lỗi HTTP đổi thành lỗi key", async (t) => {
  const seen = [];
  let status = 200;
  const server = http.createServer((req, res) => {
    let body = "";
    req.on("data", (c) => (body += c));
    req.on("end", () => {
      seen.push({ url: req.url, key: req.headers["x-goog-api-key"] ?? req.headers.authorization, body: body && JSON.parse(body) });
      res.writeHead(status, { "Content-Type": "application/json", "Retry-After": "120" });
      if (status !== 200) return res.end(JSON.stringify({ error: { message: "API key not valid", user_id: "bi-mat" } }));
      res.end(JSON.stringify(req.url.includes("generateContent") ? { candidates: [{ content: { parts: [{ text: "nghĩ", thought: true }, { text: '{"a":1}' }] } }] } : { choices: [{ message: { content: '```json\n{"a":2}\n```' } }] }));
    });
  });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  t.after(() => server.close());
  const p = { base_url: `http://127.0.0.1:${server.address().port}/v1/`, model: "m-1" };
  assert.deepEqual(parseJsonReply(await BACKENDS.gemini.chatJson(p, "k", { system: "s", user: "u" })), { a: 1 });
  assert.deepEqual(parseJsonReply(await BACKENDS.openrouter.chatJson(p, "k", { system: "s", user: "u" })), { a: 2 });
  assert.deepEqual(seen.map((s) => [s.url, s.key]), [["/v1/models/m-1:generateContent", "k"], ["/v1/chat/completions", "Bearer k"]]);
  for (const [code, failure] of [[429, "RATE_LIMITED"], [402, "NO_CREDIT"], [403, "UNAUTHORIZED"], [400, "UNAUTHORIZED"], [503, "SERVER_ERROR"]]) {
    status = code;
    await assert.rejects(BACKENDS.gemini.ping(p, "k"), (e) => e.failure === KEY_FAILURE[failure] && e.retryAfterSec === 120 && !e.message.includes("bi-mat"));
  }
});

test("ngữ điệu: phải đủ mọi câu và đúng kiểu, thiếu thì coi như trả lời hỏng", () => {
  const good = { lines: [{ n: 2, style: "tho", energy: 3 }, { n: 1, style: "hoi", energy: 2, why: "hỏi" }] };
  assert.deepEqual(readDirections(good, 2), [{ style: "hoi", energy: 2, why: "hỏi" }, { style: "tho", energy: 3 }]);
  assert.throws(() => readDirections(good, 3), CallError);
  assert.throws(() => readDirections({ lines: [{ n: 1, style: "lạ" }] }, 1), CallError);
});

test("kịch bản gửi agent có tên chương, mốc phụ đề và số thứ tự câu", () => {
  const scenes = new Map([["a", { chapter: "Mở", start: 0, end: 4.25 }], ["b", {}]]);
  assert.equal(buildScript({ title: "T", scenes, lines: [{ scene: "a", text: "Một." }, { scene: "a", text: "Hai." }, { scene: "b", text: "Ba." }] }), "Tên video: T\n\n## Mở · 0.0–4.3s\n1. Một.\n2. Hai.\n\n## b\n3. Ba.");
});
