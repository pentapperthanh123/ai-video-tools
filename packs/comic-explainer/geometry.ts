import { useVideoConfig } from "remotion";
import { usePanelSize } from "@core/layout/Reveal";

/** Container size for relative (0..1) placement: the enclosing panel if any, else the composition. */
export const useContainer = (): { readonly w: number; readonly h: number } => {
  const panel = usePanelSize();
  const { width, height } = useVideoConfig();
  return panel ?? { w: width, h: height };
};

/** Ratio helpers: every pack prop that places something is a 0..1 ratio of the container. */
export const rx = (r: number, w: number) => Math.round(r * w);
export const ry = (r: number, h: number) => Math.round(r * h);

import type { ThemeTokens } from "@core/contracts/theme";
import { loadThemeFonts, type LoadedFonts } from "@core/fonts";

/** CSS font families of a theme (cached in core/fonts; projects load them at module scope first). */
export const fontsOf = (t: ThemeTokens): LoadedFonts => loadThemeFonts(t.typography);
