import React, { useEffect, useState } from "react";
import {
  ChevronRight,
  ExternalLink,
  Eye,
  Film,
  Hash,
  Image as ImageIcon,
  LayoutGrid,
  List,
  Play,
  RefreshCw,
  Save,
  ShieldCheck,
  Sliders,
  Sparkles,
  Stamp,
  Volume2,
} from "lucide-react";
import { api, formatBytes, formatTime } from "../api/client";
import { CollapsibleSection } from "../components/CollapsibleSection";
import { ProjectWatermarkPanel } from "../components/ProjectWatermarkPanel";
import { FilterBar } from "../components/FilterBar";
import { Modal } from "../components/Modal";
import { PaginationBar } from "../components/PaginationBar";
import { PublishStatusPills } from "../components/PublishStatusPills";
import { ProjectStatusBadge } from "../components/StatusBadge";
import { PAGE_SIZE_OPTIONS } from "../constants/api";
import { CAPTION_BOX_MODE_OPTIONS, EPISODE_FILTER_OPTIONS, PUBLISH_FILTER_OPTIONS, SUBTITLE_EFFECT_OPTIONS } from "../constants/studio";
import { useDebouncedValue } from "../hooks/useDebouncedValue";
import { usePagedResource } from "../hooks/usePagedResource";
import { useUrlSearchParam } from "../hooks/usePortalRouter";
import { useProjectDetail } from "../hooks/useProjectDetail";
import { copyTextToClipboard, formatHashtags } from "../utils/hashtags";
import type { CatalogData, EpisodeInfo, MediaFile, ProjectStatus, SubtitlePresetConfig } from "../types/studio";

type ProjectDetailPageProps = {
  slug: string;
  catalog: CatalogData;
  onBack: () => void;
  onOpenEpisode: (epId: string) => void;
  onToast: (msg: string) => void;
  onEnqueueJob: (payload: { action: string; project?: string; ep?: string; stillId?: string; profile?: string; concurrency?: number; props?: unknown }) => void;
  onProjectsChanged: () => void;
};

type ViewMode = "grid" | "table";
type EpFilter = "all" | "ready" | "stub" | "has_mp4" | "has_preview";
type PreviewTab = "video" | "stills" | "props" | "qa";

