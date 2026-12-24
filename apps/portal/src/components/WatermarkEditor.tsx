import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Upload } from "lucide-react";
import { api } from "../api/client";
import type { ProfileInfo, WatermarkConfig } from "../types/studio";
import { Segmented } from "./Segmented";

/** Trùng với core/watermark/WatermarkLayer.tsx: cỡ ở scale 1, tính theo cạnh ngắn của khung. */
const TEXT_RATIO = 1 / 36;
const IMAGE_RATIO = 4 / 27;
const PREVIEW_LONG_SIDE = 460;
const EDGE = 0.04;
const NUDGE = 0.005;

type Box = [number, number, number, number];
const ZONES: Array<{ key: string; label: string }> = [
  { key: "top_chrome", label: "thanh trên cùng" },
  { key: "right_action_rail", label: "cột nút bên phải" },
  { key: "bottom_caption_bar", label: "phần mô tả" },
];
const clamp = (v: number, a: number, b: number) => (a > b ? 0.5 : Math.min(b, Math.max(a, v)));
const round = (v: number) => Math.round(v * 1000) / 1000;

type WatermarkEditorProps = {
  projectSlug: string;
  value: WatermarkConfig;
  onChange: (next: WatermarkConfig) => void;
  profile: ProfileInfo | undefined;
  /** Ảnh nền để ướm thử (đường dẫn trong thư mục kênh). */
  backdrops: string[];
  onError: (msg: string) => void;
};

