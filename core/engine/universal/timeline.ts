import type { DialogueTurn, SceneSpec } from "../../contracts/extensions";
import { sceneDurationMs, type RenderJob } from "../../contracts/render";
import { msToFrames } from "../time";

/** Scene windows in frames. Bounds are rounded from CUMULATIVE ms so rounding never drifts or leaves gaps. */
export type SceneWindow = { readonly scene: SceneSpec; readonly startMs: number; readonly durMs: number; readonly from: number; readonly dur: number };

export const sceneWindows = (job: RenderJob): SceneWindow[] => {
  let t = 0;
  return job.scenes.map((scene) => {
    const durMs = sceneDurationMs(scene);
    const from = msToFrames(t, job.profile.fps);
    const end = msToFrames(t + durMs, job.profile.fps);
    const w = { scene, startMs: t, durMs, from, dur: Math.max(1, end - from) };
    t += durMs;
    return w;
  });
};

export const jobFrames = (job: RenderJob): number => sceneWindows(job).reduce((m, w) => Math.max(m, w.from + w.dur), 1);

const words = (s: string) => s.split(" ").filter(Boolean).length;

/** Fills missing turn timings: sequential, proportional to spoken word count, honouring overlapMs. */
export const timedTurns = (scene: SceneSpec, durMs: number): Array<DialogueTurn & { startMs: number; endMs: number }> => {
  const total = scene.turns.reduce((n, t) => n + Math.max(1, words(t.spokenText)), 0) || 1;
  let cursor = 0;
  return scene.turns.map((t) => {
    const share = (Math.max(1, words(t.spokenText)) / total) * durMs;
    const startMs = t.startMs ?? Math.max(0, Math.round(cursor - (t.overlapMs ?? 0)));
    const endMs = t.endMs ?? Math.min(durMs, Math.round(startMs + share));
    cursor = endMs;
    return { ...t, startMs, endMs };
  });
};

/** Splits a turn into caption chunks: explicit captionBreaks (word indexes), else even chunks of at most maxWords. */
export const captionChunks = (t: DialogueTurn & { startMs: number; endMs: number }, maxWords: number): Array<{ text: string; startMs: number; endMs: number }> => {
  const ws = t.displayText.split(" ").filter(Boolean);
  if (!ws.length) return [];
  const n = Math.ceil(ws.length / maxWords);
  // even sizes: greedy filling would leave a single word alone in the last caption
  const cuts = new Set(t.captionBreaks?.length ? t.captionBreaks : Array.from({ length: n - 1 }, (_, i) => Math.ceil(((i + 1) * ws.length) / n)));
  const groups: string[][] = [];
  let g: string[] = [];
  ws.forEach((w, i) => {
    if (g.length && cuts.has(i)) {
      groups.push(g);
      g = [];
    }
    g.push(w);
  });
  groups.push(g);
  const span = t.endMs - t.startMs;
  let done = 0;
  return groups.map((grp) => {
    const startMs = Math.round(t.startMs + (done / ws.length) * span);
    done += grp.length;
    return { text: grp.join(" "), startMs, endMs: Math.round(t.startMs + (done / ws.length) * span) };
  });
};
