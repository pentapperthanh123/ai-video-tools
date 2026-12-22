export const API_ENDPOINTS = {
  OVERVIEW: "/api/overview",
  CATALOG: "/api/catalog",
  CATEGORIES: "/api/categories",
  CATEGORY_BY_ID: (id: string) => `/api/categories/${encodeURIComponent(id)}`,
  CATEGORY_EPISODES: (id: string) => `/api/categories/${encodeURIComponent(id)}/episodes`,
  CATEGORY_APPLY_DEFAULTS: (id: string) => `/api/categories/${encodeURIComponent(id)}/apply-defaults`,
  PROJECTS: "/api/projects",
  PROJECT_BY_ID: (slug: string) => `/api/projects/${encodeURIComponent(slug)}`,
  PROJECT_EPISODES: (slug: string) => `/api/projects/${encodeURIComponent(slug)}/episodes`,
  PROJECT_EPISODE_DETAIL: (slug: string, ep: string) => `/api/projects/${encodeURIComponent(slug)}/episodes/${encodeURIComponent(ep)}`,
  PROJECT_EPISODE_FILE: (slug: string, ep: string) => `/api/projects/${encodeURIComponent(slug)}/episodes/${encodeURIComponent(ep)}/file`,
  AGENT_STATUS: "/api/agent/status",
  AGENT_PROMPT: "/api/agent/prompt",
  AGENT_CONVERSATION: (id: string) => `/api/agent/conversations/${encodeURIComponent(id)}`,
  AGENT_APPLY: "/api/agent/apply",
  TTS_STATUS: "/api/tts/status",
  CONTENT: "/api/content",
  REFS: "/api/refs",
  REF_CONTACT_SHEET: (channel: string, refId: string) => `/api/refs/${encodeURIComponent(channel)}/${encodeURIComponent(refId)}/contact-sheet`,
  JOBS: "/api/jobs",
  JOB_BY_ID: (id: string) => `/api/jobs/${encodeURIComponent(id)}`,
  JOB_CANCEL: (id: string) => `/api/jobs/${encodeURIComponent(id)}/cancel`,
  MEDIA: (slug: string, relPath: string) => `/api/media/${encodeURIComponent(slug)}/${relPath.split("/").map(encodeURIComponent).join("/")}`,
} as const;

export const POLL_INTERVALS = {
  OVERVIEW_MS: 3500,
  JOB_DETAIL_MS: 2000,
  TOAST_MS: 3400,
  SEARCH_DEBOUNCE_MS: 220,
} as const;

export const PAGE_SIZE_OPTIONS = {
  CATEGORIES: [10, 20, 50],
  PROJECTS: [10, 12, 24, 48],
  EPISODES: [8, 12, 24, 50],
  JOBS: [15, 30, 50],
} as const;
