import type { ThemeTokens } from "../core/contracts/theme";
import { EDITORIAL_LIGHT } from "./editorial-light";
import { NEO_BRUTALIST_PAPER } from "./neo-brutalist-paper";

export { EDITORIAL_LIGHT, NEO_BRUTALIST_PAPER };
export { NEO_BRUTALIST_SWATCHES } from "./neo-brutalist-paper";

/** Theme lookup by the id a project names in project.config.json ("theme"). */
export const THEMES: Readonly<Record<string, ThemeTokens>> = {
  [NEO_BRUTALIST_PAPER.id]: NEO_BRUTALIST_PAPER,
  [EDITORIAL_LIGHT.id]: EDITORIAL_LIGHT,
};
