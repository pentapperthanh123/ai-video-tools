import React from "react";
import { FileText, Folder } from "lucide-react";
import { formatTime, type EnqueueJobPayload } from "../api/client";
import { ReferenceLabPanel } from "../components/ReferenceLabPanel";
import type { ContentStage, JobRecord } from "../types/studio";

export const ContentPipelinePage: React.FC<{
  stages: ContentStage[];
  onEnqueueJob: (payload: EnqueueJobPayload) => Promise<JobRecord | null>;
}> = ({ stages, onEnqueueJob }) => {
  return (
    <>
      <div className="alert">
        Tổng quan kịch bản 4 bước trong <code className="mono">content/01_inbox</code> → <code className="mono">04_ready</code> trước khi đưa vào render trên Remotion.
      </div>
      <div className="grid-4">
        {stages.map((stage) => (
          <div key={stage.key} className="kanban-col">
            <div className="row-between">
              <div>
                <div style={{ fontWeight: 700, fontSize: 13 }}>{stage.label}</div>
                <div className="mono small subtle">{stage.key}</div>
              </div>
              <span className="badge badge-neutral">{stage.items.length}</span>
            </div>
            {stage.items.length === 0 ? (
              <div className="subtle small" style={{ padding: "14px 4px", textAlign: "center" }}>
                Trống
              </div>
            ) : (
              stage.items.map((item) => (
                <div key={`${item.channel ?? "_"}/${item.name}`} className="kanban-item stack" style={{ gap: 6 }}>
                  <div className="row" style={{ alignItems: "flex-start" }}>
                    {item.isDirectory ? <Folder size={14} className="subtle" /> : <FileText size={14} className="subtle" />}
                    <div className="mono small" style={{ fontWeight: 600, wordBreak: "break-word" }}>
                      {item.name}
                    </div>
                  </div>
                  <div className="subtle small">{item.files.length} file · {formatTime(item.modifiedAt)}</div>
                  <div className="row-wrap" style={{ gap: 4 }}>
                    {item.channel ? <span className="badge badge-accent">{item.channel}</span> : <span className="badge badge-neutral">legacy</span>}
                    {item.targetProject ? <span className="badge badge-info">→ projects/{item.targetProject}</span> : null}
                  </div>
                </div>
              ))
            )}
          </div>
        ))}
      </div>
      <ReferenceLabPanel onEnqueueJob={onEnqueueJob} />
    </>
  );
};
