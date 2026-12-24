import React from "react";
import { Clapperboard, FileText, FolderKanban, Layers, LayoutDashboard, ListVideo, Mic, Tags } from "lucide-react";
import { ROUTES } from "../constants/routes";
import type { RouteKey } from "../types/studio";

type SidebarProps = {
  active: RouteKey;
  onNavigate: (route: RouteKey) => void;
  counts: {
    categories: number;
    projects: number;
    packs: number;
    activeJobs: number;
    contentItems: number;
  };
  studioName?: string;
};

export const Sidebar: React.FC<SidebarProps> = ({ active, onNavigate, counts, studioName }) => {
  const navActive =
    active === ROUTES.PROJECT_DETAIL || active === ROUTES.EPISODE_DETAIL
      ? ROUTES.PROJECTS
      : active === ROUTES.CATEGORY_DETAIL
        ? ROUTES.CATEGORIES
        : active;

  const items: Array<{ key: RouteKey; label: string; icon: React.ReactNode; count?: number }> = [
    { key: ROUTES.DASHBOARD, label: "Tổng quan", icon: <LayoutDashboard size={16} /> },
    { key: ROUTES.CATEGORIES, label: "Danh mục video", icon: <Tags size={16} />, count: counts.categories },
    { key: ROUTES.PROJECTS, label: "Dự án & Tập", icon: <FolderKanban size={16} />, count: counts.projects },
    { key: ROUTES.VIDEO_TYPES, label: "Loại video & Preset", icon: <Layers size={16} />, count: counts.packs },
    { key: ROUTES.VOICES, label: "Giọng đọc", icon: <Mic size={16} /> },
    { key: ROUTES.JOBS, label: "Hàng đợi Render", icon: <ListVideo size={16} />, count: counts.activeJobs || undefined },
    { key: ROUTES.CONTENT, label: "Content Pipeline", icon: <FileText size={16} />, count: counts.contentItems || undefined },
  ];

  return (
    <aside className="sidebar">
      <button
        type="button"
        className="brand"
        onClick={() => onNavigate(ROUTES.DASHBOARD)}
        title="Về trang Tổng quan"
      >
        <div className="brand-mark">
          <Clapperboard size={18} />
        </div>
        <div>
          <div className="brand-title">Studio Portal</div>
          <div className="brand-sub">{studioName || "video-studio"} · pnpm</div>
        </div>
      </button>

      <nav className="nav-section">
        <div className="nav-label">Quản lý sản xuất</div>
        {items.map((item) => (
          <button
            key={item.key}
            type="button"
            className={`nav-item ${navActive === item.key ? "active" : ""}`}
            onClick={() => onNavigate(item.key)}
          >
            <span className="nav-item-left">
              {item.icon}
              <span>{item.label}</span>
            </span>
            {item.count !== undefined ? <span className="nav-count">{item.count}</span> : null}
          </button>
        ))}
      </nav>

      <div className="sidebar-footer">
        <div>Engine: Remotion (`video/`)</div>
        <div className="subtle">Portal UI: `apps/portal`</div>
      </div>
    </aside>
  );
};
