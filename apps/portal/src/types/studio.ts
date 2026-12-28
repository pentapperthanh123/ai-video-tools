export type SubtitlePresetConfig = {
  effect?: "pill_classic" | "capcut_karaoke" | "capcut_pop_word" | "capcut_box_word" | "capcut_bounce" | "capcut_glow_outline" | "capcut_typewriter";
  boxMode?: "auto" | "pill" | "none";
  fontSizeScale?: number;
  bottomRatio?: number;
  maxWordsPerLine?: number;
  combineTokensMs?: number;
  uppercase?: boolean;
  fontWeight?: number;
  textColor?: string;
  highlightColor?: string;
  boxColor?: string;
  strokeColor?: string;
  strokeWidthScale?: number;
  shadowColor?: string;
};

export type VideoCategory = {
  id: string;
  parent_id?: string | null;
  label: string;
  description: string;
  color: string;
  icon: string;
  default_profile: string;
  default_theme: string;
  default_packs: string[];
  default_tts_voice?: string | null;
  default_subtitle?: SubtitlePresetConfig | null;
  order: number;
  blueprintPath?: string | null;
  depth?: number;
  childrenIds?: string[];
  directProjectCount?: number;
  projectCount?: number;
};

export type MediaFile = {
  name: string;
  relPath: string;
  scope: "episode" | "dist_final";
  sizeBytes: number;
  modifiedAt: string;
};

export type PublishPlatformKey = "yt" | "tt" | "fb";
export type PublishStatus = "todo" | "scheduled" | "published";

export type PublishPlatformState = {
  status: PublishStatus;
  scheduled_at: string;
  url: string;
  pinned_done: boolean;
};

export type PublishKitConfig = {
  title: string;
  description: string;
  pinned_comment: string;
  append_hashtags_on_copy: boolean;
  platforms: Record<PublishPlatformKey, PublishPlatformState>;
};

export type ExportCoverResult = {
  fallbackCanvas: boolean;
  reason?: string;
  fileName?: string;
  savedRelPath?: string;
  mediaRelPath?: string;
  width?: number | null;
  height?: number | null;
  sizeBytes?: number;
  timestampSec?: number;
};

export type PublishDraftResult = {
  title: string;
  description: string;
  pinned_comment: string;
  usedSources: string[];
  channelTitle?: string;
};

export type EpisodeInfo = {
  id: string;
  short: string;
  title: string;
  description?: string;
  compName: string;
  isStub: boolean;
  durationSec: number | null;
  hasDataDir: boolean;
  hasSrcDir: boolean;
  scenesCount: number;
  thumbnailRelPath: string | null;
  coverRelPath: string | null;
  previewImages: string[];
  scenePreviews: string[];
  cueSheetFile: string;
  hasCueSheet: boolean;
  hasMasterMp3: boolean;
  hasSrt: boolean;
  qaProfile: string;
  overrideNote: string | null;
  hashtags?: string[];
  publishKit?: PublishKitConfig;
  videos: MediaFile[];
  readinessPct: number;
  projectSlug?: string;
  projectTitle?: string;
};

export type ChannelPartMode = "link" | "extend" | "fork";

/** From projects/<slug>/channel.manifest.json + channel/resolved.json (scripts/channel_ctl.py). */
export type ChannelInfo = {
  channelId: string;
  status: string;
  blueprint: string | null;
  category: string | null;
  contentRoot: string | null;
  clonedFrom: string | null;
  archivedFrom: string | null;
  root: string;
  modes: Record<string, ChannelPartMode>;
  sources: Record<string, string | null>;
  knowledge: Array<{ id: string; access: "ro" | "rw"; mode: string; path: string }>;
  skills: string[];
  hasLock: boolean;
  hasResolved: boolean;
};

export type ProjectStatus = "active" | "draft" | "archived" | "template";

