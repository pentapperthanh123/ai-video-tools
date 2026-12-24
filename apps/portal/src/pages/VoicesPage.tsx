import React, { useMemo, useRef, useState } from "react";
import { Loader2, Play, Plus, RefreshCw, Search, Sliders, Sparkles, X } from "lucide-react";
import { api } from "../api/client";
import { Segmented } from "../components/Segmented";
import { VoiceApplyModal } from "../components/VoiceApplyModal";
import { matchLabel, tryClipKey, VoiceCard } from "../components/VoiceCard";
import { VoiceCloneModal } from "../components/VoiceCloneModal";
import { VoiceServerNotice, VoiceServerSwitch } from "../components/VoiceServerBar";
import { isTuningCustomized, matchingTuningPreset, VoicePresetStrip, VoiceTuningControls } from "../components/VoiceTuningControls";
import { DEFAULT_VIENEU_TUNING, TTS_ENGINE, VIENEU_EMOTION_TAGS } from "../constants/studio";
import { useClipPlayer } from "../hooks/useClipPlayer";
import { useVoiceLibrary } from "../hooks/useVoiceLibrary";
import type { ProjectSummary, VieneuTuning, VoiceInfo } from "../types/studio";
import { foldText } from "../utils/foldText";
import { applyDelivery, lineTuning, VOICE_STYLES } from "../utils/voiceDelivery";
import { staticSample, VOICE_SAMPLE_TEXT } from "../utils/voiceSamples";

/** Trên mức này bản đọc bám sát giọng mẫu; dưới thì nên thu lại (đo bằng dấu giọng của VieNeu). */
const GOOD_MATCH = 0.75;

/** Mỗi giọng nằm đúng một nhóm; giọng clone gom riêng lên đầu cho dễ thấy. */
const GROUPS: Array<{ key: string; title: string; short: string; has: (v: VoiceInfo) => boolean }> = [
  { key: "clone", title: "Giọng clone của bạn", short: "Clone", has: (v) => v.kind === "clone" },
  { key: "trung", title: "Miền Trung", short: "Trung", has: (v) => v.kind !== "clone" && v.region === "trung" },
  { key: "bac", title: "Miền Bắc", short: "Bắc", has: (v) => v.kind !== "clone" && v.region === "bac" },
  { key: "nam", title: "Miền Nam", short: "Nam", has: (v) => v.kind !== "clone" && v.region === "nam" },
  { key: "khac", title: "Chưa rõ vùng", short: "Khác", has: (v) => v.kind !== "clone" && !v.region },
];

type Props = {
  projects: ProjectSummary[];
  onOpenEpisode: (project: string, ep: string) => void;
  onToast: (msg: string) => void;
};

