import React, { useEffect, useState } from "react";
import { Check, ChevronRight, Film, FolderKanban, FolderPlus, Hash, Image as ImageIcon, Play, Save, Sliders, Tags } from "lucide-react";
import { api, formatBytes } from "../api/client";
import { FilterBar } from "../components/FilterBar";
import { Modal } from "../components/Modal";
import { PaginationBar } from "../components/PaginationBar";
import { PublishStatusPills } from "../components/PublishStatusPills";
import { ProjectStatusBadge } from "../components/StatusBadge";
import { VoiceSelect } from "../components/VoiceSelect";
import { PAGE_SIZE_OPTIONS } from "../constants/api";
import {
  CAPTION_BOX_MODE_OPTIONS,
  DEFAULT_SUBTITLE_PRESET,
  EPISODE_FILTER_OPTIONS,
  NO_BOX_SUBTITLE_EFFECTS,
  PROJECT_STATUS_OPTIONS,
  PUBLISH_FILTER_OPTIONS,
  SUBTITLE_EFFECT_OPTIONS,
} from "../constants/studio";
import { useDebouncedValue } from "../hooks/useDebouncedValue";
import { usePagedResource } from "../hooks/usePagedResource";
import { useUrlSearchParam } from "../hooks/usePortalRouter";
import { useClipPlayer } from "../hooks/useClipPlayer";
import { useVoiceLibrary } from "../hooks/useVoiceLibrary";
import { copyTextToClipboard, formatHashtags } from "../utils/hashtags";
import type { CatalogData, EpisodeInfo, ProjectSummary, SubtitlePresetConfig, VideoCategory } from "../types/studio";

type CategoryTab = "episodes" | "projects" | "subcategories" | "config";

type CategoryDetailPageProps = {
  category: VideoCategory;
  allCategories: VideoCategory[];
  allProjects: ProjectSummary[];
  catalog: CatalogData;
  onBack: () => void;
  onOpenCategory: (id: string) => void;
  onOpenProject: (slug: string) => void;
  onOpenEpisode: (slug: string, epId: string) => void;
  onEnqueueJob: (payload: { action: string; project?: string; ep?: string; stillId?: string; profile?: string; concurrency?: number; props?: unknown }) => void;
  onChanged: () => void;
  onToast: (msg: string) => void;
};

