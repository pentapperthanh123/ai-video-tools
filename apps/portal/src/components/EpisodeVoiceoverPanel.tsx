import React, { useEffect, useState } from "react";
import { Mic, RefreshCw, Save, Sliders } from "lucide-react";
import { api } from "../api/client";
import { DEFAULT_VIENEU_TUNING, ONLINE_VOICE_OPTIONS, TTS_ENGINE, TTS_ENGINE_OPTIONS } from "../constants/studio";
import { STORAGE_KEYS } from "../constants/routes";
import { useClipPlayer } from "../hooks/useClipPlayer";
import { useTrackedJob } from "../hooks/useTrackedJob";
import { useVoiceLibrary } from "../hooks/useVoiceLibrary";
import type { EpisodeVoConfig, EpisodeVoLine, EpisodeVoScene, VieneuTuning } from "../types/studio";
import { applyDelivery, clearDelivery, fillForEngine, hasOwnDelivery, lineTuning, supportsDelivery } from "../utils/voiceDelivery";
import { VoiceDirector } from "./VoiceDirector";
import { VoiceLineRow } from "./VoiceLineRow";
import { VoiceSelect } from "./VoiceSelect";
import { VoiceServerBar } from "./VoiceServerBar";
import { isTuningCustomized, VoiceTuningControls } from "./VoiceTuningControls";

type EpisodeVoiceoverPanelProps = {
  projectSlug: string;
  epId: string;
  epShort: string;
  voExists: boolean;
  voTool: string | null;
  voConfig: EpisodeVoConfig;
  voFilePath: string;
  audioRelPath: string | null;
  saving: boolean;
  trackedJobId: string | null;
  onSaveVo: (vo: EpisodeVoConfig) => Promise<unknown>;
  onRegenerateVo: (vo: EpisodeVoConfig) => Promise<void>;
  onJobSucceeded: () => void;
  onToast: (msg: string) => void;
};

