/** node --test apps/portal/server  (pnpm portal:test) */
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { mergeVo } from "./episode-service.mjs";
import { getJobRunner } from "./job-runner.mjs";
import { inferEngineFromVoice, resolveEngine } from "./tts-engine.mjs";
import { cloneClipPath } from "./voice-service.mjs";

const RAW = {
  _doc: ["ghi chú"],
  version: 3,
  engine: "edge-tts",
  voice: "vi-VN-HoaiMyNeural",
  tempo: 1.09,
  viet_tts_url: "http://127.0.0.1:8298",
  ref_audio: "",
  chapters: [{ id: "c1" }],
  scenes: [
    { id: "a", chapter: "c1", text: "một", spokenText: "một", displayText: "1", captions: ["1"], gap_after_sec: 0.2 },
    { id: "b", chapter: "c1", text: "hai", spokenText: "hai", displayText: "2", captions: ["2"] },
  ],
};
const BASE = { ep: "ep01", engine: "edge-tts", voice: "x", seed: 0, tempo: 1.09, gap_sec: 0.35, lead_in_sec: 0.25, tail_sec: 0.7, scenes: [{ id: "a", text: "một" }] };

test("đổi giọng giữ mọi trường khác của vo.json", () => {
  const next = mergeVo(RAW, BASE, { engine: "vieneu", voice: "quang-son" });
  const { viet_tts_url, ref_audio, ...kept } = RAW;
  assert.deepEqual(next, { ...kept, engine: "vieneu", voice: "quang-son" });
});

test("giá trị mặc định do giao diện hiện ra không bị ghi thêm vào file", () => {
  const next = mergeVo(RAW, BASE, { ...BASE, temperature: 0.8, top_k: 25, top_p: 0.95, repetition_penalty: 1.2, use_ref_codes: true, audio_profile: "raw", pause_scale: 1.0, voice: RAW.voice, scenes: undefined });
  assert.equal("gap_sec" in next, false);
  assert.equal("seed" in next, false);
  assert.equal("temperature" in next, false);
  assert.equal("use_ref_codes" in next, false);
  assert.equal("audio_profile" in next, false);
  assert.equal("pause_scale" in next, false);
  assert.equal(mergeVo(RAW, BASE, { gap_sec: 0.5 }).gap_sec, 0.5);
  const tuned = mergeVo(RAW, BASE, { temperature: 0.6, use_ref_codes: false, audio_profile: "studio", pause_scale: 0.85 });
  assert.equal(tuned.temperature, 0.6);
  assert.equal(tuned.use_ref_codes, false);
  assert.equal(tuned.audio_profile, "studio");
  assert.equal(tuned.pause_scale, 0.85);
});

test("cảnh có phụ đề tách riêng: đổi seed được, sửa lời thì từ chối, không rơi cảnh nào", () => {
  const next = mergeVo(RAW, BASE, { scenes: [{ id: "b", text: "hai", seed: 4 }] });
  assert.deepEqual(next.scenes, [RAW.scenes[0], { ...RAW.scenes[1], seed: 4 }]);
  assert.throws(() => mergeVo(RAW, BASE, { scenes: [{ id: "a", text: "khác" }] }), /vo\.json/);
});

test("tập thường: sửa lời giữ trường lạ của cảnh; tập chưa có vo.json lấy bản dựng sẵn", () => {
  const raw = { engine: "edge-tts", voice: "v", scenes: [{ id: "a", text: "một", tempo: 1.2 }] };
  assert.deepEqual(mergeVo(raw, BASE, { scenes: [{ id: "a", text: "khác", locked: true }] }).scenes, [{ id: "a", text: "khác", tempo: 1.2 }]);
  assert.deepEqual(mergeVo(null, BASE, { voice: "quang-son", engine: "vieneu" }), { ...BASE, engine: "vieneu", voice: "quang-son" });
});

test("ngữ điệu từng câu: ghi vào đúng câu, giữ trường khác, chặn số quá khoảng, null là bỏ", () => {
  const raw = { engine: "edge-tts", voice: "v", scenes: [{ id: "a", text: "Một. Hai.", spokenText: "Một. Hai.", phrases: [{ say: "Một.", pause: 0.3, rate: -6 }, { say: "Hai.", comma: 0.2 }] }] };
  const lines = [{ text: "Một.", rate: null, temperature: 9, top_k: 30.4, delivery: { style: "hoi", energy: 7, why: " vì   hỏi ", la: 1 } }, { text: "BỊ BỎ QUA", delivery: { style: "la" } }];
  const [scene] = mergeVo(raw, BASE, { scenes: [{ id: "a", text: "Một. Hai.", lines }] }).scenes;
  assert.deepEqual(scene.phrases, [{ say: "Một.", pause: 0.3, temperature: 1.5, top_k: 30, delivery: { style: "hoi", energy: 3, why: "vì hỏi" } }, { say: "Hai.", comma: 0.2 }]);
  assert.equal("lines" in scene, false);
  assert.throws(() => mergeVo(raw, BASE, { scenes: [{ id: "a", text: "Một. Hai.", lines: [{}] }] }), /đổi số câu/);
  const plain = { engine: "vieneu", voice: "v", scenes: [{ id: "a", text: "một" }] };
  assert.deepEqual(mergeVo(plain, BASE, { scenes: [{ id: "a", text: "một", lines: [{ text: "một", speed: 1.02, take: 3 }] }] }).scenes, [{ id: "a", text: "một", speed: 1.02, take: 3 }]);
});

test("engine theo mã giọng; viet-tts cũ đọc thành vieneu", () => {
  assert.deepEqual(["vi-VN-HoaiMyNeural", "vi-adam", "quang-son", "clone-a"].map(inferEngineFromVoice), ["edge-tts", "saydi", "vieneu", "vieneu"]);
  assert.equal(resolveEngine("viet-tts", "cdteam"), "vieneu");
});

test("job sinh giọng từ chối engine lạ và mã giọng giống cờ lệnh", () => {
  const job = { action: "make-vo", project: "demo", ep: "ep01" };
  assert.match(getJobRunner().enqueue({ ...job, engine: "viet-tts" }).error, /không hỗ trợ/);
  assert.match(getJobRunner().enqueue({ ...job, voice: "--props" }).error, /không hợp lệ/);
});

test("mẫu của giọng clone đọc từ thư mục giọng, không ra ngoài thư mục đó", (t) => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "voices-"));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  fs.mkdirSync(path.join(root, "clone-a"));
  fs.writeFileSync(path.join(root, "clone-a", "demo.wav"), "x");
  assert.equal(cloneClipPath("clone-a", "demo", root), path.join(root, "clone-a", "demo.wav"));
  assert.equal(cloneClipPath("clone-a", "reference", root), null); // chưa có file thì hỏi máy chủ
  assert.equal(cloneClipPath("quang-son", "demo", root), null);
  assert.equal(cloneClipPath("clone-../clone-a", "demo", root), null);
});