export type ProjectSummary = {
  id: string;
  slug: string;
  title: string;
  seriesTitle: string | null;
  channelTitle: string | null;
  language: string;
  category: string | null;
  videoType: string | null;
  status: ProjectStatus;
  tags: string[];
  theme: string;
  packs: string[];
  defaultProfile: string;
  profiles: string[];
  introSec: number;
  outroSec: number;
  ttsVoice: string | null;
  subtitle: Record<string, unknown> | null;
  watermark: WatermarkOverride | null;
  channel?: ChannelInfo | null;
  stats: {
    totalEpisodes: number;
    renderedEpisodes: number;
    distVideos: number;
    readyAudioEpisodes: number;
    readySubsEpisodes: number;
    auditProblems: number | null;
  };
};

export type ProjectDetail = ProjectSummary & {
  episodes: EpisodeInfo[];
  distVideos: MediaFile[];
  config: Record<string, unknown>;
  studioAudit: { problems?: string[]; episodes?: unknown[] } | null;
};

export type PackComponent = { name: string; layer: string; description: string };
export type PackInfo = {
  id: string;
  version: string;
  status: string;
  description: string;
  hasReadme: boolean;
  hasDemo?: boolean;
  components: PackComponent[];
};

export type ThemeInfo = {
  id: string;
  file: string;
  label: string;
  swatches: Array<{ token: string; value: string }>;
};

export type ProfileInfo = {
  id: string;
  label: string;
  container: string;
  aspect_ratio: [number, number];
  min_resolution: [number, number];
  target_fps: number[];
  duration_sec: { min: number; max: number };
  audio: { integrated_lufs_target: number; lufs_tolerance: number; max_true_peak_dbtp: number };
  safe_zones_ratio: Record<string, [number, number, number, number] | string>;
};

export type CatalogData = {
  categories: VideoCategory[];
  packs: PackInfo[];
  themes: ThemeInfo[];
  profiles: ProfileInfo[];
  profileAliases: Record<string, string>;
};

export type JobStatus = "queued" | "running" | "succeeded" | "failed" | "cancelled";

export type JobRecord = {
  id: string;
  action: string;
  label: string;
  project: string | null;
  ep: string | null;
  profile: string | null;
  concurrency: number | null;
  status: JobStatus;
  createdAt: string;
  startedAt: string | null;
  finishedAt: string | null;
  durationSec: number | null;
  exitCode: number | null;
  error: string | null;
  logCount?: number;
  lastLog?: string | null;
  logs?: string[];
};

export type StudioSession = {
  slug: string;
  port: number;
  pid: number | null;
  url: string;
  startedAt: string;
  reused?: boolean;
};

export type ReferenceRef = {
  channel: string;
  refId: string;
  dir: string;
  status: "template" | "complete";
  hookType: string | null;
  beatCount: number;
  durationMs: number | null;
  aspectRatio: string | null;
  fps: number | null;
  shotCount: number;
  cutsPerMin: number | null;
  pacingTrend: string | null;
  integratedLufs: number | null;
  truePeakDbtp: number | null;
  analyzer: Record<string, unknown>;
  hasContactSheet: boolean;
  modifiedAt: string;
};

export type ContentStage = {
  key: string;
  label: string;
  items: Array<{
    name: string;
    isDirectory: boolean;
    files: string[];
    modifiedAt: string;
    channel?: string | null;
    targetProject?: string | null;
  }>;
};

export type OverviewData = {
  studio: {
    studio_name?: string;
    default_project?: string;
    default_fps?: number;
    default_concurrency?: number;
    render_engine?: string;
  };
  totals: {
    categories: number;
    projects: number;
    episodes: number;
    renderedEpisodes: number;
    distVideos: number;
    activePacks: number;
    totalPacks: number;
    contentItems: number;
  };
  jobsSummary: Record<JobStatus, number>;
  recentJobs: JobRecord[];
  categories: VideoCategory[];
  projects: ProjectSummary[];
};

export type PaginationMeta = {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
  hasPrev: boolean;
  hasNext: boolean;
};

