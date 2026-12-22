/**
 * Centralized backend constants & enums for the Studio Admin Portal server.
 */

export const HTTP_METHOD = Object.freeze({
  GET: "GET",
  HEAD: "HEAD",
  POST: "POST",
  PUT: "PUT",
  PATCH: "PATCH",
  DELETE: "DELETE",
});

export const HTTP_STATUS = Object.freeze({
  OK: 200,
  CREATED: 201,
  ACCEPTED: 202,
  PARTIAL_CONTENT: 206,
  BAD_REQUEST: 400,
  NOT_FOUND: 404,
  CONFLICT: 409,
  RANGE_NOT_SATISFIABLE: 416,
  INTERNAL_ERROR: 500,
  SERVICE_UNAVAILABLE: 503,
});

export const API_ROUTES = Object.freeze({
  PREFIX: "/api/",
  OVERVIEW: "/api/overview",
  CATALOG: "/api/catalog",
  CATEGORIES: "/api/categories",
  CATEGORY_BY_ID: "/api/categories/([a-z0-9_-]+)",
  CATEGORY_EPISODES: "/api/categories/([a-z0-9_-]+)/episodes",
  CATEGORY_APPLY_DEFAULTS: "/api/categories/([a-z0-9_-]+)/apply-defaults",
  PROJECTS: "/api/projects",
  PROJECT_BY_ID: "/api/projects/([a-z0-9_-]+)",
  PROJECT_EPISODES: "/api/projects/([a-z0-9_-]+)/episodes",
  PROJECT_EPISODE_DETAIL: "/api/projects/([a-z0-9_-]+)/episodes/([a-zA-Z0-9_-]+)",
  PROJECT_EPISODE_FILE: "/api/projects/([a-z0-9_-]+)/episodes/([a-zA-Z0-9_-]+)/file",
  AGENT_STATUS: "/api/agent/status",
  AGENT_PROMPT: "/api/agent/prompt",
  AGENT_CONVERSATION: "/api/agent/conversations/([a-zA-Z0-9_-]+)",
  AGENT_APPLY: "/api/agent/apply",
  TTS_STATUS: "/api/tts/status",
  CONTENT: "/api/content",
  JOBS: "/api/jobs",
  JOB_ACTIONS: "/api/jobs/actions",
  JOB_BY_ID: "/api/jobs/([a-zA-Z0-9_-]+)",
  JOB_CANCEL: "/api/jobs/([a-zA-Z0-9_-]+)/cancel",
  MEDIA: "/api/media/([a-z0-9_-]+)/(.+)",
});

export const JOB_STATUS = Object.freeze({
  QUEUED: "queued",
  RUNNING: "running",
  SUCCEEDED: "succeeded",
  FAILED: "failed",
  CANCELLED: "cancelled",
});

export const PROJECT_STATUS = Object.freeze({
  ACTIVE: "active",
  DRAFT: "draft",
  ARCHIVED: "archived",
  TEMPLATE: "template",
});

export const EPISODE_FILTER = Object.freeze({
  ALL: "all",
  READY: "ready",
  STUB: "stub",
  HAS_MP4: "has_mp4",
  HAS_PREVIEW: "has_preview",
});

export const CATEGORY_LEVEL = Object.freeze({
  ALL: "all",
  ROOT: "root",
  CHILD: "child",
});

export const AGENT_PROVIDER = Object.freeze({
  ANTIGRAVITY: "antigravity",
  OLLAMA: "ollama",
});

export const EPISODE_FILE_TYPE = Object.freeze({
  INDEX: "index",
  CAPTIONS: "captions",
  SRT: "srt",
  CUE_SHEET: "cue_sheet",
  VO: "vo",
});

export const TTS_ENGINE = Object.freeze({
  VIET_TTS: "viet-tts",
  EDGE_TTS: "edge-tts",
  SAYDI: "saydi",
});

export const VIET_TTS_DEFAULT_URL = "http://127.0.0.1:8298";

export const VIET_TTS_VOICE_IDS = new Set([
  "nsnd-le-chuc",
  "cdteam",
  "diep-chi",
  "quynh",
  "nu-nhe-nhang",
]);

export const OLLAMA_DEFAULT_URL = "http://127.0.0.1:11434";

export const PAGINATION_DEFAULTS = Object.freeze({
  CATEGORIES_PAGE_SIZE: 50,
  PROJECTS_PAGE_SIZE: 12,
  EPISODES_PAGE_SIZE: 12,
  JOBS_PAGE_SIZE: 15,
  MAX_PAGE_SIZE: 100,
});

export const ALLOWED_MEDIA_PREFIXES = Object.freeze(["episodes/", "dist_final/", "assets/public/", "audit/"]);

export const ALLOWED_MEDIA_EXTS = new Set([".mp4", ".mov", ".webm", ".png", ".jpg", ".jpeg", ".webp", ".mp3", ".wav", ".srt"]);

export const MIME_TYPES = Object.freeze({
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".mjs": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".mp4": "video/mp4",
  ".mov": "video/quicktime",
  ".webm": "video/webm",
  ".mp3": "audio/mpeg",
  ".wav": "audio/wav",
  ".srt": "text/plain; charset=utf-8",
  ".woff2": "font/woff2",
});
