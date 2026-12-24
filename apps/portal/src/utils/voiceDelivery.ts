import data from "../constants/voiceStyles.json";
import { TTS_ENGINE } from "../constants/studio";
import type { EpisodeVoConfig, EpisodeVoLine, VieneuTuning, VoiceDelivery } from "../types/studio";

export const VOICE_STYLES = data.styles;
export const VOICE_ENERGY = data.energy;

type ParamKey = Exclude<keyof EpisodeVoLine, "text" | "delivery">;

/** Thông số mà mỗi bộ đọc nhận riêng cho từng câu. Chất âm và "bám đoạn mẫu" để chung cả tập: đổi giữa chừng nghe như đổi micro. */
const ENGINE_KEYS: Record<string, ParamKey[]> = {
  [TTS_ENGINE.VIENEU]: ["temperature", "top_k", "top_p", "repetition_penalty", "pause_scale", "speed"],
  [TTS_ENGINE.EDGE_TTS]: ["rate", "pitch", "volume"],
};

export const supportsDelivery = (engine: string) => engine in ENGINE_KEYS;
export const hasOwnDelivery = (line: EpisodeVoLine, engine: string) => (ENGINE_KEYS[engine] ?? []).some((k) => typeof line[k] === "number");

const round = (n: number, digits: number) => Number(n.toFixed(digits));

export const deliveryParams = (d: VoiceDelivery, engine: string): Partial<Record<ParamKey, number>> => {
  const style = VOICE_STYLES.find((s) => s.id === d.style);
  const energy = VOICE_ENERGY.find((e) => e.value === d.energy) ?? VOICE_ENERGY[1];
  if (!style) return {};
  if (engine === TTS_ENGINE.EDGE_TTS) {
    const scale = (n: number) => Math.round(n * energy.edgeScale);
    return { rate: scale(style.edge.rate), pitch: scale(style.edge.pitch), volume: scale(style.edge.volume) };
  }
  if (engine !== TTS_ENGINE.VIENEU) return {};
  const v = style.vieneu;
  return { ...v, temperature: round(v.temperature + energy.temperature, 2), speed: round(v.speed + energy.speed, 2) };
};

export const applyDelivery = (line: EpisodeVoLine, d: VoiceDelivery, engine: string): EpisodeVoLine => ({ ...line, ...deliveryParams(d, engine), delivery: d });

/** Bỏ ngữ điệu riêng, câu quay về thông số chung của tập (null để máy chủ xóa trường trong vo.json). */
export const clearDelivery = (line: EpisodeVoLine, engine: string): EpisodeVoLine => ({
  ...line,
  ...Object.fromEntries((ENGINE_KEYS[engine] ?? []).map((k) => [k, null])),
  delivery: null,
});

/** Đổi bộ đọc: câu đã có kiểu đọc thì suy ra thông số cho bộ mới, không cần hỏi agent lại. Thông số đã có thì giữ. */
export const fillForEngine = (vo: EpisodeVoConfig, engine: string): EpisodeVoConfig["scenes"] =>
  vo.scenes.map((s) => ({ ...s, lines: s.lines?.map((l) => (l.delivery && !hasOwnDelivery(l, engine) ? applyDelivery(l, l.delivery, engine) : l)) }));

export const lineTuning = (line: EpisodeVoLine, base: VieneuTuning): VieneuTuning => ({
  ...base,
  temperature: line.temperature ?? base.temperature,
  top_k: line.top_k ?? base.top_k,
  top_p: line.top_p ?? base.top_p,
  repetition_penalty: line.repetition_penalty ?? base.repetition_penalty,
  pause_scale: line.pause_scale ?? base.pause_scale,
});

const vi = (n: number, digits = 2) => n.toFixed(digits).replace(".", ",");
const signed = (n: number) => (n > 0 ? `+${n}` : String(n));

/** Các thông số riêng của câu, viết gọn để so các câu với nhau. */
export const deliverySummary = (line: EpisodeVoLine, engine: string): string => {
  if (!hasOwnDelivery(line, engine)) return "Theo thông số chung";
  if (engine === TTS_ENGINE.EDGE_TTS) return `tốc độ ${signed(line.rate ?? 0)}% · cao độ ${signed(line.pitch ?? 0)} Hz · âm lượng ${signed(line.volume ?? 0)}%`;
  return [
    typeof line.speed === "number" ? `tốc độ ${vi(line.speed)}x` : "",
    typeof line.pause_scale === "number" ? `ngắt nghỉ ${vi(line.pause_scale)}x` : "",
    typeof line.temperature === "number" ? `biến điệu ${vi(line.temperature)}` : "",
    typeof line.top_k === "number" ? `top_k ${line.top_k}` : "",
    typeof line.top_p === "number" ? `top_p ${vi(line.top_p)}` : "",
    typeof line.repetition_penalty === "number" ? `chống lặp ${vi(line.repetition_penalty)}` : "",
  ]
    .filter(Boolean)
    .join(" · ");
};