export type RouteKey =
  | "dashboard"
  | "categories"
  | "category-detail"
  | "projects"
  | "project-detail"
  | "episode-detail"
  | "video-types"
  | "voices"
  | "jobs"
  | "content";

export type EpisodeSceneTiming = { id: string; start: number; end: number };
export type EpisodeBeat = { key: string; scene?: string; phrase?: string; what?: string; t: number; frame?: number };

export type BgmMode = "series" | "library" | "custom" | "off";

export type BgmTrackInfo = {
  id: string;
  name: string;
  relPath: string;
  source: "library" | "custom";
  sizeBytes: number;
  durationSec?: number | null;
  license?: string | null;
  note?: string | null;
  modifiedAt?: string;
};

export type BgmOverrideConfig = {
  mode: BgmMode;
  enabled?: boolean;
  file?: string;
  track?: string;
  gain_db?: number;
  fade_in?: number;
  fade_out?: number;
  start_sec?: number;
};

export type EpisodeOverrideConfig = {
  qa_profile: string;
  cue_sheet: string;
  note: string;
  description: string;
  hashtags?: string[];
  tts_voice: string;
  show_subtitles: boolean;
  audio_enabled: boolean;
  subtitle: SubtitlePresetConfig | null;
  watermark: WatermarkOverride | null;
  bgm?: BgmOverrideConfig | null;
  publish_kit: PublishKitConfig;
};

/** Cùng hình dạng với core/contracts/watermark.ts. x, y là tâm, tính theo tỉ lệ khung hình. */
export type WatermarkConfig = {
  enabled: boolean;
  kind: "text" | "image";
  text: string;
  image: string;
  x: number;
  y: number;
  scale: number;
  opacity: number;
  color: string;
};
export type WatermarkOverride = Partial<WatermarkConfig>;

export type EpisodeFileInfo = {
  path: string;
  exists: boolean;
  content: string;
};

export type AgentProviderInfo = {
  id: "antigravity" | "ollama";
  label: string;
  available: boolean;
  description: string;
  models: Array<{ id: string; label: string }>;
};

export type AgentProgressStep = {
  stepIndex: number;
  kind: "read" | "edit" | "cmd" | "focus" | "plan" | "reply" | "other";
  label: string;
  detail?: string;
  time?: string;
};

export type AgentProgressInfo = {
  totalSteps: number;
  currentFocus: string;
  editedFiles: string[];
  planSteps: Array<{ title: string; status: string }>;
  steps: AgentProgressStep[];
};

export type AgentPromptEntry = {
  id: string;
  projectSlug: string;
  epId: string;
  short: string;
  provider: string;
  model: string | null;
  prompt: string;
  contextText: string;
  createdAt: string;
  status: "running" | "completed" | "failed";
  reply: string;
  proposedPatch: Record<string, unknown> | null;
  conversationId: string | null;
  runState: string | null;
  progress?: AgentProgressInfo | null;
  error: string | null;
};

/** Kiểu đọc agent (hoặc bạn) chọn cho một câu; xem constants/voiceStyles.json. */
export type VoiceDelivery = { style: string; energy: number; why?: string };

/** Một câu trong lời đọc. Thông số để trống thì theo thông số chung của tập; null = bỏ. */
export type EpisodeVoLine = {
  text: string;
  delivery?: VoiceDelivery | null;
  temperature?: number | null;
  top_k?: number | null;
  top_p?: number | null;
  repetition_penalty?: number | null;
  pause_scale?: number | null;
  speed?: number | null;
  /** Lượt đọc đã chọn cho riêng câu này, cộng vào seed của cảnh (chỉ VieNeu). */
  take?: number | null;
  rate?: number | null;
  pitch?: number | null;
  volume?: number | null;
};

export type VoiceDirection = { lines: VoiceDelivery[]; by: { id: string; name: string; model: string }; skipped: string[] };

