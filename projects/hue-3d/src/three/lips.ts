// Lips of the narrator: how far the mouth is open, and in which shape, on every word of the voice-over.
// Pure function of (t, words): render-safe (no clocks, no state).
export type TalkWord = { readonly s: number; readonly e: number; readonly w: string };

export type MouthShape = "wide" | "round" | "flat";

const shapeOf = (w: string): MouthShape => {
  const s = w
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/gi, "d")
    .toLowerCase()
    .replace(/[^a-z]/g, "");
  const v = s.replace(/[^aeiouy]/g, "");
  if (!v) return "wide";
  if (/[ou]/.test(v) && !/a/.test(v)) return "round";
  if (/^[iyef]+$/.test(v) || (/^[ie]+$/.test(v))) return "flat";
  return "wide";
};

/** Smoothstep helper (C1 continuous, zero corners at 0 and 1). */
const smooth01 = (x: number): number => {
  const u = Math.max(0, Math.min(1, x));
  return u * u * (3 - 2 * u);
};

/** What the face/body does at time t: mouth open 0..1 + shape, smooth speaking envelope (0..1),
 *  smooth syllable emphasis swell (0..1, zero single-frame jumps), and hold flag to avoid blinking
 *  back to the drawn cat mouth across tiny inter-word gaps. */
export const talkState = (t: number, words: readonly TalkWord[] | undefined) => {
  if (!words || !words.length) return { open: 0, shape: "wide" as MouthShape, env: 0, beat: 0, hold: false };
  let open = 0;
  let shape: MouthShape = "wide";
  let env = 0;
  let beat = 0;
  let hold = false;
  const LEAD = 0.04;
  const TRAIL = 0.055;
  const HOLD_GAP = 0.14;

  let prevWord: TalkWord | null = null;
  for (const w of words) {
    if (t < w.s - 0.6) {
      // Check if t sits inside a tiny inter-word gap between prevWord and this word
      if (prevWord && t >= prevWord.e && t <= w.s && w.s - prevWord.e <= HOLD_GAP) {
        hold = true;
        shape = shapeOf(prevWord.w);
      }
      break;
    }
    if (t > w.e + 0.6) {
      prevWord = w;
      continue;
    }

    // Smooth C1 speaking envelope for gesture/clip blending across sentences
    const dist = t >= w.s && t <= w.e ? 0 : Math.min(Math.abs(t - w.s), Math.abs(t - w.e));
    env = Math.max(env, dist <= 0 ? 1 : 1 - smooth01(dist / 0.55));

    // Smooth raised-sine syllable mouth opening (slight lead/release prevents harsh snapping)
    const ws = w.s - LEAD;
    const we = w.e + TRAIL;
    if (t >= ws && t <= we) {
      const dur = Math.max(0.09, we - ws);
      const k = (t - ws) / dur;
      const amp = w.e - w.s > 0.22 ? 1.0 : 0.8;
      const o = amp * Math.pow(Math.sin(Math.PI * k), 0.78);
      if (o >= open) {
        open = o;
        shape = shapeOf(w.w);
      }
    }

    // Gentle C1 Gaussian-like syllable swell over a wider window (replaces discontinuous exp sawtooth!)
    const mid = 0.5 * (w.s + w.e);
    const half = Math.max(0.18, (w.e - w.s) * 0.9);
    const u = Math.abs(t - mid) / half;
    if (u < 1) {
      const s = 0.5 * (1 + Math.cos(Math.PI * u));
      // Longer/stressed syllables give a slightly warmer nod
      const weight = w.e - w.s > 0.22 ? 0.9 : 0.55;
      beat = Math.max(beat, weight * s * s);
    }

    if (prevWord && t >= prevWord.e && t <= w.s && w.s - prevWord.e <= HOLD_GAP) {
      hold = true;
      if (open < 0.01) shape = shapeOf(prevWord.w);
    }
    prevWord = w;
  }
  return { open, shape, env, beat, hold };
};
