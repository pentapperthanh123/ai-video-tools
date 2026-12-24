import React from "react";
import { Loader2, Play, Square } from "lucide-react";
import type { ClipPlayer } from "../hooks/useClipPlayer";

type PlayButtonProps = {
  player: ClipPlayer;
  clipKey: string;
  load: () => Promise<Blob>;
  label: string;
  /** Chữ hiện cạnh biểu tượng; bỏ trống thì chỉ có biểu tượng. */
  text?: string;
  disabled?: boolean;
  /** Tốc độ phát, mặc định 1. */
  rate?: number;
};

export const PlayButton: React.FC<PlayButtonProps> = ({ player, clipKey, load, label, text, disabled, rate }) => {
  const loading = player.loadingKey === clipKey;
  const playing = player.playingKey === clipKey;
  const now = loading ? "Đang đọc…" : playing ? "Dừng" : text;
  return (
    <button type="button" className="btn btn-sm" disabled={disabled} aria-label={playing ? "Dừng" : label} title={playing ? "Dừng" : label} onClick={() => player.toggle(clipKey, load, rate)}>
      {loading ? <Loader2 size={12} className="spin" /> : playing ? <Square size={12} /> : <Play size={12} />}
      {text ? ` ${now}` : null}
    </button>
  );
};
