import React, { useEffect, useState } from "react";
import { Save } from "lucide-react";
import { DEFAULT_WATERMARK } from "../constants/studio";
import type { ProfileInfo, ProjectDetail, WatermarkConfig } from "../types/studio";
import { WatermarkEditor } from "./WatermarkEditor";

type Props = { project: ProjectDetail; profile: ProfileInfo | undefined; /** Gửi đúng phần cần đổi của project.config.json rồi nạp lại kênh. */ onPatch: (patch: { watermark: WatermarkConfig }) => Promise<unknown>; onToast: (msg: string) => void };

export const ProjectWatermarkPanel: React.FC<Props> = ({ project, profile, onPatch, onToast }) => {
  const saved = JSON.stringify({ ...DEFAULT_WATERMARK, text: project.channelTitle ?? "", ...(project.watermark ?? {}) });
  const [draft, setDraft] = useState<WatermarkConfig>(() => JSON.parse(saved));
  const [busy, setBusy] = useState(false);
  useEffect(() => setDraft(JSON.parse(saved)), [saved]);
  const own = project.episodes.filter((e) => (project.config.episode_overrides as Record<string, { watermark?: unknown }> | undefined)?.[e.id]?.watermark);
  const backdrops = project.episodes.flatMap((e) => (e.thumbnailRelPath ? [e.thumbnailRelPath] : [])).slice(0, 8);

  const save = async () => {
    setBusy(true);
    try {
      await onPatch({ watermark: draft });
      onToast("Đã lưu watermark của kênh");
    } catch (err) {
      onToast(err instanceof Error ? err.message : String(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="stack" style={{ gap: 14 }}>
      <label className="row" style={{ cursor: "pointer" }}>
        <input type="checkbox" checked={draft.enabled} onChange={(e) => setDraft({ ...draft, enabled: e.target.checked })} />
        <span>Đóng dấu mọi video của kênh</span>
      </label>
      <WatermarkEditor projectSlug={project.slug} value={draft} onChange={setDraft} profile={profile} backdrops={backdrops} onError={onToast} />
      <div className="row-between" style={{ flexWrap: "wrap" }}>
        <span className="small subtle">
          Video đã xuất chỉ có dấu mới sau khi render lại.{own.length > 0 ? ` Tập đặt riêng, không theo kênh: ${own.map((e) => e.short.toUpperCase()).join(", ")}.` : ""}
        </span>
        <button type="button" className="btn btn-primary" disabled={busy || JSON.stringify(draft) === saved} onClick={save}>
          <Save size={13} /> {busy ? "Đang lưu…" : "Lưu watermark"}
        </button>
      </div>
    </div>
  );
};
