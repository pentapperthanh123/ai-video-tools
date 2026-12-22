import { API_ENDPOINTS } from "../constants/api";
import type {
  AgentPromptEntry,
  AgentProviderInfo,
  CatalogData,
  ContentStage,
  EpisodeFullDetail,
  EpisodeInfo,
  JobRecord,
  OverviewData,
  PaginationMeta,
  ProjectDetail,
  ProjectSummary,
  ReferenceRef,
  VideoCategory,
  VietTtsStatusInfo,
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
  vietTtsUrl?: string;
  refAudio?: string;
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
  getCategoryEpisodes: (id: string, params?: { q?: string; filter?: string; project?: string; page?: number; pageSize?: number }) =>
    request<{ episodes: EpisodeInfo[]; pagination: PaginationMeta }>(
      `${API_ENDPOINTS.CATEGORY_EPISODES(id)}${buildQueryString(params)}`,
    ),

  getProjects: (params?: { q?: string; category?: string; recursive?: boolean; status?: string; videoType?: string; page?: number; pageSize?: number }) =>
    request<{ projects: ProjectSummary[]; pagination?: PaginationMeta }>(`${API_ENDPOINTS.PROJECTS}${buildQueryString(params)}`),
  getProject: (slug: string) => request<{ project: ProjectDetail }>(API_ENDPOINTS.PROJECT_BY_ID(slug)),
  getProjectEpisodes: (slug: string, params?: { q?: string; filter?: string; page?: number; pageSize?: number }) =>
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
  getTtsStatus: (url?: string) =>
    request<VietTtsStatusInfo>(`${API_ENDPOINTS.TTS_STATUS}${buildQueryString({ url })}`),

  getContent: () => request<{ stages: ContentStage[] }>(API_ENDPOINTS.CONTENT),
  getRefs: () => request<{ refs: ReferenceRef[] }>(API_ENDPOINTS.REFS),
  refContactSheetUrl: (channel: string, refId: string) => API_ENDPOINTS.REF_CONTACT_SHEET(channel, refId),

  getJobs: (params?: { q?: string; status?: string; action?: string; project?: string; page?: number; pageSize?: number }) =>
    request<{ jobs: JobRecord[]; summary: Record<string, number>; pagination?: PaginationMeta }>(`${API_ENDPOINTS.JOBS}${buildQueryString(params)}`),
  getJob: (id: string) => request<{ job: JobRecord }>(API_ENDPOINTS.JOB_BY_ID(id)),
  enqueueJob: (body: EnqueueJobPayload) =>
    request<{ job: JobRecord }>(API_ENDPOINTS.JOBS, { method: "POST", body: JSON.stringify(body) }),
  cancelJob: (id: string) => request<{ job: JobRecord }>(API_ENDPOINTS.JOB_CANCEL(id), { method: "POST" }),

  mediaUrl: (slug: string, relPath: string) => API_ENDPOINTS.MEDIA(slug, relPath),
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
