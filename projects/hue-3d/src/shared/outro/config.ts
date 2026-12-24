import ep01Outro from "../../../episodes/ep01/outro.json";
import ep02Outro from "../../../episodes/ep02/outro.json";
import type { OutroData } from "./types";

/** Registry of data-driven episode outros, looked up by `nextEpisodeLabel` so `core/` stays untouched. */
const OUTRO_LIST: readonly OutroData[] = [ep01Outro as unknown as OutroData, ep02Outro as unknown as OutroData];

export const findOutroData = (nextLabel: string): OutroData | undefined =>
  OUTRO_LIST.find((d) => d.nextEpisodeLabel === nextLabel);
