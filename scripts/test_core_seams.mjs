#!/usr/bin/env node
// Runs core/tests/seams.test.ts, then normalizes the real voice scripts and cue sheets of every channel READ-ONLY:
// from disk when present, else from the last commit (archived channels). Usage: node scripts/test_core_seams.mjs
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { loadCore, ROOT } from "./lib/load-core.mjs";

const { TESTS, normalize, createHostRegistry, packsUsed } = await loadCore(`
  export { TESTS } from "./core/tests/seams.test";
  export * as normalize from "./core/contracts/normalize";
  export { createHostRegistry, packsUsed } from "./video/src/extensions";
`);

let failed = 0;
const report = (name, err) => {
  if (err) failed++;
  console.log(`${err ? "✖" : "✔"} ${name}${err ? `\n    ${err.message ?? err}` : ""}`);
};
for (const t of TESTS) {
  try {
    await t.run();
    report(t.name);
  } catch (e) {
    report(t.name, e);
  }
}

try {
  const pack = (id, status) => ({ id, version: "0.0.1", status, description: "", components: [], capabilities: [`${id}.cap`], layers: [{ id, layerKind: `${id}_plate` }] });
  const host = createHostRegistry([pack("mock_active", "active"), pack("mock_stub", "stub")]);
  const have = host.capabilities();
  if (!host.has("layers", "mock_active_plate") || !have.includes("mock_active.cap")) throw new Error("layer của pack active chưa được đăng ký");
  if (host.has("layers", "mock_stub_plate") || have.includes("mock_stub.cap")) throw new Error("pack stub không được cung cấp layer/capability");
  if (!host.has("themes", "neo-brutalist-paper")) throw new Error("thiếu theme của studio");
  const used = packsUsed(["text", "mock_active_plate"], [pack("mock_active", "active"), pack("mock_other", "active")]);
  if (JSON.stringify(used) !== '[{"id":"mock_active","version":"0.0.1"}]') throw new Error(`packsUsed: ${JSON.stringify(used)}`);
  createHostRegistry();
  report("engine host: pack active tự đăng ký layer, pack stub thì không");
} catch (e) {
  report("engine host registry", e);
}

const git = (...args) => execFileSync("git", ["-c", "core.quotepath=off", ...args], { cwd: ROOT, encoding: "utf8", maxBuffer: 64 << 20 });
const sha = (s) => createHash("sha256").update(s).digest("hex");
const tracked = git("ls-tree", "-r", "--name-only", "HEAD", "projects").split("\n");
const untracked = git("ls-files", "-o", "--exclude-standard", "projects").split("\n");
// Samples of removed channels (from 79ef9ba): one file per legacy shape.
const FIXTURES = "scripts/tests/fixtures/legacy";
const samples = readdirSync(join(ROOT, FIXTURES), { recursive: true }).map((f) => `${FIXTURES}/${String(f).replaceAll("\\", "/")}`);
const files = [...new Set([...tracked, ...untracked, ...samples])].filter((f) => /\/vo\.json$|cue_sheet[^/]*\.json$|\/audio_cue[^/]*\.json$/.test(f));
const perProject = {};
for (const f of files) {
  const onDisk = existsSync(join(ROOT, f));
  const read = () => (onDisk ? readFileSync(join(ROOT, f), "utf8") : git("show", `HEAD:${f}`));
  const slug = f.startsWith(FIXTURES) ? `${f.split("/")[4]} (mẫu)` : f.split("/")[1];
  const row = (perProject[slug] ??= { vo: 0, cues: 0, source: new Set() });
  row.source.add(onDisk ? "đĩa" : "git HEAD");
  try {
    const text = read();
    const raw = JSON.parse(text);
    if (f.endsWith("/vo.json")) {
      const { value } = normalize.normalizeEpisodeScript(raw, { ep: f.split("/").at(-2) });
      if (value.scenes.length !== raw.scenes.length) throw new Error("scene/turn count changed");
      raw.scenes.forEach((s, i) => {
        const want = String(s.text ?? s.vo ?? "").split(/\s+/).filter(Boolean).join(" ");
        if (value.scenes[i].turns.length !== 1 || value.scenes[i].turns[0].displayText !== want) throw new Error(`scene ${s.id}: lời đọc đổi sau normalize`);
      });
      row.vo++;
    } else {
      normalize.normalizeAudioCueSheet(raw);
      row.cues++;
    }
    if (sha(read()) !== sha(text)) throw new Error("file changed on disk");
  } catch (e) {
    report(f, e);
  }
}
for (const [slug, r] of Object.entries(perProject)) console.log(`• ${slug}: ${r.vo} vo.json, ${r.cues} cue sheet (${[...r.source].join(" + ")})`);
if (!files.length) report("legacy data", new Error("không tìm thấy vo.json/cue sheet nào"));
console.log(failed ? `\n${failed} lỗi` : `\nOK: ${TESTS.length} test + ${files.length} file dữ liệu cũ`);
process.exit(failed ? 1 : 0);