export const ProjectDetailPage: React.FC<ProjectDetailPageProps> = ({
  slug,
  catalog,
  onBack,
  onOpenEpisode,
  onToast,
  onEnqueueJob,
  onProjectsChanged,
}) => {
  const { project, loading, refresh: load, updateProject } = useProjectDetail(slug, onToast);
  const [viewModeRaw, setViewModeRaw] = useUrlSearchParam("view", "grid");
  const viewMode: ViewMode = viewModeRaw === "table" ? "table" : "grid";
  const setViewMode = (m: ViewMode) => setViewModeRaw(m);
  const [epQuery, setEpQuery] = useState("");
  const [epFilter, setEpFilter] = useState<EpFilter>("all");
  const [publishFilter, setPublishFilter] = useState("all");

  // Output Preview Modal state
  const [previewEp, setPreviewEp] = useState<EpisodeInfo | null>(null);
  const [previewVideo, setPreviewVideo] = useState<MediaFile | null>(null);
  const [previewTab, setPreviewTab] = useState<PreviewTab>("video");
  const [selectedVideoIdx, setSelectedVideoIdx] = useState(0);
  const [selectedImageIdx, setSelectedImageIdx] = useState(0);
  const [showSubtitlesProp, setShowSubtitlesProp] = useState(true);
  const [subtitleProps, setSubtitleProps] = useState<SubtitlePresetConfig>({});

  // Render MP4 Modal state
  const [renderModalEp, setRenderModalEp] = useState<EpisodeInfo | null>(null);
  const [renderProfile, setRenderProfile] = useState("");
  const [renderConcurrency, setRenderConcurrency] = useState(4);

  // Watermark Modal state
  const [showWatermarkModal, setShowWatermarkModal] = useState(false);

  // Metadata Modal state
  const [editingMeta, setEditingMeta] = useState(false);
  const [metaForm, setMetaForm] = useState<{
    title: string;
    category: string;
    video_type: string;
    status: ProjectStatus;
    tagsText: string;
    default_profile: string;
    theme: string;
  } | null>(null);

  useEffect(() => {
    if (!project) return;
    setMetaForm({
      title: project.title,
      category: project.category ?? "",
      video_type: project.videoType ?? "",
      status: project.status,
      tagsText: project.tags.join(", "),
      default_profile: project.defaultProfile,
      theme: project.theme,
    });
  }, [project]);

  const debouncedEpQuery = useDebouncedValue(epQuery, 220);

  const {
    items: pagedEpisodes,
    pagination: epPagination,
    setPage: setEpPage,
    setPageSize: setEpPageSize,
    refresh: refreshEpisodes,
  } = usePagedResource(
    async (page, pageSize) => {
      const res = await api.getProjectEpisodes(slug, {
        q: debouncedEpQuery,
        filter: epFilter,
        publishFilter,
        page,
        pageSize,
      });
      return { items: res.episodes, pagination: res.pagination };
    },
    [slug, debouncedEpQuery, epFilter, publishFilter],
    24,
  );

  const openOutputPreview = (ep: EpisodeInfo) => {
    setPreviewEp(ep);
    setSelectedVideoIdx(0);
    setSelectedImageIdx(0);
    setShowSubtitlesProp(ep.hasSrt);
    setSubtitleProps((project?.subtitle as SubtitlePresetConfig | null) ?? {});
    if (ep.videos.length > 0) {
      setPreviewTab("video");
    } else if (ep.previewImages.length > 0) {
      setPreviewTab("stills");
    } else {
      setPreviewTab("props");
    }
  };

  const handleSaveMeta = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!metaForm) return;
    try {
      await updateProject({
        title: metaForm.title,
        category: metaForm.category || null,
        video_type: metaForm.video_type || null,
        status: metaForm.status,
        tags: metaForm.tagsText
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean),
        default_profile: metaForm.default_profile,
        theme: metaForm.theme,
      });
      setEditingMeta(false);
      onProjectsChanged();
      onToast("Đã cập nhật metadata dự án");
    } catch (err) {
      onToast(err instanceof Error ? err.message : String(err));
    }
  };

  const openRenderModal = (ep: EpisodeInfo) => {
    setRenderModalEp(ep);
    setRenderProfile(project?.defaultProfile ?? "tiktok_9x16");
    setRenderConcurrency(4);
  };

  const submitRender = (e: React.FormEvent) => {
    e.preventDefault();
    if (!renderModalEp || !project) return;
    onEnqueueJob({
      action: "render",
      project: project.slug,
      ep: renderModalEp.short,
      profile: renderProfile,
      concurrency: renderConcurrency,
    });
    setRenderModalEp(null);
  };

  if (loading || !project) {
    return (
      <div className="card">
        <div className="empty-state">{loading ? "Đang tải chi tiết dự án..." : "Không tìm thấy dự án."}</div>
      </div>
    );
  }

  const categoryObj = catalog.categories.find((c) => c.id === project.category);
  const withPreviewCount = project.episodes.filter((e) => Boolean(e.thumbnailRelPath)).length;

  return (
    <>
      <div className="detail-bar">
        <div className="detail-bar-left">
          <nav className="breadcrumbs" aria-label="Breadcrumb">
            <button type="button" className="breadcrumb-btn" onClick={onBack}>
              Dự án & Tập
            </button>
            {categoryObj ? (
              <>
                <ChevronRight size={12} className="breadcrumb-sep" />
                <span className="subtle" style={{ flexShrink: 0 }}>
                  {categoryObj.label}
                </span>
              </>
            ) : null}
            <ChevronRight size={12} className="breadcrumb-sep" />
            <span className="breadcrumb-current mono">{project.slug}</span>
          </nav>
          <div className="detail-title-row">
            <h2 className="detail-title" title={project.title}>
              {project.title}
            </h2>
            <ProjectStatusBadge status={project.status} />
          </div>
          <div className="detail-sub mono">
            projects/{project.slug} · {project.videoType || "custom"} · {project.defaultProfile}
          </div>
        </div>
        <div className="detail-bar-actions">
          <button type="button" className="btn btn-sm" onClick={() => setEditingMeta(true)}>
            <Save size={13} /> Metadata
          </button>
          <button type="button" className="btn btn-sm" onClick={() => setShowWatermarkModal(true)}>
            <Stamp size={13} /> Watermark
          </button>
          <button type="button" className="btn btn-sm" onClick={() => onEnqueueJob({ action: "audit", project: project.slug })}>
            <ShieldCheck size={13} /> Audit
          </button>
          <button type="button" className="btn btn-sm" onClick={() => onEnqueueJob({ action: "render-stills", project: project.slug })}>
            <ImageIcon size={13} /> Render Stills
          </button>
          {project.channel ? (
            <>
              <button type="button" className="btn btn-sm" title="channel_ctl.py sync" onClick={() => onEnqueueJob({ action: "channel-sync", project: project.slug })}>
                <RefreshCw size={13} /> Sync kênh
              </button>
              <button type="button" className="btn btn-sm" title="channel_ctl.py diff" onClick={() => onEnqueueJob({ action: "channel-diff", project: project.slug })}>
                <ShieldCheck size={13} /> Diff lock
              </button>
            </>
          ) : null}
          <button type="button" className="btn btn-sm" onClick={() => { load(); refreshEpisodes(); }} title="Làm mới">
            <RefreshCw size={13} />
          </button>
        </div>
      </div>

      {project.channel ? (
        <div className="kpi-card" style={{ marginBottom: 12 }}>
          <div className="kpi-label">Kênh · blueprint & kho tri thức</div>
          <div className="tag-row" style={{ marginTop: 6 }}>
            <span className="badge badge-accent" title="extendsBlueprint">
              blueprint: {project.channel.blueprint ?? "?"}
            </span>
            {project.channel.clonedFrom ? <span className="badge badge-neutral">clone từ {project.channel.clonedFrom}</span> : null}
            {project.channel.knowledge.map((k) => (
              <span key={k.id} className={`badge ${k.access === "rw" ? "badge-warning" : "badge-info"}`} title={k.path}>
                {k.id} · {k.access}
              </span>
            ))}
            <span className="badge badge-neutral">{project.channel.skills.length} skills</span>
            {!project.channel.hasLock ? <span className="badge badge-warning">thiếu origin.lock</span> : null}
          </div>
          <div className="tag-row" style={{ marginTop: 6 }}>
            {Object.entries(project.channel.modes).map(([part, mode]) => (
              <span
                key={part}
                className={`badge ${mode === "fork" ? "badge-warning" : mode === "extend" ? "badge-accent" : "badge-neutral"}`}
                title={project.channel?.sources[part] ?? ""}
              >
                {part}: {mode}
              </span>
            ))}
          </div>
        </div>
      ) : null}

      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-label">Theme / Packs</div>
          <div style={{ fontWeight: 700, marginTop: 6 }}>{project.theme}</div>
          <div className="kpi-hint mono">{project.packs.join(", ") || "Custom 3D / Scene"}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Profile mặc định</div>
          <div style={{ fontWeight: 700, marginTop: 6 }} className="mono">
            {project.defaultProfile}
          </div>
          <div className="kpi-hint">{project.profiles.join(", ")}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Tập đã render MP4</div>
          <div className="kpi-value">
            {project.stats.renderedEpisodes}/{project.stats.totalEpisodes}
          </div>
          <div className="kpi-hint">{withPreviewCount} tập đã có thumbnail preview</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Audio / Phụ đề SRT</div>
          <div className="kpi-value">
            {project.stats.readyAudioEpisodes}/{project.stats.readySubsEpisodes}
          </div>
          <div className="kpi-hint">{project.ttsVoice || "Chưa khai báo TTS voice"}</div>
        </div>
      </div>

      <div className="project-episodes-shell">
        <CollapsibleSection
          sectionKey={`proj:${project.slug}:episodes`}
          title={`Danh sách tập & Output (${epPagination.total}/${project.episodes.length})`}
          subtitle="Click trực tiếp vào thumbnail để xem trước output hoặc bấm Tuỳ chỉnh để chỉnh chi tiết + prompt Agent"
          rightSlot={
            <div className="row" style={{ gap: 4 }}>
              <button
                type="button"
                className={`btn btn-sm ${viewMode === "grid" ? "btn-primary" : ""}`}
                onClick={() => setViewMode("grid")}
                title="Xem dạng Lưới Thumbnail"
              >
                <LayoutGrid size={14} /> Lưới
              </button>
              <button
                type="button"
                className={`btn btn-sm ${viewMode === "table" ? "btn-primary" : ""}`}
                onClick={() => setViewMode("table")}
                title="Xem dạng Bảng"
              >
                <List size={14} /> Bảng
              </button>
            </div>
          }
        >
          <div className="episodes-filter-sticky">
            <FilterBar
              searchValue={epQuery}
              onSearchChange={setEpQuery}
              searchPlaceholder="Tìm mã tập, tên tập..."
              filters={[
                {
                  key: "filter",
                  value: epFilter,
                  onChange: (v) => setEpFilter(v as EpFilter),
                  options: EPISODE_FILTER_OPTIONS,
                  ariaLabel: "Lọc tiến độ video",
                },
                {
                  key: "publishFilter",
                  value: publishFilter,
                  onChange: setPublishFilter,
                  options: PUBLISH_FILTER_OPTIONS,
                  ariaLabel: "Lọc trạng thái đăng bài",
                },
              ]}
              onReset={() => {
                setEpQuery("");
                setEpFilter("all");
                setPublishFilter("all");
              }}
            />
          </div>

          <div className="episodes-scroll-pane">
            {pagedEpisodes.length === 0 ? (
          <div className="empty-state">Không có tập nào khớp bộ lọc.</div>
        ) : viewMode === "grid" ? (
          <div className="ep-grid">
            {pagedEpisodes.map((ep) => {
              const hasMp4 = ep.videos.length > 0;
              const hasThumb = Boolean(ep.thumbnailRelPath);
              return (
                <article key={ep.id} className="ep-card">
                  <div className="ep-thumb-box" onClick={() => openOutputPreview(ep)} title="Click để xem preview output">
                    {hasThumb ? (
                      <img src={api.mediaUrl(project.slug, ep.thumbnailRelPath!)} alt={ep.title} className="ep-thumb-img" loading="lazy" />
                    ) : (
                      <div className="ep-thumb-placeholder">
                        <div className="ep-thumb-code">{ep.short.toUpperCase()}</div>
                        <div className="subtle small">Chưa render ảnh bìa</div>
                      </div>
                    )}

                    <div className="ep-badge-tl">
                      {hasMp4 ? (
                        <span className="badge badge-success">MP4 Ready</span>
                      ) : hasThumb ? (
                        <span className="badge badge-info">Preview PNG</span>
                      ) : ep.isStub ? (
                        <span className="badge badge-warning">Stub</span>
                      ) : (
                        <span className="badge badge-neutral">Chưa render</span>
                      )}
                    </div>

                    {ep.durationSec !== null ? <span className="ep-badge-br">{ep.durationSec}s</span> : null}

                    <div className="ep-thumb-overlay">
                      <span className="ep-play-pill">
                        <Eye size={14} /> Preview Output
                      </span>
                    </div>
                  </div>

                  <div className="ep-body">
                    <div>
                      <div className="row-between" style={{ gap: 6 }}>
                        <span className="mono small subtle" title={ep.qaProfile}>{ep.short}</span>
                        <PublishStatusPills
                          projectSlug={project.slug}
                          epId={ep.id}
                          epShort={ep.short}
                          publishKit={ep.publishKit}
                          onUpdated={() => {
                            if (publishFilter !== "all") refreshEpisodes();
                          }}
                          onToast={onToast}
                        />
                      </div>
                      <div className="ep-title" title={ep.title}>
                        {ep.title}
                      </div>
                      {ep.description ? (
                        <div className="ep-desc" title={ep.description}>
                          {ep.description}
                        </div>
                      ) : null}
                    </div>

                    <div className="row-between">
                      <div className="ep-asset-strip">
                        <span className={`asset-pill ${ep.hasSrcDir ? "ok" : ""}`}>SRC</span>
                        <span className={`asset-pill ${ep.hasCueSheet ? "ok" : ""}`}>Cue</span>
                        <span className={`asset-pill ${ep.hasMasterMp3 ? "ok" : ""}`}>MP3</span>
                        <span className={`asset-pill ${ep.hasSrt ? "ok" : ""}`}>SRT</span>
                      </div>
                      <span className="mono small muted">{ep.readinessPct}%</span>
                    </div>

                    <div className="ep-actions">
                      <div className="row" style={{ gap: 4 }}>
                        <button type="button" className="btn btn-sm" onClick={() => onOpenEpisode(ep.id)}>
                          <Sliders size={12} /> Tuỳ chỉnh
                        </button>
                        <button type="button" className="btn btn-sm" onClick={() => openOutputPreview(ep)}>
                          <Eye size={12} />
                        </button>
                        <button
                          type="button"
                          className="btn btn-sm"
                          title={ep.hashtags && ep.hashtags.length > 0 ? `Copy hashtag: ${formatHashtags(ep.hashtags)}` : "Chưa có hashtag — bấm để cấu hình"}
                          onClick={async () => {
                            const txt = formatHashtags(ep.hashtags);
                            if (!txt) {
                              onToast("Tập này chưa có hashtag — mở Tuỳ chỉnh để thêm.");
                              onOpenEpisode(ep.id);
                              return;
                            }
                            const ok = await copyTextToClipboard(txt);
                            onToast(ok ? `Đã copy hashtag ${ep.short.toUpperCase()}: ${txt}` : "Không thể copy clipboard");
                          }}
                        >
                          <Hash size={12} />
                        </button>
                      </div>
                      <div className="row" style={{ gap: 4 }}>
                        <button
                          type="button"
                          className="btn btn-sm"
                          title="Render thumbnail (stills)"
                          onClick={() => onEnqueueJob({ action: "render-stills", project: project.slug, ep: ep.short })}
                        >
                          <ImageIcon size={12} />
                        </button>
                        <button
                          type="button"
                          className="btn btn-sm"
                          title="Mix âm thanh 5 lớp"
                          onClick={() => onEnqueueJob({ action: "mix", project: project.slug, ep: ep.short })}
                        >
                          <Volume2 size={12} />
                        </button>
                        <button type="button" className="btn btn-sm btn-primary" onClick={() => openRenderModal(ep)}>
                          <Play size={11} /> Render
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Thumbnail</th>
                  <th>Tập & Tiêu đề</th>
                  <th>Assets</th>
                  <th>Sẵn sàng</th>
                  <th>Output</th>
                  <th style={{ textAlign: "right" }}>Hành động</th>
                </tr>
              </thead>
              <tbody>
                {pagedEpisodes.map((ep) => (
                  <tr key={ep.id}>
                    <td>
                      <button type="button" className="table-thumb-btn" onClick={() => openOutputPreview(ep)} title="Click xem preview output">
                        {ep.thumbnailRelPath ? (
                          <img src={api.mediaUrl(project.slug, ep.thumbnailRelPath)} alt={ep.title} />
                        ) : (
                          <span className="mono small subtle">{ep.short}</span>
                        )}
                      </button>
                    </td>
                    <td style={{ minWidth: 220 }}>
                      <div className="row" style={{ gap: 6 }}>
                        <span style={{ fontWeight: 700 }}>{ep.title}</span>
                        {ep.isStub ? <span className="badge badge-warning">Stub</span> : null}
                      </div>
                      {ep.description ? (
                        <div className="ep-desc ep-desc-table" title={ep.description}>
                          {ep.description}
                        </div>
                      ) : null}
                      <div className="small subtle mono">
                        {ep.id} {ep.durationSec !== null ? `· ${ep.durationSec}s` : ""} · {ep.qaProfile}
                      </div>
                    </td>
                    <td>
                      <div className="ep-asset-strip">
                        <span className={`asset-pill ${ep.hasSrcDir ? "ok" : ""}`}>SRC</span>
                        <span className={`asset-pill ${ep.hasCueSheet ? "ok" : ""}`}>Cue</span>
                        <span className={`asset-pill ${ep.hasMasterMp3 ? "ok" : ""}`}>MP3</span>
                        <span className={`asset-pill ${ep.hasSrt ? "ok" : ""}`}>SRT</span>
                      </div>
                    </td>
                    <td style={{ whiteSpace: "nowrap" }}>
                      <div className="row">
                        <div className="progress">
                          <span
                            style={{
                              width: `${ep.readinessPct}%`,
                              background: ep.readinessPct >= 85 ? "var(--color-success)" : ep.readinessPct >= 50 ? "var(--color-primary)" : "var(--color-error)",
                            }}
                          />
                        </div>
                        <span className="mono small">{ep.readinessPct}%</span>
                      </div>
                    </td>
                    <td style={{ whiteSpace: "nowrap" }}>
                      <button type="button" className="btn btn-sm" onClick={() => openOutputPreview(ep)}>
                        {ep.videos.length > 0 ? (
                          <>
                            <Film size={12} /> {ep.videos.length} MP4
                          </>
                        ) : ep.previewImages.length > 0 ? (
                          <>
                            <Eye size={12} /> {ep.previewImages.length} ảnh
                          </>
                        ) : (
                          <>
                            <Eye size={12} /> Preview
                          </>
                        )}
                      </button>
                    </td>
                    <td style={{ textAlign: "right", whiteSpace: "nowrap" }}>
                      <div className="row" style={{ justifyContent: "flex-end", gap: 4 }}>
                        <button type="button" className="btn btn-sm" onClick={() => onOpenEpisode(ep.id)}>
                          <Sliders size={11} /> Tuỳ chỉnh
                        </button>
                        <button type="button" className="btn btn-sm btn-primary" onClick={() => openRenderModal(ep)}>
                          <Play size={11} /> Render
                        </button>
                        <button
                          type="button"
                          className="btn btn-sm"
                          onClick={() => onEnqueueJob({ action: "render-stills", project: project.slug, ep: ep.short })}
                        >
                          Stills
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
          </div>

          <div className="episodes-pagination-pinned">
            <PaginationBar
              pagination={epPagination}
              onPageChange={setEpPage}
              onPageSizeChange={setEpPageSize}
              pageSizeOptions={[...PAGE_SIZE_OPTIONS.EPISODES]}
              itemLabel="tập"
            />
          </div>
        </CollapsibleSection>
      </div>

      {showWatermarkModal ? (
        <Modal title={`Watermark · ${project.slug}`} wide onClose={() => setShowWatermarkModal(false)}>
          <ProjectWatermarkPanel
            project={project}
            profile={catalog.profiles.find((p) => p.id === project.defaultProfile)}
            onPatch={updateProject}
            onToast={onToast}
          />
        </Modal>
      ) : null}

      {project.distVideos.length > 0 ? (
        <CollapsibleSection
          sectionKey={`proj:${project.slug}:dist`}
          title={`Bản xuất trong dist_final/ (${project.distVideos.length})`}
          subtitle="Các file video hoàn chỉnh sẵn sàng phát hành"
        >
          <div className="grid-3">
            {project.distVideos.map((v) => (
              <div key={v.relPath} className="row-between" style={{ padding: 10, background: "var(--bg-layout)", border: "1px solid var(--border-color)" }}>
                <div style={{ minWidth: 0 }}>
                  <div className="mono small" style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {v.name}
                  </div>
                  <div className="subtle small">
                    {formatBytes(v.sizeBytes)} · {formatTime(v.modifiedAt)}
                  </div>
                </div>
                <button type="button" className="btn btn-sm" onClick={() => setPreviewVideo(v)}>
                  <Film size={12} /> Xem
                </button>
              </div>
            ))}
          </div>
        </CollapsibleSection>
      ) : null}

      {/* Output Preview Modal */}
      {previewEp ? (
        <Modal title={`Preview Output · ${previewEp.short.toUpperCase()} — ${previewEp.title}`} wide onClose={() => setPreviewEp(null)}>
          <div className="row-between" style={{ flexWrap: "wrap" }}>
            <div className="tabs" style={{ borderBottom: "none", paddingBottom: 0 }}>
              <button
                type="button"
                className={`tab-btn ${previewTab === "video" ? "active" : ""}`}
                onClick={() => setPreviewTab("video")}
              >
                Video Output ({previewEp.videos.length})
              </button>
              <button
                type="button"
                className={`tab-btn ${previewTab === "stills" ? "active" : ""}`}
                onClick={() => setPreviewTab("stills")}
              >
                Thumbnail & Frames ({previewEp.previewImages.length})
              </button>
              <button
                type="button"
                className={`tab-btn ${previewTab === "props" ? "active" : ""}`}
                onClick={() => setPreviewTab("props")}
              >
                Props & Render
              </button>
              <button
                type="button"
                className={`tab-btn ${previewTab === "qa" ? "active" : ""}`}
                onClick={() => setPreviewTab("qa")}
              >
                Assets & QA
              </button>
            </div>
            <div className="row">
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => {
                  setPreviewEp(null);
                  onOpenEpisode(previewEp.id);
                }}
              >
                <Sliders size={12} /> Studio & Agent
              </button>
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => onEnqueueJob({ action: "render-stills", project: project.slug, ep: previewEp.short })}
              >
                <ImageIcon size={12} /> Render Stills
              </button>
              <button type="button" className="btn btn-sm btn-primary" onClick={() => openRenderModal(previewEp)}>
                <Play size={12} /> Render MP4
              </button>
            </div>
          </div>

          {previewTab === "video" ? (
            previewEp.videos.length > 0 ? (
              <div className="stack">
                {previewEp.videos.length > 1 ? (
                  <div className="row-wrap">
                    {previewEp.videos.map((v, idx) => (
                      <button
                        key={v.relPath}
                        type="button"
                        className={`btn btn-sm ${idx === selectedVideoIdx ? "btn-primary" : ""}`}
                        onClick={() => setSelectedVideoIdx(idx)}
                      >
                        {v.name} ({formatBytes(v.sizeBytes)})
                      </button>
                    ))}
                  </div>
                ) : null}
                <video
                  key={previewEp.videos[selectedVideoIdx]?.relPath}
                  className="video-player"
                  controls
                  autoPlay
                  src={api.mediaUrl(project.slug, previewEp.videos[selectedVideoIdx].relPath)}
                />
                <div className="row-between small muted mono">
                  <span>{previewEp.videos[selectedVideoIdx].relPath}</span>
                  <span>
                    {formatBytes(previewEp.videos[selectedVideoIdx].sizeBytes)} · {formatTime(previewEp.videos[selectedVideoIdx].modifiedAt)}
                  </span>
                </div>
              </div>
            ) : (
                <div className="stack" style={{ alignItems: "center", padding: "18px 12px", background: "var(--bg-layout)", border: "1px solid var(--border-color)" }}>
                {previewEp.thumbnailRelPath ? (
                  <img
                    src={api.mediaUrl(project.slug, previewEp.thumbnailRelPath)}
                    alt={previewEp.title}
                    style={{ maxHeight: 340, maxWidth: "100%", border: "1px solid var(--border-strong)" }}
                  />
                ) : null}
                <div style={{ textAlign: "center" }}>
                  <div style={{ fontWeight: 700, marginBottom: 4 }}>Chưa có file MP4 output cho tập `{previewEp.short}`</div>
                  <div className="small muted">
                    Bấm <b>Render MP4 ngay</b> để xuất video, tạo <b>Thumbnail (Stills)</b> hoặc sang tab <b>Props & Render</b> để tùy chỉnh phụ đề trước khi render.
                  </div>
                </div>
                <div className="row-wrap">
                  <button type="button" className="btn btn-primary" onClick={() => openRenderModal(previewEp)}>
                    <Play size={13} /> Render MP4 ngay
                  </button>
                  <button
                    type="button"
                    className="btn"
                    onClick={() => {
                      onEnqueueJob({ action: "render-stills", project: project.slug, ep: previewEp.short });
                      setPreviewEp(null);
                    }}
                  >
                    <Sparkles size={13} /> Render Thumbnail (Stills)
                  </button>
                  <button type="button" className="btn" onClick={() => setPreviewTab("props")}>
                    Chỉnh Props & Phụ đề
                  </button>
                </div>
              </div>
            )
          ) : null}

          {previewTab === "stills" ? (
            previewEp.previewImages.length > 0 ? (
              <div className="stack">
                <div style={{ background: "var(--bg-layout)", border: "1px solid var(--border-color)", padding: 12, display: "flex", justifyContent: "center" }}>
                  <img
                    src={api.mediaUrl(project.slug, previewEp.previewImages[selectedImageIdx] ?? previewEp.previewImages[0])}
                    alt={previewEp.title}
                    style={{ maxHeight: 420, maxWidth: "100%", objectFit: "contain",  }}
                  />
                </div>
                <div className="row-between small muted mono">
                  <span>{previewEp.previewImages[selectedImageIdx]}</span>
                  <a
                    href={api.mediaUrl(project.slug, previewEp.previewImages[selectedImageIdx])}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn-sm"
                  >
                    Mở ảnh gốc <ExternalLink size={11} />
                  </a>
                </div>
                <div className="preview-gallery-strip">
                  {previewEp.previewImages.map((img, idx) => (
                    <button
                      key={img}
                      type="button"
                      className={`preview-thumb-item ${idx === selectedImageIdx ? "active" : ""}`}
                      onClick={() => setSelectedImageIdx(idx)}
                      title={img}
                    >
                      <img src={api.mediaUrl(project.slug, img)} alt="" loading="lazy" />
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="empty-state stack" style={{ alignItems: "center" }}>
                <div>Tập này chưa có ảnh cover hoặc frame preview nào trên disk.</div>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => {
                    onEnqueueJob({ action: "render-stills", project: project.slug, ep: previewEp.short });
                    setPreviewEp(null);
                  }}
                >
                  <ImageIcon size={13} /> Tạo Thumbnail & Cover từ Remotion
                </button>
              </div>
            )
          ) : null}

          {previewTab === "props" ? (
            <div className="stack" style={{ gap: 12 }}>
              <div className="row-between">
                <label className="row small" style={{ cursor: "pointer", fontWeight: 600 }}>
                  <input type="checkbox" checked={showSubtitlesProp} onChange={(e) => setShowSubtitlesProp(e.target.checked)} />
                  <span>Hiển thị phụ đề khi render (`showSubtitles`)</span>
                </label>
                <span className="mono small subtle">Composition: {previewEp.compName}</span>
              </div>
              <div className="grid-3" style={{ gridTemplateColumns: "repeat(3, minmax(0, 1fr))" }}>
                <label className="field">
                  <span className="field-label">Hiệu ứng phụ đề</span>
                  <select
                    className="select"
                    value={subtitleProps.effect ?? "pill_classic"}
                    onChange={(e) => setSubtitleProps({ ...subtitleProps, effect: e.target.value as NonNullable<SubtitlePresetConfig["effect"]> })}
                  >
                    {SUBTITLE_EFFECT_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.value}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="field">
                  <span className="field-label">Box Mode</span>
                  <select
                    className="select"
                    value={subtitleProps.boxMode ?? "auto"}
                    onChange={(e) => setSubtitleProps({ ...subtitleProps, boxMode: e.target.value as NonNullable<SubtitlePresetConfig["boxMode"]> })}
                  >
                    {CAPTION_BOX_MODE_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.value}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="field">
                  <span className="field-label">Tỉ lệ cỡ chữ</span>
                  <input
                    type="number"
                    step={0.05}
                    min={0.6}
                    max={1.8}
                    className="input mono"
                    value={subtitleProps.fontSizeScale ?? 1}
                    onChange={(e) => setSubtitleProps({ ...subtitleProps, fontSizeScale: Number(e.target.value) || 1 })}
                  />
                </label>
              </div>
              <div className="grid-4" style={{ gridTemplateColumns: "repeat(4, minmax(0, 1fr))" }}>
                <label className="field">
                  <span className="field-label">Vị trí đáy</span>
                  <input
                    type="number"
                    step={0.01}
                    min={0.02}
                    max={0.55}
                    className="input mono"
                    value={subtitleProps.bottomRatio ?? 0.05}
                    onChange={(e) => setSubtitleProps({ ...subtitleProps, bottomRatio: Number(e.target.value) || 0.05 })}
                  />
                </label>
                <label className="field">
                  <span className="field-label">Màu chữ</span>
                  <input
                    type="color"
                    value={subtitleProps.textColor ?? "#FFFFFF"}
                    onChange={(e) => setSubtitleProps({ ...subtitleProps, textColor: e.target.value })}
                    style={{ width: "100%", height: 32, background: "var(--bg-layout)", border: "1px solid var(--border-strong)" }}
                  />
                </label>
                <label className="field">
                  <span className="field-label">Highlight</span>
                  <input
                    type="color"
                    value={subtitleProps.highlightColor ?? "#FFD166"}
                    onChange={(e) => setSubtitleProps({ ...subtitleProps, highlightColor: e.target.value })}
                    style={{ width: "100%", height: 32, background: "var(--bg-layout)", border: "1px solid var(--border-strong)" }}
                  />
                </label>
                <label className="field">
                  <span className="field-label">Màu hộp</span>
                  <input
                    type="color"
                    value={subtitleProps.boxColor ?? "#1F2233"}
                    onChange={(e) => setSubtitleProps({ ...subtitleProps, boxColor: e.target.value })}
                    style={{ width: "100%", height: 32, background: "var(--bg-layout)", border: "1px solid var(--border-strong)" }}
                  />
                </label>
              </div>
              <div className="row" style={{ justifyContent: "flex-end" }}>
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={async () => {
                    try {
                      await api.patchProject(project.slug, { subtitle: subtitleProps });
                      onToast("Đã lưu Props phụ đề vào project.config.json");
                      load();
                    } catch (err) {
                      onToast(err instanceof Error ? err.message : String(err));
                    }
                  }}
                >
                  <Save size={12} /> Lưu làm mặc định Project
                </button>
                <button
                  type="button"
                  className="btn btn-sm btn-primary"
                  onClick={() => {
                    onEnqueueJob({
                      action: "render",
                      project: project.slug,
                      ep: previewEp.short,
                      profile: project.defaultProfile,
                      props: { showSubtitles: showSubtitlesProp, subtitle: subtitleProps },
                    });
                    setPreviewEp(null);
                  }}
                >
                  <Play size={12} /> Render MP4 với Props này
                </button>
              </div>
            </div>
          ) : null}

          {previewTab === "qa" ? (
            <div className="stack">
              <div className="grid-2">
                <div className="card">
                  <div className="small subtle">Composition & Profile</div>
                  <div className="mono" style={{ fontWeight: 700, marginTop: 4 }}>{previewEp.compName}</div>
                  <div className="mono small muted">QA profile: {previewEp.qaProfile}</div>
                  <div className="mono small muted">Cue sheet: {previewEp.cueSheetFile}</div>
                </div>
                <div className="card">
                  <div className="small subtle">Tình trạng tệp</div>
                  <div className="ep-asset-strip" style={{ marginTop: 8 }}>
                    <span className={`asset-pill ${previewEp.hasSrcDir ? "ok" : ""}`}>SRC</span>
                    <span className={`asset-pill ${previewEp.hasCueSheet ? "ok" : ""}`}>Cue</span>
                    <span className={`asset-pill ${previewEp.hasMasterMp3 ? "ok" : ""}`}>MP3</span>
                    <span className={`asset-pill ${previewEp.hasSrt ? "ok" : ""}`}>SRT</span>
                  </div>
                </div>
              </div>
              <div className="row-wrap">
                <button type="button" className="btn btn-sm" onClick={() => onEnqueueJob({ action: "mix", project: project.slug, ep: previewEp.short })}>
                  <Volume2 size={12} /> Mix 5 lớp Audio
                </button>
                <button type="button" className="btn btn-sm" onClick={() => onEnqueueJob({ action: "qa-layout", project: project.slug, ep: previewEp.short })}>
                  QA Layout
                </button>
                <button type="button" className="btn btn-sm" onClick={() => onEnqueueJob({ action: "qa-video", project: project.slug, ep: previewEp.short })}>
                  QA Video
                </button>
                <button type="button" className="btn btn-sm" onClick={() => onEnqueueJob({ action: "qa-audio", project: project.slug, ep: previewEp.short })}>
                  QA Audio
                </button>
              </div>
            </div>
          ) : null}
        </Modal>
      ) : null}

      {previewVideo ? (
        <Modal title={`Xem trước: ${previewVideo.name}`} wide onClose={() => setPreviewVideo(null)}>
          <video className="video-player" controls autoPlay src={api.mediaUrl(project.slug, previewVideo.relPath)} />
          <div className="row-between small muted mono">
            <span>{previewVideo.relPath}</span>
            <span>{formatBytes(previewVideo.sizeBytes)}</span>
          </div>
        </Modal>
      ) : null}

      {renderModalEp ? (
        <Modal title={`Render MP4 · ${project.slug} / ${renderModalEp.short}`} onClose={() => setRenderModalEp(null)}>
          <form className="stack" onSubmit={submitRender} style={{ gap: 12 }}>
            <label className="field">
              <span className="field-label">Platform Profile</span>
              <select className="select" value={renderProfile} onChange={(e) => setRenderProfile(e.target.value)}>
                {project.profiles.map((pid) => (
                  <option key={pid} value={pid}>
                    {pid}
                  </option>
                ))}
              </select>
            </label>
            <label className="field">
              <span className="field-label">Concurrency (số tab Chromium song song)</span>
              <input
                type="number"
                min={1}
                max={16}
                className="input mono"
                value={renderConcurrency}
                onChange={(e) => setRenderConcurrency(Number(e.target.value))}
              />
            </label>
            <div className="alert">
              Lệnh sẽ được xếp vào hàng đợi server:{" "}
              <code className="mono">
                python scripts/studio.py render --project {project.slug} --ep {renderModalEp.short} --profile {renderProfile} --concurrency {renderConcurrency}
              </code>
            </div>
            <div className="row" style={{ justifyContent: "flex-end" }}>
              <button type="button" className="btn" onClick={() => setRenderModalEp(null)}>
                Hủy
              </button>
              <button type="submit" className="btn btn-primary">
                <Play size={13} /> Đưa vào hàng đợi render
              </button>
            </div>
          </form>
        </Modal>
      ) : null}

      {editingMeta && metaForm ? (
        <Modal title={`Chỉnh sửa metadata: ${project.slug}`} onClose={() => setEditingMeta(false)}>
          <form className="stack" onSubmit={handleSaveMeta} style={{ gap: 12 }}>
            <label className="field">
              <span className="field-label">Tên dự án</span>
              <input className="input" value={metaForm.title} onChange={(e) => setMetaForm({ ...metaForm, title: e.target.value })} />
            </label>
            <div className="grid-2">
              <label className="field">
                <span className="field-label">Danh mục video</span>
                <select className="select" value={metaForm.category} onChange={(e) => setMetaForm({ ...metaForm, category: e.target.value })}>
                  <option value="">— Chưa phân loại —</option>
                  {catalog.categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </label>
              <label className="field">
                <span className="field-label">Loại video (video_type)</span>
                <input
                  className="input mono"
                  value={metaForm.video_type}
                  placeholder="comic-2d / cartoon-3d / data-charts"
                  onChange={(e) => setMetaForm({ ...metaForm, video_type: e.target.value })}
                />
              </label>
            </div>
            <div className="grid-2">
              <label className="field">
                <span className="field-label">Trạng thái</span>
                <select
                  className="select"
                  value={metaForm.status}
                  onChange={(e) => setMetaForm({ ...metaForm, status: e.target.value as ProjectStatus })}
                >
                  <option value="active">Hoạt động</option>
                  <option value="draft">Bản nháp</option>
                  <option value="template">Template</option>
                  <option value="archived">Lưu trữ</option>
                </select>
              </label>
              <label className="field">
                <span className="field-label">Theme</span>
                <select className="select" value={metaForm.theme} onChange={(e) => setMetaForm({ ...metaForm, theme: e.target.value })}>
                  {catalog.themes.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.id}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <label className="field">
              <span className="field-label">Tags (cách nhau bằng dấu phẩy)</span>
              <input
                className="input"
                value={metaForm.tagsText}
                placeholder="hue, lich-su, comic-2d"
                onChange={(e) => setMetaForm({ ...metaForm, tagsText: e.target.value })}
              />
            </label>
            <div className="row" style={{ justifyContent: "flex-end" }}>
              <button type="button" className="btn" onClick={() => setEditingMeta(false)}>
                Hủy
              </button>
              <button type="submit" className="btn btn-primary">
                <Save size={13} /> Lưu vào project.config.json
              </button>
            </div>
          </form>
        </Modal>
      ) : null}
    </>
  );
};
