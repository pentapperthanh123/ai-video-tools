import React, { useEffect, useMemo, useState } from "react";
import { RefreshCw, RotateCcw, Square, Terminal } from "lucide-react";
import { api, formatTime } from "../api/client";
import { FilterBar } from "../components/FilterBar";
import { PaginationBar } from "../components/PaginationBar";
import { JobStatusBadge } from "../components/StatusBadge";
import { PAGE_SIZE_OPTIONS } from "../constants/api";
import { JOB_STATUS, JOB_STATUS_META } from "../constants/studio";
import { useDebouncedValue } from "../hooks/useDebouncedValue";
import { useJobDetail } from "../hooks/useJobDetail";
import { usePagedResource } from "../hooks/usePagedResource";
import type { JobRecord, JobStatus, ProjectSummary } from "../types/studio";

type RenderQueuePageProps = {
  jobs: JobRecord[];
  projects: ProjectSummary[];
  onRefresh: () => void;
  onCancel: (id: string) => void;
  onRerun: (job: JobRecord) => void;
};

export const RenderQueuePage: React.FC<RenderQueuePageProps> = ({ jobs, projects, onRefresh, onCancel, onRerun }) => {
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [projectFilter, setProjectFilter] = useState("all");
  const [actionFilter, setActionFilter] = useState("all");
  const debouncedQuery = useDebouncedValue(query, 220);

  const actionOptions = useMemo(() => {
    const set = new Set(jobs.map((j) => j.action));
    return [...set].sort();
  }, [jobs]);

  const {
    items: pagedJobs,
    pagination,
    setPage,
    setPageSize,
    refresh: refreshPaged,
  } = usePagedResource(
    async (page, pageSize) => {
      const res = await api.getJobs({
        q: debouncedQuery,
        status: statusFilter,
        project: projectFilter,
        action: actionFilter,
        page,
        pageSize,
      });
      return {
        items: res.jobs,
        pagination: res.pagination ?? { page: 1, pageSize, total: res.jobs.length, totalPages: 1, hasPrev: false, hasNext: false },
      };
    },
    [debouncedQuery, statusFilter, projectFilter, actionFilter, jobs.length, jobs[0]?.status],
    15,
  );

  const [selectedId, setSelectedId] = useState<string | null>(pagedJobs[0]?.id ?? jobs[0]?.id ?? null);
  const selectedDetail = useJobDetail(selectedId);

  useEffect(() => {
    if (!selectedId && pagedJobs.length > 0) setSelectedId(pagedJobs[0].id);
  }, [pagedJobs, selectedId]);

  return (
    <div className="list-page-shell">
      <div className="list-page-filter">
        <FilterBar
          searchValue={query}
          onSearchChange={setQuery}
          searchPlaceholder="Tìm job, tập, profile..."
          filters={[
            {
              key: "status",
              value: statusFilter,
              onChange: setStatusFilter,
              options: [
                { value: "all", label: "Mọi trạng thái" },
                ...(Object.entries(JOB_STATUS_META) as Array<[JobStatus, { label: string }]>).map(([value, meta]) => ({
                  value,
                  label: meta.label,
                })),
              ],
            },
            {
              key: "project",
              value: projectFilter,
              onChange: setProjectFilter,
              options: [{ value: "all", label: "Mọi dự án" }, ...projects.map((p) => ({ value: p.slug, label: p.slug }))],
            },
            {
              key: "action",
              value: actionFilter,
              onChange: setActionFilter,
              options: [{ value: "all", label: "Mọi lệnh" }, ...actionOptions.map((a) => ({ value: a, label: a }))],
            },
          ]}
          onReset={() => {
            setQuery("");
            setStatusFilter("all");
            setProjectFilter("all");
            setActionFilter("all");
          }}
          rightSlot={
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => {
                onRefresh();
                refreshPaged();
              }}
            >
              <RefreshCw size={13} /> Làm mới
            </button>
          }
        />
      </div>

      <div className="list-page-scroll">
        <div className="grid-2" style={{ gridTemplateColumns: "1.1fr 0.9fr", alignItems: "start" }}>
        <section className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Hàng đợi xử lý ({pagination.total})</h2>
              <p className="card-subtitle">Chạy tuần tự để tránh quá tải Chromium / FFmpeg</p>
            </div>
          </div>

          {pagedJobs.length === 0 ? (
            <div className="empty-state">Không có job nào khớp bộ lọc.</div>
          ) : (
            <div className="stack" style={{ gap: 6 }}>
              {pagedJobs.map((j) => (
                <div
                  key={j.id}
                  onClick={() => setSelectedId(j.id)}
                  style={{
                    padding: "8px 10px",
                    cursor: "pointer",
                    background: selectedId === j.id ? "var(--bg-hover)" : "var(--bg-layout)",
                    border: `1px solid ${selectedId === j.id ? "var(--color-primary)" : "var(--border-color)"}`,
                  }}
                >
                  <div className="row-between">
                    <div style={{ fontWeight: 600 }}>{j.label}</div>
                    <JobStatusBadge status={j.status} />
                  </div>
                  <div className="mono small subtle" style={{ marginTop: 2 }}>
                    {j.action}
                    {j.project ? ` · ${j.project}` : ""}
                    {j.ep ? ` / ${j.ep}` : ""}
                    {j.profile ? ` · ${j.profile}` : ""}
                  </div>
                  <div className="row-between" style={{ marginTop: 6 }}>
                    <span className="small subtle">
                      {formatTime(j.createdAt)} {j.durationSec !== null ? `· ${j.durationSec}s` : ""}
                    </span>
                    <div className="row" onClick={(e) => e.stopPropagation()}>
                      {j.status === JOB_STATUS.QUEUED || j.status === JOB_STATUS.RUNNING ? (
                        <button type="button" className="btn btn-sm btn-danger" onClick={() => onCancel(j.id)}>
                          <Square size={11} /> Hủy
                        </button>
                      ) : (
                        <button type="button" className="btn btn-sm" onClick={() => onRerun(j)}>
                          <RotateCcw size={11} /> Chạy lại
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="card" style={{ position: "sticky", top: 60 }}>
          <div className="card-header">
            <div className="row">
              <Terminal size={15} />
              <div>
                <h2 className="card-title">Log chi tiết</h2>
                <p className="card-subtitle mono">{selectedDetail?.id ?? "Chọn một job bên trái"}</p>
              </div>
            </div>
            {selectedDetail ? <JobStatusBadge status={selectedDetail.status} /> : null}
          </div>
          {selectedDetail ? (
            <div className="stack" style={{ gap: 8 }}>
              {selectedDetail.error ? <div className="alert alert-danger">{selectedDetail.error}</div> : null}
              <div className="log-terminal">{(selectedDetail.logs ?? []).join("\n") || "(chưa có log)"}</div>
            </div>
          ) : (
            <div className="empty-state">Chọn một job để xem log stdout/stderr.</div>
          )}
        </section>
        </div>
      </div>

      <div className="list-page-footer">
        <PaginationBar
          pagination={pagination}
          onPageChange={setPage}
          onPageSizeChange={setPageSize}
          pageSizeOptions={[...PAGE_SIZE_OPTIONS.JOBS]}
          itemLabel="job"
        />
      </div>
    </div>
  );
};
