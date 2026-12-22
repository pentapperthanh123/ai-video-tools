import React from "react";
import { ArrowRight, FileText, Film, FolderKanban, Layers, ListVideo, ShieldCheck, Tags } from "lucide-react";
import { formatTime } from "../api/client";
import { JobStatusBadge, ProjectStatusBadge } from "../components/StatusBadge";
import { ROUTES } from "../constants/routes";
import type { OverviewData, RouteKey } from "../types/studio";

type DashboardPageProps = {
  overview: OverviewData;
  onNavigate: (route: RouteKey) => void;
  onOpenCategory: (id: string) => void;
  onOpenProject: (slug: string) => void;
  onRunAction: (action: string, label: string) => void;
};

export const DashboardPage: React.FC<DashboardPageProps> = ({
  overview,
  onNavigate,
  onOpenCategory,
  onOpenProject,
  onRunAction,
}) => {
  const { totals, categories, projects, jobsSummary, recentJobs } = overview;
  const rootCategories = categories.filter((c) => !c.parent_id);
  const featuredCat = categories.find((c) => c.id === "hue-cua-tui") ?? rootCategories[0];
  const defaultProj = projects[0];

  return (
    <div className="dashboard-viewport">
      {/* Row 1: Clickable KPI Cards for 1-click navigation */}
      <div className="kpi-grid" style={{ flexShrink: 0 }}>
        <button type="button" className="kpi-card clickable" onClick={() => onNavigate(ROUTES.CATEGORIES)}>
          <Tags size={50} className="kpi-watermark" />
          <div className="kpi-label">Danh mục video</div>
          <div className="kpi-value">{totals.categories}</div>
          <div className="kpi-hint">{rootCategories.length} gốc · bấm để quản lý →</div>
        </button>

        <button type="button" className="kpi-card clickable" onClick={() => onNavigate(ROUTES.PROJECTS)}>
          <FolderKanban size={50} className="kpi-watermark" />
          <div className="kpi-label">Dự án / Kênh</div>
          <div className="kpi-value">{totals.projects}</div>
          <div className="kpi-hint">{totals.episodes} tập đã khai báo →</div>
        </button>

        <button
          type="button"
          className="kpi-card clickable"
          onClick={() => (defaultProj ? onOpenProject(defaultProj.slug) : onNavigate(ROUTES.PROJECTS))}
        >
          <Film size={50} className="kpi-watermark" />
          <div className="kpi-label">Tập đã có MP4</div>
          <div className="kpi-value">{totals.renderedEpisodes}</div>
          <div className="kpi-hint">{totals.distVideos} file trong dist_final/ →</div>
        </button>

        <button type="button" className="kpi-card clickable" onClick={() => onNavigate(ROUTES.VIDEO_TYPES)}>
          <Layers size={50} className="kpi-watermark" />
          <div className="kpi-label">Loại video (Packs)</div>
          <div className="kpi-value">
            {totals.activePacks}/{totals.totalPacks}
          </div>
          <div className="kpi-hint">Active / tổng pack đăng ký →</div>
        </button>

        <button type="button" className="kpi-card clickable" onClick={() => onNavigate(ROUTES.JOBS)}>
          <ListVideo size={50} className="kpi-watermark" />
          <div className="kpi-label">Hàng đợi Render</div>
          <div className="kpi-value">{jobsSummary.running + jobsSummary.queued}</div>
          <div className="kpi-hint">
            {jobsSummary.running} chạy · {jobsSummary.queued} chờ · {jobsSummary.succeeded} xong →
          </div>
        </button>
      </div>

      {/* Row 2: Quick Navigation & System Gate Bar */}
      <div className="dash-quickbar" style={{ flexShrink: 0 }}>
        <div className="row-wrap" style={{ gap: 6 }}>
          <span className="small subtle" style={{ fontWeight: 600 }}>
            Chuyển nhanh:
          </span>
          {featuredCat ? (
            <button type="button" className="btn btn-sm btn-primary" onClick={() => onOpenCategory(featuredCat.id)}>
              <Tags size={12} /> {featuredCat.label} ({featuredCat.projectCount ?? 0})
            </button>
          ) : null}
          {defaultProj ? (
            <button type="button" className="btn btn-sm" onClick={() => onOpenProject(defaultProj.slug)}>
              <FolderKanban size={12} /> {defaultProj.slug} ({defaultProj.stats.totalEpisodes} tập)
            </button>
          ) : null}
          <button type="button" className="btn btn-sm" onClick={() => onNavigate(ROUTES.CATEGORIES)}>
            Danh mục
          </button>
          <button type="button" className="btn btn-sm" onClick={() => onNavigate(ROUTES.VIDEO_TYPES)}>
            Preset & Packs
          </button>
          <button type="button" className="btn btn-sm" onClick={() => onNavigate(ROUTES.CONTENT)}>
            <FileText size={12} /> Pipeline ({totals.contentItems})
          </button>
        </div>

        <div className="row-wrap" style={{ gap: 5 }}>
          <ShieldCheck size={13} className="subtle" />
          <button type="button" className="btn btn-sm" onClick={() => onRunAction("build-pack-list", "Cập nhật registry")}>
            build-pack-list
          </button>
          <button type="button" className="btn btn-sm" onClick={() => onRunAction("check-boundaries", "Check ranh giới")}>
            boundaries
          </button>
          <button type="button" className="btn btn-sm" onClick={() => onRunAction("check-schemas", "Check schema")}>
            schemas
          </button>
          <button type="button" className="btn btn-sm" onClick={() => onRunAction("check-fonts", "Check font tiếng Việt")}>
            fonts
          </button>
          <button type="button" className="btn btn-sm" onClick={() => onRunAction("validate-workspace", "Validate workspace")}>
            workspace
          </button>
          <button type="button" className="btn btn-sm" onClick={() => onRunAction("channel-doctor", "Channel doctor")}>
            channels
          </button>
        </div>
      </div>

      {/* Row 3: Fixed-Height 100vh Bento Panels with Internal Scroll */}
      <div className="dash-main-grid">
        {/* Left: Categories overview + Active Projects */}
        <div className="stack" style={{ gap: 10, minHeight: 0 }}>
          <section className="dash-panel" style={{ flex: "0 0 auto", maxHeight: "48%" }}>
            <div className="dash-panel-head">
              <div>
                <h2 className="card-title">Danh mục video ({categories.length})</h2>
                <p className="card-subtitle">Nhấn vào bất kỳ danh mục nào để mở chi tiết & danh sách tập</p>
              </div>
              <button type="button" className="btn btn-sm" onClick={() => onNavigate(ROUTES.CATEGORIES)}>
                Tất cả <ArrowRight size={12} />
              </button>
            </div>
            <div className="dash-panel-body">
              <div className="grid-2" style={{ gap: 6 }}>
                {categories.map((cat) => (
                  <div
                    key={cat.id}
                    className="row-between"
                    onClick={() => onOpenCategory(cat.id)}
                    style={{
                      padding: "6px 9px",
                      background: "var(--bg-layout)",
                      border: "1px solid var(--border-color)",
                      borderLeft: `3px solid ${cat.color}`,
                      cursor: "pointer",
                    }}
                  >
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontWeight: 600, fontSize: 12.5, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                        {cat.parent_id ? "↳ " : ""}
                        {cat.label}
                      </div>
                      <div className="mono small subtle" style={{ fontSize: 11 }}>
                        {cat.default_profile}
                      </div>
                    </div>
                    <span className="badge badge-neutral mono">{cat.projectCount ?? 0}</span>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <section className="dash-panel" style={{ flex: 1 }}>
            <div className="dash-panel-head">
              <div>
                <h2 className="card-title">Dự án & Kênh ({projects.length})</h2>
                <p className="card-subtitle">Trạng thái sản xuất, tập đã render và âm thanh/SRT</p>
              </div>
              <button type="button" className="btn btn-sm" onClick={() => onNavigate(ROUTES.PROJECTS)}>
                Quản lý <ArrowRight size={12} />
              </button>
            </div>
            <div className="dash-panel-body" style={{ padding: 0 }}>
              <table className="table">
                <thead>
                  <tr>
                    <th>Dự án</th>
                    <th>Danh mục</th>
                    <th>Trạng thái</th>
                    <th>MP4 / Tập</th>
                    <th>SRT</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {projects.map((p) => {
                    const cat = categories.find((c) => c.id === p.category);
                    return (
                      <tr key={p.slug}>
                        <td>
                          <div style={{ fontWeight: 600 }}>{p.title}</div>
                          <div className="mono small subtle">{p.slug}</div>
                        </td>
                        <td>
                          {cat ? (
                            <span className="badge badge-neutral">
                              <span className="dot" style={{ background: cat.color }} />
                              {cat.label}
                            </span>
                          ) : (
                            <span className="subtle small">—</span>
                          )}
                        </td>
                        <td>
                          <ProjectStatusBadge status={p.status} />
                        </td>
                        <td className="mono small">
                          {p.stats.renderedEpisodes}/{p.stats.totalEpisodes}
                        </td>
                        <td className="mono small">
                          {p.stats.readySubsEpisodes}/{p.stats.totalEpisodes}
                        </td>
                        <td style={{ textAlign: "right" }}>
                          <button type="button" className="btn btn-sm btn-primary" onClick={() => onOpenProject(p.slug)}>
                            Mở
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        </div>

        {/* Right: Recent Render & QA Jobs */}
        <section className="dash-panel">
          <div className="dash-panel-head">
            <div>
              <h2 className="card-title">Hàng đợi & Tác vụ gần đây</h2>
              <p className="card-subtitle">
                {jobsSummary.running} chạy · {jobsSummary.queued} chờ · {jobsSummary.succeeded} thành công · {jobsSummary.failed} lỗi
              </p>
            </div>
            <button type="button" className="btn btn-sm" onClick={() => onNavigate(ROUTES.JOBS)}>
              Xem log <ArrowRight size={12} />
            </button>
          </div>
          <div className="dash-panel-body" style={{ padding: 0 }}>
            {recentJobs.length === 0 ? (
              <div className="empty-state">Chưa có job nào được chạy từ portal.</div>
            ) : (
              <table className="table">
                <thead>
                  <tr>
                    <th>Tác vụ</th>
                    <th>Dự án / Tập</th>
                    <th>Trạng thái</th>
                    <th>Thời gian</th>
                  </tr>
                </thead>
                <tbody>
                  {recentJobs.map((j) => (
                    <tr key={j.id} style={{ cursor: "pointer" }} onClick={() => onNavigate(ROUTES.JOBS)}>
                      <td style={{ fontWeight: 500 }}>{j.label}</td>
                      <td className="mono small">
                        {j.project || "workspace"}
                        {j.ep ? ` / ${j.ep}` : ""}
                      </td>
                      <td>
                        <JobStatusBadge status={j.status} />
                      </td>
                      <td className="small muted">
                        <div>{j.durationSec !== null ? `${j.durationSec}s` : "—"}</div>
                        <div style={{ fontSize: 10.5 }}>{formatTime(j.createdAt)}</div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};
