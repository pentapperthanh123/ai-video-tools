#!/usr/bin/env node
// Zod contracts (core/contracts/*.ts) → JSON Schema (core/contracts/generated/*.schema.json), for Python/portal/other tools.
// Usage: node scripts/export_zod_schemas.mjs [--check]   (--check: exit 1 when a file on disk is stale)
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { loadCore, ROOT } from "./lib/load-core.mjs";

const OUT = join(ROOT, "core/contracts/generated");
const { contracts: c, z } = await loadCore(`
  export * as contracts from "./core/contracts/index";
  export { z } from "zod";
`);

const SCHEMAS = {
  platform_profile: c.PlatformProfileSpecSchema,
  theme_tokens: c.ThemeTokensSpecSchema,
  asset_ref: c.AssetRefSchema,
  cast_member: c.CastMemberSchema,
  dialogue_turn: c.DialogueTurnSchema,
  camera_intent: c.CameraIntentSchema,
  story_beat: c.StoryBeatSchema,
  layer_envelope: c.LayerEnvelopeSchema,
  scene: c.SceneSpecSchema,
  episode: c.EpisodeSpecSchema,
  cue_event: c.CueEventSchema,
  audio_spec: c.AudioSpecSchema,
  channel_manifest: c.ChannelManifestSchema,
  render_job: c.RenderJobSchema,
  render_lock: c.RenderLockSchema,
};

const check = process.argv.includes("--check");
const stale = [];
if (!check) mkdirSync(OUT, { recursive: true });
for (const [name, schema] of Object.entries(SCHEMAS)) {
  if (!schema) throw new Error(`export_zod_schemas: contract "${name}" không được export từ core/contracts/index.ts`);
  const file = join(OUT, `${name}.schema.json`);
  // io: "input" = what authors write (fields with defaults are optional)
  const text = `${JSON.stringify({ $id: `${name}.schema.json`, ...z.toJSONSchema(schema, { io: "input" }) }, null, 2)}\n`;
  if (check) {
    if (!existsSync(file) || readFileSync(file, "utf8").replaceAll("\r\n", "\n") !== text) stale.push(name);
  } else writeFileSync(file, text);
}
const known = new Set(Object.keys(SCHEMAS).map((n) => `${n}.schema.json`));
const extra = existsSync(OUT) ? readdirSync(OUT).filter((f) => !known.has(f)) : [];
if (stale.length || extra.length) {
  console.error(`JSON Schema lệch với Zod: ${[...stale, ...extra].join(", ")} — chạy: node scripts/export_zod_schemas.mjs`);
  process.exit(1);
}
console.log(`${check ? "OK" : "wrote"} ${Object.keys(SCHEMAS).length} schema (core/contracts/generated)`);
