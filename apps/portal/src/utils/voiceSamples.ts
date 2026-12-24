import { api } from "../api/client";
import sample from "../assets/voices/sample.json";
import type { VoiceInfo } from "../types/studio";

/** Câu mà mọi mẫu tiếng Việt trong assets/voices/ đều đọc. */
export const VOICE_SAMPLE_TEXT = sample.vi;

const URLS = Object.fromEntries(
  Object.entries(import.meta.glob<string>("../assets/voices/*.mp3", { eager: true, query: "?url", import: "default" })).map(([file, url]) => [
    file.slice(file.lastIndexOf("/") + 1, -".mp3".length),
    url,
  ]),
);

/** Hàm tải mẫu tĩnh của giọng có sẵn (tạo bằng `pnpm voice:samples`), hoặc null nếu giọng chưa có mẫu. */
export const staticSample = (id: string): (() => Promise<Blob>) | null => {
  const url = URLS[id];
  if (!url) return null;
  return async () => {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Không tải được mẫu của giọng ${id}`);
    return res.blob();
  };
};

/** Mẫu để chọn giọng: ưu tiên file tĩnh; giọng clone hoặc giọng mới thì hỏi Portal. */
export const voiceSample = (id: string, voices: VoiceInfo[]) => staticSample(id) ?? (voices.some((v) => v.id === id) ? () => api.voiceClip(id, "demo") : null);
