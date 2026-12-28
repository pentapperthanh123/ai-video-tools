import { API_ENDPOINTS } from "../constants/api";
import type {
  AgentPromptEntry,
  AgentProviderInfo,
  BgmTrackInfo,
  CatalogData,
  ContentStage,
  EpisodeFullDetail,
  EpisodeInfo,
  ExportCoverResult,
  JobRecord,
  OverviewData,
  PaginationMeta,
  ProjectDetail,
  ProjectSummary,
  PublishDraftResult,
  ReferenceRef,
  VideoCategory,
  LlmKeyCheck,
  LlmProviderInput,
  LlmProvidersData,
  VoiceDirection,
  VoiceInfo,
  VoiceLibraryData,
  VoiceServerStatus,
} from "../types/studio";

export type EnqueueJobPayload = {
  action: string;
  project?: string;
  ep?: string;
  stillId?: string;
  profile?: string;
  concurrency?: number;
  engine?: string;
  voice?: string;
  tempo?: number;
  props?: unknown;
  refArgs?: {
    channel: string;
    refId: string;
    name?: string;
    scope?: string;
    mode?: "new-channel" | "new-episode";
    id?: string;
    blueprint?: string;
    dryRun?: boolean;
  };
};

export const buildQueryString = (params?: Record<string, string | number | boolean | undefined | null>): string => {
  if (!params) return "";
  const sp = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v === undefined || v === null || v === "" || v === "all") continue;
    sp.set(k, String(v));
  }
  const qs = sp.toString();
  return qs ? `?${qs}` : "";
};

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error((data as { error?: string }).error || `HTTP ${res.status}`);
  }
  return data as T;
}

async function requestAudio(url: string, init?: RequestInit): Promise<Blob> {
  const res = await fetch(url, init);
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error((data as { error?: string }).error || `HTTP ${res.status}`);
  }
  return res.blob();
}

