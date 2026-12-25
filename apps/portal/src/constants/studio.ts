import type { JobStatus, ProjectStatus, PublishKitConfig, PublishPlatformKey, PublishStatus, SubtitlePresetConfig, VieneuAudioProfile, VieneuTuning, WatermarkConfig } from "../types/studio";

export const THEME_MODE_STORAGE_KEY = "app_theme_mode";
export const SAFEZONE_MODE_STORAGE_KEY = "studio_safezone_mode";

export type SafeZoneMode = "none" | "tiktok" | "shorts" | "fb_reels_1x1";

export const SAFEZONE_MODE_OPTIONS: Array<{ value: SafeZoneMode; label: string; title: string }> = [
  { value: "none", label: "Gốc", title: "Tắt toàn bộ lớp phủ SafeZone" },
  { value: "tiktok", label: "TikTok UI", title: "Lớp phủ nút tương tác phải, caption đáy, thanh trên & ô lượt xem ▷ góc dưới trái" },
  { value: "shorts", label: "Shorts UI", title: "Lớp phủ YouTube Shorts / đăng chéo chặt (trên 15%, dưới 35%, trái 11%, phải 18%)" },
  { value: "fb_reels_1x1", label: "FB Reels 1:1", title: "Khung cắt vuông 1:1 chính giữa (y: 21.9%–78.1%) trên bảng tin Facebook" },
];

export const DEFAULT_PUBLISH_KIT: PublishKitConfig = {
  title: "",
  description: "",
  pinned_comment: "",
  append_hashtags_on_copy: true,
  platforms: {
    yt: { status: "todo", scheduled_at: "", url: "", pinned_done: false },
    tt: { status: "todo", scheduled_at: "", url: "", pinned_done: false },
    fb: { status: "todo", scheduled_at: "", url: "", pinned_done: false },
  },
};

export const PUBLISH_PLATFORM_META: Array<{ key: PublishPlatformKey; short: string; label: string }> = [
  { key: "yt", short: "YT", label: "YouTube Shorts" },
  { key: "tt", short: "TT", label: "TikTok" },
  { key: "fb", short: "FB", label: "Facebook Reels" },
];

export const PUBLISH_STATUS_OPTIONS: Array<{ value: PublishStatus; label: string }> = [
  { value: "todo", label: "Chưa đăng" },
  { value: "scheduled", label: "Đã lên lịch" },
  { value: "published", label: "Đã đăng" },
];

export const PUBLISH_STATUS_CYCLE: Record<PublishStatus, PublishStatus> = {
  todo: "scheduled",
  scheduled: "published",
  published: "todo",
};

export const PUBLISH_FILTER_OPTIONS = [
  { value: "all", label: "Tất cả tập" },
  { value: "unpublished_any", label: "Còn nền tảng chưa đăng" },
  { value: "todo_yt", label: "Chưa đăng YT" },
  { value: "todo_tt", label: "Chưa đăng TT" },
  { value: "todo_fb", label: "Chưa đăng FB" },
  { value: "unpinned", label: "Chưa ghim nguồn" },
];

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
  VIENEU: "vieneu",
  EDGE_TTS: "edge-tts",
  SAYDI: "saydi",
} as const;
export type TtsEngine = (typeof TTS_ENGINE)[keyof typeof TTS_ENGINE];

export const TTS_ENGINE_OPTIONS: Array<{ value: TtsEngine; label: string }> = [
  { value: TTS_ENGINE.VIENEU, label: "VieNeu (trên máy, có clone giọng)" },
  { value: TTS_ENGINE.EDGE_TTS, label: "Edge-TTS (Microsoft, cần mạng)" },
  { value: TTS_ENGINE.SAYDI, label: "SaydiVoice (cần khóa API)" },
];

/** Giọng của các engine trực tuyến. Giọng VieNeu lấy trực tiếp từ thư viện (useVoiceLibrary). */
export const ONLINE_VOICE_OPTIONS: Array<{ value: string; label: string; engine: TtsEngine }> = [
  { value: "vi-VN-HoaiMyNeural", label: "Hoài My (nữ)", engine: TTS_ENGINE.EDGE_TTS },
  { value: "vi-VN-NamMinhNeural", label: "Nam Minh (nam)", engine: TTS_ENGINE.EDGE_TTS },
  { value: "en-US-JennyNeural", label: "Jenny (tiếng Anh)", engine: TTS_ENGINE.EDGE_TTS },
  { value: "en-US-GuyNeural", label: "Guy (tiếng Anh)", engine: TTS_ENGINE.EDGE_TTS },
  { value: "vi-adam-cam-xuc", label: "Adam cảm xúc", engine: TTS_ENGINE.SAYDI },
  { value: "vi-adam", label: "Adam", engine: TTS_ENGINE.SAYDI },
];

export const VOICE_GENDER_LABEL = { nam: "Nam", nu: "Nữ", "": "—" } as const;
export const VOICE_REGION_LABEL = { bac: "Bắc", trung: "Trung", nam: "Nam", "": "—" } as const;

