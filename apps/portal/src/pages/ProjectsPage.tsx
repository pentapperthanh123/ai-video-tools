import React, { useMemo, useState } from "react";
import { ArrowRight, Image as ImageIcon, ShieldAlert } from "lucide-react";
import { api } from "../api/client";
import { FilterBar } from "../components/FilterBar";
import { PaginationBar } from "../components/PaginationBar";
import { ProjectStatusBadge } from "../components/StatusBadge";
import { PAGE_SIZE_OPTIONS } from "../constants/api";
import { PROJECT_STATUS_OPTIONS } from "../constants/studio";
import { useDebouncedValue } from "../hooks/useDebouncedValue";
import { usePagedResource } from "../hooks/usePagedResource";
import type { ProjectSummary, VideoCategory } from "../types/studio";

type ProjectsPageProps = {
  projects: ProjectSummary[];
  categories: VideoCategory[];
  onOpenProject: (slug: string) => void;
  onRunAudit: (slug: string) => void;
  onRenderStills: (slug: string) => void;
};

export const ProjectsPage: React.FC<ProjectsPageProps> = ({
  projects,
  categories,
  onOpenProject,
  onRunAudit,
  onRenderStills,
}) => {
  const [query, setQuery] = useState("");
  const [catFilter, setCatFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const debouncedQuery = useDebouncedValue(query, 220);

  const videoTypes = useMemo(() => {
    const set = new Set<string>();
    for (const p of projects) {
      if (p.videoType) set.add(p.videoType);
    }
    return [...set].sort();
  }, [projects]);

  const {
    items: pagedProjects,
    pagination,
    setPage,
    setPageSize,
  } = usePagedResource(
    async (page, pageSize) => {
      const res = await api.getProjects({
        q: debouncedQuery,
        category: catFilter,
        recursive: true,
        status: statusFilter,
        videoType: typeFilter,
        page,
        pageSize,
      });
      return {
        items: res.projects,
        pagination: res.pagination ?? { page: 1, pageSize, total: res.projects.length, totalPages: 1, hasPrev: false, hasNext: false },
      };
    },
    [debouncedQuery, catFilter, statusFilter, typeFilter, projects.length],
    12,
  );

  return (
    <div className="list-page-shell">
      <div className="list-page-filter">
        <FilterBar
          searchValue={query}
          onSearchChange={setQuery}
          searchPlaceholder="Tìm dự án, slug, tag..."
          filters={[
            {
              key: "category",
              value: catFilter,
              onChange: setCatFilter,
              options: [
                { value: "all", label: "Tất cả danh mục" },
                ...categories.map((c) => ({ value: c.id, label: `${"— ".repeat(c.depth ?? 0)}${c.label}` })),
              ],
            },
            {
              key: "videoType",
              value: typeFilter,
              onChange: setTypeFilter,
              options: [{ value: "all", label: "Tất cả loại video" }, ...videoTypes.map((vt) => ({ value: vt, label: vt }))],
            },
            {
              key: "status",
              value: statusFilter,
              onChange: setStatusFilter,
              options: PROJECT_STATUS_OPTIONS,
            },
          ]}
          onReset={() => {
            setQuery("");
            setCatFilter("all");
            setTypeFilter("all");
            setStatusFilter("all");
          }}
        />
      </div>

      <div className="list-page-scroll">
        {pagedProjects.length === 0 ? (
          <div className="card empty-state">Không tìm thấy dự án nào khớp bộ lọc.</div>
        ) : (
          <div className="grid-3">
            {pagedProjects.map((p) => {
              const cat = categories.find((c) => c.id === p.category);
              return (
                <div key={p.slug} className="card project-card" style={{ gap: 9 }}>
                  <div className="row-between" style={{ alignItems: "flex-start" }}>
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontWeight: 700, fontSize: 14 }}>{p.title}</div>
                      <div className="mono small subtle">{p.slug}</div>
                    </div>
                    <ProjectStatusBadge status={p.status} />
                  </div>

                  <div className="tag-row">
                    {cat ? (
                      <span className="badge badge-neutral">
                        <span className="dot" style={{ background: cat.color }} />
                        {cat.label}
                      </span>
                    ) : null}
                    {p.videoType ? <span className="badge badge-accent">{p.videoType}</span> : null}
                    <span className="badge badge-info">{p.defaultProfile}</span>
                    <span className="badge badge-neutral">{p.theme}</span>
                    {p.channel?.blueprint ? <span className="badge badge-accent" title="blueprint">bp: {p.channel.blueprint}</span> : null}
                  </div>

                  <div className="grid-2" style={{ gap: 6, background: "var(--bg-layout)", padding: "8px 10px", border: "1px solid var(--border-color)" }}>
                    <div>
                      <div className="subtle small">Tập đã render</div>
                      <div className="mono" style={{ fontWeight: 700 }}>
                        {p.stats.renderedEpisodes}/{p.stats.totalEpisodes}
                      </div>
                    </div>
                    <div>
                      <div className="subtle small">Audio / SRT</div>
                      <div className="mono" style={{ fontWeight: 700 }}>
                        {p.stats.readyAudioEpisodes} / {p.stats.readySubsEpisodes}
                      </div>
                    </div>
                  </div>

                  {p.tags.length > 0 ? (
                    <div className="tag-row">
                      {p.tags.map((t) => (
                        <span key={t} className="small subtle mono">
                          #{t}
                        </span>
                      ))}
                    </div>
                  ) : null}

                  {p.stats.auditProblems !== null && p.stats.auditProblems > 0 ? (
                    <div className="row small" style={{ color: "var(--color-warning-text)" }}>
                      <ShieldAlert size={13} /> {p.stats.auditProblems} cảnh báo từ lần audit gần nhất
                    </div>
                  ) : null}

                  <div className="row-between" style={{ marginTop: "auto", paddingTop: 7, borderTop: "1px solid var(--border-color)" }}>
                    <div className="row">
                      <button type="button" className="btn btn-sm" onClick={() => onRenderStills(p.slug)}>
                        <ImageIcon size={12} /> Stills
                      </button>
                      <button type="button" className="btn btn-sm" onClick={() => onRunAudit(p.slug)}>
                        Audit
                      </button>
                    </div>
                    <button type="button" className="btn btn-sm btn-primary" onClick={() => onOpenProject(p.slug)}>
                      Quản lý <ArrowRight size={13} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="list-page-footer">
        <PaginationBar
          pagination={pagination}
          onPageChange={setPage}
          onPageSizeChange={setPageSize}
          pageSizeOptions={[...PAGE_SIZE_OPTIONS.PROJECTS]}
          itemLabel="dự án"
        />
      </div>
    </div>
  );
};