export const WatermarkEditor: React.FC<WatermarkEditorProps> = ({ projectSlug, value: w, onChange, profile, backdrops, onError }) => {
  const stage = useRef<HTMLDivElement | null>(null);
  const mark = useRef<HTMLDivElement | null>(null);
  const grab = useRef<{ dx: number; dy: number } | null>(null);
  const [size, setSize] = useState({ w: 0, h: 0 }); // cỡ dấu theo tỉ lệ khung
  const [shot, setShot] = useState(0);
  const [uploading, setUploading] = useState(false);

  const [aw, ah] = profile?.aspect_ratio ?? [9, 16];
  const width = aw >= ah ? PREVIEW_LONG_SIDE : (PREVIEW_LONG_SIDE * aw) / ah;
  const height = (width * ah) / aw;
  const base = Math.min(width, height) * w.scale;
  const font = base * TEXT_RATIO;
  const empty = w.kind === "image" ? !w.image : !w.text.trim();
  const set = (patch: Partial<WatermarkConfig>) => onChange({ ...w, ...patch });

  const measure = () => {
    if (mark.current) setSize({ w: mark.current.offsetWidth / width, h: mark.current.offsetHeight / height });
  };
  useLayoutEffect(measure, [w.kind, w.text, w.image, w.scale, w.enabled, width, height]);
  useEffect(() => {
    void document.fonts?.ready.then(measure);
  }, []); // chữ đổi bề ngang khi phông tải xong

  const place = (x: number, y: number) => set({ x: round(clamp(x, size.w / 2, 1 - size.w / 2)), y: round(clamp(y, size.h / 2, 1 - size.h / 2)) });
  const zone = (key: string): Box | null => {
    const z = profile?.safe_zones_ratio?.[key];
    return Array.isArray(z) ? z : null;
  };
  const box: Box = [w.x - size.w / 2, w.y - size.h / 2, w.x + size.w / 2, w.y + size.h / 2];
  const covered = ZONES.filter(({ key }) => {
    const z = zone(key);
    return z && box[0] < z[2] && box[2] > z[0] && box[1] < z[3] && box[3] > z[1];
  });

  const top = (zone("top_chrome")?.[3] ?? 0) + size.h / 2 + 0.01;
  const bottom = (zone("bottom_caption_bar")?.[1] ?? 1) - size.h / 2 - 0.01;
  const right = zone("right_action_rail")?.[0] ?? 1;
  const presets = [
    { label: "Trên trái", x: EDGE + size.w / 2, y: top },
    { label: "Trên giữa", x: 0.5, y: top },
    { label: "Trên phải", x: 1 - EDGE - size.w / 2, y: top },
    { label: "Dưới trái", x: EDGE + size.w / 2, y: bottom },
    { label: "Dưới phải", x: right - 0.01 - size.w / 2, y: bottom },
  ];

  const ratioAt = (e: React.PointerEvent) => {
    const r = stage.current!.getBoundingClientRect();
    return { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height };
  };
  const onKeyDown = (e: React.KeyboardEvent) => {
    const step = { ArrowLeft: [-NUDGE, 0], ArrowRight: [NUDGE, 0], ArrowUp: [0, -NUDGE], ArrowDown: [0, NUDGE] }[e.key];
    if (!step) return;
    e.preventDefault();
    place(w.x + step[0], w.y + step[1]);
  };

  const upload = async (file: File | undefined) => {
    if (!file) return;
    setUploading(true);
    try {
      set({ kind: "image", image: (await api.uploadWatermarkImage(projectSlug, file)).image });
    } catch (err) {
      onError(err instanceof Error ? err.message : String(err));
    } finally {
      setUploading(false);
    }
  };

  const backdrop = backdrops[Math.min(shot, backdrops.length - 1)];
  const markStyle: React.CSSProperties = { left: `${w.x * 100}%`, top: `${w.y * 100}%`, opacity: w.enabled ? w.opacity : 0.15 };
  return (
    <div className="wm-editor">
      <div className="stack" style={{ gap: 14 }}>
        <Segmented
          label="Kiểu watermark"
          value={w.kind}
          onChange={(kind) => set({ kind: kind as WatermarkConfig["kind"] })}
          options={[
            { value: "text", label: "Chữ" },
            { value: "image", label: "Logo" },
          ]}
        />
        {w.kind === "text" ? (
          <div className="wm-row">
            <label className="field" style={{ flex: 1 }}>
              <span className="field-label">Nội dung</span>
              <input className="input" value={w.text} maxLength={60} placeholder="Tên kênh hoặc @tài khoản" onChange={(e) => set({ text: e.target.value })} />
            </label>
            <label className="field">
              <span className="field-label">Màu chữ</span>
              <input type="color" className="wm-color" value={w.color} onChange={(e) => set({ color: e.target.value })} />
            </label>
          </div>
        ) : (
          <div className="stack" style={{ gap: 6 }}>
            <label className="btn" style={{ alignSelf: "flex-start" }}>
              <Upload size={13} /> {uploading ? "Đang tải lên…" : w.image ? "Đổi logo" : "Chọn file logo"}
              <input type="file" hidden accept="image/png,image/jpeg,image/webp" disabled={uploading} aria-label="File logo" onChange={(e) => { void upload(e.target.files?.[0]); e.target.value = ""; }} />
            </label>
            <span className="small subtle">PNG nền trong suốt là đẹp nhất, tối đa 2 MB.</span>
          </div>
        )}
        <label className="field">
          <span className="field-label">Cỡ: {Math.round(w.scale * 100)}%</span>
          <input type="range" min={0.5} max={4} step={0.05} value={w.scale} onChange={(e) => set({ scale: Number(e.target.value) })} />
        </label>
        <label className="field">
          <span className="field-label">Độ đậm: {Math.round(w.opacity * 100)}%</span>
          <input type="range" min={0.1} max={1} step={0.05} value={w.opacity} onChange={(e) => set({ opacity: Number(e.target.value) })} />
        </label>
        <div className="field">
          <span className="field-label">Vị trí</span>
          <div className="row-wrap">
            {presets.map((p) => (
              <button key={p.label} type="button" className="btn btn-sm" disabled={empty} onClick={() => place(p.x, p.y)}>
                {p.label}
              </button>
            ))}
          </div>
          <span className="small subtle">Hoặc kéo dấu trên khung hình. Chọn dấu rồi bấm phím mũi tên để nhích từng chút.</span>
        </div>
        {w.enabled && empty ? <div className="alert alert-info">{w.kind === "image" ? "Chưa có logo nên video chưa có dấu." : "Chưa có chữ nên video chưa có dấu."}</div> : null}
        {w.enabled && !empty && covered.length > 0 ? <div className="alert alert-danger">Dấu đang nằm dưới {covered.map((c) => c.label).join(" và ")} của ứng dụng, người xem có thể không thấy.</div> : null}
      </div>

      <div className="stack" style={{ gap: 6, alignItems: "center" }}>
        <div ref={stage} className="wm-stage" style={{ width, height }}>
          {backdrop ? <img src={api.mediaUrl(projectSlug, backdrop)} alt="" draggable={false} /> : null}
          {ZONES.map(({ key, label }) => {
            const z = zone(key);
            return z ? <div key={key} className="wm-zone" title={`Ứng dụng che: ${label}`} style={{ left: `${z[0] * 100}%`, top: `${z[1] * 100}%`, width: `${(z[2] - z[0]) * 100}%`, height: `${(z[3] - z[1]) * 100}%` }} /> : null;
          })}
          {empty ? null : (
            <div
              ref={mark}
              className="wm-mark"
              role="button"
              tabIndex={0}
              aria-label="Dấu watermark, kéo để đổi chỗ"
              style={markStyle}
              onKeyDown={onKeyDown}
              onPointerDown={(e) => {
                const p = ratioAt(e);
                grab.current = { dx: w.x - p.x, dy: w.y - p.y };
                e.currentTarget.setPointerCapture(e.pointerId);
              }}
              onPointerMove={(e) => {
                if (!grab.current) return;
                const p = ratioAt(e);
                place(p.x + grab.current.dx, p.y + grab.current.dy);
              }}
              onPointerUp={() => (grab.current = null)}
              onPointerCancel={() => (grab.current = null)}
            >
              {w.kind === "image" ? (
                <img src={api.mediaUrl(projectSlug, `assets/public/${w.image}`)} alt="Logo" draggable={false} style={{ width: base * IMAGE_RATIO }} onLoad={measure} />
              ) : (
                <span style={{ color: w.color, fontSize: font, textShadow: `0 ${font / 20}px ${font / 6}px rgba(0,0,0,0.65)` }}>{w.text.trim()}</span>
              )}
            </div>
          )}
        </div>
        <div className="row" style={{ gap: 8 }}>
          <span className="small subtle">Vùng sọc: ứng dụng che mất</span>
          {backdrops.length > 1 ? (
            <button type="button" className="btn btn-sm btn-ghost" onClick={() => setShot((s) => (s + 1) % backdrops.length)}>
              Đổi ảnh nền
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
};