export const CategoryDetailPage: React.FC<CategoryDetailPageProps> = ({
  category,
  allCategories,
  allProjects,
  catalog,
  onBack,
  onOpenCategory,
  onOpenProject,
  onOpenEpisode,
  onEnqueueJob,
  onChanged,
  onToast,
}) => {
  const [label, setLabel] = useState(category.label);
  const [description, setDescription] = useState(category.description);
  const [color, setColor] = useState(category.color);
  const [defaultProfile, setDefaultProfile] = useState(category.default_profile);
  const [defaultTheme, setDefaultTheme] = useState(category.default_theme);
  const [defaultPacks, setDefaultPacks] = useState<string[]>(category.default_packs);
  const { voices } = useVoiceLibrary();
  const player = useClipPlayer(onToast);
  const [defaultVoice, setDefaultVoice] = useState(category.default_tts_voice ?? "vi-VN-HoaiMyNeural");
  const [sub, setSub] = useState({ ...DEFAULT_SUBTITLE_PRESET, ...(category.default_subtitle ?? {}) });
  const [saving, setSaving] = useState(false);
  const [applying, setApplying] = useState(false);
  const [assignSlug, setAssignSlug] = useState("");
  const [tabRaw, setTabRaw] = useUrlSearchParam("tab", "episodes");

  useEffect(() => {
    setLabel(category.label);
    setDescription(category.description);
    setColor(category.color);
    setDefaultProfile(category.default_profile);
    setDefaultTheme(category.default_theme);
    setDefaultPacks(category.default_packs);
    setDefaultVoice(category.default_tts_voice ?? "vi-VN-HoaiMyNeural");
    setSub({ ...DEFAULT_SUBTITLE_PRESET, ...(category.default_subtitle ?? {}) });
  }, [category]);

  // Build ancestor chain for recursive breadcrumbs + descendant set for recursive project listing
  const byId = new Map(allCategories.map((c) => [c.id, c]));
  const ancestors: VideoCategory[] = [];
  let curParent = category.parent_id ?? null;
  const seenAnc = new Set([category.id]);
  while (curParent && byId.has(curParent) && !seenAnc.has(curParent)) {
    seenAnc.add(curParent);
    const parentObj = byId.get(curParent)!;
    ancestors.unshift(parentObj);
    curParent = parentObj.parent_id ?? null;
  }

  const subtreeIds = new Set([category.id]);
  let added = true;
  while (added) {
    added = false;
    for (const c of allCategories) {
      if (c.parent_id && subtreeIds.has(c.parent_id) && !subtreeIds.has(c.id)) {
        subtreeIds.add(c.id);
        added = true;
      }
    }
  }

  const childCategories = allCategories.filter((c) => c.parent_id === category.id);
  const memberProjectsAll = allProjects.filter((p) => p.category && subtreeIds.has(p.category));
  const otherProjects = allProjects.filter((p) => !p.category || !subtreeIds.has(p.category));

  const [projQuery, setProjQuery] = useState("");
  const [projStatus, setProjStatus] = useState("all");
  const debouncedProjQuery = useDebouncedValue(projQuery, 220);

  const {
    items: pagedProjects,
    pagination: projPagination,
    error: projError,
    setPage: setProjPage,
    setPageSize: setProjPageSize,
    refresh: refreshProjList,
  } = usePagedResource(
    async (page, pageSize) => {
      const res = await api.getProjects({
        category: category.id,
        recursive: true,
        q: debouncedProjQuery,
        status: projStatus,
        page,
        pageSize,
      });
      return {
        items: res.projects,
        pagination: res.pagination ?? { page: 1, pageSize, total: res.projects.length, totalPages: 1, hasPrev: false, hasNext: false },
      };
    },
    [category.id, debouncedProjQuery, projStatus, allProjects.length],
    10,
  );

  const [epQuery, setEpQuery] = useState("");
  const [epFilter, setEpFilter] = useState("all");
  const [publishFilter, setPublishFilter] = useState("all");
  const debouncedEpQuery = useDebouncedValue(epQuery, 220);

  const {
    items: pagedEpisodes,
    pagination: epPagination,
    error: epError,
    setPage: setEpPage,
    setPageSize: setEpPageSize,
    refresh: refreshEpList,
  } = usePagedResource(
    async (page, pageSize) => {
      const res = await api.getCategoryEpisodes(category.id, {
        q: debouncedEpQuery,
        filter: epFilter,
        publishFilter,
        page,
        pageSize,
      });
      return { items: res.episodes, pagination: res.pagination };
    },
    [category.id, debouncedEpQuery, epFilter, publishFilter, allProjects.length],
    24,
  );

  const [previewEp, setPreviewEp] = useState<EpisodeInfo | null>(null);
  const [previewTab, setPreviewTab] = useState<"video" | "stills">("video");
  const [selectedImageIdx, setSelectedImageIdx] = useState(0);

  const openEpPreview = (ep: EpisodeInfo) => {
    setPreviewEp(ep);
    setSelectedImageIdx(0);
    if (ep.videos.length > 0) setPreviewTab("video");
    else setPreviewTab("stills");
  };
  const profileObj = catalog.profiles.find((p) => p.id === defaultProfile) ?? catalog.profiles[0];
  const [aw, ah] = profileObj?.aspect_ratio ?? [9, 16];
  const previewW = aw >= ah ? 320 : 210;
  const previewH = Math.round((previewW * ah) / aw);

  const togglePack = (packId: string) => {
    setDefaultPacks((prev) => (prev.includes(packId) ? prev.filter((p) => p !== packId) : [...prev, packId]));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await api.updateCategory(category.id, {
        label,
        description,
        color,
        default_profile: defaultProfile,
        default_theme: defaultTheme,
        default_packs: defaultPacks,
        default_tts_voice: defaultVoice || null,
        default_subtitle: sub,
      });
      onToast(`Đã lưu cấu hình danh mục "${label}"`);
      onChanged();
    } catch (err) {
      onToast(err instanceof Error ? err.message : String(err));
    } finally {
      setSaving(false);
    }
  };

  const handleApplyToProjects = async () => {
    if (memberProjectsAll.length === 0) {
      onToast("Danh mục chưa có dự án nào để áp dụng.");
      return;
    }
    setApplying(true);
    try {
      await api.updateCategory(category.id, {
        label,
        description,
        color,
        default_profile: defaultProfile,
        default_theme: defaultTheme,
        default_packs: defaultPacks,
        default_tts_voice: defaultVoice || null,
        default_subtitle: sub,
      });
      const res = await api.applyCategoryDefaults(category.id);
      onToast(`Đã đồng bộ cấu hình xuống ${res.appliedTo.length} dự án`);
      onChanged();
    } catch (err) {
      onToast(err instanceof Error ? err.message : String(err));
    } finally {
      setApplying(false);
    }
  };

  const handleAssignProject = async () => {
    if (!assignSlug) return;
    try {
      await api.patchProject(assignSlug, { category: category.id });
      setAssignSlug("");
      onToast(`Đã gắn ${assignSlug} vào danh mục "${label}"`);
      onChanged();
      refreshProjList();
    } catch (err) {
      onToast(err instanceof Error ? err.message : String(err));
    }
  };

  const showContainerBox = sub.boxMode === "pill" ? true : sub.boxMode === "none" ? false : !NO_BOX_SUBTITLE_EFFECTS.has(sub.effect);
  const activeTab: CategoryTab =
    tabRaw === "projects" || tabRaw === "config" || (tabRaw === "subcategories" && childCategories.length > 0)
      ? tabRaw
      : "episodes";
  const setActiveTab = (next: CategoryTab) => setTabRaw(next);

  return (
    <>
      <div className="detail-bar">
        <div className="detail-bar-left">
          <nav className="breadcrumbs" aria-label="Breadcrumb">
            <button type="button" className="breadcrumb-btn" onClick={onBack}>
              Danh mục video
            </button>
            {ancestors.map((anc) => (
              <React.Fragment key={anc.id}>
                <ChevronRight size={12} className="breadcrumb-sep" />
                <button type="button" className="breadcrumb-btn" onClick={() => onOpenCategory(anc.id)}>
                  {anc.label}
                </button>
              </React.Fragment>
            ))}
            <ChevronRight size={12} className="breadcrumb-sep" />
            <span className="dot" style={{ width: 8, height: 8, background: color }} />
            <span className="breadcrumb-current">{label}</span>
            <span className="mono subtle">({category.id})</span>
          </nav>
          <div className="detail-title-row">
            <h2 className="detail-title">{label}</h2>
            <span className="badge badge-neutral mono">{memberProjectsAll.length} dự án</span>
          </div>
          {description ? <div className="detail-sub">{description}</div> : null}
        </div>
        <div className="detail-bar-actions">
          {activeTab === "config" ? (
            <>
              <button type="button" className="btn btn-sm" onClick={handleApplyToProjects} disabled={applying || memberProjectsAll.length === 0}>
                <Check size={13} /> {applying ? "Đang áp dụng..." : `Áp dụng (${memberProjectsAll.length})`}
              </button>
              <button type="button" className="btn btn-sm btn-primary" onClick={handleSave} disabled={saving}>
                <Save size={13} /> {saving ? "Đang lưu..." : "Lưu cấu hình"}
              </button>
            </>
          ) : (
            <button type="button" className="btn btn-sm" onClick={() => setActiveTab("config")}>
              <Sliders size={13} /> Cấu hình mặc định
            </button>
          )}
        </div>
      </div>

      <div className="tabs" role="tablist" aria-label="Chi tiết danh mục">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "episodes"}
          className={`tab-btn row ${activeTab === "episodes" ? "active" : ""}`}
          onClick={() => setActiveTab("episodes")}
        >
          <Film size={13} /> Video &amp; Tập ({epPagination.total})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "projects"}
          className={`tab-btn row ${activeTab === "projects" ? "active" : ""}`}
          onClick={() => setActiveTab("projects")}
        >
          <FolderKanban size={13} /> Dự án / Kênh ({memberProjectsAll.length})
        </button>
        {childCategories.length > 0 ? (
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "subcategories"}
            className={`tab-btn row ${activeTab === "subcategories" ? "active" : ""}`}
            onClick={() => setActiveTab("subcategories")}
          >
            <Tags size={13} /> Danh mục con ({childCategories.length})
          </button>
        ) : null}
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "config"}
          className={`tab-btn row ${activeTab === "config" ? "active" : ""}`}
          onClick={() => setActiveTab("config")}
        >
          <Sliders size={13} /> Cấu hình mặc định
        </button>
      </div>

      {/* Tab 1: Episodes in this category */}
      {activeTab === "episodes" ? (
        <section className="card stack tab-list-shell">
          {epError ? (
          <div className="alert alert-danger row-between">
            <span>Lỗi tải danh sách tập: {epError}</span>
            <button type="button" className="btn btn-sm" onClick={refreshEpList}>
              Thử lại
            </button>
          </div>
        ) : null}
        <FilterBar
          searchValue={epQuery}
          onSearchChange={setEpQuery}
          searchPlaceholder="Tìm mã tập, tên tập, dự án..."
          filters={[
            {
              key: "filter",
              value: epFilter,
              onChange: setEpFilter,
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

        {pagedEpisodes.length === 0 ? (
          <div className="empty-state">Chưa có tập nào trong danh mục này.</div>
        ) : (
          <div className="ep-grid">
            {pagedEpisodes.map((ep) => {
              const pSlug = ep.projectSlug ?? "";
              const hasMp4 = ep.videos.length > 0;
              const hasThumb = Boolean(ep.thumbnailRelPath);
              return (
                <article key={`${pSlug}-${ep.id}`} className="ep-card">
                  <div className="ep-thumb-box" onClick={() => openEpPreview(ep)} title="Click để xem preview output">
                    {hasThumb && pSlug ? (
                      <img src={api.mediaUrl(pSlug, ep.thumbnailRelPath!)} alt={ep.title} className="ep-thumb-img" loading="lazy" />
                    ) : (
                      <div className="ep-thumb-placeholder">
                        <div className="ep-thumb-code">{ep.short.toUpperCase()}</div>
                        <div className="subtle small">{pSlug}</div>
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
                        <Play size={13} /> Xem Output
                      </span>
                    </div>
                  </div>
                  <div className="ep-body">
                    <div className="row-between" style={{ gap: 6 }}>
                      <span className="mono small subtle" title={ep.qaProfile}>
                        {pSlug} · {ep.short}
                      </span>
                      <PublishStatusPills
                        projectSlug={pSlug}
                        epId={ep.id}
                        epShort={ep.short}
                        publishKit={ep.publishKit}
                        onUpdated={() => {
                          if (publishFilter !== "all") refreshEpList();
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
                    <div className="ep-actions">
                      <div className="row" style={{ gap: 4 }}>
                        <button type="button" className="btn btn-sm" onClick={() => onOpenEpisode(pSlug, ep.id)}>
                          <Sliders size={12} /> Tuỳ chỉnh
                        </button>
                        <button type="button" className="btn btn-sm" onClick={() => openEpPreview(ep)}>
                          Output
                        </button>
                        <button
                          type="button"
                          className="btn btn-sm"
                          title={ep.hashtags && ep.hashtags.length > 0 ? `Copy hashtag: ${formatHashtags(ep.hashtags)}` : "Chưa có hashtag — bấm để cấu hình"}
                          onClick={async () => {
                            const txt = formatHashtags(ep.hashtags);
                            if (!txt) {
                              onToast("Tập này chưa có hashtag — mở Tuỳ chỉnh để thêm.");
                              onOpenEpisode(pSlug, ep.id);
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
                          onClick={() => onEnqueueJob({ action: "render-stills", project: pSlug, ep: ep.short })}
                        >
                          <ImageIcon size={12} />
                        </button>
                        <button
                          type="button"
                          className="btn btn-sm btn-primary"
                          onClick={() => onEnqueueJob({ action: "render", project: pSlug, ep: ep.short })}
                        >
                          <Play size={11} /> Render
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        <div className="tab-list-footer">
          <PaginationBar
            pagination={epPagination}
            onPageChange={setEpPage}
            onPageSizeChange={setEpPageSize}
            pageSizeOptions={[...PAGE_SIZE_OPTIONS.EPISODES]}
            itemLabel="tập"
          />
        </div>
        </section>
      ) : null}

      {/* Tab 2: Projects in this category */}
      {activeTab === "projects" ? (
        <section className="card stack tab-list-shell">
          <div className="row-between" style={{ flexWrap: "wrap", gap: 8 }}>
            <div>
              <h3 className="card-title">Dự án / Kênh trong danh mục ({projPagination.total})</h3>
              <p className="card-subtitle">Tổng hợp đệ quy từ danh mục hiện tại và các nhánh con</p>
            </div>
            {otherProjects.length > 0 ? (
              <div className="row">
                <select className="select filter-select" style={{ width: 200 }} value={assignSlug} onChange={(e) => setAssignSlug(e.target.value)}>
                  <option value="">— Gắn thêm dự án —</option>
                  {otherProjects.map((p) => (
                    <option key={p.slug} value={p.slug}>
                      {p.slug} ({p.category || "chưa gắn"})
                    </option>
                  ))}
                </select>
                <button type="button" className="btn btn-sm" disabled={!assignSlug} onClick={handleAssignProject}>
                  <FolderPlus size={13} /> Gắn vào
                </button>
              </div>
            ) : null}
          </div>
        {projError ? (
          <div className="alert alert-danger row-between">
            <span>Lỗi tải dự án: {projError}</span>
            <button type="button" className="btn btn-sm" onClick={refreshProjList}>
              Thử lại
            </button>
          </div>
        ) : null}

        <FilterBar
          searchValue={projQuery}
          onSearchChange={setProjQuery}
          searchPlaceholder="Lọc dự án trong danh mục..."
          filters={[
            {
              key: "status",
              value: projStatus,
              onChange: setProjStatus,
              options: PROJECT_STATUS_OPTIONS,
            },
          ]}
          onReset={() => {
            setProjQuery("");
            setProjStatus("all");
          }}
        />

        {pagedProjects.length === 0 ? (
          <div className="empty-state">Chưa có dự án nào khớp bộ lọc trong danh mục này.</div>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Dự án</th>
                  <th>Loại video</th>
                  <th>Profile / Theme</th>
                  <th>Trạng thái</th>
                  <th>Tập / MP4</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {pagedProjects.map((p) => {
                  const ownCat = p.category && p.category !== category.id ? byId.get(p.category) : null;
                  return (
                    <tr key={p.slug}>
                      <td>
                        <div className="row" style={{ gap: 6 }}>
                          <span style={{ fontWeight: 600 }}>{p.title}</span>
                          {ownCat ? (
                            <span className="badge badge-info" title="Thuộc danh mục con">
                              ↳ {ownCat.label}
                            </span>
                          ) : null}
                        </div>
                        <div className="mono small subtle">{p.slug}</div>
                      </td>
                      <td className="mono small">{p.videoType || p.packs.join(", ") || "custom"}</td>
                      <td className="mono small">
                        {p.defaultProfile} · {p.theme}
                      </td>
                      <td>
                        <ProjectStatusBadge status={p.status} />
                      </td>
                      <td className="mono small">
                        {p.stats.renderedEpisodes}/{p.stats.totalEpisodes} tập
                      </td>
                      <td style={{ textAlign: "right" }}>
                        <div className="row" style={{ justifyContent: "flex-end" }}>
                          <button type="button" className="btn btn-sm" onClick={() => onEnqueueJob({ action: "render-stills", project: p.slug })}>
                            <ImageIcon size={12} /> Stills
                          </button>
                          <button type="button" className="btn btn-sm btn-primary" onClick={() => onOpenProject(p.slug)}>
                            Chi tiết
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        <div className="tab-list-footer">
          <PaginationBar
            pagination={projPagination}
            onPageChange={setProjPage}
            onPageSizeChange={setProjPageSize}
            pageSizeOptions={[10, 20, 50]}
            itemLabel="dự án"
          />
        </div>
        </section>
      ) : null}

      {/* Tab 3: Direct child categories */}
      {activeTab === "subcategories" && childCategories.length > 0 ? (
        <section className="card stack">
          <div>
            <h3 className="card-title">Danh mục con ({childCategories.length})</h3>
            <p className="card-subtitle">Nhấn vào danh mục con để mở trang chi tiết nhánh con</p>
          </div>
          <div className="grid-3">
            {childCategories.map((child) => (
              <div
                key={child.id}
                className="row-between"
                onClick={() => onOpenCategory(child.id)}
                style={{
                  padding: "8px 10px",
                  background: "var(--bg-layout)",
                  border: "1px solid var(--border-color)",
                  borderLeft: `3px solid ${child.color}`,
                  cursor: "pointer",
                }}
              >
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontWeight: 700 }}>{child.label}</div>
                  <div className="mono small subtle">{child.id}</div>
                </div>
                <span className="badge badge-neutral">{child.projectCount ?? 0} dự án</span>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {/* Tab 4: Video & Subtitle Config */}
      {activeTab === "config" ? (
        <section className="card stack">
          <div>
            <h3 className="card-title">Cấu hình Video, Giọng đọc &amp; Phụ đề mặc định</h3>
            <p className="card-subtitle">Preset chuẩn áp dụng khi tạo hoặc đồng bộ dự án thuộc danh mục</p>
          </div>
        <div className="grid-2" style={{ gridTemplateColumns: "1.35fr 0.65fr", alignItems: "start" }}>
          <div className="stack" style={{ gap: 14 }}>

          <div className="grid-2">
            <label className="field">
              <span className="field-label">Tên danh mục</span>
              <input className="input" value={label} onChange={(e) => setLabel(e.target.value)} />
            </label>
            <label className="field">
              <span className="field-label">Màu nhận diện</span>
              <div className="row">
                <input
                  type="color"
                  value={color}
                  onChange={(e) => setColor(e.target.value)}
                  style={{ width: 40, height: 34, padding: 2, background: "var(--bg-layout)", border: "1px solid var(--border-strong)",  }}
                />
                <input className="input mono" value={color} onChange={(e) => setColor(e.target.value)} />
              </div>
            </label>
          </div>

          <label className="field">
            <span className="field-label">Mô tả</span>
            <input className="input" value={description} onChange={(e) => setDescription(e.target.value)} />
          </label>

          <div className="grid-3" style={{ gridTemplateColumns: "repeat(3, minmax(0, 1fr))" }}>
            <label className="field">
              <span className="field-label">Profile khung hình</span>
              <select className="select" value={defaultProfile} onChange={(e) => setDefaultProfile(e.target.value)}>
                {catalog.profiles.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.id}
                  </option>
                ))}
              </select>
            </label>
            <label className="field">
              <span className="field-label">Theme mặc định</span>
              <select className="select" value={defaultTheme} onChange={(e) => setDefaultTheme(e.target.value)}>
                {catalog.themes.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.id}
                  </option>
                ))}
              </select>
            </label>
            <div className="field">
              <span className="field-label">Giọng đọc TTS mặc định</span>
              <VoiceSelect value={defaultVoice} voices={voices} player={player} onChange={setDefaultVoice} />
            </div>
          </div>

          <div className="field">
            <span className="field-label">Loại video / Packs sử dụng</span>
            <div className="row-wrap">
              {catalog.packs.map((pack) => {
                const active = defaultPacks.includes(pack.id);
                return (
                  <button
                    key={pack.id}
                    type="button"
                    className={`btn btn-sm ${active ? "btn-primary" : ""}`}
                    onClick={() => togglePack(pack.id)}
                  >
                    {pack.id} {pack.status !== "active" ? `(${pack.status})` : ""}
                  </button>
                );
              })}
            </div>
          </div>

          <div style={{ borderTop: "1px solid var(--border-color)", paddingTop: 14 }}>
            <h4 style={{ margin: "0 0 10px", fontSize: 13.5 }}>Preset Phụ đề (CapCut / Classic)</h4>
            <div className="grid-2">
              <label className="field">
                <span className="field-label">Hiệu ứng chữ</span>
                <select
                  className="select"
                  value={sub.effect}
                  onChange={(e) => setSub({ ...sub, effect: e.target.value as NonNullable<SubtitlePresetConfig["effect"]> })}
                >
                  {SUBTITLE_EFFECT_OPTIONS.map((ef) => (
                    <option key={ef.value} value={ef.value}>
                      {ef.label}
                    </option>
                  ))}
                </select>
              </label>
              <label className="field">
                <span className="field-label">Kiểu hộp nền (Box Mode)</span>
                <select
                  className="select"
                  value={sub.boxMode}
                  onChange={(e) => setSub({ ...sub, boxMode: e.target.value as NonNullable<SubtitlePresetConfig["boxMode"]> })}
                >
                  {CAPTION_BOX_MODE_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className="grid-3" style={{ gridTemplateColumns: "repeat(3, minmax(0, 1fr))", marginTop: 10 }}>
              <label className="field">
                <span className="field-label">Tỉ lệ cỡ chữ ({sub.fontSizeScale}x)</span>
                <input
                  type="number"
                  step={0.05}
                  min={0.6}
                  max={1.8}
                  className="input mono"
                  value={sub.fontSizeScale}
                  onChange={(e) => setSub({ ...sub, fontSizeScale: Number(e.target.value) || 1 })}
                />
              </label>
              <label className="field">
                <span className="field-label">Vị trí đáy ({Math.round(sub.bottomRatio * 100)}%)</span>
                <input
                  type="number"
                  step={0.01}
                  min={0.02}
                  max={0.55}
                  className="input mono"
                  value={sub.bottomRatio}
                  onChange={(e) => setSub({ ...sub, bottomRatio: Number(e.target.value) || 0.05 })}
                />
              </label>
              <label className="field">
                <span className="field-label">Số từ / dòng</span>
                <input
                  type="number"
                  min={2}
                  max={10}
                  className="input mono"
                  value={sub.maxWordsPerLine}
                  onChange={(e) => setSub({ ...sub, maxWordsPerLine: Number(e.target.value) || 5 })}
                />
              </label>
            </div>

            <div className="grid-4" style={{ gridTemplateColumns: "repeat(4, minmax(0, 1fr))", marginTop: 10 }}>
              <label className="field">
                <span className="field-label">Màu chữ</span>
                <input type="color" value={sub.textColor} onChange={(e) => setSub({ ...sub, textColor: e.target.value })} style={{ width: "100%", height: 34, background: "var(--bg-layout)", border: "1px solid var(--border-strong)",  }} />
              </label>
              <label className="field">
                <span className="field-label">Highlight</span>
                <input type="color" value={sub.highlightColor} onChange={(e) => setSub({ ...sub, highlightColor: e.target.value })} style={{ width: "100%", height: 34, background: "var(--bg-layout)", border: "1px solid var(--border-strong)",  }} />
              </label>
              <label className="field">
                <span className="field-label">Màu hộp</span>
                <input type="color" value={sub.boxColor} onChange={(e) => setSub({ ...sub, boxColor: e.target.value })} style={{ width: "100%", height: 34, background: "var(--bg-layout)", border: "1px solid var(--border-strong)",  }} />
              </label>
              <label className="field">
                <span className="field-label">Viền chữ</span>
                <input type="color" value={sub.strokeColor} onChange={(e) => setSub({ ...sub, strokeColor: e.target.value })} style={{ width: "100%", height: 34, background: "var(--bg-layout)", border: "1px solid var(--border-strong)",  }} />
              </label>
            </div>

            <div className="row" style={{ marginTop: 10 }}>
              <label className="row small" style={{ cursor: "pointer" }}>
                <input type="checkbox" checked={sub.uppercase} onChange={(e) => setSub({ ...sub, uppercase: e.target.checked })} />
                <span>In hoa toàn bộ phụ đề (UPPERCASE)</span>
              </label>
            </div>
          </div>
        </div>

        {/* Live Subtitle & Aspect Preview */}
        <div className="stack" style={{ position: "sticky", top: 56, padding: 12, background: "var(--bg-layout)", border: "1px solid var(--border-color)" }}>
          <div>
            <h3 className="card-title">Preview Khung hình & Phụ đề</h3>
            <p className="card-subtitle mono">
              {profileObj?.id} · {aw}:{ah} ({profileObj?.min_resolution?.[0]}×{profileObj?.min_resolution?.[1]})
            </p>
          </div>
          <div
            style={{
              width: previewW,
              height: previewH,
              margin: "6px auto",
              border: "2px solid var(--border-strong)",
              background: "linear-gradient(160deg, #1b2234 0%, #10141d 60%, #1c1926 100%)",
              position: "relative",
              overflow: "hidden",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <span className="subtle small mono" style={{ opacity: 0.45 }}>
              {aw}:{ah} Stage
            </span>
            <div
              style={{
                position: "absolute",
                left: 12,
                right: 12,
                bottom: `${Math.min(55, Math.max(2, sub.bottomRatio * 100))}%`,
                display: "flex",
                justifyContent: "center",
              }}
            >
              <div
                style={{
                  background: showContainerBox ? sub.boxColor : "transparent",
                  color: sub.textColor,
                  padding: showContainerBox ? "6px 10px" : "2px 4px",
                  border: showContainerBox ? `2px solid ${sub.strokeColor}` : "none",
                  fontWeight: sub.fontWeight,
                  fontSize: Math.round(13 * sub.fontSizeScale),
                  textAlign: "center",
                  textTransform: sub.uppercase ? "uppercase" : "none",
                  textShadow: !showContainerBox ? `0 1px 4px ${sub.strokeColor}, 0 0 2px ${sub.strokeColor}` : "none",
                }}
              >
                <span>Phụ đề </span>
                <span
                  style={{
                    color: sub.effect === "capcut_box_word" ? "#111" : sub.highlightColor,
                    background: sub.effect === "capcut_box_word" ? sub.highlightColor : "transparent",
                    padding: sub.effect === "capcut_box_word" ? "1px 4px" : 0,
                    }}
                >
                  mẫu
                </span>
                <span> tiếng Việt</span>
              </div>
            </div>
          </div>
          <div className="small subtle" style={{ textAlign: "center" }}>
            Giọng đọc: <span className="mono">{defaultVoice}</span>
          </div>
        </div>
      </div>
        </section>
      ) : null}

      {previewEp ? (
        <Modal title={`Output · ${previewEp.projectSlug} / ${previewEp.short.toUpperCase()} — ${previewEp.title}`} wide onClose={() => setPreviewEp(null)}>
          <div className="row-between" style={{ flexWrap: "wrap" }}>
            <div className="tabs" style={{ borderBottom: "none", paddingBottom: 0 }}>
              <button type="button" className={`tab-btn ${previewTab === "video" ? "active" : ""}`} onClick={() => setPreviewTab("video")}>
                Video MP4 ({previewEp.videos.length})
              </button>
              <button type="button" className={`tab-btn ${previewTab === "stills" ? "active" : ""}`} onClick={() => setPreviewTab("stills")}>
                Stills & Frames ({previewEp.previewImages.length})
              </button>
            </div>
            <div className="row">
              <button type="button" className="btn btn-sm" onClick={() => { setPreviewEp(null); onOpenEpisode(previewEp.projectSlug ?? "", previewEp.id); }}>
                <Sliders size={12} /> Studio & Agent
              </button>
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => onEnqueueJob({ action: "render-stills", project: previewEp.projectSlug, ep: previewEp.short })}
              >
                <ImageIcon size={12} /> Render Stills
              </button>
              <button
                type="button"
                className="btn btn-sm btn-primary"
                onClick={() => onEnqueueJob({ action: "render", project: previewEp.projectSlug, ep: previewEp.short })}
              >
                <Play size={12} /> Render MP4
              </button>
            </div>
          </div>

          {previewTab === "video" ? (
            previewEp.videos.length > 0 && previewEp.projectSlug ? (
              <div className="stack">
                <video className="video-player" controls autoPlay src={api.mediaUrl(previewEp.projectSlug, previewEp.videos[0].relPath)} />
                <div className="row-between small muted mono">
                  <span>{previewEp.videos[0].relPath}</span>
                  <span>{formatBytes(previewEp.videos[0].sizeBytes)}</span>
                </div>
              </div>
            ) : (
              <div className="empty-state stack" style={{ alignItems: "center" }}>
                <div>Chưa có file MP4 output trên đĩa cho tập này.</div>
                <div className="row">
                  <button
                    type="button"
                    className="btn btn-sm"
                    onClick={() => onEnqueueJob({ action: "render-stills", project: previewEp.projectSlug, ep: previewEp.short })}
                  >
                    <ImageIcon size={12} /> Render Stills PNG
                  </button>
                  <button
                    type="button"
                    className="btn btn-sm btn-primary"
                    onClick={() => onEnqueueJob({ action: "render", project: previewEp.projectSlug, ep: previewEp.short })}
                  >
                    <Play size={12} /> Render MP4 ngay
                  </button>
                </div>
              </div>
            )
          ) : null}

          {previewTab === "stills" && previewEp.projectSlug ? (
            previewEp.previewImages.length > 0 ? (
              <div className="stack">
                <div style={{ background: "var(--bg-layout)", border: "1px solid var(--border-color)", padding: 10, display: "flex", justifyContent: "center" }}>
                  <img
                    src={api.mediaUrl(previewEp.projectSlug, previewEp.previewImages[selectedImageIdx] ?? previewEp.previewImages[0])}
                    alt={previewEp.title}
                    style={{ maxHeight: 400, maxWidth: "100%", objectFit: "contain" }}
                  />
                </div>
                <div className="preview-gallery-strip">
                  {previewEp.previewImages.map((img, idx) => (
                    <button
                      key={img}
                      type="button"
                      className={`preview-thumb-item ${idx === selectedImageIdx ? "active" : ""}`}
                      onClick={() => setSelectedImageIdx(idx)}
                    >
                      <img src={api.mediaUrl(previewEp.projectSlug!, img)} alt="" loading="lazy" />
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="empty-state">
                Chưa có ảnh preview.{" "}
                <button
                  type="button"
                  className="btn btn-sm btn-primary"
                  onClick={() => onEnqueueJob({ action: "render-stills", project: previewEp.projectSlug, ep: previewEp.short })}
                >
                  Render Stills ngay
                </button>
              </div>
            )
          ) : null}
        </Modal>
      ) : null}
    </>
  );
};
