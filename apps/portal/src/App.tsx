import React from "react";
import { Moon, RefreshCw, Sun } from "lucide-react";
import { JobsPopover } from "./components/JobsPopover";
import { Sidebar } from "./components/Sidebar";
import { ROUTES, ROUTE_META } from "./constants/routes";
import { JOB_STATUS, THEME_MODE } from "./constants/studio";
import { useJobActions } from "./hooks/useJobActions";
import { useOverviewData } from "./hooks/useOverviewData";
import { usePortalRouter } from "./hooks/usePortalRouter";
import { useThemeMode } from "./hooks/useThemeMode";
import { useToast } from "./hooks/useToast";
import { CategoriesPage } from "./pages/CategoriesPage";
import { CategoryDetailPage } from "./pages/CategoryDetailPage";
import { ContentPipelinePage } from "./pages/ContentPipelinePage";
import { DashboardPage } from "./pages/DashboardPage";
import { EpisodeDetailPage } from "./pages/EpisodeDetailPage";
import { ProjectDetailPage } from "./pages/ProjectDetailPage";
import { ProjectsPage } from "./pages/ProjectsPage";
import { RenderQueuePage } from "./pages/RenderQueuePage";
import { VideoTypesPage } from "./pages/VideoTypesPage";
import { VoicesPage } from "./pages/VoicesPage";

export const App: React.FC = () => {
  const { location, navigateRoute, openCategory, openProject, openEpisode } = usePortalRouter();
  const { route, categoryId: selectedCategoryId, projectSlug: selectedSlug, episodeId: selectedEpId } = location;

  const { themeMode, toggleTheme } = useThemeMode();
  const { toast, showToast } = useToast();
  const { overview, catalog, categories, jobs, content, error, refreshAll } = useOverviewData();
  const { enqueueJob, cancelJob, rerunJob } = useJobActions(refreshAll, showToast);

  const activeJobsCount = jobs.filter((j) => j.status === JOB_STATUS.QUEUED || j.status === JOB_STATUS.RUNNING).length;
  const meta = ROUTE_META[route];

  return (
    <div className="app-shell">
      <Sidebar
        active={route}
        onNavigate={navigateRoute}
        studioName={overview?.studio.studio_name}
        counts={{
          categories: categories.length,
          projects: overview?.totals.projects ?? 0,
          packs: catalog?.packs.length ?? 0,
          activeJobs: activeJobsCount,
          contentItems: overview?.totals.contentItems ?? 0,
        }}
      />

      <div className="main-area">
        <header className="topbar">
          <div>
            <div className="topbar-title">{meta.title}</div>
            <div className="topbar-sub">{meta.subtitle}</div>
          </div>
          <div className="topbar-actions">
            <JobsPopover
              jobs={jobs}
              activeCount={activeJobsCount}
              onCancel={cancelJob}
              onRerun={rerunJob}
              onOpenFullQueue={() => navigateRoute(ROUTES.JOBS)}
            />
            <button
              type="button"
              className="btn btn-sm"
              onClick={toggleTheme}
              title={themeMode === THEME_MODE.DARK ? "Chuyển Light Mode" : "Chuyển Dark Studio"}
            >
              {themeMode === THEME_MODE.DARK ? <Sun size={13} /> : <Moon size={13} />}
            </button>
            <button type="button" className="btn btn-sm" onClick={refreshAll}>
              <RefreshCw size={13} /> Đồng bộ
            </button>
          </div>
        </header>

        <main className="page-content">
          {error ? <div className="alert alert-danger">Không tải được dữ liệu Portal API: {error}</div> : null}
          {!overview || !catalog ? (
            <div className="card empty-state">Đang khởi tạo Studio Portal...</div>
          ) : (
            <>
              {route === ROUTES.DASHBOARD ? (
                <DashboardPage
                  overview={overview}
                  onNavigate={navigateRoute}
                  onOpenCategory={openCategory}
                  onOpenProject={openProject}
                  onRunAction={(action, label) => {
                    showToast(`Bắt đầu ${label}...`);
                    enqueueJob({ action });
                  }}
                />
              ) : null}

              {route === ROUTES.CATEGORIES ? (
                <CategoriesPage
                  categories={categories}
                  catalog={catalog}
                  onOpenCategory={openCategory}
                  onChanged={refreshAll}
                  onToast={showToast}
                />
              ) : null}

              {route === ROUTES.CATEGORY_DETAIL && selectedCategoryId ? (
                (() => {
                  const activeCat = categories.find((c) => c.id === selectedCategoryId);
                  if (!activeCat) return <div className="card empty-state">Không tìm thấy danh mục `{selectedCategoryId}`.</div>;
                  return (
                    <CategoryDetailPage
                      category={activeCat}
                      allCategories={categories}
                      allProjects={overview.projects}
                      catalog={catalog}
                      onBack={() => navigateRoute(ROUTES.CATEGORIES)}
                      onOpenCategory={openCategory}
                      onOpenProject={openProject}
                      onOpenEpisode={openEpisode}
                      onEnqueueJob={enqueueJob}
                      onChanged={refreshAll}
                      onToast={showToast}
                    />
                  );
                })()
              ) : null}

              {route === ROUTES.PROJECTS ? (
                <ProjectsPage
                  projects={overview.projects}
                  categories={categories}
                  onOpenProject={openProject}
                  onRunAudit={(slug) => enqueueJob({ action: "audit", project: slug })}
                  onRenderStills={(slug) => enqueueJob({ action: "render-stills", project: slug })}
                />
              ) : null}

              {route === ROUTES.PROJECT_DETAIL && selectedSlug ? (
                <ProjectDetailPage
                  slug={selectedSlug}
                  catalog={catalog}
                  onBack={() => navigateRoute(ROUTES.PROJECTS)}
                  onOpenEpisode={(epId) => openEpisode(selectedSlug, epId)}
                  onToast={showToast}
                  onEnqueueJob={enqueueJob}
                  onProjectsChanged={refreshAll}
                />
              ) : null}

              {route === ROUTES.EPISODE_DETAIL && selectedSlug && selectedEpId ? (
                <EpisodeDetailPage
                  projectSlug={selectedSlug}
                  epId={selectedEpId}
                  catalog={catalog}
                  onBackToProject={openProject}
                  onBackToCategory={openCategory}
                  onEnqueueJob={enqueueJob}
                  onToast={showToast}
                />
              ) : null}

              {route === ROUTES.VIDEO_TYPES ? <VideoTypesPage catalog={catalog} /> : null}

              {route === ROUTES.VOICES ? <VoicesPage projects={overview.projects} onOpenEpisode={openEpisode} onToast={showToast} /> : null}

              {route === ROUTES.JOBS ? (
                <RenderQueuePage jobs={jobs} projects={overview.projects} onRefresh={refreshAll} onCancel={cancelJob} onRerun={rerunJob} />
              ) : null}

              {route === ROUTES.CONTENT ? <ContentPipelinePage stages={content} onEnqueueJob={enqueueJob} /> : null}
            </>
          )}
        </main>
      </div>

      {toast ? <div className="toast">{toast}</div> : null}
    </div>
  );
};
