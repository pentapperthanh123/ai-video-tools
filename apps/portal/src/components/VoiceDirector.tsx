import React, { useState } from "react";
import { KeyRound, Loader2, Sparkles, Undo2 } from "lucide-react";
import { LlmProvidersModal } from "./LlmProvidersModal";

type Props = {
  total: number;
  done: number;
  supported: boolean;
  running: boolean;
  /** Nơi vừa trả lời và các nơi bị bỏ qua. */
  note: { text: string; skipped: string[] } | null;
  error: string | null;
  auto: boolean;
  onAutoChange: (auto: boolean) => void;
  onRun: () => void;
  onUndo?: () => void;
};

/** Thanh điều khiển phần “agent đọc lời thoại rồi chỉnh ngữ điệu từng câu”. */
export const VoiceDirector: React.FC<Props> = ({ total, done, supported, running, note, error, auto, onAutoChange, onRun, onUndo }) => {
  const [showProviders, setShowProviders] = useState(false);
  return (
    <div className="voice-director">
      <div className="row-between" style={{ flexWrap: "wrap", gap: 8 }}>
        <div className="row-wrap">
          <span style={{ fontWeight: 600, fontSize: 12.5 }}>Ngữ điệu theo lời thoại</span>
          {supported ? <span className={`badge ${done === total && total > 0 ? "badge-success" : "badge-neutral"}`}>{done}/{total} câu có ngữ điệu riêng</span> : null}
        </div>
        <div className="row" style={{ gap: 6 }}>
          {onUndo ? (
            <button type="button" className="btn btn-sm btn-ghost" disabled={running} onClick={onUndo}>
              <Undo2 size={12} /> Hoàn tác
            </button>
          ) : null}
          <button type="button" className="btn btn-sm" onClick={() => setShowProviders(true)}>
            <KeyRound size={12} /> AI &amp; API key
          </button>
          <button type="button" className="btn btn-sm btn-primary" disabled={!supported || running || total === 0} onClick={onRun}>
            {running ? <Loader2 size={12} className="spin" /> : <Sparkles size={12} />} {running ? "Agent đang đọc lời thoại…" : "Agent phân tích"}
          </button>
        </div>
      </div>
      {supported ? (
        <label className="row small">
          <input type="checkbox" checked={auto} onChange={(e) => onAutoChange(e.target.checked)} /> Khi sinh giọng, tự phân tích các câu chưa có ngữ điệu riêng
        </label>
      ) : (
        <span className="small subtle">SaydiVoice không nhận thông số từng câu. Chọn VieNeu hoặc Edge-TTS để dùng phần này.</span>
      )}
      {error ? <div className="alert alert-danger">{error}</div> : null}
      {note ? (
        <span className="small subtle" role="status">
          {note.text}
          {note.skipped.length > 0 ? ` Đã bỏ qua: ${note.skipped.join("; ")}.` : ""}
        </span>
      ) : null}
      {showProviders ? <LlmProvidersModal onClose={() => setShowProviders(false)} /> : null}
    </div>
  );
};