export const EpisodeVoiceoverPanel: React.FC<EpisodeVoiceoverPanelProps> = ({
  projectSlug,
  epId,
  epShort,
  voExists,
  voTool,
  voConfig,
  voFilePath,
  audioRelPath,
  saving,
  trackedJobId,
  onSaveVo,
  onRegenerateVo,
  onJobSucceeded,
  onToast,
}) => {
  const [vo, setVo] = useState<EpisodeVoConfig>(voConfig);
  const [showTuning, setShowTuning] = useState(false);
  const [directing, setDirecting] = useState(false);
  const [directError, setDirectError] = useState<string | null>(null);
  const [directNote, setDirectNote] = useState<{ text: string; skipped: string[] } | null>(null);
  const [undo, setUndo] = useState<EpisodeVoConfig | null>(null);
  const [autoDirect, setAutoDirect] = useState(() => window.localStorage.getItem(STORAGE_KEYS.VOICE_AUTO_DIRECT) !== "0");
  const lib = useVoiceLibrary();
  const player = useClipPlayer(onToast);
  const trackedJob = useTrackedJob(trackedJobId, onJobSucceeded);

  useEffect(() => {
    setVo(voConfig);
    setUndo(null);
  }, [voConfig]);

  const isVieneu = vo.engine === TTS_ENGINE.VIENEU;
  const knownVoice = !isVieneu || lib.voices.some((v) => v.id === vo.voice);
  const tuning: VieneuTuning = {
    temperature: vo.temperature ?? DEFAULT_VIENEU_TUNING.temperature,
    top_k: vo.top_k ?? DEFAULT_VIENEU_TUNING.top_k,
    top_p: vo.top_p ?? DEFAULT_VIENEU_TUNING.top_p,
    repetition_penalty: vo.repetition_penalty ?? DEFAULT_VIENEU_TUNING.repetition_penalty,
    use_ref_codes: vo.use_ref_codes ?? DEFAULT_VIENEU_TUNING.use_ref_codes,
    audio_profile: vo.audio_profile ?? DEFAULT_VIENEU_TUNING.audio_profile,
    pause_scale: vo.pause_scale ?? DEFAULT_VIENEU_TUNING.pause_scale,
  };
  const tuningActive = isTuningCustomized(tuning);

  const updateScene = (idx: number, patch: Partial<EpisodeVoScene>) => {
    setVo((prev) => {
      const nextScenes: EpisodeVoScene[] = prev.scenes.map((sc, i) => (i === idx ? { ...sc, ...patch } : sc));
      return { ...prev, scenes: nextScenes };
    });
  };

  const allLines = vo.scenes.flatMap((s) => (s.lines ?? []).map((line) => ({ scene: s.id, line })));
  const canDirect = supportsDelivery(vo.engine);
  const linesDone = allLines.filter(({ line }) => hasOwnDelivery(line, vo.engine)).length;

  const updateLine = (sceneIdx: number, lineIdx: number, next: EpisodeVoLine) =>
    updateScene(sceneIdx, { lines: vo.scenes[sceneIdx].lines?.map((l, i) => (i === lineIdx ? next : l)) });

  /** Gửi cả lời thoại cho agent để nó hiểu ngữ cảnh; `onlyMissing` thì chỉ nhận kết quả cho câu chưa có ngữ điệu riêng. */
  const direct = async (onlyMissing: boolean): Promise<EpisodeVoConfig | null> => {
    setDirecting(true);
    setDirectError(null);
    setDirectNote(null);
    const startedAt = Date.now();
    try {
      const res = await api.directVoice({ project: projectSlug, ep: epId, lines: allLines.map(({ scene, line }) => ({ scene, text: line.text })) });
      let n = 0;
      const scenes = vo.scenes.map((s) => ({
        ...s,
        lines: s.lines?.map((l) => {
          const d = res.lines[n++];
          return onlyMissing && hasOwnDelivery(l, vo.engine) ? l : applyDelivery(l, d, vo.engine);
        }),
      }));
      const next = { ...vo, scenes };
      setUndo(vo);
      setVo(next);
      setDirectNote({ text: `${res.by.name} (${res.by.model}) đã đọc ${res.lines.length} câu trong ${Math.round((Date.now() - startedAt) / 1000)} giây.`, skipped: res.skipped });
      return next;
    } catch (err) {
      setDirectError(err instanceof Error ? err.message : String(err));
      return null;
    } finally {
      setDirecting(false);
    }
  };

  const regenerate = async () => {
    let next: EpisodeVoConfig | null = vo;
    if (autoDirect && canDirect && linesDone < allLines.length) {
      next = await direct(true);
      if (!next) return; // lỗi đã hiện ở thanh ngữ điệu; không lặng lẽ sinh giọng thiếu ngữ điệu
    }
    await onRegenerateVo(next);
  };

  const totalWords = vo.scenes.reduce((acc, s) => acc + (s.text.trim() ? s.text.trim().split(/\s+/).length : 0), 0);
  const isGenerating = trackedJob?.status === "queued" || trackedJob?.status === "running";

  return (
    <div className="stack" style={{ gap: 12 }}>
      {isVieneu ? <VoiceServerBar lib={lib} /> : null}

      <div className="grid-3" style={{ gridTemplateColumns: "1fr 1.4fr 0.6fr" }}>
        <label className="field">
          <span className="field-label">Bộ đọc</span>
          <select
            className="select"
            value={vo.engine}
            onChange={(e) => {
              const engine = e.target.value;
              const voice = engine === TTS_ENGINE.VIENEU ? (lib.library?.defaultVoice ?? "") : (ONLINE_VOICE_OPTIONS.find((v) => v.engine === engine)?.value ?? "");
              setVo({ ...vo, scenes: fillForEngine(vo, engine), engine, voice: engine === voConfig.engine ? voConfig.voice : voice });
            }}
          >
            {TTS_ENGINE_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </label>

        <div className="field">
          <span className="field-label">Giọng</span>
          <VoiceSelect value={vo.voice} voices={lib.voices} player={player} engine={vo.engine} onChange={(voice) => setVo({ ...vo, voice })} />
        </div>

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
      {isVieneu && lib.library && !knownVoice ? <div className="alert alert-danger">Giọng “{vo.voice}” không có trong thư viện. Chọn giọng khác trước khi sinh lại.</div> : null}
      {voTool ? (
        <div className="alert alert-info">
          Tập này sinh giọng bằng <span className="mono">{voTool}</span>: tốc độ và khoảng nghỉ của từng cảnh lấy trong vo.json, mốc hình cũng tính lại theo giọng mới. Sinh xong cần trộn âm thanh và render lại.
        </div>
      ) : null}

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

      {isVieneu ? (
        <div className="stack" style={{ gap: 6 }}>
          <div className="row-between" style={{ flexWrap: "wrap", gap: 8 }}>
            <button
              type="button"
              className={`btn btn-sm ${showTuning || tuningActive ? "btn-primary" : ""}`}
              onClick={() => setShowTuning((v) => !v)}
            >
              <Sliders size={12} /> Tinh chỉnh độ tự nhiên (VieNeu){tuningActive ? ` · ${tuning.audio_profile !== "raw" ? tuning.audio_profile : `temp ${tuning.temperature.toFixed(2)}`}` : ""}
            </button>
            <span className="small subtle">Hỗ trợ [cười], [thở dài], [hắng giọng] và xuống dòng để ngắt đoạn.</span>
          </div>
          {showTuning ? (
            <span className="small subtle">Thông số chung của tập. Câu có ngữ điệu riêng ở dưới chỉ lấy phần chất âm và bám đoạn mẫu từ đây.</span>
          ) : null}
          {showTuning ? (
            <VoiceTuningControls value={tuning} onChange={(next) => setVo({ ...vo, ...next })} />
          ) : null}
        </div>
      ) : null}

      {!voExists ? (
        <div className="alert alert-info">
          Chưa có file <span className="mono">{voFilePath}</span> — hệ thống đã tự tách lời đọc theo cảnh từ timing/captions. Bấm{" "}
          <strong>Lưu cấu hình VO</strong> hoặc <strong>Sinh lại giọng đọc</strong> để ghi file.
        </div>
      ) : null}

      <VoiceDirector
        total={allLines.length}
        done={linesDone}
        supported={canDirect}
        running={directing}
        note={directNote}
        error={directError}
        auto={autoDirect}
        onAutoChange={(on) => {
          setAutoDirect(on);
          window.localStorage.setItem(STORAGE_KEYS.VOICE_AUTO_DIRECT, on ? "1" : "0");
        }}
        onRun={() => void direct(false)}
        onUndo={
          undo
            ? () => {
                setVo(undo);
                setUndo(null);
                setDirectNote(null);
              }
            : undefined
        }
      />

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
                      {sc.chapter ? <span className="subtle"> · {sc.chapter}</span> : null}
                    </span>
                    <div className="row" style={{ gap: 6 }}>
                      <span className="mono small subtle">{words} tiếng</span>
                      {isVieneu ? (
                          <button
                            type="button"
                            className="btn btn-sm"
                            title="Cùng giọng, cùng lời nhưng ngắt nghỉ và nhấn nhá khác đi. Bấm rồi nghe thử lại."
                            onClick={() => updateScene(idx, { seed: (sc.seed ?? vo.seed) + 1 })}
                          >
                            <RefreshCw size={12} /> Cách đọc khác{sc.seed ? ` (${sc.seed})` : ""}
                          </button>
                      ) : null}
                    </div>
                  </div>
                  <textarea
                    className="textarea"
                    rows={2}
                    value={sc.text}
                    readOnly={sc.locked}
                    title={sc.locked ? "Cảnh có phụ đề và cách đọc tách riêng: sửa lời trong vo.json (tab Code & Audio Cue)" : undefined}
                    placeholder={`Nhập lời đọc cho ${sc.id}...`}
                    onChange={(e) =>
                      updateScene(idx, {
                        text: e.target.value,
                        // Lời đổi thì ngữ điệu agent chọn cho câu cũ không còn đúng.
                        lines: sc.lines?.map((l) => ({ ...(l.delivery ? clearDelivery(l, vo.engine) : l), text: e.target.value })),
                      })
                    }
                  />
                  {canDirect
                    ? sc.lines?.map((line, k) => (
                        <VoiceLineRow
                          key={k}
                          line={line}
                          index={k + 1}
                          engine={vo.engine}
                          showText={(sc.lines?.length ?? 0) > 1}
                          onChange={(next) => updateLine(idx, k, next)}
                          preview={
                            isVieneu
                              ? {
                                  player,
                                  clipKey: `line:${sc.id}:${k}`,
                                  rate: vo.tempo * (line.speed ?? 1),
                                  disabled: !lib.ready || !knownVoice || !line.text.trim(),
                                  load: () => api.speak({ text: line.text, voice: vo.voice, seed: (sc.seed ?? vo.seed) + (line.take ?? 0), ...lineTuning(line, tuning) }),
                                }
                              : undefined
                          }
                        />
                      ))
                    : null}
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
          {audioRelPath ? <>Đang dùng <span className="mono">{audioRelPath}</span>. </> : null}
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
            disabled={saving || directing || isGenerating || vo.scenes.length === 0 || !knownVoice || (isVieneu && !lib.status?.online)}
            onClick={() => void regenerate()}
          >
            <Mic size={12} /> {directing ? "Đang phân tích ngữ điệu…" : isGenerating ? "Đang sinh giọng đọc..." : "Sinh lại giọng đọc (VO)"}
          </button>
        </div>
      </div>
    </div>
  );
};
