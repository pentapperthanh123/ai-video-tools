import React, { useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, ChevronDown, ChevronUp, ListVideo, RotateCcw, Square, X } from "lucide-react";
import { formatTime } from "../api/client";
import { JOB_STATUS } from "../constants/studio";
import { useJobDetail } from "../hooks/useJobDetail";
import type { JobRecord } from "../types/studio";
import { JobStatusBadge } from "./StatusBadge";

type JobsPopoverProps = {
  jobs: JobRecord[];
  activeCount: number;
  onCancel: (id: string) => void;
  onRerun: (job: JobRecord) => void;
  onOpenFullQueue: () => void;
};

function extractPercent(text?: string | null): number | null {
  if (!text) return null;
  const m = /(\d{1,3})%/.exec(text);
  if (!m) return null;
  const n = Number(m[1]);
  return Number.isFinite(n) && n >= 0 && n <= 100 ? n : null;
}

export const JobsPopover: React.FC<JobsPopoverProps> = ({ jobs, activeCount, onCancel, onRerun, onOpenFullQueue }) => {
  const [open, setOpen] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const wrapRef = useRef<HTMLDivElement>(null);

  const expandedJob = useJobDetail(open ? expandedId : null);

  useEffect(() => {
    if (!open) return;
    const onMouseDown = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("mousedown", onMouseDown);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("mousedown", onMouseDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const sortedJobs = useMemo(() => {
    const rank = (s: JobRecord["status"]) => (s === JOB_STATUS.RUNNING ? 0 : s === JOB_STATUS.QUEUED ? 1 : 2);
    return [...jobs].sort((a, b) => rank(a.status) - rank(b.status)).slice(0, 8);
  }, [jobs]);

  if (activeCount === 0 && jobs.length === 0 && !open) return null;

  return (
    <div ref={wrapRef} className="jobs-popover-wrap">
      <button
        type="button"
        className={`btn btn-sm ${activeCount > 0 ? "jobs-trigger-active" : ""}`}
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        title="Xem tiến trình & hàng đợi ngay tại đây"
      >
        {activeCount > 0 ? (
          <>
            <span className="dot jobs-dot-pulse" style={{ background: "var(--color-primary)" }} />
            <span>{activeCount} job đang chạy</span>
          </>
        ) : (
          <>
            <ListVideo size={13} />
            <span>Tiến trình ({jobs.length})</span>
          </>
        )}
      </button>

      {open ? (
        <div className="jobs-popover" role="dialog" aria-label="Tiến trình render & tác vụ">
          <div className="jobs-popover-head">
            <div>
              <div className="jobs-popover-title">Tiến trình & Hàng đợi</div>
              <div className="small subtle">
                {activeCount > 0 ? `${activeCount} đang xử lý` : "Không có job đang chạy"} · {jobs.length} gần đây
              </div>
            </div>
            <div className="row" style={{ gap: 4 }}>
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => {
                  setOpen(false);
                  onOpenFullQueue();
                }}
              >
                Trang hàng đợi <ArrowRight size={12} />
              </button>
              <button type="button" className="btn btn-sm" onClick={() => setOpen(false)} aria-label="Đóng popover">
                <X size={13} />
              </button>
            </div>
          </div>

          <div className="jobs-popover-body">
            {sortedJobs.length === 0 ? (
              <div className="empty-state" style={{ padding: "24px 12px" }}>
                Chưa có job nào được chạy từ portal.
              </div>
            ) : (
              sortedJobs.map((j) => {
                const isRunning = j.status === JOB_STATUS.RUNNING;
                const isActive = isRunning || j.status === JOB_STATUS.QUEUED;
                const pct = isRunning ? extractPercent(j.lastLog) : null;
                const isExpanded = expandedId === j.id;
                const tailLogs = isExpanded ? (expandedJob?.logs ?? []).slice(-18) : [];

                return (
                  <div key={j.id} className={`jobs-popover-item ${isActive ? "is-active" : ""}`}>
                    <div className="row-between" style={{ gap: 8 }}>
                      <div style={{ fontWeight: 600, fontSize: 12.5, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                        {j.label}
                      </div>
                      <JobStatusBadge status={j.status} />
                    </div>

                    <div className="row-between small muted" style={{ marginTop: 3 }}>
                      <span className="mono">
                        {j.project || "workspace"}
                        {j.ep ? ` / ${j.ep}` : ""}
                        {j.profile ? ` · ${j.profile}` : ""}
                      </span>
                      <span>
                        {j.durationSec !== null ? `${j.durationSec}s · ` : ""}
                        {formatTime(j.createdAt)}
                      </span>
                    </div>

                    {isRunning ? (
                      <div className="jobs-progress-track" title={pct !== null ? `${pct}%` : "Đang chạy"}>
                        {pct !== null ? (
                          <div className="jobs-progress-fill" style={{ width: `${pct}%` }} />
                        ) : (
                          <div className="jobs-progress-indeterminate" />
                        )}
                      </div>
                    ) : null}

                    {j.lastLog ? <div className="jobs-last-log mono">{j.lastLog}</div> : null}
                    {j.error ? (
                      <div className="small" style={{ color: "var(--color-error-text)", marginTop: 4 }}>
                        {j.error}
                      </div>
                    ) : null}

                    <div className="row-between" style={{ marginTop: 6 }}>
                      <button
                        type="button"
                        className="btn btn-sm"
                        style={{ height: 24, padding: "0 8px", fontSize: 11.5 }}
                        onClick={() => setExpandedId(isExpanded ? null : j.id)}
                      >
                        {isExpanded ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
                        {isExpanded ? "Ẩn log" : `Log (${j.logCount ?? 0})`}
                      </button>

                      {isActive ? (
                        <button
                          type="button"
                          className="btn btn-sm btn-danger"
                          style={{ height: 24, padding: "0 8px", fontSize: 11.5 }}
                          onClick={() => onCancel(j.id)}
                        >
                          <Square size={11} /> Hủy
                        </button>
                      ) : (
                        <button
                          type="button"
                          className="btn btn-sm"
                          style={{ height: 24, padding: "0 8px", fontSize: 11.5 }}
                          onClick={() => onRerun(j)}
                        >
                          <RotateCcw size={11} /> Chạy lại
                        </button>
                      )}
                    </div>

                    {isExpanded ? (
                      <pre className="jobs-inline-log mono">
                        {tailLogs.length > 0 ? tailLogs.join("\n") : "Đang tải log..."}
                      </pre>
                    ) : null}
                  </div>
                );
              })
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
};

