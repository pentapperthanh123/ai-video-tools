import React, { useEffect, useState } from "react";
import { Mic, RefreshCw, Save, Volume2 } from "lucide-react";
import { TTS_ENGINE, TTS_ENGINE_OPTIONS, TTS_VOICE_OPTIONS, VIET_TTS_DEFAULT_URL } from "../constants/studio";
import { useTrackedJob, useTtsStatus } from "../hooks/useTtsStatus";
import type { EpisodeVoConfig, EpisodeVoScene } from "../types/studio";

type EpisodeVoiceoverPanelProps = {
  epShort: string;
  voExists: boolean;
  voConfig: EpisodeVoConfig;
  voFilePath: string;
  audioRelPath: string | null;
  saving: boolean;
  trackedJobId: string | null;
  onSaveVo: (vo: EpisodeVoConfig) => Promise<unknown>;
  onRegenerateVo: (vo: EpisodeVoConfig) => Promise<void>;
  onJobSucceeded: () => void;
};

export const EpisodeVoiceoverPanel: React.FC<EpisodeVoiceoverPanelProps> = ({
  epShort,
  voExists,
  voConfig,
  voFilePath,
  audioRelPath,
  saving,
  trackedJobId,
  onSaveVo,
  onRegenerateVo,
  onJobSucceeded,
}) => {
  const [vo, setVo] = useState<EpisodeVoConfig>(voConfig);
  const { status: ttsStatus, checking, checkHealth } = useTtsStatus(voConfig.viet_tts_url || VIET_TTS_DEFAULT_URL);
  const trackedJob = useTrackedJob(trackedJobId, onJobSucceeded);

  useEffect(() => {
    setVo(voConfig);
  }, [voConfig]);

  const matchingVoices = TTS_VOICE_OPTIONS.filter((v) =>
    vo.engine === TTS_ENGINE.VIET_TTS ? v.engine === TTS_ENGINE.VIET_TTS : vo.engine === TTS_ENGINE.EDGE_TTS ? v.engine === TTS_ENGINE.EDGE_TTS : true,
  );
  const isCustomVoice = !matchingVoices.some((v) => v.value === vo.voice) && !TTS_VOICE_OPTIONS.some((v) => v.value === vo.voice);

  const updateSceneText = (idx: number, text: string) => {
    setVo((prev) => {
      const nextScenes: EpisodeVoScene[] = prev.scenes.map((sc, i) => (i === idx ? { ...sc, text } : sc));
      return { ...prev, scenes: nextScenes };
    });
  };

  const totalWords = vo.scenes.reduce((acc, s) => acc + (s.text.trim() ? s.text.trim().split(/\s+/).length : 0), 0);
  const isGenerating = trackedJob?.status === "queued" || trackedJob?.status === "running";

  return (
    <div className="stack" style={{ gap: 12 }}>
      {/* VietTTS / Engine Status Strip */}
      <div
        className="row-between"
        style={{
          padding: "8px 10px",
          background: "var(--bg-layout)",
          border: "1px solid var(--border-color)",
          flexWrap: "wrap",
          gap: 8,
        }}
      >
        <div className="row" style={{ gap: 8, flexWrap: "wrap" }}>
          <Volume2 size={15} style={{ color: "var(--color-primary)" }} />
          <span style={{ fontWeight: 600, fontSize: 12.5 }}>VietTTS Local Server:</span>
          {ttsStatus?.online ? (
            <span className="badge badge-success">
              Online · {ttsStatus.url}
              {ttsStatus.models.length > 0 ? ` (${ttsStatus.models.join(", ")})` : ""}
            </span>
          ) : (
            <span className="badge badge-warning" title={ttsStatus?.error ?? undefined}>
              Offline ({ttsStatus?.url || vo.viet_tts_url || VIET_TTS_DEFAULT_URL})
            </span>
          )}
          {audioRelPath ? <span className="mono small subtle">Audio hiện tại: {audioRelPath}</span> : null}
        </div>
        <button type="button" className="btn btn-sm" disabled={checking} onClick={() => checkHealth(vo.viet_tts_url)}>
          <RefreshCw size={12} /> {checking ? "Đang kiểm tra..." : "Kiểm tra kết nối"}
        </button>
      </div>

      {/* Engine + Voice + Tempo Controls */}
      <div className="grid-3" style={{ gridTemplateColumns: "1fr 1.1fr 0.6fr" }}>
        <label className="field">
          <span className="field-label">TTS Engine</span>
          <select
            className="select"
            value={vo.engine}
            onChange={(e) => {
              const nextEngine = e.target.value;
              const defaultForEngine =
                nextEngine === TTS_ENGINE.VIET_TTS
                  ? "cdteam"
                  : nextEngine === TTS_ENGINE.EDGE_TTS
                    ? "vi-VN-HoaiMyNeural"
                    : "vi-adam-cam-xuc";
              const curMatch = TTS_VOICE_OPTIONS.find((v) => v.value === vo.voice);
              const keepCurrent = curMatch ? curMatch.engine === nextEngine : nextEngine === TTS_ENGINE.VIET_TTS;
              setVo({ ...vo, engine: nextEngine, voice: keepCurrent ? vo.voice : defaultForEngine });
            }}
          >
            {TTS_ENGINE_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </label>

        <label className="field">
          <span className="field-label">Giọng đọc mẫu (Preset)</span>
          <select
            className="select"
            value={isCustomVoice ? "__custom__" : vo.voice}
            onChange={(e) => {
              if (e.target.value !== "__custom__") {
                setVo({ ...vo, voice: e.target.value });
              }
            }}
          >
            {TTS_VOICE_OPTIONS.map((v) => (
              <option key={v.value} value={v.value}>
                {v.label}
              </option>
            ))}
            {isCustomVoice ? <option value="__custom__">Tuỳ chỉnh ({vo.voice})</option> : null}
          </select>
        </label>

        <label className="field">
          <span className="field-label">Tốc độ (tempo)</span>
          <input
            type="number"
            step={0.02}
            min={0.6}
            max={1.8}
            className="input mono"
            value={vo.tempo}
            onChange={(e) => setVo({ ...vo, tempo: Number(e.target.value) || 1.0 })}
          />
        </label>
      </div>

      {/* Custom Voice ID + VietTTS Endpoint + Voice Clone Ref Audio */}
      <div className="grid-3" style={{ gridTemplateColumns: "0.9fr 1.1fr 1fr" }}>
        <label className="field">
          <span className="field-label">Voice ID thực thi</span>
          <input
            className="input mono"
            value={vo.voice}
            placeholder="vd: cdteam, nsnd-le-chuc, vi-VN-HoaiMyNeural..."
            onChange={(e) => setVo({ ...vo, voice: e.target.value })}
          />
        </label>
        <label className="field">
          <span className="field-label">VietTTS URL (OpenAI speech API)</span>
          <input
            className="input mono"
            value={vo.viet_tts_url}
            placeholder={VIET_TTS_DEFAULT_URL}
            onChange={(e) => setVo({ ...vo, viet_tts_url: e.target.value })}
          />
        </label>
        <label className="field">
          <span className="field-label">Reference Audio (Voice Clone · tuỳ chọn)</span>
          <input
            className="input mono"
            value={vo.ref_audio}
            placeholder="vd: assets/audio/ref_voice.wav"
            onChange={(e) => setVo({ ...vo, ref_audio: e.target.value })}
          />
        </label>
      </div>

      {/* Silence Padding Controls */}
      <div className="grid-3" style={{ gridTemplateColumns: "repeat(3, minmax(0, 1fr))" }}>
        <label className="field">
          <span className="field-label">Nghỉ mở đầu (lead_in_sec)</span>
          <input
            type="number"
            step={0.05}
            min={0}
            max={2}
            className="input mono"
            value={vo.lead_in_sec}
            onChange={(e) => setVo({ ...vo, lead_in_sec: Number(e.target.value) || 0 })}
          />
        </label>
        <label className="field">
          <span className="field-label">Nghỉ giữa các cảnh (gap_sec)</span>
          <input
            type="number"
            step={0.05}
            min={0}
            max={2}
            className="input mono"
            value={vo.gap_sec}
            onChange={(e) => setVo({ ...vo, gap_sec: Number(e.target.value) || 0 })}
          />
        </label>
        <label className="field">
          <span className="field-label">Nghỉ kết thúc (tail_sec)</span>
          <input
            type="number"
            step={0.05}
            min={0}
            max={3}
            className="input mono"
            value={vo.tail_sec}
            onChange={(e) => setVo({ ...vo, tail_sec: Number(e.target.value) || 0 })}
          />
        </label>
      </div>

      {!voExists ? (
        <div className="alert alert-info">
          Chưa có file <span className="mono">{voFilePath}</span> — hệ thống đã tự tách lời đọc theo cảnh từ timing/captions. Bấm{" "}
          <strong>Lưu cấu hình VO</strong> hoặc <strong>Sinh lại giọng đọc</strong> để ghi file.
        </div>
      ) : null}

      {/* Per-scene VO Script */}
      <div className="stack" style={{ gap: 8 }}>
        <div className="row-between">
          <span style={{ fontWeight: 700, fontSize: 13 }}>
            Lời đọc từng cảnh ({vo.scenes.length} cảnh · {totalWords} tiếng)
          </span>
          <span className="mono small muted">{voFilePath}</span>
        </div>

        {vo.scenes.length === 0 ? (
          <div className="empty-state">Chưa có cảnh lời đọc nào trong vo.json.</div>
        ) : (
          <div className="stack" style={{ gap: 6 }}>
            {vo.scenes.map((sc, idx) => {
              const words = sc.text.trim() ? sc.text.trim().split(/\s+/).length : 0;
              return (
                <div key={sc.id || idx} style={{ border: "1px solid var(--border-color)", padding: 8, background: "var(--bg-layout)" }}>
                  <div className="row-between" style={{ marginBottom: 4 }}>
                    <span className="mono small" style={{ fontWeight: 600 }}>
                      {sc.id}
                    </span>
                    <span className="mono small subtle">{words} tiếng</span>
                  </div>
                  <textarea
                    className="textarea"
                    rows={2}
                    value={sc.text}
                    placeholder={`Nhập lời đọc cho ${sc.id}...`}
                    onChange={(e) => updateSceneText(idx, e.target.value)}
                  />
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Live Job Progress when Regenerating */}
      {trackedJob ? (
        <div className={`alert ${trackedJob.status === "failed" ? "alert-danger" : trackedJob.status === "succeeded" ? "alert-success" : "alert-info"}`}>
          <div className="row-between" style={{ marginBottom: 4 }}>
            <span style={{ fontWeight: 600 }}>
              {trackedJob.label} · {trackedJob.status}
              {trackedJob.durationSec !== null ? ` (${trackedJob.durationSec}s)` : ""}
            </span>
            {trackedJob.error ? <span className="mono small">{trackedJob.error}</span> : null}
          </div>
          {trackedJob.lastLog ? <div className="mono small">{trackedJob.lastLog}</div> : null}
        </div>
      ) : null}

      {/* Actions */}
      <div className="row-between" style={{ borderTop: "1px solid var(--border-color)", paddingTop: 10, flexWrap: "wrap", gap: 8 }}>
        <span className="small subtle">
          Xuất ra <span className="mono">out/{epShort}_vo.wav</span>, cập nhật <span className="mono">vo_timing.json</span> &amp;{" "}
          <span className="mono">timing.ts</span>
        </span>
        <div className="row">
          <button type="button" className="btn btn-sm" disabled={saving || isGenerating} onClick={() => onSaveVo(vo)}>
            <Save size={12} /> Lưu cấu hình VO
          </button>
          <button
            type="button"
            className="btn btn-sm btn-primary"
            disabled={saving || isGenerating || vo.scenes.length === 0}
            onClick={() => onRegenerateVo(vo)}
          >
            <Mic size={12} /> {isGenerating ? "Đang sinh giọng đọc..." : "Sinh lại giọng đọc (VO)"}
          </button>
        </div>
      </div>
    </div>
  );
};
