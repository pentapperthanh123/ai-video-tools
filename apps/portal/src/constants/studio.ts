import type { JobStatus, ProjectStatus, SubtitlePresetConfig } from "../types/studio";

export const THEME_MODE_STORAGE_KEY = "app_theme_mode";

export const THEME_MODE = {
  DARK: "dark",
  LIGHT: "light",
} as const;
export type ThemeMode = (typeof THEME_MODE)[keyof typeof THEME_MODE];

export const JOB_STATUS = {
  QUEUED: "queued",
  RUNNING: "running",
  SUCCEEDED: "succeeded",
  FAILED: "failed",
  CANCELLED: "cancelled",
} as const;

export const JOB_STATUS_META: Record<JobStatus, { cls: string; label: string }> = {
  queued: { cls: "badge-info", label: "Đang chờ" },
  running: { cls: "badge-accent", label: "Đang chạy" },
  succeeded: { cls: "badge-success", label: "Thành công" },
  failed: { cls: "badge-danger", label: "Lỗi" },
  cancelled: { cls: "badge-neutral", label: "Đã hủy" },
};

export const PROJECT_STATUS_META: Record<ProjectStatus, { cls: string; label: string }> = {
  active: { cls: "badge-success", label: "Hoạt động" },
  draft: { cls: "badge-warning", label: "Bản nháp" },
  archived: { cls: "badge-neutral", label: "Lưu trữ" },
  template: { cls: "badge-info", label: "Template" },
};

export const PROJECT_STATUS_OPTIONS = [
  { value: "all", label: "Mọi trạng thái" },
  { value: "active", label: "Hoạt động" },
  { value: "draft", label: "Bản nháp" },
  { value: "template", label: "Template" },
  { value: "archived", label: "Lưu trữ" },
];

export const EPISODE_FILTER_OPTIONS = [
  { value: "all", label: "Tất cả tập" },
  { value: "ready", label: "Tập hoàn chỉnh" },
  { value: "stub", label: "Tập Stub" },
  { value: "has_mp4", label: "Đã có MP4" },
  { value: "has_preview", label: "Đã có Thumbnail" },
];

export const CATEGORY_LEVEL_OPTIONS = [
  { value: "all", label: "Mọi cấp" },
  { value: "root", label: "Danh mục gốc" },
  { value: "child", label: "Danh mục con" },
];

export const SUBTITLE_EFFECT_OPTIONS: Array<{ value: NonNullable<SubtitlePresetConfig["effect"]>; label: string }> = [
  { value: "pill_classic", label: "Pill Classic (Hộp bo tròn)" },
  { value: "capcut_karaoke", label: "CapCut Karaoke (Tô màu theo chữ)" },
  { value: "capcut_pop_word", label: "CapCut Pop Word (Phóng nhẹ từng từ)" },
  { value: "capcut_box_word", label: "CapCut Box Word (Nền theo từ)" },
  { value: "capcut_bounce", label: "CapCut Bounce (Nảy chữ)" },
  { value: "capcut_glow_outline", label: "CapCut Glow Outline (Viền phát sáng)" },
  { value: "capcut_typewriter", label: "CapCut Typewriter (Gõ chữ)" },
];

export const CAPTION_BOX_MODE_OPTIONS: Array<{ value: NonNullable<SubtitlePresetConfig["boxMode"]>; label: string }> = [
  { value: "auto", label: "Auto (theo hiệu ứng)" },
  { value: "pill", label: "Pill (luôn có hộp)" },
  { value: "none", label: "None (chữ trần có viền)" },
];

export const NO_BOX_SUBTITLE_EFFECTS = new Set<string>([
  "capcut_karaoke",
  "capcut_pop_word",
  "capcut_box_word",
  "capcut_bounce",
  "capcut_glow_outline",
  "capcut_typewriter",
]);

export const TTS_ENGINE = {
  VIET_TTS: "viet-tts",
  EDGE_TTS: "edge-tts",
  SAYDI: "saydi",
} as const;
export type TtsEngine = (typeof TTS_ENGINE)[keyof typeof TTS_ENGINE];

