import { random } from "remotion";

/**
 * Deterministic randomness. Math.random() is forbidden in core/packs (different value on every render
 * thread → flicker, non-reproducible renders); everything goes through Remotion's seeded random().
 */
export const seeded = (seed: string | number, ...parts: ReadonlyArray<string | number>): number => random([seed, ...parts].join("|"));

/** A small generator bound to a seed: rng(i) is stable for the same (seed, i). */
export const makeRng = (seed: string | number) => ({
  next: (i: number | string): number => seeded(seed, i),
  range: (i: number | string, min: number, max: number): number => min + seeded(seed, i) * (max - min),
  pick: <T>(i: number | string, items: readonly T[]): T => items[Math.min(items.length - 1, Math.floor(seeded(seed, i) * items.length))],
});
