import React from "react";
import { RotateCcw } from "lucide-react";
import { DEFAULT_VIENEU_TUNING, VIENEU_AUDIO_PROFILE_OPTIONS, VIENEU_TUNING_PRESETS } from "../constants/studio";
import type { VieneuAudioProfile, VieneuTuning } from "../types/studio";

export const isTuningCustomized = (t: VieneuTuning): boolean =>
  Math.abs(t.temperature - DEFAULT_VIENEU_TUNING.temperature) > 1e-3 ||
  t.top_k !== DEFAULT_VIENEU_TUNING.top_k ||
  Math.abs(t.top_p - DEFAULT_VIENEU_TUNING.top_p) > 1e-3 ||
  Math.abs(t.repetition_penalty - DEFAULT_VIENEU_TUNING.repetition_penalty) > 1e-3 ||
  t.use_ref_codes !== DEFAULT_VIENEU_TUNING.use_ref_codes ||
  t.audio_profile !== DEFAULT_VIENEU_TUNING.audio_profile ||
  Math.abs(t.pause_scale - DEFAULT_VIENEU_TUNING.pause_scale) > 1e-2;

export const matchingTuningPreset = (t: VieneuTuning) =>
  VIENEU_TUNING_PRESETS.find(
    (p) =>
      Math.abs(p.values.temperature - t.temperature) < 1e-3 &&
      p.values.top_k === t.top_k &&
      Math.abs(p.values.top_p - t.top_p) < 1e-3 &&
      Math.abs(p.values.repetition_penalty - t.repetition_penalty) < 1e-3 &&
      p.values.use_ref_codes === t.use_ref_codes &&
      p.values.audio_profile === t.audio_profile &&
      Math.abs(p.values.pause_scale - t.pause_scale) < 1e-2,
  ) ?? null;

type PresetBarProps = {
  value: VieneuTuning;
  onSelect: (preset: (typeof VIENEU_TUNING_PRESETS)[number]) => void;
};

/** Thanh chọn nhanh các biến thể giọng đọc (dùng trực tiếp trên trang Giọng đọc và trong Tinh chỉnh). */
export const VoicePresetStrip: React.FC<PresetBarProps> = ({ value, onSelect }) => {
  const active = matchingTuningPreset(value);
  return (
    <div className="voice-preset-strip">
      <span className="small subtle" style={{ fontWeight: 600 }}>
        Biến thể:
      </span>
      {VIENEU_TUNING_PRESETS.map((p) => (
        <button
          key={p.id}
          type="button"
          className={`btn btn-sm ${active?.id === p.id ? "btn-primary" : ""}`}
          title={p.hint}
          onClick={() => onSelect(p)}
        >
          {p.label}
        </button>
      ))}
    </div>
  );
};

type Props = {
  value: VieneuTuning;
  onChange: (next: VieneuTuning) => void;
  /** Tuỳ chọn hiển thị thêm thanh tốc độ (dùng ở trang Giọng đọc; trang Tập đã có ô Tempo riêng). */
  rate?: number;
  onRateChange?: (next: number) => void;
  /** Ẩn thanh preset nếu trang cha đã render VoicePresetStrip ở ngoài. */
  hidePresets?: boolean;
};

