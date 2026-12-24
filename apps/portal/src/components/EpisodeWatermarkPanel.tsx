import React, { useEffect, useState } from "react";
import { Play, Save } from "lucide-react";
import { DEFAULT_WATERMARK } from "../constants/studio";
import type { EpisodeFullDetail, ProfileInfo, WatermarkConfig, WatermarkOverride } from "../types/studio";
import { Segmented } from "./Segmented";
import { WatermarkEditor } from "./WatermarkEditor";

type Mode = "channel" | "own" | "off";
type Props = {
  detail: EpisodeFullDetail;
  profile: ProfileInfo | undefined;
  busy: boolean;
  /** null = theo kênh. Trả về false nếu lưu lỗi. */
  onSave: (watermark: WatermarkOverride | null) => Promise<boolean>;
  onRender: () => void;
  onToast: (msg: string) => void;
};

const modeOf = (o: WatermarkOverride | null): Mode => (!o ? "channel" : o.enabled === false ? "off" : "own");

export const EpisodeWatermarkPanel: React.FC<Props> = ({ detail, profile, busy, onSave, onRender, onToast }) => {
  const { project, episode, override } = detail;
  const channel: WatermarkConfig = { ...DEFAULT_WATERMARK, ...(project.watermark ?? {}) };
  const savedKey = JSON.stringify([project.watermark, override.watermark]);
  const [mode, setMode] = useState<Mode>(modeOf(override.watermark));
  const [own, setOwn] = useState<WatermarkConfig>({ ...channel, ...(override.watermark ?? {}), enabled: true });
  useEffect(() => {
    setMode(modeOf(override.watermark));
    setOwn({ ...channel, ...(override.watermark ?? {}), enabled: true });
  }, [savedKey]);

  const next = mode === "channel" ? null : mode === "off" ? { enabled: false } : own;
  const dirty = JSON.stringify(next) !== JSON.stringify(mode === "own" && override.watermark ? { ...channel, ...override.watermark, enabled: true } : override.watermark);

  return (
    <div className="stack" style={{ gap: 14 }}>
      <Segmented
        label="Watermark của tập"
        value={mode}
        onChange={(m) => setMode(m as Mode)}
        options={[
          { value: "channel", label: "Theo kênh" },
          { value: "own", label: "Riêng tập này" },
          { value: "off", label: "Không đóng dấu" },
        ]}
      />
      {mode === "channel" ? (
        <span className="small subtle">
          {channel.enabled ? `Tập dùng dấu của kênh${channel.kind === "text" ? `: “${channel.text}”` : " (logo)"}. Sửa dấu này ở trang kênh ${project.slug}.` : `Kênh ${project.slug} đang tắt watermark.`}
        </span>
      ) : null}
      {mode === "own" ? <WatermarkEditor projectSlug={project.slug} value={own} onChange={setOwn} profile={profile} backdrops={episode.previewImages} onError={onToast} /> : null}
      <div className="row-between" style={{ flexWrap: "wrap" }}>
        <span className="small subtle">Video đã xuất chỉ đổi sau khi render lại.</span>
        <div className="row" style={{ gap: 6 }}>
          <button type="button" className="btn" disabled={busy || !dirty} onClick={() => void onSave(next)}>
            <Save size={13} /> Lưu
          </button>
          <button type="button" className="btn btn-primary" disabled={busy} onClick={async () => { if (!dirty || (await onSave(next))) onRender(); }}>
            <Play size={13} /> Lưu và render lại
          </button>
        </div>
      </div>
    </div>
  );
};