export const DEFAULT_VIENEU_TUNING: VieneuTuning = {
  temperature: 0.8,
  top_k: 25,
  top_p: 0.95,
  repetition_penalty: 1.2,
  use_ref_codes: true,
  audio_profile: "raw",
  pause_scale: 1.0,
};

export const VIENEU_AUDIO_PROFILE_OPTIONS: Array<{ value: VieneuAudioProfile; label: string; hint: string }> = [
  { value: "raw", label: "Nguyên bản VieNeu", hint: "Âm thanh thô trực tiếp từ mô hình" },
  { value: "studio", label: "Phòng thu chuẩn (ấm, mượt)", hint: "Cắt ù trầm, giảm vang hộp, nén nhẹ đều tiếng như mic condenser" },
  { value: "warm", label: "Trầm ấm · Kể chuyện", hint: "Tăng độ dày giọng ngực, dịu âm gió, êm tai kiểu podcast" },
  { value: "intimate", label: "Gần micro · Tâm sự", hint: "Âm trầm sát tai (proximity), tự sự nhẹ nhàng" },
  { value: "crisp", label: "Sáng rõ · Tin tức / Hook", hint: "Nổi bật phụ âm, rõ chữ trên loa điện thoại và khi có nhạc nền" },
];

export const VIENEU_TUNING_PRESETS: Array<{ id: string; label: string; hint: string; recommendedRate: number; values: VieneuTuning }> = [
  {
    id: "studio",
    label: "Phòng thu ấm",
    hint: "Sạch, ấm áp, tròn chữ như thu micro thật (khuyên dùng)",
    recommendedRate: 1.02,
    values: { temperature: 0.68, top_k: 22, top_p: 0.91, repetition_penalty: 1.22, use_ref_codes: true, audio_profile: "studio", pause_scale: 0.9 },
  },
  {
    id: "story_warm",
    label: "Kể chuyện trầm ấm",
    hint: "Chậm rãi, tự sự có khoảng thở tự nhiên kiểu radio/podcast",
    recommendedRate: 0.98,
    values: { temperature: 0.72, top_k: 24, top_p: 0.92, repetition_penalty: 1.18, use_ref_codes: true, audio_profile: "warm", pause_scale: 1.1 },
  },
  {
    id: "expressive_deep",
    label: "Truyền cảm sâu",
    hint: "Nhấn nhá, lên xuống giàu cảm xúc cho đoạn chiêm nghiệm/cao trào",
    recommendedRate: 0.98,
    values: { temperature: 0.88, top_k: 32, top_p: 0.95, repetition_penalty: 1.15, use_ref_codes: true, audio_profile: "warm", pause_scale: 1.05 },
  },
  {
    id: "intimate",
    label: "Tâm sự gần mic",
    hint: "Gần gũi, ấm sát tai, nhẹ nhàng cho lời thoại tâm tình",
    recommendedRate: 0.99,
    values: { temperature: 0.78, top_k: 26, top_p: 0.93, repetition_penalty: 1.16, use_ref_codes: true, audio_profile: "intimate", pause_scale: 1.0 },
  },
  {
    id: "vlog_natural",
    label: "Đời thường · Vlog",
    hint: "Tự nhiên, linh hoạt như người thật nói chuyện/review",
    recommendedRate: 1.04,
    values: { temperature: 0.8, top_k: 28, top_p: 0.94, repetition_penalty: 1.18, use_ref_codes: true, audio_profile: "studio", pause_scale: 0.82 },
  },
  {
    id: "hook_punchy",
    label: "Hook ngắn · Bắt tai",
    hint: "Gọn, sáng, dứt khoát cho 3 giây đầu TikTok/Reels",
    recommendedRate: 1.08,
    values: { temperature: 0.74, top_k: 22, top_p: 0.92, repetition_penalty: 1.22, use_ref_codes: true, audio_profile: "crisp", pause_scale: 0.72 },
  },
  {
    id: "news_accurate",
    label: "Chính xác · Rõ từng chữ",
    hint: "Phát âm chuẩn, ổn định, ít sai dấu với tên riêng & số liệu",
    recommendedRate: 1.02,
    values: { temperature: 0.5, top_k: 14, top_p: 0.86, repetition_penalty: 1.26, use_ref_codes: false, audio_profile: "crisp", pause_scale: 0.92 },
  },
  {
    id: "default",
    label: "Nguyên bản",
    hint: "Giữ nguyên tham số và âm thô mặc định của VieNeu",
    recommendedRate: 1.0,
    values: DEFAULT_VIENEU_TUNING,
  },
];

export const VIENEU_EMOTION_TAGS = [
  { tag: "[cười]", label: "Cười nhẹ" },
  { tag: "[thở dài]", label: "Thở dài" },
  { tag: "[hắng giọng]", label: "Hắng giọng" },
] as const;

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

/** Trùng với giá trị mặc định trong core/watermark/schema.ts. */
export const DEFAULT_WATERMARK: WatermarkConfig = { enabled: false, kind: "text", text: "", image: "", x: 0.86, y: 0.09, scale: 1, opacity: 0.6, color: "#FFFFFF" };
