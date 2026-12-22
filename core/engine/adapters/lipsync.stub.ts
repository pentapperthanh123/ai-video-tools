// STUB, contract and documentation only. Not registered, not imported by the runtime, no package installed.
//
// Lip-sync hook: turns a DialogueTurn's audio into MouthCue[] (mouth-shape windows) and lets a character layer pick
// the mouth shape at the current frame. A future provider (Rhubarb Lip Sync CLI, a phoneme aligner, or a TTS
// that returns mouth shapes) would run as a Python/CLI stage after VO, write turn.mouthCues, and declare the
// capability "lipsync". Character packs read the cues with mouthAt() below (frame-pure, no real-time clock).
import type { DialogueTurn, MouthCue } from "../../contracts/extensions";
import type { StageHooks } from "../registry";

export type LipsyncProvider = {
  readonly id: string;
  readonly capabilities: readonly ["lipsync", ...string[]];
  /** Analyse one turn's audio file → mouth-shape windows relative to the turn start. */
  readonly analyze: (turn: DialogueTurn, audioPath: string) => Promise<MouthCue[]>;
};

/** Mouth shape at `ms` (relative to the turn start); `rest` when silent. Pure: safe inside useCurrentFrame(). */
export const mouthAt = (cues: readonly MouthCue[] | undefined, ms: number, rest = "X"): string => {
  if (!cues) return rest;
  for (const c of cues) if (ms >= c.startMs && ms < c.endMs) return c.shape;
  return rest;
};

/**
 * Hook shape a lip-sync stage would install: after the "vo" stage, fill mouthCues for every turn.
 * Placeholder only; it throws if someone installs it before a provider exists.
 */
export const createLipsyncHooks = (_provider?: LipsyncProvider): StageHooks => ({
  id: "lipsync.stub",
  afterStage: (ctx) => {
    if (ctx.stage === "vo") throw new Error("lipsync hook chưa được triển khai (stub). Xem core/EXTENDING.md mục (b).");
  },
});