export const VoicesPage: React.FC<Props> = ({ projects, onOpenEpisode, onToast }) => {
  const lib = useVoiceLibrary();
  const player = useClipPlayer(onToast);
  const [query, setQuery] = useState("");
  const [gender, setGender] = useState("all");
  const [group, setGroup] = useState("all");
  const [style, setStyle] = useState("all");
  const [text, setText] = useState(VOICE_SAMPLE_TEXT);
  const [seed, setSeed] = useState(0);
  const [tuning, setTuning] = useState<VieneuTuning>({ ...DEFAULT_VIENEU_TUNING });
  const [rate, setRate] = useState(1);
  const [showTuning, setShowTuning] = useState(false);
  const [directing, setDirecting] = useState(false);
  const [directed, setDirected] = useState<{ text: string; message: string } | null>(null);
  const [lastHeard, setLastHeard] = useState<string | null>(null);
  const [cloning, setCloning] = useState(false);
  const [applying, setApplying] = useState<VoiceInfo | null>(null);
  const [created, setCreated] = useState<VoiceInfo | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const tuningActive = isTuningCustomized(tuning) || Math.abs(rate - 1) > 1e-3;
  const activePreset = matchingTuningPreset(tuning);

  const styles = useMemo(() => [...new Set(lib.voices.map((v) => v.style).filter(Boolean))].sort((a, b) => a.localeCompare(b, "vi")), [lib.voices]);
  /** Đã lọc mọi thứ trừ nhóm, để số đếm trên nút nhóm luôn đúng với bộ lọc còn lại. */
  const matched = useMemo(() => {
    const q = foldText(query.trim());
    return lib.voices.filter((v) => (gender === "all" || v.gender === gender) && (style === "all" || v.style === style) && (!q || foldText(`${v.name} ${v.description}`).includes(q)));
  }, [gender, lib.voices, query, style]);
  const groups = GROUPS.map((g) => ({ ...g, voices: matched.filter(g.has) }));
  const shown = groups.filter((g) => g.voices.length > 0 && (group === "all" || group === g.key));
  const filtering = Boolean(query.trim()) || gender !== "all" || style !== "all" || group !== "all";
  const clearFilters = () => {
    setQuery("");
    setGender("all");
    setStyle("all");
    setGroup("all");
  };

  const whenReady = (load: () => Promise<Blob>) => async () => {
    await lib.ensureReady();
    return load();
  };
  const speakPayload = (id: string, useSeed: number) => ({
    text,
    voice: id,
    seed: useSeed,
    ...tuning,
  });
  /** Câu mẫu với thiết lập gốc đã có sẵn file tĩnh: phát ngay, không cần máy chủ. */
  const isPlainSample = text === VOICE_SAMPLE_TEXT && seed === 0 && !isTuningCustomized(tuning);
  const tryVoice = (id: string) => {
    setLastHeard(id);
    player.toggle(tryClipKey(id), (isPlainSample && staticSample(id)) || whenReady(() => api.speak(speakPayload(id, seed))), rate);
  };
  const replayLast = (useSeed = seed) => {
    if (lastHeard && text.trim() && lib.voices.some((v) => v.id === lastHeard)) {
      void player.play(tryClipKey(lastHeard), whenReady(() => api.speak(speakPayload(lastHeard, useSeed))), rate);
    }
  };
  /** Đổi nhịp đọc rồi phát lại ngay giọng vừa nghe để so được liền. */
  const nextReading = () => {
    const next = seed + 1;
    setSeed(next);
    replayLast(next);
  };
  /** Agent đọc câu đang gõ rồi đặt các thanh trượt; chất âm đang chọn giữ nguyên. */
  const direct = async () => {
    setDirecting(true);
    setDirected(null);
    try {
      const { lines, by } = await api.directVoice({ lines: [{ text }] });
      const line = applyDelivery({ text }, lines[0], TTS_ENGINE.VIENEU);
      setTuning((prev) => lineTuning(line, prev));
      setRate(line.speed ?? 1);
      setShowTuning(true);
      setDirected({ text, message: `${by.name} chọn kiểu “${VOICE_STYLES.find((s) => s.id === lines[0].style)?.label}”${lines[0].why ? `: ${lines[0].why}` : ""}.` });
    } catch (err) {
      onToast(err instanceof Error ? err.message : String(err));
    } finally {
      setDirecting(false);
    }
  };
  const insertSnippet = (snippet: string) => {
    const el = textareaRef.current;
    if (!el) {
      setText((prev) => `${prev}${prev.endsWith(" ") || prev.endsWith("\n") || !prev ? "" : " "}${snippet}`);
      return;
    }
    const start = el.selectionStart ?? text.length;
    const end = el.selectionEnd ?? text.length;
    const before = text.slice(0, start);
    const after = text.slice(end);
    const padLeft = before && !/[\s\n]$/.test(before) && !snippet.startsWith("\n") ? " " : "";
    const padRight = after && !/^[\s\n.,!?;:…]/.test(after) && !snippet.startsWith("\n") ? " " : "";
    const next = `${before}${padLeft}${snippet}${padRight}${after}`;
    const caret = before.length + padLeft.length + snippet.length;
    setText(next);
    window.requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(caret, caret);
    });
  };

  const rename = async (v: VoiceInfo) => {
    const name = window.prompt("Tên mới của giọng", v.name)?.trim();
    if (!name || name === v.name) return;
    try {
      await lib.ensureReady();
      await api.updateVoice(v.id, { name });
      await lib.reload();
    } catch (err) {
      onToast(err instanceof Error ? err.message : String(err));
    }
  };

  const remove = async (v: VoiceInfo) => {
    if (!window.confirm(`Xóa hẳn giọng “${v.name}” cùng đoạn mẫu? Không khôi phục được.`)) return;
    try {
      await lib.ensureReady();
      await api.deleteVoice(v.id);
      if (created?.id === v.id) setCreated(null);
      await lib.reload();
      onToast(`Đã xóa giọng ${v.name}`);
    } catch (err) {
      onToast(err instanceof Error ? err.message : String(err));
    }
  };

  return (
    <div className="stack" style={{ gap: 14 }}>
      <VoiceServerNotice lib={lib} />

      <section className="card voice-tools">
        <div className="voice-try">
          <textarea
            ref={textareaRef}
            className="textarea"
            rows={2}
            value={text}
            maxLength={600}
            placeholder="Gõ câu muốn nghe thử (Enter để ngắt đoạn nghỉ 0,7s; hỗ trợ [cười], [thở dài], [hắng giọng])"
            aria-label="Câu đọc thử"
            onChange={(e) => {
              setText(e.target.value);
              setSeed(0);
            }}
          />
          <div className="voice-try-side">
            <div className="row" style={{ gap: 4 }}>
              <button type="button" className="btn btn-sm" onClick={nextReading} title="Đọc lại câu này bằng giọng vừa nghe, ngắt nghỉ và nhấn nhá khác đi">
                <RefreshCw size={12} /> Đổi cách đọc{seed > 0 ? ` (${seed + 1})` : ""}
              </button>
              <button
                type="button"
                className={`btn btn-sm ${showTuning || tuningActive ? "btn-primary" : ""}`}
                onClick={() => setShowTuning((v) => !v)}
                title="Điều chỉnh tốc độ, độ biến điệu, chống lặp và chèn biểu cảm"
              >
                <Sliders size={12} /> Tinh chỉnh{tuningActive ? " •" : ""}
              </button>
            </div>
            <div className="row" style={{ gap: 4 }}>
              <button type="button" className="btn btn-sm" disabled={directing || !text.trim()} title="Agent đọc nghĩa của câu rồi tự đặt thông số cho hợp" onClick={direct}>
                {directing ? <Loader2 size={12} className="spin" /> : <Sparkles size={12} />} {directing ? "Đang phân tích…" : "Agent chỉnh theo câu"}
              </button>
              {lastHeard && text.trim() ? (
                <button type="button" className="btn btn-sm" onClick={() => replayLast()} title="Nghe lại giọng vừa chọn với thiết lập hiện tại">
                  <Play size={12} /> Nghe lại
                </button>
              ) : null}
              {text !== VOICE_SAMPLE_TEXT ? (
                <button type="button" className="btn btn-sm btn-ghost" onClick={() => setText(VOICE_SAMPLE_TEXT)}>
                  Về câu mẫu
                </button>
              ) : null}
            </div>
          </div>
        </div>
        <VoicePresetStrip
          value={tuning}
          onSelect={(p) => {
            const nextTuning = { ...p.values };
            setTuning(nextTuning);
            setDirected(null);
            setRate(p.recommendedRate);
            if (lastHeard && text.trim() && lib.voices.some((v) => v.id === lastHeard)) {
              void player.play(tryClipKey(lastHeard), whenReady(() => api.speak({ text, voice: lastHeard, seed, ...nextTuning })), p.recommendedRate);
            }
          }}
        />
        <div className="row-between" style={{ gap: 8, flexWrap: "wrap" }}>
          <span className="small subtle">
            {directed?.text === text ? (
              <strong>{directed.message}</strong>
            ) : activePreset ? (
              <>
                Đang chọn: <strong>{activePreset.label}</strong> — {activePreset.hint}.
              </>
            ) : (
              <>Bấm vào một giọng để nghe giọng đó đọc câu này.</>
            )}
            {lib.status && !lib.status.online && lib.status.installed
              ? isPlainSample
                ? " Câu mẫu có sẵn nên phát ngay; đổi câu hoặc tinh chỉnh thì chờ khoảng 30 giây để bật máy chủ."
                : " Lần đầu phải chờ khoảng 30 giây để bật máy chủ."
              : ""}
          </span>
          <div className="voice-tag-bar">
            <span className="small subtle">Chèn nhanh:</span>
            {VIENEU_EMOTION_TAGS.map((t) => (
              <button key={t.tag} type="button" className="btn btn-sm btn-ghost" title={`Chèn ${t.tag} vào câu`} onClick={() => insertSnippet(t.tag)}>
                + {t.label}
              </button>
            ))}
            <button type="button" className="btn btn-sm btn-ghost" title="Xuống dòng để VieNeu ngắt nghỉ đoạn (0,7s)" onClick={() => insertSnippet("\n")}>
              + Ngắt đoạn
            </button>
          </div>
        </div>
        {showTuning ? <VoiceTuningControls value={tuning} onChange={setTuning} rate={rate} onRateChange={setRate} hidePresets /> : null}
        <div className="voice-filters">
          <div className="filter-search">
            <Search size={13} className="filter-search-icon" />
            <input className="input" value={query} placeholder="Tìm tên giọng" aria-label="Tìm giọng" onChange={(e) => setQuery(e.target.value)} />
          </div>
          <Segmented
            label="Lọc theo vùng"
            value={group}
            onChange={setGroup}
            options={[
              { value: "all", label: "Tất cả", count: matched.length },
              ...groups.filter((g) => g.voices.length > 0 || g.key === group).map((g) => ({ value: g.key, label: g.short, count: g.voices.length })),
            ]}
          />
          <Segmented
            label="Lọc theo giới tính"
            value={gender}
            onChange={setGender}
            options={[
              { value: "all", label: "Nam và nữ" },
              { value: "nam", label: "Giọng nam" },
              { value: "nu", label: "Giọng nữ" },
            ]}
          />
          <select className="select filter-select" value={style} aria-label="Lọc theo phong cách" onChange={(e) => setStyle(e.target.value)}>
            <option value="all">Mọi phong cách</option>
            {styles.map((s) => (
              <option key={s} value={s}>
                {s[0].toUpperCase() + s.slice(1)}
              </option>
            ))}
          </select>
          {filtering ? (
            <button type="button" className="btn btn-sm btn-ghost" onClick={clearFilters}>
              <X size={12} /> Bỏ lọc
            </button>
          ) : null}
          <div className="voice-filters-end">
            <VoiceServerSwitch lib={lib} />
            <button type="button" className="btn btn-sm btn-primary" onClick={() => setCloning(true)}>
              <Plus size={12} /> Clone giọng mới
            </button>
          </div>
        </div>
      </section>

      {created ? (
        <div className="alert alert-success">
          <div className="row-between" style={{ alignItems: "flex-start" }}>
            <div className="stack" style={{ gap: 4 }}>
              <span>
                Đã tạo giọng <strong>{created.name}</strong>
                {created.similarity !== undefined ? `. ${matchLabel(created.similarity)}${created.similarity < GOOD_MATCH ? "; hơi thấp, nên thu lại đoạn rõ hơn." : "."}` : "."}
              </span>
              {created.quality?.warnings.map((w) => <span key={w} className="small">{w}</span>)}
            </div>
            <button type="button" className="btn btn-sm" aria-label="Ẩn thông báo" onClick={() => setCreated(null)}>
              <X size={12} />
            </button>
          </div>
        </div>
      ) : null}

      {shown.length === 0 && lib.library ? (
        <div className="empty-state">{lib.voices.length === 0 ? "Bật máy chủ giọng đọc để tải danh sách giọng." : "Không có giọng nào khớp bộ lọc."}</div>
      ) : null}
      {shown.map((g) => (
        <section key={g.key} className="stack" style={{ gap: 8 }}>
          <h3 className="voice-group-title">
            {g.title} <span className="subtle">{g.voices.length}</span>
          </h3>
          <div className="voice-grid">
            {g.voices.map((v) => (
              <VoiceCard
                key={v.id}
                voice={v}
                player={player}
                canTry={Boolean(text.trim())}
                onTry={() => tryVoice(v.id)}
                loadReference={whenReady(() => api.voiceClip(v.id, "reference"))}
                onApply={() => setApplying(v)}
                onRename={() => rename(v)}
                onDelete={() => remove(v)}
              />
            ))}
          </div>
        </section>
      ))}

      {cloning ? (
        <VoiceCloneModal
          ensureReady={lib.ensureReady}
          onClose={() => setCloning(false)}
          onCreated={(v) => {
            setCloning(false);
            setCreated(v);
            clearFilters();
            void lib.reload();
          }}
        />
      ) : null}
      {applying ? (
        <VoiceApplyModal
          voice={applying}
          projects={projects}
          tuning={tuning}
          rate={rate}
          onClose={() => setApplying(null)}
          onOpenEpisode={onOpenEpisode}
          onApplied={(msg) => {
            onToast(msg);
            void lib.reload();
          }}
        />
      ) : null}
    </div>
  );
};
