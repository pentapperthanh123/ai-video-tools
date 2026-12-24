import React, { useEffect, useState } from "react";
import { api } from "../api/client";
import type { EpisodeInfo, ProjectSummary, VieneuTuning, VoiceInfo } from "../types/studio";
import { Modal } from "./Modal";
import { isTuningCustomized } from "./VoiceTuningControls";

type Props = {
  voice: VoiceInfo;
  projects: ProjectSummary[];
  tuning?: VieneuTuning;
  rate?: number;
  onClose: () => void;
  onApplied: (message: string) => void;
  onOpenEpisode: (project: string, ep: string) => void;
};

export const VoiceApplyModal: React.FC<Props> = ({ voice, projects, tuning, rate, onClose, onApplied, onOpenEpisode }) => {
  const [project, setProject] = useState(projects[0]?.slug ?? "");
  const [ep, setEp] = useState("");
  const [episodes, setEpisodes] = useState<EpisodeInfo[]>([]);
  const [includeTuning, setIncludeTuning] = useState(true);
  const [busy, setBusy] = useState(false);
  const [doneEp, setDoneEp] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const hasTuning = Boolean((tuning && isTuningCustomized(tuning)) || (rate !== undefined && Math.abs(rate - 1) > 1e-3));

  useEffect(() => {
    let live = true;
    setEp("");
    setEpisodes([]);
    if (project) {
      api
        .getProject(project)
        .then((r) => live && setEpisodes(r.project.episodes))
        .catch((err) => live && setError(err instanceof Error ? err.message : String(err)));
    }
    return () => {
      live = false;
    };
  }, [project]);

  const apply = async () => {
    setBusy(true);
    setError(null);
    try {
      const voPatch =
        ep && includeTuning && hasTuning
          ? {
              ...(tuning ?? {}),
              ...(rate !== undefined && Math.abs(rate - 1) > 1e-3 ? { tempo: Number(rate.toFixed(2)) } : {}),
            }
          : undefined;
      await api.applyVoice({ voice: voice.id, project, ...(ep ? { ep } : {}), ...(voPatch ? { vo: voPatch } : {}) });
      onApplied(ep ? `Đã chọn ${voice.name} cho ${project}/${ep}` : `${voice.name} là giọng mặc định của ${project}`);
      if (ep) setDoneEp(ep);
      else onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal title={`Dùng giọng ${voice.name}`} onClose={onClose}>
      {doneEp ? (
        <>
          <div className="alert alert-success">Đã lưu giọng cho tập. Video chưa đổi tiếng cho tới khi bạn sinh lại giọng đọc, trộn âm thanh và render.</div>
          <div className="row" style={{ justifyContent: "flex-end" }}>
            <button type="button" className="btn btn-sm" onClick={onClose}>
              Để sau
            </button>
            <button type="button" className="btn btn-sm btn-primary" onClick={() => onOpenEpisode(project, doneEp)}>
              Mở tập
            </button>
          </div>
        </>
      ) : (
        <>
          <div className="grid-2">
            <label className="field">
              <span className="field-label">Kênh</span>
              <select className="select" value={project} onChange={(e) => setProject(e.target.value)}>
                {projects.map((p) => (
                  <option key={p.slug} value={p.slug}>
                    {p.title || p.slug}
                  </option>
                ))}
              </select>
            </label>
            <label className="field">
              <span className="field-label">Áp dụng cho</span>
              <select className="select" value={ep} onChange={(e) => setEp(e.target.value)}>
                <option value="">Mặc định của kênh</option>
                {episodes.map((x) => (
                  <option key={x.id} value={x.id}>
                    {x.short} · {x.title}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <span className="small subtle">{ep ? "Chỉ đổi giọng của tập này trong vo.json, giữ nguyên lời đọc và khoảng nghỉ." : "Dùng cho tập mới hoặc tập chưa chọn giọng. Tập đã chọn giọng riêng không đổi."}</span>
          {ep && hasTuning ? (
            <label className="row small" style={{ cursor: "pointer" }}>
              <input type="checkbox" checked={includeTuning} onChange={(e) => setIncludeTuning(e.target.checked)} />
              <span>Áp dụng kèm tinh chỉnh giọng đang thử ({tuning?.audio_profile && tuning.audio_profile !== "raw" ? `${tuning.audio_profile}, ` : ""}temp {tuning?.temperature?.toFixed(2) ?? "0.80"}{rate !== undefined && Math.abs(rate - 1) > 1e-3 ? `, tốc độ ${rate.toFixed(2)}x` : ""}) vào vo.json</span>
            </label>
          ) : null}
          {error ? <div className="alert alert-danger">{error}</div> : null}
          <div className="row" style={{ justifyContent: "flex-end" }}>
            <button type="button" className="btn btn-sm" onClick={onClose}>
              Hủy
            </button>
            <button type="button" className="btn btn-sm btn-primary" disabled={busy || !project} onClick={apply}>
              {busy ? "Đang lưu…" : "Dùng giọng này"}
            </button>
          </div>
        </>
      )}
    </Modal>
  );
};