export const VIET_TTS_DEFAULT_URL = "http://127.0.0.1:8298";

export const TTS_ENGINE_OPTIONS: Array<{ value: TtsEngine; label: string }> = [
  { value: TTS_ENGINE.VIET_TTS, label: "VietTTS Local (Voice Clone · 127.0.0.1:8298)" },
  { value: TTS_ENGINE.EDGE_TTS, label: "Edge-TTS (Microsoft Neural · Online)" },
  { value: TTS_ENGINE.SAYDI, label: "SaydiVoice API" },
];

export const TTS_VOICE_OPTIONS = [
  { value: "nsnd-le-chuc", label: "NSND Lê Chức (VietTTS · Trầm ấm)", engine: TTS_ENGINE.VIET_TTS },
  { value: "cdteam", label: "CDTeam (VietTTS · Hào hùng)", engine: TTS_ENGINE.VIET_TTS },
  { value: "diep-chi", label: "Điệp Chi (VietTTS · Ấm áp)", engine: TTS_ENGINE.VIET_TTS },
  { value: "quynh", label: "Quỳnh (VietTTS · Tự nhiên)", engine: TTS_ENGINE.VIET_TTS },
  { value: "nu-nhe-nhang", label: "Nữ nhẹ nhàng (VietTTS)", engine: TTS_ENGINE.VIET_TTS },
  { value: "vi-VN-HoaiMyNeural", label: "Hoài My (Edge-TTS · Nữ Việt)", engine: TTS_ENGINE.EDGE_TTS },
  { value: "vi-VN-NamMinhNeural", label: "Nam Minh (Edge-TTS · Nam Việt)", engine: TTS_ENGINE.EDGE_TTS },
  { value: "en-US-JennyNeural", label: "Jenny (Edge-TTS · English)", engine: TTS_ENGINE.EDGE_TTS },
  { value: "en-US-GuyNeural", label: "Guy (Edge-TTS · English)", engine: TTS_ENGINE.EDGE_TTS },
];

export const EPISODE_FILE_TYPE = {
  INDEX: "index",
  CAPTIONS: "captions",
  SRT: "srt",
  CUE_SHEET: "cue_sheet",
  VO: "vo",
} as const;
export type EpisodeFileType = (typeof EPISODE_FILE_TYPE)[keyof typeof EPISODE_FILE_TYPE];

export const EPISODE_QUICK_PROMPTS = [
  "Đổi phụ đề tập này sang hiệu ứng capcut_karaoke, chữ vàng nổi bật #FACC15",
  "Tăng nhịp hook 3 giây đầu trong scene 3D để bắt mắt hơn",
  "Biên tập lại câu chữ phụ đề tự nhiên kiểu Huế nhẹ, dễ nghe",
  "Tăng cỡ chữ phụ đề 1.15x và nâng vị trí đáy lên 8% tránh thanh TikTok",
] as const;

export const DEFAULT_SUBTITLE_PRESET: Required<
  Pick<
    SubtitlePresetConfig,
    | "effect"
    | "boxMode"
    | "fontSizeScale"
    | "bottomRatio"
    | "maxWordsPerLine"
    | "combineTokensMs"
    | "uppercase"
    | "fontWeight"
    | "textColor"
    | "highlightColor"
    | "boxColor"
    | "strokeColor"
    | "strokeWidthScale"
    | "shadowColor"
  >
> = {
  effect: "pill_classic",
  boxMode: "auto",
  fontSizeScale: 1.0,
  bottomRatio: 0.05,
  maxWordsPerLine: 5,
  combineTokensMs: 1400,
  uppercase: false,
  fontWeight: 700,
  textColor: "#FFFFFF",
  highlightColor: "#FFD166",
  boxColor: "#1F2233",
  strokeColor: "#111111",
  strokeWidthScale: 1.0,
  shadowColor: "#000000",
};
