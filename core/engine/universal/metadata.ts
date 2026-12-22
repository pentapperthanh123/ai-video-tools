import type { CalculateMetadataFunction } from "remotion";
import { migrateJob } from "../../contracts/normalize";
import type { RenderJob, RenderJobInput, ThemeTokensSpec } from "../../contracts/render";
import type { ExtensionRegistry } from "../registry";
import { jobFrames } from "./timeline";
import { validateJob } from "./validate";

export const resolveTheme = (job: RenderJob, registry: ExtensionRegistry): ThemeTokensSpec => ("ref" in job.theme ? registry.get("themes", job.theme.ref).tokens : job.theme);

/**
 * Runs ONCE per render, before any frame: migrates the job to 1.0, validates it, resolves the theme and
 * returns size/fps/duration from the profile (ms → frames). It THROWS on invalid input: Remotion v4 only
 * warns about a schema mismatch in some paths while v5 fails, so the check is done here explicitly and
 * behaves the same on both.
 */
export const makeCalculateMetadata =
  (registry: ExtensionRegistry): CalculateMetadataFunction<RenderJobInput> =>
  ({ props }) => {
    const { value: job } = migrateJob(props);
    const issues = validateJob(job, registry);
    const errors = issues.filter((i) => i.level === "error");
    if (errors.length) throw new Error(`studio-render: job "${job.id}" có ${errors.length} lỗi:\n${errors.map((e) => `  - [${e.code}] ${e.at}: ${e.message}`).join("\n")}`);
    for (const w of issues) console.warn(`studio-render: [${w.code}] ${w.at}: ${w.message}`);
    const { width, height, fps } = job.profile;
    return { width, height, fps, durationInFrames: jobFrames(job), props: { ...job, theme: resolveTheme(job, registry) }, defaultOutName: job.id };
  };
