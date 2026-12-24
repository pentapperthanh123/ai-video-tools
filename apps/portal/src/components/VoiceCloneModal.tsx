import React, { useEffect, useRef, useState } from "react";
import { Mic, Square, Upload } from "lucide-react";
import { api } from "../api/client";
import type { VoiceInfo } from "../types/studio";
import { Modal } from "./Modal";

const MAX_MB = 20;
const REF_SEC = 8;
const MAX_RECORD_SEC = 30;
const READ_THIS = "Sáng nay trời trong, tôi đi dọc bờ sông rồi ghé quán quen. Chị chủ quán hỏi: hôm nay uống gì? Tôi cười, vẫn như mọi khi thôi!";

type Props = {
  onClose: () => void;
  onCreated: (voice: VoiceInfo) => void;
  /** Chờ máy chủ giọng sẵn sàng trước khi gửi mẫu. */
  ensureReady: () => Promise<void>;
};

export const VoiceCloneModal: React.FC<Props> = ({ onClose, onCreated, ensureReady }) => {
  const [clip, setClip] = useState<{ blob: Blob; url: string; name: string } | null>(null);
  const [duration, setDuration] = useState<number | null>(null);
  const [start, setStart] = useState(0);
  const [recording, setRecording] = useState(false);
  const [recordSec, setRecordSec] = useState(0);
  const [name, setName] = useState("");
  const [gender, setGender] = useState("");
  const [region, setRegion] = useState("");
  const [style, setStyle] = useState("");
  const [denoise, setDenoise] = useState(true);
  const [owner, setOwner] = useState<"" | "self" | "granted">("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const recorder = useRef<MediaRecorder | null>(null);
  const player = useRef<HTMLAudioElement | null>(null);

  useEffect(() => () => void (clip && URL.revokeObjectURL(clip.url)), [clip]);
  useEffect(
    () => () => {
      const rec = recorder.current;
      if (rec && rec.state !== "inactive") {
        rec.ondataavailable = null;
        rec.onstop = null;
        rec.stop();
      }
      rec?.stream.getTracks().forEach((t) => t.stop());
    },
    [],
  );
  useEffect(() => {
    if (!recording) return;
    const t0 = Date.now();
    const timer = window.setInterval(() => {
      const sec = (Date.now() - t0) / 1000;
      setRecordSec(sec);
      if (sec >= MAX_RECORD_SEC) recorder.current?.stop();
    }, 200);
    return () => window.clearInterval(timer);
  }, [recording]);

  const useClip = async (blob: Blob, fileName: string) => {
    setError(null);
    if (blob.size > MAX_MB * 1024 * 1024) {
      setError(`File quá ${MAX_MB} MB. Chỉ cần một đoạn 6–8 giây.`);
      return;
    }
    setClip({ blob, url: URL.createObjectURL(blob), name: fileName });
    setStart(0);
    setDuration(null);
    // Bản ghi từ micro không có sẵn độ dài trong header nên phải giải mã để biết.
    const ctx = new AudioContext();
    try {
      setDuration((await ctx.decodeAudioData(await blob.arrayBuffer())).duration);
    } catch {
      setDuration(null); // máy chủ sẽ báo rõ nếu file không đọc được
    } finally {
      void ctx.close();
    }
  };

  const record = async () => {
    setError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
      const rec = new MediaRecorder(stream);
      const chunks: Blob[] = [];
      rec.ondataavailable = (e) => chunks.push(e.data);
      rec.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        setRecording(false);
        void useClip(new Blob(chunks, { type: rec.mimeType }), "Bản ghi từ micro");
      };
      recorder.current = rec;
      setRecordSec(0);
      rec.start();
      setRecording(true);
    } catch {
      setError("Không mở được micro. Cho phép trình duyệt dùng micro, hoặc tải file lên.");
    }
  };

  const playSegment = () => {
    const el = player.current;
    if (!el) return;
    el.currentTime = start;
    void el.play();
  };

  const onTime = () => {
    const el = player.current;
    if (el && el.currentTime >= start + REF_SEC) el.pause();
  };

  const close = () => {
    if (busy || recording) return;
    if (clip && !window.confirm("Bỏ đoạn mẫu đang chọn?")) return;
    onClose();
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!clip || !owner) return;
    setBusy(true);
    setError(null);
    const form = new FormData();
    form.set("file", clip.blob, "mau");
    for (const [k, v] of Object.entries({ name, gender, region, style, consent: owner, consent_note: note, denoise: String(denoise), start: String(start), length: String(REF_SEC) })) form.set(k, v);
    try {
      await ensureReady();
      onCreated(await api.cloneVoice(form));
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
      setBusy(false);
    }
  };

  const maxStart = duration ? Math.max(0, Math.floor((duration - REF_SEC) * 10) / 10) : 0;
  const canSubmit = Boolean(clip && name.trim() && owner && (owner === "self" || note.trim())) && !busy && !recording;

  return (
    <Modal title="Clone giọng mới" onClose={close}>
      <form className="stack" style={{ gap: 14 }} onSubmit={submit}>
        <div className="stack" style={{ gap: 8 }}>
          <span className="field-label">Đoạn mẫu: 6–8 giây nói liền mạch, một người, không nhạc nền</span>
          <div className="row-wrap">
            <label className="btn btn-sm" style={{ cursor: "pointer" }}>
              <Upload size={12} /> Chọn file
              <input type="file" accept="audio/*,video/mp4,video/webm" hidden disabled={recording || busy} onChange={(e) => e.target.files?.[0] && void useClip(e.target.files[0], e.target.files[0].name)} />
            </label>
            {recording ? (
              <button type="button" className="btn btn-sm btn-primary" onClick={() => recorder.current?.stop()}>
                <Square size={12} /> Dừng ghi ({recordSec.toFixed(0)}s)
              </button>
            ) : (
              <button type="button" className="btn btn-sm" onClick={record} disabled={busy}>
                <Mic size={12} /> Ghi âm
              </button>
            )}
            {clip ? <span className="small muted">{clip.name}{duration ? ` · ${duration.toFixed(1)}s` : ""}</span> : null}
          </div>
          {recording ? <div className="alert alert-info">Đọc với giọng kể thường ngày: “{READ_THIS}”</div> : null}
          {clip ? <audio ref={player} controls src={clip.url} onTimeUpdate={onTime} style={{ width: "100%", height: 34 }} /> : null}
          {clip && maxStart > 0 ? (
            <div className="row">
              <input type="range" min={0} max={maxStart} step={0.1} value={start} aria-label="Điểm bắt đầu đoạn mẫu" style={{ flex: 1 }} onChange={(e) => setStart(Number(e.target.value))} />
              <span className="mono small">
                {start.toFixed(1)}–{(start + REF_SEC).toFixed(1)}s
              </span>
              <button type="button" className="btn btn-sm" onClick={playSegment}>
                Nghe đoạn này
              </button>
            </div>
          ) : null}
          <label className="row small">
            <input type="checkbox" checked={denoise} onChange={(e) => setDenoise(e.target.checked)} /> Lọc tạp âm (tắt nếu mẫu thu trong phòng thu)
          </label>
        </div>

        <label className="field">
          <span className="field-label">Tên giọng</span>
          <input className="input" value={name} maxLength={40} placeholder="vd: Giọng kể của tôi" onChange={(e) => setName(e.target.value)} />
        </label>
        <div className="grid-3" style={{ gridTemplateColumns: "1fr 1fr 1.4fr" }}>
          <label className="field">
            <span className="field-label">Giới tính</span>
            <select className="select" value={gender} onChange={(e) => setGender(e.target.value)}>
              <option value="">Không ghi</option>
              <option value="nam">Nam</option>
              <option value="nu">Nữ</option>
            </select>
          </label>
          <label className="field">
            <span className="field-label">Vùng</span>
            <select className="select" value={region} onChange={(e) => setRegion(e.target.value)}>
              <option value="">Không ghi</option>
              <option value="trung">Miền Trung</option>
              <option value="bac">Miền Bắc</option>
              <option value="nam">Miền Nam</option>
            </select>
          </label>
          <label className="field">
            <span className="field-label">Phong cách</span>
            <input className="input" value={style} maxLength={80} placeholder="vd: kể chuyện, chậm rãi" onChange={(e) => setStyle(e.target.value)} />
          </label>
        </div>

        <fieldset className="stack" style={{ gap: 6, border: "1px solid var(--border-color)", padding: 10, margin: 0 }}>
          <legend className="field-label">Quyền dùng giọng (bắt buộc)</legend>
          <label className="row small">
            <input type="radio" name="owner" checked={owner === "self"} onChange={() => setOwner("self")} /> Đây là giọng của tôi
          </label>
          <label className="row small">
            <input type="radio" name="owner" checked={owner === "granted"} onChange={() => setOwner("granted")} /> Giọng của người khác, họ đã đồng ý cho dùng trong video
          </label>
          {owner === "granted" ? <input className="input" value={note} maxLength={300} placeholder="Ai đồng ý, khi nào, cho việc gì" aria-label="Ghi chú đồng ý" onChange={(e) => setNote(e.target.value)} /> : null}
          <span className="small subtle">Đoạn mẫu và dấu giọng chỉ lưu trên máy này, không đưa lên Git.</span>
        </fieldset>

        {error ? <div className="alert alert-danger">{error}</div> : null}
        <div className="row" style={{ justifyContent: "flex-end" }}>
          <button type="button" className="btn btn-sm" onClick={close} disabled={busy}>
            Hủy
          </button>
          <button type="submit" className="btn btn-sm btn-primary" disabled={!canSubmit}>
            {busy ? "Đang tạo giọng…" : "Tạo giọng"}
          </button>
        </div>
      </form>
    </Modal>
  );
};
