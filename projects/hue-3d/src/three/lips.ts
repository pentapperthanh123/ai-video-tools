// Lips of the narrator: how far the mouth is open, and in which shape, on every word of the voice-over.
// Pure function of (t, words): render-safe (no clocks, no state).
export type TalkWord = { readonly s: number; readonly e: number; readonly w: string };

type Shape = "wide" | "round" | "flat";
const shapeOf = (w: string): Shape => {
  const s = w.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/gi, "d").toLowerCase().replace(/[^a-z]/g, "");
  const v = s.replace(/[^aeiouy]/g, "");
  if (/[ou]/.test(v) && !/a/.test(v)) return "round";
  if (/^[iy]+$/.test(v)) return "flat";
  return "wide";
};

/** what the face/body does at time t: mouth open 0..1 + shape, and how "in speech" the mascot is (0..1) */
export const talkState = (t: number, words: readonly TalkWord[] | undefined) => {
  if (!words || !words.length) return { open: 0, shape: "wide" as Shape, env: 0, beat: 0 };
  let open = 0, shape: Shape = "wide", env = 0, beat = 0;
  for (const w of words) {
    if (t < w.s - 0.6) break;
    if (t > w.e + 0.6) continue;
    env = Math.max(env, t >= w.s && t <= w.e ? 1 : 1 - Math.min(1, Math.min(Math.abs(t - w.s), Math.abs(t - w.e)) / 0.6));
    if (t >= w.s && t <= w.e) {
      const k = (t - w.s) / Math.max(0.05, w.e - w.s);
      const amp = w.e - w.s > 0.24 ? 1 : 0.75;
      open = amp * Math.pow(Math.sin(Math.PI * k), 0.7);
      shape = shapeOf(w.w);
      beat = Math.exp(-((t - w.s) / 0.12));
    }
  }
  return { open, shape, env, beat };
};
