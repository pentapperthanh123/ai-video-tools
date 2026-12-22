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

export type EpisodeInfo = {
  id: string;
  short: string;
  title: string;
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
  | "jobs"
  | "content";

export type EpisodeSceneTiming = { id: string; start: number; end: number };
export type EpisodeBeat = { key: string; scene?: string; phrase?: string; what?: string; t: number; frame?: number };

export type EpisodeOverrideConfig = {
  qa_profile: string;
  cue_sheet: string;
  note: string;
  tts_voice: string;
  show_subtitles: boolean;
  audio_enabled: boolean;
  subtitle: SubtitlePresetConfig | null;
};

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

export type EpisodeVoScene = {
  id: string;
  text: string;
};

export type EpisodeVoConfig = {
  ep: string;
  engine: "viet-tts" | "edge-tts" | "saydi" | string;
  voice: string;
  tempo: number;
  gap_sec: number;
  lead_in_sec: number;
  tail_sec: number;
  ref_audio: string;
  viet_tts_url: string;
  scenes: EpisodeVoScene[];
};

export type VietTtsStatusInfo = {
  online: boolean;
  url: string;
  models: string[];
  error: string | null;
};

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
  };
  episode: EpisodeInfo;
  audioRelPath: string | null;
  override: EpisodeOverrideConfig;
  vo: EpisodeVoConfig;
  voExists: boolean;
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
