import { TTS_ENGINE } from "./constants.mjs";

const KNOWN = new Set(Object.values(TTS_ENGINE));

/** Engine của một voice id. Bản Python: infer_engine() trong core/audio/make_episode_vo.py. */
export const inferEngineFromVoice = (voice) => {
  const v = String(voice ?? "");
  if (v.endsWith("Neural")) return TTS_ENGINE.EDGE_TTS;
  return /^(vi-|vc_)/.test(v) ? TTS_ENGINE.SAYDI : TTS_ENGINE.VIENEU;
};

/** Giá trị cũ "viet-tts" (đã gỡ) đọc thành vieneu; giọng cũ không có trong thư viện nên giao diện sẽ đòi chọn lại. */
export const resolveEngine = (engine, voice) => {
  if (engine === "viet-tts") return TTS_ENGINE.VIENEU;
  return KNOWN.has(engine) ? engine : inferEngineFromVoice(voice);
};
