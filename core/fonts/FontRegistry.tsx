import { useEffect, useState } from "react";
import { useDelayRender } from "remotion";
import { FONT_KEYS, fontsReady, loadFamily } from "./index";

/**
 * Central font entry for data-driven renders. Two sources, one place:
 *   - registry keys (Google Fonts via @remotion/google-fonts, ALWAYS with non-empty weights + subsets,
 *     e.g. ["vietnamese", "latin"]: required for Remotion v5);
 *   - local files: { family, url } served from the project public dir (FontFace API, same mechanism as
 *     @remotion/fonts.loadFont, which is not installed here).
 * Text measurement (AutoFitText) must wait for waitUntilReady().
 */
export type FontRequest =
  | { readonly key: string; readonly weights: readonly string[]; readonly subsets: readonly string[] }
  | { readonly family: string; readonly url: string; readonly weight?: string; readonly style?: "normal" | "italic" };

const localPending: Promise<unknown>[] = [];
const localLoaded = new Map<string, string>();

const loadLocal = (family: string, url: string, weight = "400", style: "normal" | "italic" = "normal"): string => {
  const id = `${family}|${url}|${weight}|${style}`;
  const hit = localLoaded.get(id);
  if (hit) return hit;
  if (typeof FontFace === "undefined" || typeof document === "undefined") return family;
  const face = new FontFace(family, `url('${url}')`, { weight, style });
  localPending.push(face.load().then((f) => document.fonts.add(f)));
  localLoaded.set(id, family);
  return family;
};

/** Loads one font request and returns the CSS family name. Throws on unknown keys / empty weights or subsets. */
export const loadFont = (req: FontRequest): string => {
  if ("key" in req) {
    if (!FONT_KEYS.includes(req.key)) throw new Error(`FontRegistry: font key "${req.key}" chưa đăng ký trong core/fonts (có: ${FONT_KEYS.join(", ")})`);
    return loadFamily(req.key, req.weights, req.subsets);
  }
  return loadLocal(req.family, req.url, req.weight, req.style);
};

/** Resolves when every requested font (google + local) is usable for layout/measurement. */
export const waitUntilReady = (): Promise<void> =>
  Promise.all([fontsReady(), ...localPending, typeof document !== "undefined" ? document.fonts.ready : Promise.resolve()]).then(() => undefined);

/** Hook: holds the render (useDelayRender) until fonts are ready; returns true once they are. */
export const useFontsReady = (): boolean => {
  const { delayRender, continueRender, cancelRender } = useDelayRender();
  const [ready, setReady] = useState(false);
  const [handle] = useState(() => delayRender("FontRegistry.waitUntilReady", { retries: 1 }));
  useEffect(() => {
    waitUntilReady()
      .then(() => {
        setReady(true);
        continueRender(handle);
      })
      .catch((err) => cancelRender(err));
  }, [handle, continueRender, cancelRender]);
  return ready;
};