export const api = {
  getOverview: () => request<OverviewData>(API_ENDPOINTS.OVERVIEW),
  getCatalog: () => request<CatalogData>(API_ENDPOINTS.CATALOG),
  getCategories: (params?: { q?: string; profile?: string; theme?: string; level?: string; page?: number; pageSize?: number }) =>
    request<{ categories: VideoCategory[]; allCategories?: VideoCategory[]; pagination?: PaginationMeta }>(
      `${API_ENDPOINTS.CATEGORIES}${buildQueryString(params)}`,
    ),
  createCategory: (body: Omit<VideoCategory, "projectCount">) =>
    request<{ category: VideoCategory }>(API_ENDPOINTS.CATEGORIES, { method: "POST", body: JSON.stringify(body) }),
  updateCategory: (id: string, body: Partial<VideoCategory>) =>
    request<{ category: VideoCategory }>(API_ENDPOINTS.CATEGORY_BY_ID(id), { method: "PUT", body: JSON.stringify(body) }),
  deleteCategory: (id: string) =>
    request<{ deleted: string }>(API_ENDPOINTS.CATEGORY_BY_ID(id), { method: "DELETE" }),
  applyCategoryDefaults: (id: string) =>
    request<{ appliedTo: string[] }>(API_ENDPOINTS.CATEGORY_APPLY_DEFAULTS(id), { method: "POST" }),
  getCategoryEpisodes: (id: string, params?: { q?: string; filter?: string; publishFilter?: string; project?: string; page?: number; pageSize?: number }) =>
    request<{ episodes: EpisodeInfo[]; pagination: PaginationMeta }>(
      `${API_ENDPOINTS.CATEGORY_EPISODES(id)}${buildQueryString(params)}`,
    ),

  getProjects: (params?: { q?: string; category?: string; recursive?: boolean; status?: string; videoType?: string; page?: number; pageSize?: number }) =>
    request<{ projects: ProjectSummary[]; pagination?: PaginationMeta }>(`${API_ENDPOINTS.PROJECTS}${buildQueryString(params)}`),
  getProject: (slug: string) => request<{ project: ProjectDetail }>(API_ENDPOINTS.PROJECT_BY_ID(slug)),
  getProjectEpisodes: (slug: string, params?: { q?: string; filter?: string; publishFilter?: string; page?: number; pageSize?: number }) =>
    request<{ episodes: EpisodeInfo[]; pagination: PaginationMeta }>(
      `${API_ENDPOINTS.PROJECT_EPISODES(slug)}${buildQueryString(params)}`,
    ),
  getEpisodeDetail: (slug: string, ep: string) =>
    request<EpisodeFullDetail>(API_ENDPOINTS.PROJECT_EPISODE_DETAIL(slug, ep)),
  patchEpisodeConfig: (slug: string, ep: string, body: Record<string, unknown>) =>
    request<EpisodeFullDetail>(API_ENDPOINTS.PROJECT_EPISODE_DETAIL(slug, ep), { method: "PATCH", body: JSON.stringify(body) }),
  saveEpisodeFile: (slug: string, ep: string, fileType: string, content: string) =>
    request<EpisodeFullDetail>(API_ENDPOINTS.PROJECT_EPISODE_FILE(slug, ep), {
      method: "PUT",
      body: JSON.stringify({ fileType, content }),
    }),
  exportEpisodeCover: (slug: string, ep: string, body: { timestampSec: number; videoRelPath?: string | null }) =>
    request<ExportCoverResult>(API_ENDPOINTS.PROJECT_EPISODE_EXPORT_COVER(slug, ep), {
      method: "POST",
      body: JSON.stringify(body),
    }),
  generatePublishDraft: (slug: string, ep: string) =>
    request<PublishDraftResult>(API_ENDPOINTS.PROJECT_EPISODE_PUBLISH_DRAFT(slug, ep), {
      method: "POST",
    }),
  rewritePublishDraft: (slug: string, ep: string, body: { title: string; description: string; pinned_comment: string; model?: string }) =>
    request<{ title: string; description: string; pinned_comment: string; model: string }>(
      API_ENDPOINTS.PROJECT_EPISODE_PUBLISH_REWRITE(slug, ep),
      {
        method: "POST",
        body: JSON.stringify(body),
      },
    ),
  uploadWatermarkImage: (slug: string, file: File) =>
    request<{ image: string }>(API_ENDPOINTS.PROJECT_WATERMARK_IMAGE(slug), { method: "POST", headers: { "Content-Type": file.type || "application/octet-stream" }, body: file }),
  patchProject: (slug: string, body: Record<string, unknown>) =>
    request<{ project: ProjectDetail }>(API_ENDPOINTS.PROJECT_BY_ID(slug), { method: "PATCH", body: JSON.stringify(body) }),

  getAgentStatus: () => request<{ providers: AgentProviderInfo[] }>(API_ENDPOINTS.AGENT_STATUS),
  sendEpisodeAgentPrompt: (body: { projectSlug: string; epId: string; prompt: string; provider: string; model?: string }) =>
    request<{ entry: AgentPromptEntry }>(API_ENDPOINTS.AGENT_PROMPT, { method: "POST", body: JSON.stringify(body) }),
  getAgentConversation: (id: string, projectSlug: string, epId: string) =>
    request<{
      conversation: {
        id: string;
        runState: string | null;
        summary: string;
        reply?: string;
        progress?: import("../types/studio").AgentProgressInfo | null;
        updateTime: string | null;
      };
    }>(`${API_ENDPOINTS.AGENT_CONVERSATION(id)}${buildQueryString({ projectSlug, epId })}`),
  applyAgentPatch: (body: { projectSlug: string; epId: string; patch: Record<string, unknown> }) =>
    request<EpisodeFullDetail>(API_ENDPOINTS.AGENT_APPLY, { method: "POST", body: JSON.stringify(body) }),

  getVoiceStatus: () => request<VoiceServerStatus>(API_ENDPOINTS.VOICE_STATUS),
  startVoiceServer: () => request<VoiceServerStatus>(API_ENDPOINTS.VOICE_START, { method: "POST" }),
  stopVoiceServer: () => request<{ stopping: boolean }>(API_ENDPOINTS.VOICE_STOP, { method: "POST" }),
  getVoices: () => request<VoiceLibraryData>(API_ENDPOINTS.VOICES),
  voiceClip: (id: string, kind: "demo" | "reference") => requestAudio(API_ENDPOINTS.VOICE_CLIP(id, kind)),
  speak: (body: {
    text: string;
    voice: string;
    seed?: number;
    temperature?: number;
    top_k?: number;
    top_p?: number;
    repetition_penalty?: number;
    use_ref_codes?: boolean;
    audio_profile?: string;
    pause_scale?: number;
  }) => requestAudio(API_ENDPOINTS.VOICE_SPEECH, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }),
  directVoice: (body: { project?: string; ep?: string; lines: Array<{ scene?: string; text: string }> }) =>
    request<VoiceDirection>(API_ENDPOINTS.VOICE_DIRECT, { method: "POST", body: JSON.stringify(body) }),
  getLlmProviders: () => request<LlmProvidersData>(API_ENDPOINTS.LLM_PROVIDERS),
  saveLlmProviders: (providers: LlmProviderInput[]) => request<LlmProvidersData>(API_ENDPOINTS.LLM_PROVIDERS, { method: "PUT", body: JSON.stringify({ providers }) }),
  checkLlmProvider: (id: string) => request<{ results: LlmKeyCheck[] }>(API_ENDPOINTS.LLM_PROVIDER_CHECK(id), { method: "POST" }),
  cloneVoice: async (form: FormData): Promise<VoiceInfo> => {
    const res = await fetch(API_ENDPOINTS.VOICES, { method: "POST", body: form }); // trình duyệt tự đặt boundary
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error((data as { error?: string }).error || `HTTP ${res.status}`);
    return data as VoiceInfo;
  },
  updateVoice: (id: string, body: Partial<Pick<VoiceInfo, "name" | "gender" | "region" | "style">>) =>
    request<VoiceInfo>(API_ENDPOINTS.VOICE_BY_ID(id), { method: "PATCH", body: JSON.stringify(body) }),
  deleteVoice: (id: string) => request<{ deleted: string }>(API_ENDPOINTS.VOICE_BY_ID(id), { method: "DELETE" }),
  applyVoice: (body: { voice: string; project: string; ep?: string; vo?: Record<string, unknown> }) =>
    request<{ target: "project" | "episode"; project: string; ep?: string; voice: string }>(API_ENDPOINTS.VOICE_APPLY, { method: "POST", body: JSON.stringify(body) }),

  getContent: () => request<{ stages: ContentStage[] }>(API_ENDPOINTS.CONTENT),
  getRefs: () => request<{ refs: ReferenceRef[] }>(API_ENDPOINTS.REFS),
  refContactSheetUrl: (channel: string, refId: string) => API_ENDPOINTS.REF_CONTACT_SHEET(channel, refId),

  getJobs: (params?: { q?: string; status?: string; action?: string; project?: string; page?: number; pageSize?: number }) =>
    request<{ jobs: JobRecord[]; summary: Record<string, number>; pagination?: PaginationMeta }>(`${API_ENDPOINTS.JOBS}${buildQueryString(params)}`),
  getJob: (id: string) => request<{ job: JobRecord }>(API_ENDPOINTS.JOB_BY_ID(id)),
  enqueueJob: (body: EnqueueJobPayload) =>
    request<{ job: JobRecord }>(API_ENDPOINTS.JOBS, { method: "POST", body: JSON.stringify(body) }),
  cancelJob: (id: string) => request<{ job: JobRecord }>(API_ENDPOINTS.JOB_CANCEL(id), { method: "POST" }),

  mediaUrl: (slug: string, relPath: string, download = false) =>
    `${API_ENDPOINTS.MEDIA(slug, relPath)}${download ? "?download=1" : ""}`,

  getProjectBgmTracks: (slug: string) =>
    request<{ tracks: BgmTrackInfo[] }>(API_ENDPOINTS.PROJECT_BGM(slug)),
  uploadProjectBgm: async (slug: string, file: File): Promise<BgmTrackInfo> => {
    const res = await fetch(API_ENDPOINTS.PROJECT_BGM_UPLOAD(slug, file.name), {
      method: "POST",
      headers: { "Content-Type": file.type || "application/octet-stream" },
      body: file,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error((data as { error?: string }).error || `HTTP ${res.status}`);
    return (data as { track: BgmTrackInfo }).track;
  },
  bgmFileUrl: (slug: string, relPath: string) => API_ENDPOINTS.PROJECT_BGM_FILE(slug, relPath),
};

export const formatBytes = (bytes: number): string => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

export const formatTime = (iso: string | null): string => {
  if (!iso) return "—";
  try {
    return new Date(iso).toLocaleString("vi-VN", { hour12: false });
  } catch {
    return iso;
  }
};
