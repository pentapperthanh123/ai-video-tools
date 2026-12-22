#!/usr/bin/env node
// Migrates + validates a RenderJob with the same TS code the renderer uses, and writes the normalized job.
// Usage: node scripts/validate_job.mjs --in <job.json> [--out <normalized.json>] [--pronunciation <dict.json>] [--provide cap,cap]
// Prints one JSON object { ok, id, from, issues[], packs[] } and exits 1 when there is an error.
import { readFileSync, writeFileSync } from "node:fs";
import { loadCore } from "./lib/load-core.mjs";

const args = process.argv.slice(2);
const arg = (n) => (args.includes(`--${n}`) ? args[args.indexOf(`--${n}`) + 1] : undefined);
const { migrateJob, validateJob, resolveTheme, createHostRegistry, packsUsed } = await loadCore(`
  export { migrateJob } from "./core/contracts/normalize";
  export { validateJob, resolveTheme } from "./core/engine/universal";
  export { createHostRegistry, packsUsed } from "./video/src/extensions";
`);
const done = (r) => {
  console.log(JSON.stringify(r));
  process.exit(r.ok ? 0 : 1);
};
let raw;
try {
  raw = JSON.parse(readFileSync(arg("in"), "utf8"));
  const pronunciation = arg("pronunciation") ? JSON.parse(readFileSync(arg("pronunciation"), "utf8")) : undefined;
  const { value: job, from } = migrateJob(raw, { pronunciation });
  const registry = createHostRegistry().provide(...(arg("provide") ?? "").split(",").filter(Boolean));
  const issues = validateJob(job, registry);
  const ok = !issues.some((i) => i.level === "error");
  if (ok && arg("out")) writeFileSync(arg("out"), `${JSON.stringify({ ...job, theme: resolveTheme(job, registry) }, null, 2)}\n`);
  done({ ok, id: job.id, from, issues, packs: packsUsed(job.scenes.flatMap((s) => s.layers.map((l) => l.kind))) });
} catch (e) {
  done({ ok: false, id: raw?.id ?? null, issues: [{ level: "error", code: "schema", at: "job", message: String(e?.message ?? e) }] });
}