export type LlmProvider = {
  id: string;
  name: string;
  type: string;
  base_url: string;
  model: string;
  enabled: boolean;
  priority: number;
  usable: boolean;
  keys: Array<{ masked: string; coolingSec: number }>;
};
export type LlmProvidersData = {
  types: Array<{ type: string; label: string; needsKey: boolean; preset: { base_url: string; model: string } }>;
  providers: LlmProvider[];
};
/** `keep`: vị trí các key cũ giữ lại; `add`: key mới. */
export type LlmProviderInput = Omit<LlmProvider, "usable" | "keys"> & { keep: number[]; add: string[] };
export type LlmKeyCheck = { masked: string; ok: boolean; message: string };

export type EpisodeVoScene = {
  id: string;
  text: string;
  /** Cách đọc riêng của cảnh (chỉ VieNeu); null = bỏ, dùng seed chung. */
  seed?: number | null;
  /** Cảnh có phụ đề/cách đọc tách riêng: lời chỉ sửa được trong vo.json. */
  locked?: boolean;
  chapter?: string;
  /** Các câu của cảnh, mỗi câu một ngữ điệu. */
  lines?: EpisodeVoLine[];
};

export type VieneuAudioProfile = "raw" | "studio" | "warm" | "intimate" | "crisp";

export type VieneuTuning = {
  temperature: number;
  top_k: number;
  top_p: number;
  repetition_penalty: number;
  use_ref_codes: boolean;
  audio_profile: VieneuAudioProfile;
  pause_scale: number;
};

export type EpisodeVoConfig = {
  ep: string;
  engine: "vieneu" | "edge-tts" | "saydi" | string;
  voice: string;
  seed: number;
  tempo: number;
  gap_sec: number;
  lead_in_sec: number;
  tail_sec: number;
  temperature?: number;
  top_k?: number;
  top_p?: number;
  repetition_penalty?: number;
  use_ref_codes?: boolean;
  audio_profile?: VieneuAudioProfile;
  pause_scale?: number;
  scenes: EpisodeVoScene[];
};

export type VoiceServerStatus = {
  url: string;
  installed: boolean;
  online: boolean;
  state: "off" | "starting" | "loading" | "ready" | "error" | "conflict";
  engine: string | null;
  precision: string | null;
  voices: number;
  error: string | null;
};

export type VoiceUsage = { project: string; ep: string | null; label: string };

export type VoiceInfo = {
  id: string;
  name: string;
  kind: "preset" | "clone";
  description: string;
  gender: "nam" | "nu" | "";
  region: "bac" | "trung" | "nam" | "";
  style: string;
  featured: number | null;
  createdAt: string | null;
  usedBy: VoiceUsage[];
  /** Chỉ có ở giọng clone. */
  similarity?: number;
  quality?: { durationSec: number; voicedSec: number; snrDb: number; warnings: string[] };
  consent?: { type: "self" | "granted"; note: string; at: string };
};

export type VoiceLibraryData = { live: boolean; defaultVoice: string | null; demoText: string | null; voices: VoiceInfo[] };

export type EpisodeFullDetail = {
  project: {
    slug: string;
    title: string;
    category: string | null;
    theme: string;
    defaultProfile: string;
    profiles: string[];
    ttsVoice: string | null;
    subtitle: SubtitlePresetConfig | null;
    watermark: WatermarkOverride | null;
    outroSec?: number;
  };
  episode: EpisodeInfo;
  audioRelPath: string | null;
  outroStartSec?: number | null;
  override: EpisodeOverrideConfig;
  vo: EpisodeVoConfig;
  voExists: boolean;
  /** Script sinh giọng riêng của tập (tools/build_vo.py) nếu có. */
  voTool: string | null;
  scenes: EpisodeSceneTiming[];
  beats: EpisodeBeat[];
  captions: { phrases?: string[] } | null;
  files: {
    index: EpisodeFileInfo;
    captions: EpisodeFileInfo;
    srt: EpisodeFileInfo;
    cue_sheet: EpisodeFileInfo;
    vo: EpisodeFileInfo;
  };
  agentHistory: AgentPromptEntry[];
};
