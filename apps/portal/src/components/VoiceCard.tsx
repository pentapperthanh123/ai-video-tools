import React from "react";
import { AudioLines, Loader2, Pencil, Play, Square, Star, Trash2 } from "lucide-react";
import { VOICE_GENDER_LABEL } from "../constants/studio";
import type { ClipPlayer } from "../hooks/useClipPlayer";
import type { VoiceInfo } from "../types/studio";

type VoiceCardProps = {
  voice: VoiceInfo;
  player: ClipPlayer;
  /** Nghe hoặc dừng giọng này đọc câu đang gõ. */
  onTry: () => void;
  loadReference: () => Promise<Blob>;
  canTry: boolean;
  onApply: () => void;
  onRename: () => void;
  onDelete: () => void;
};

export const tryClipKey = (id: string) => `try:${id}`;
export const matchLabel = (score: number) => `Độ giống mẫu ${score.toFixed(2).replace(".", ",")}/1`;

export const VoiceCard: React.FC<VoiceCardProps> = ({ voice: v, player, onTry, loadReference, canTry, onApply, onRename, onDelete }) => {
  const tryKey = tryClipKey(v.id);
  const refKey = `ref:${v.id}`;
  const loading = player.loadingKey === tryKey;
  const playing = player.playingKey === tryKey;
  const refActive = player.playingKey === refKey || player.loadingKey === refKey;
  const isClone = v.kind === "clone";
  const listen = `Nghe giọng ${v.name}`;
  return (
    <article className={`voice-card ${loading || playing ? "is-active" : ""}`}>
      <button type="button" className="voice-card-main" disabled={!canTry} aria-label={loading || playing ? `Dừng ${v.name}` : listen} title={listen} onClick={onTry}>
        <span className="voice-card-play">{loading ? <Loader2 size={15} className="spin" /> : playing ? <Square size={13} /> : <Play size={15} />}</span>
        <span className="voice-card-text">
          <span className="voice-card-name">
            <span>{v.name}</span>
            {v.featured ? (
              <span title="VieNeu đề xuất" className="voice-card-star">
                <Star size={11} fill="currentColor" aria-label="VieNeu đề xuất" />
              </span>
            ) : null}
          </span>
          <span className="voice-card-meta">{loading ? "Đang đọc…" : [v.gender ? VOICE_GENDER_LABEL[v.gender] : "", v.style].filter(Boolean).join(" · ") || "Chưa ghi phong cách"}</span>
        </span>
      </button>
      <button type="button" className="btn btn-sm voice-card-use" aria-label={`Dùng giọng ${v.name} cho video`} title="Chọn cho kênh hoặc tập" onClick={onApply}>
        Dùng
      </button>
      {v.usedBy.length > 0 ? <div className="voice-card-foot voice-card-used">Đang dùng: {v.usedBy.map((u) => u.label).join(", ")}</div> : null}
      {isClone ? (
        <div className="voice-card-foot">
          <span className="voice-card-note" title={v.consent?.note}>
            {v.similarity !== undefined ? matchLabel(v.similarity) : v.consent?.type === "self" ? "Giọng của bạn" : "Đã được phép"}
          </span>
          <span className="row" style={{ gap: 2 }}>
            <button type="button" className="btn btn-sm btn-ghost" aria-label={`Nghe đoạn mẫu của ${v.name}`} title="Nghe đoạn mẫu gốc" onClick={() => player.toggle(refKey, loadReference)}>
              {refActive ? <Square size={12} /> : <AudioLines size={13} />}
            </button>
            <button type="button" className="btn btn-sm btn-ghost" aria-label={`Đổi tên ${v.name}`} title="Đổi tên" onClick={onRename}>
              <Pencil size={12} />
            </button>
            <button type="button" className="btn btn-sm btn-ghost" aria-label={`Xóa ${v.name}`} title="Xóa giọng" onClick={onDelete}>
              <Trash2 size={12} />
            </button>
          </span>
        </div>
      ) : null}
    </article>
  );
};
