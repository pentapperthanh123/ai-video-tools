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
  PROJECT_WATERMARK_IMAGE: "/api/projects/([a-z0-9_-]+)/watermark-image",
  PROJECT_EPISODES: "/api/projects/([a-z0-9_-]+)/episodes",
  PROJECT_EPISODE_DETAIL: "/api/projects/([a-z0-9_-]+)/episodes/([a-zA-Z0-9_-]+)",
  PROJECT_EPISODE_FILE: "/api/projects/([a-z0-9_-]+)/episodes/([a-zA-Z0-9_-]+)/file",
  PROJECT_EPISODE_EXPORT_COVER: "/api/projects/([a-z0-9_-]+)/episodes/([a-zA-Z0-9_-]+)/export-cover",
  PROJECT_EPISODE_PUBLISH_DRAFT: "/api/projects/([a-z0-9_-]+)/episodes/([a-zA-Z0-9_-]+)/publish-draft",
  PROJECT_EPISODE_PUBLISH_REWRITE: "/api/projects/([a-z0-9_-]+)/episodes/([a-zA-Z0-9_-]+)/publish-rewrite",
  AGENT_STATUS: "/api/agent/status",
  AGENT_PROMPT: "/api/agent/prompt",
  AGENT_CONVERSATION: "/api/agent/conversations/([a-zA-Z0-9_-]+)",
  AGENT_APPLY: "/api/agent/apply",
  LLM_PROVIDERS: "/api/llm/providers",
  LLM_PROVIDER_CHECK: "/api/llm/providers/([a-z0-9-]+)/check",
  VOICE_STATUS: "/api/voice/status",
  VOICE_START: "/api/voice/start",
  VOICE_STOP: "/api/voice/stop",
  VOICE_APPLY: "/api/voice/apply",
  VOICE_SPEECH: "/api/voice/speech",
  VOICE_DIRECT: "/api/voice/direct",
  VOICES: "/api/voice/voices",
  VOICE_BY_ID: "/api/voice/voices/([a-z0-9-]+)",
  VOICE_CLIP: "/api/voice/voices/([a-z0-9-]+)/(demo|reference)",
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

export const PUBLISH_FILTER = Object.freeze({
  ALL: "all",
  UNPUBLISHED_ANY: "unpublished_any",
  TODO_YT: "todo_yt",
  TODO_TT: "todo_tt",
  TODO_FB: "todo_fb",
  UNPINNED: "unpinned",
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
  VIENEU: "vieneu",
  EDGE_TTS: "edge-tts",
  SAYDI: "saydi",
});

export const VIENEU_DEFAULT_URL = "http://127.0.0.1:8310";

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