export const VoiceTuningControls: React.FC<Props> = ({ value, onChange, rate, onRateChange, hidePresets }) => {
  const customized = isTuningCustomized(value) || (rate !== undefined && Math.abs(rate - 1) > 1e-3);
  const patch = (partial: Partial<VieneuTuning>) => onChange({ ...value, ...partial });

  return (
    <div className="voice-tuning-panel">
      <div className="row-between" style={{ gap: 8, flexWrap: "wrap" }}>
        {!hidePresets ? (
          <VoicePresetStrip
            value={value}
            onSelect={(p) => {
              onChange({ ...p.values });
              onRateChange?.(p.recommendedRate);
            }}
          />
        ) : (
          <span className="small subtle" style={{ fontWeight: 600 }}>
            Thông số chi tiết &amp; chất âm phòng thu
          </span>
        )}
        {customized ? (
          <button
            type="button"
            className="btn btn-sm btn-ghost"
            onClick={() => {
              onChange({ ...DEFAULT_VIENEU_TUNING });
              onRateChange?.(1);
            }}
          >
            <RotateCcw size={12} /> Về nguyên bản
          </button>
        ) : null}
      </div>

      <div className="voice-tuning-grid">
        <label className="field">
          <span className="field-label">Chất âm phòng thu (EQ + Nén)</span>
          <select
            className="select"
            value={value.audio_profile}
            onChange={(e) => patch({ audio_profile: e.target.value as VieneuAudioProfile })}
          >
            {VIENEU_AUDIO_PROFILE_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
          <span className="small subtle">
            {VIENEU_AUDIO_PROFILE_OPTIONS.find((o) => o.value === value.audio_profile)?.hint}
          </span>
        </label>

        {rate !== undefined && onRateChange ? (
          <label className="field">
            <span className="field-label row-between">
              <span>Tốc độ đọc</span>
              <span className="mono">{rate.toFixed(2)}x</span>
            </span>
            <input
              type="range"
              min={0.8}
              max={1.3}
              step={0.02}
              value={rate}
              onChange={(e) => onRateChange(Number(e.target.value))}
            />
            <span className="small subtle">0.98x tự sự · 1.04–1.08x video ngắn</span>
          </label>
        ) : null}

        <label className="field">
          <span className="field-label row-between">
            <span>Nhịp ngắt nghỉ (pause_scale)</span>
            <span className="mono">{value.pause_scale.toFixed(2)}x</span>
          </span>
          <input
            type="range"
            min={0.6}
            max={1.35}
            step={0.05}
            value={value.pause_scale}
            onChange={(e) => patch({ pause_scale: Number(e.target.value) })}
          />
          <span className="small subtle">Nhỏ hơn: gọn nhanh · Lớn hơn: ngắt thở sâu lắng</span>
        </label>

        <label className="field">
          <span className="field-label row-between">
            <span>Độ biến điệu (temperature)</span>
            <span className="mono">{value.temperature.toFixed(2)}</span>
          </span>
          <input
            type="range"
            min={0.1}
            max={1.5}
            step={0.05}
            value={value.temperature}
            onChange={(e) => patch({ temperature: Number(e.target.value) })}
          />
          <span className="small subtle">Thấp (0.5): chính xác · Cao (0.85+): giàu cảm xúc</span>
        </label>

        <label className="field">
          <span className="field-label row-between">
            <span>Đa dạng ngữ âm (top_k)</span>
            <span className="mono">{value.top_k}</span>
          </span>
          <input
            type="range"
            min={5}
            max={60}
            step={1}
            value={value.top_k}
            onChange={(e) => patch({ top_k: Number(e.target.value) })}
          />
          <span className="small subtle">Nhỏ để phát âm chuẩn; lớn để ngữ điệu linh hoạt</span>
        </label>

        <label className="field">
          <span className="field-label row-between">
            <span>Ngưỡng xác suất (top_p)</span>
            <span className="mono">{value.top_p.toFixed(2)}</span>
          </span>
          <input
            type="range"
            min={0.5}
            max={1.0}
            step={0.01}
            value={value.top_p}
            onChange={(e) => patch({ top_p: Number(e.target.value) })}
          />
          <span className="small subtle">0.88–0.94 giữ âm sắc tự nhiên, tránh biến âm lạ</span>
        </label>

        <label className="field">
          <span className="field-label row-between">
            <span>Chống lặp/nuốt âm (rep_penalty)</span>
            <span className="mono">{value.repetition_penalty.toFixed(2)}</span>
          </span>
          <input
            type="range"
            min={1.0}
            max={1.6}
            step={0.05}
            value={value.repetition_penalty}
            onChange={(e) => patch({ repetition_penalty: Number(e.target.value) })}
          />
          <span className="small subtle">1.18–1.25 giúp ngắt câu dứt khoát, không kéo vần</span>
        </label>
      </div>

      <label className="row small" style={{ cursor: "pointer" }}>
        <input
          type="checkbox"
          checked={value.use_ref_codes}
          onChange={(e) => patch({ use_ref_codes: e.target.checked })}
        />
        <span>
          <strong>Bám ngữ điệu đoạn mẫu</strong> (bật: giữ hơi thở &amp; cảm xúc thật của mẫu · tắt: chỉ giữ chất giọng, đọc đều chuẩn xác)
        </span>
      </label>
    </div>
  );
};
