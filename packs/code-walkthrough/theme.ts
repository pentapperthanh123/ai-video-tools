import type { ThemeTokens } from "@core/contracts/theme";
import { loadThemeFonts, type LoadedFonts } from "@core/fonts";

/** CSS font families of a theme (cached in core/fonts). */
export const fontsOf = (t: ThemeTokens): LoadedFonts => loadThemeFonts(t.typography);
