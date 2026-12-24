// The narration as data: when is a phrase read? Built from an episode's out/vo_timing.json.
type Word = { readonly s: number; readonly e: number; readonly w: string; readonly scene: string };

const bare = (w: string) => w.toLowerCase().replace(/[“”".,:;?!–]/g, "");

/** sayAt(scene, phrase) = body second at which the displayed phrase starts being read; `nth` picks a later occurrence */
export const narration = (ep: string, words: readonly Word[]) => {
  const inScene = (scene: string) => words.filter((w) => w.scene === scene);
  const indexOf = (scene: string, phrase: string, nth = 0) => {
    const have = inScene(scene).map((w) => bare(w.w)), want = phrase.split(" ").map(bare);
    for (let i = 0, n = 0; i + want.length <= have.length; i++) if (want.every((x, k) => have[i + k] === x) && n++ === nth) return i;
    throw new Error(`${ep}: "${phrase}" is not spoken in ${scene} (vo.json changed?)`);
  };
  return { sayAt: (scene: string, phrase: string, nth = 0) => inScene(scene)[indexOf(scene, phrase, nth)].s };
};
