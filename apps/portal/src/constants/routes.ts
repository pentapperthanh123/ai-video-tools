import type { RouteKey } from "../types/studio";

export const ROUTES = {
  DASHBOARD: "dashboard",
  CATEGORIES: "categories",
  CATEGORY_DETAIL: "category-detail",
  PROJECTS: "projects",
  PROJECT_DETAIL: "project-detail",
  EPISODE_DETAIL: "episode-detail",
  VIDEO_TYPES: "video-types",
  VOICES: "voices",
  JOBS: "jobs",
  CONTENT: "content",
} as const satisfies Record<string, RouteKey>;

export const ROUTE_PATHS = {
  DASHBOARD: "/",
  CATEGORIES: "/categories",
  PROJECTS: "/projects",
  VIDEO_TYPES: "/video-types",
  VOICES: "/voices",
  JOBS: "/jobs",
  CONTENT: "/content",
} as const;

export const STORAGE_KEYS = {
  VOICE_AUTO_DIRECT: "portal_voice_auto_direct",
  COLLAPSED_SECTIONS: "portal_collapsed_sections",
} as const;

export const ROUTE_META: Record<RouteKey, { title: string; subtitle: string }> = {
  dashboard: { title: "Tổng quan Studio", subtitle: "Quản trị danh mục, dự án, render engine và chất lượng" },
  categories: { title: "Danh mục video", subtitle: "Tách riêng từng dòng nội dung và cấu hình mặc định" },
  "category-detail": { title: "Chi tiết danh mục", subtitle: "Cấu hình video, giọng đọc, phụ đề mặc định và danh sách tập" },
  projects: { title: "Dự án & Tập", subtitle: "Quản lý toàn bộ kênh đang đăng ký trong projects/" },
  "project-detail": { title: "Chi tiết dự án", subtitle: "Tình trạng tập, render MP4, props & QA" },
  "episode-detail": { title: "Studio chi tiết từng video", subtitle: "Tuỳ chỉnh phụ đề, timing, mã nguồn & prompt trực tiếp với Agent cho từng tập" },
  "video-types": { title: "Loại video & Preset", subtitle: "Registry packs, themes và platform profiles" },
  voices: { title: "Giọng đọc", subtitle: "Nghe thử, clone giọng và chọn giọng cho từng kênh, từng tập" },
  jobs: { title: "Hàng đợi Render", subtitle: "Theo dõi tiến trình CLI, log trực tiếp và lịch sử job" },
  content: { title: "Content Pipeline", subtitle: "Theo dõi kịch bản từ inbox đến sẵn sàng sản xuất" },
};
