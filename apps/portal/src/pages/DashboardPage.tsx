import React from "react";
import { ArrowRight, CheckCircle2, FileText, Film, FolderKanban, Layers, ListVideo, ShieldCheck, Tags } from "lucide-react";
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

const SYSTEM_GATES: Array<{ action: string; label: string; title: string }> = [
  { action: "build-pack-list", label: "build-pack-list", title: "Cập nhật registry" },
  { action: "check-boundaries", label: "boundaries", title: "Check ranh giới" },
  { action: "check-schemas", label: "schemas", title: "Check schema" },
  { action: "check-fonts", label: "fonts", title: "Check font tiếng Việt" },
  { action: "validate-workspace", label: "workspace", title: "Validate workspace" },
  { action: "channel-doctor", label: "channels", title: "Channel doctor" },
];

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
  const activeProj = projects.find((p) => p.slug !== "_core_sandbox") ?? projects[0];

  return (
    <div className="dashboard-stack">
      {/* Row 1: 5-column KPI Strip */}
      <div className="kpi-grid kpi-grid-5">
        <button type="button" className="kpi-card clickable" onClick={() => onNavigate(ROUTES.CATEGORIES)}>
          <Tags size={46} className="kpi-watermark" />
          <div className="kpi-label">Danh mục video</div>
          <div className="kpi-value">{totals.categories}</div>
          <div className="kpi-hint">{rootCategories.length} gốc · quản lý →</div>
        </button>

        <button type="button" className="kpi-card clickable" onClick={() => onNavigate(ROUTES.PROJECTS)}>
          <FolderKanban size={46} className="kpi-watermark" />
          <div className="kpi-label">Dự án / Kênh</div>
          <div className="kpi-value">{totals.projects}</div>
          <div className="kpi-hint">{totals.episodes} tập đã khai báo →</div>
        </button>

        <button
          type="button"
          className="kpi-card clickable"
          onClick={() => (activeProj ? onOpenProject(activeProj.slug) : onNavigate(ROUTES.PROJECTS))}
        >
          <Film size={46} className="kpi-watermark" />
          <div className="kpi-label">Tập đã có MP4</div>
          <div className="kpi-value">{totals.renderedEpisodes}</div>
          <div className="kpi-hint">{totals.distVideos} file trong dist_final/ →</div>
        </button>

        <button type="button" className="kpi-card clickable" onClick={() => onNavigate(ROUTES.VIDEO_TYPES)}>
          <Layers size={46} className="kpi-watermark" />
          <div className="kpi-label">Loại video (Packs)</div>
          <div className="kpi-value">
            {totals.activePacks}/{totals.totalPacks}
          </div>
          <div className="kpi-hint">Active / tổng pack đăng ký →</div>
        </button>

        <button type="button" className="kpi-card clickable" onClick={() => onNavigate(ROUTES.JOBS)}>
          <ListVideo size={46} className="kpi-watermark" />
          <div className="kpi-label">Hàng đợi Render</div>
          <div className="kpi-value">{jobsSummary.running + jobsSummary.queued}</div>
          <div className="kpi-hint">
            {jobsSummary.running} chạy · {jobsSummary.queued} chờ · {jobsSummary.succeeded} xong →
          </div>
        </button>
      </div>

      {/* Row 2: Unified Studio Toolbar (Quick Jump + System Gates) */}
      <div className="dash-toolbar">
        <div className="dash-toolbar-group">
          <span className="dash-toolbar-label">Chuyển nhanh</span>
          {featuredCat ? (
            <button type="button" className="btn btn-sm btn-primary" onClick={() => onOpenCategory(featuredCat.id)}>
              <Tags size={12} /> {featuredCat.label} ({featuredCat.projectCount ?? 0})
            </button>
          ) : null}
          {activeProj ? (
            <button type="button" className="btn btn-sm" onClick={() => onOpenProject(activeProj.slug)}>
              <FolderKanban size={12} /> {activeProj.slug} ({activeProj.stats.totalEpisodes} tập)
            </button>
          ) : null}
          <button type="button" className="btn btn-sm" onClick={() => onNavigate(ROUTES.VIDEO_TYPES)}>
            Preset & Packs
          </button>
          <button type="button" className="btn btn-sm" onClick={() => onNavigate(ROUTES.CONTENT)}>
            <FileText size={12} /> Pipeline ({totals.contentItems})
          </button>
        </div>

        <div className="dash-toolbar-divider" />

        <div className="dash-toolbar-group">
          <span className="dash-toolbar-label">
            <ShieldCheck size={13} /> Kiểm tra
          </span>
          {SYSTEM_GATES.map((gate) => (
            <button
              key={gate.action}
              type="button"
              className="btn btn-sm gate-chip"
              onClick={() => onRunAction(gate.action, gate.title)}
              title={gate.title}
            >
              {gate.label}
            </button>
          ))}
        </div>
      </div>

      {/* Row 3: Primary Workspace (Projects Table + Recent Render Queue) */}
      <div className="dash-primary-grid">
        <section className="dash-panel">
          <div className="dash-panel-head">
            <div>
              <h2 className="card-title">Dự án & Kênh ({projects.length})</h2>
              <p className="card-subtitle">Trạng thái sản xuất, tập đã render và âm thanh/SRT</p>
            </div>
            <button type="button" className="btn btn-sm" onClick={() => onNavigate(ROUTES.PROJECTS)}>
              Quản lý <ArrowRight size={12} />
            </button>
          </div>
          <div className="dash-panel-body-flush">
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
          <div className="dash-panel-body-flush">
            {recentJobs.length === 0 ? (
              <div className="dash-empty-jobs">
                <CheckCircle2 size={22} className="subtle" />
                <div>Chưa có job nào được chạy từ portal.</div>
                <span className="small subtle">Chọn tác vụ kiểm tra ở trên hoặc render từ trang chi tiết tập.</span>
              </div>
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
                  {recentJobs.slice(0, 6).map((j) => (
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

      {/* Row 4: Full-Width Categories Grid (no internal scrollbars) */}
      <section className="dash-panel">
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
          <div className="dash-cat-grid">
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                className="dash-cat-card"
                onClick={() => onOpenCategory(cat.id)}
                style={{ borderLeftColor: cat.color }}
              >
                <div className="dash-cat-main">
                  <div className="dash-cat-title">
                    {cat.parent_id ? "↳ " : ""}
                    {cat.label}
                  </div>
                  <div className="mono small subtle" style={{ fontSize: 11 }}>
                    {cat.default_profile}
                  </div>
                </div>
                <span className="badge badge-neutral mono">{cat.projectCount ?? 0}</span>
              </button>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
