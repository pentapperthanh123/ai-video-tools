import { getInfo as infoBaloo2, loadFont as loadBaloo2 } from "@remotion/google-fonts/Baloo2";
import { getInfo as infoBeVietnamPro, loadFont as loadBeVietnamPro } from "@remotion/google-fonts/BeVietnamPro";
import { getInfo as infoInter, loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { getInfo as infoJetBrainsMono, loadFont as loadJetBrainsMono } from "@remotion/google-fonts/JetBrainsMono";
import { getInfo as infoLora, loadFont as loadLora } from "@remotion/google-fonts/Lora";
import type { ThemeTypography } from "../contracts/theme";

/**
 * THE ONLY place that loads fonts. Every call passes explicit weights + subsets (never loadFont()
 * without params) and fails loudly if a requested subset (e.g. "vietnamese") does not exist.
 * Themes name fonts by registry key; add new families here (core), never in a project.
 */
type Loader = (style: "normal", opts: { weights: string[]; subsets: string[] }) => { fontFamily: string; waitUntilDone?: () => Promise<unknown> };
type Info = () => { fontFamily: string; subsets: string[]; fonts: Record<string, Record<string, Record<string, string>>> };

const REGISTRY: Record<string, { load: Loader; info: Info }> = {
  BeVietnamPro: { load: loadBeVietnamPro as unknown as Loader, info: infoBeVietnamPro as unknown as Info },
  Baloo2: { load: loadBaloo2 as unknown as Loader, info: infoBaloo2 as unknown as Info },
  Inter: { load: loadInter as unknown as Loader, info: infoInter as unknown as Info },
  JetBrainsMono: { load: loadJetBrainsMono as unknown as Loader, info: infoJetBrainsMono as unknown as Info },
  Lora: { load: loadLora as unknown as Loader, info: infoLora as unknown as Info },
};

export const FONT_KEYS = Object.keys(REGISTRY);

const cache = new Map<string, string>();
const pending: Promise<unknown>[] = [];

/** Resolves when every font requested so far has finished loading (google-fonts waitUntilDone). */
export const fontsReady = (): Promise<void> => Promise.all(pending).then(() => undefined);

/** Checks subsets + weights against the font's metadata; returns the list of problems (empty = ok). */
export const verifyFont = (key: string, weights: readonly string[], subsets: readonly string[]): string[] => {
  const entry = REGISTRY[key];
  if (!entry) return [`unknown font key "${key}" (known: ${FONT_KEYS.join(", ")})`];
  const info = entry.info();
  const problems: string[] = [];
  for (const s of subsets) if (!info.subsets.includes(s)) problems.push(`${key}: subset "${s}" not available`);
  const available = Object.keys(info.fonts.normal ?? {});
  for (const w of weights) if (!available.includes(w)) problems.push(`${key}: weight ${w} not available`);
  return problems;
};

export const loadFamily = (key: string, weights: readonly string[], subsets: readonly string[]): string => {
  const id = `${key}|${weights.join(",")}|${subsets.join(",")}`;
  const hit = cache.get(id);
  if (hit) return hit;
  if (weights.length === 0 || subsets.length === 0) throw new Error(`core/fonts: ${key} needs explicit weights and subsets`);
  const problems = verifyFont(key, weights, subsets);
  if (problems.length) throw new Error(`core/fonts: ${problems.join("; ")}`);
  const loaded = REGISTRY[key].load("normal", { weights: [...weights], subsets: [...subsets] });
  if (loaded.waitUntilDone) pending.push(loaded.waitUntilDone());
  const { fontFamily } = loaded;
  cache.set(id, fontFamily);
  return fontFamily;
};

export type LoadedFonts = { readonly body: string; readonly display: string; readonly mono: string };

/** Loads a theme's three families. Typography font names are registry keys. */
export const loadThemeFonts = (t: ThemeTypography, opts: { readonly mono?: boolean } = {}): LoadedFonts => ({
  body: loadFamily(t.bodyFont, t.bodyWeights, t.subsets),
  display: loadFamily(t.displayFont, t.displayWeights, t.displaySubsets ?? t.subsets),
  // the mono family is only fetched when a project asks for it (avoids an unused network font load)
  mono: opts.mono ? loadFamily(t.monoFont, ["400", "700"], t.subsets) : "monospace",
});
