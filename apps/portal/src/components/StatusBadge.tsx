import React from "react";
import { JOB_STATUS_META, PROJECT_STATUS_META } from "../constants/studio";
import type { JobStatus, ProjectStatus } from "../types/studio";

export const JobStatusBadge: React.FC<{ status: JobStatus }> = ({ status }) => {
  const item = JOB_STATUS_META[status] ?? { cls: "badge-neutral", label: status };
  return <span className={`badge ${item.cls}`}>{item.label}</span>;
};

export const ProjectStatusBadge: React.FC<{ status: ProjectStatus }> = ({ status }) => {
  const item = PROJECT_STATUS_META[status] ?? { cls: "badge-neutral", label: status };
  return <span className={`badge ${item.cls}`}>{item.label}</span>;
};

export const PackStatusBadge: React.FC<{ status: string }> = ({ status }) => {
  if (status === "active") return <span className="badge badge-success">Active</span>;
  if (status === "stub") return <span className="badge badge-warning">Stub / Sắp mở rộng</span>;
  return <span className="badge badge-neutral">{status}</span>;
};
