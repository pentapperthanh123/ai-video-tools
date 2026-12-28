import React, { useEffect, useRef, useState } from "react";
import { Music, Pause, Play, Save, Upload, Volume2 } from "lucide-react";
import { api, formatBytes } from "../api/client";
import type { BgmMode, BgmOverrideConfig, BgmTrackInfo, EpisodeFullDetail } from "../types/studio";
import { Segmented } from "./Segmented";

type Props = {
  detail: EpisodeFullDetail;
  busy: boolean;
  onSave: (bgm: BgmOverrideConfig | null) => Promise<boolean>;
  onMix: () => void;
  onToast: (msg: string) => void;
};

export const EpisodeBgmPanel: React.FC<Props> = ({ detail, busy, onSave, onMix, onToast }) => {
  const { project, override } = detail;
  const saved = override.bgm ?? null;

  const [tracks, setTracks] = useState<BgmTrackInfo[]>([]);
  const [loadingTracks, setLoadingTracks] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [playingRel, setPlayingRel] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [mode, setMode] = useState<BgmMode>(saved?.mode ?? "series");
  const [selectedFile, setSelectedFile] = useState<string>(saved?.file ?? "");
  const [gainDb, setGainDb] = useState<number>(saved?.gain_db ?? -18);
  const [fadeIn, setFadeIn] = useState<number>(saved?.fade_in ?? 0.5);
  const [fadeOut, setFadeOut] = useState<number>(saved?.fade_out ?? 1.2);
  const [startSec, setStartSec] = useState<number>(saved?.start_sec ?? 0);

  const loadTracks = async () => {
    setLoadingTracks(true);
    try {
      const res = await api.getProjectBgmTracks(project.slug);
      setTracks(res.tracks);
    } catch (err) {
      onToast(err instanceof Error ? err.message : String(err));
    } finally {
      setLoadingTracks(false);
    }
  };

  useEffect(() => {
    void loadTracks();
    return () => {
      audioRef.current?.pause();
    };
  }, [project.slug]);

  useEffect(() => {
    setMode(saved?.mode ?? "series");
    setSelectedFile(saved?.file ?? "");
    setGainDb(saved?.gain_db ?? -18);
    setFadeIn(saved?.fade_in ?? 0.5);
    setFadeOut(saved?.fade_out ?? 1.2);
    setStartSec(saved?.start_sec ?? 0);
  }, [JSON.stringify(saved)]);

  const togglePlay = (relPath: string) => {
    const el = audioRef.current;
    if (!el) return;
    if (playingRel === relPath) {
      el.pause();
      setPlayingRel(null);
      return;
    }
    el.src = api.bgmFileUrl(project.slug, relPath);
    el.currentTime = startSec;
    el.play()
      .then(() => setPlayingRel(relPath))
      .catch(() => onToast("Không thể phát preview file nhạc này."));
  };

  const handleUpload = async (file: File | undefined) => {
    if (!file) return;
    setUploading(true);
    try {
      const track = await api.uploadProjectBgm(project.slug, file);
      onToast(`Đã import nhạc nền: ${track.name}`);
      await loadTracks();
      setMode("custom");
      setSelectedFile(track.relPath);
    } catch (err) {
      onToast(err instanceof Error ? err.message : String(err));
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const nextPayload: BgmOverrideConfig | null =
    mode === "series"
      ? null
      : mode === "off"
        ? { mode: "off", enabled: false }
        : {
            mode,
            enabled: true,
            file: selectedFile,
            gain_db: gainDb,
            fade_in: fadeIn,
            fade_out: fadeOut,
            start_sec: startSec,
          };

  const visibleTracks = tracks.filter((t) => (mode === "custom" ? t.source === "custom" : t.source === "library"));
  const canSave = mode === "series" || mode === "off" || Boolean(selectedFile);

  return (
    <div className="stack" style={{ gap: 14 }}>
      <audio ref={audioRef} onEnded={() => setPlayingRel(null)} hidden />

      <Segmented
        label="Nguồn nhạc nền (BGM) của tập"
        value={mode}
        onChange={(m) => {
          setMode(m as BgmMode);
          audioRef.current?.pause();
          setPlayingRel(null);
        }}
        options={[
          { value: "series", label: "Theo series" },
          { value: "library", label: "Thư viện có sẵn" },
          { value: "custom", label: "Import nhạc nền" },
          { value: "off", label: "Tắt nhạc nền" },
        ]}
      />

      {mode === "series" ? (
        <div className="card" style={{ padding: 12, background: "var(--bg-layout)" }}>
          <div className="small muted">
            Dùng cấu hình mặc định trong <code>projects/{project.slug}/scripts/series_music.py</code> (hiện đang <b>tắt nhạc nền</b>, chỉ giữ VO + SFX + Ambience; chọn <b>Thư viện có sẵn</b> hoặc <b>Import nhạc nền</b> nếu muốn bật riêng cho tập này).
          </div>
        </div>
      ) : null}

      {mode === "custom" ? (
        <div className="row-between" style={{ padding: 12, background: "var(--bg-layout)", border: "1px dashed var(--border-color)", gap: 10, flexWrap: "wrap" }}>
          <div className="stack" style={{ gap: 2 }}>
            <div style={{ fontWeight: 600, fontSize: 13 }}>Tải nhạc nền riêng (.mp3, .wav, .m4a, .ogg, .flac)</div>
            <div className="small subtle">Tối đa 30 MB · Lưu vào <code>assets/audio/library/bgm/custom/</code></div>
          </div>
          <div>
            <input
              ref={fileInputRef}
              type="file"
              accept=".mp3,.wav,.m4a,.ogg,.flac,audio/*"
              style={{ display: "none" }}
              onChange={(e) => void handleUpload(e.target.files?.[0])}
            />
            <button type="button" className="btn btn-sm btn-primary" disabled={uploading} onClick={() => fileInputRef.current?.click()}>
              <Upload size={13} /> {uploading ? "Đang tải lên..." : "Chọn file nhạc"}
            </button>
          </div>
        </div>
      ) : null}

      {mode === "library" || mode === "custom" ? (
        <div className="stack" style={{ gap: 8 }}>
          <div className="row-between">
            <span className="field-label">
              {mode === "custom" ? `Nhạc đã import (${visibleTracks.length})` : `Thư viện nhạc nền (${visibleTracks.length})`}
            </span>
            <button type="button" className="btn btn-sm" onClick={() => void loadTracks()} disabled={loadingTracks}>
              Làm mới danh sách
            </button>
          </div>

          {loadingTracks ? (
            <div className="small subtle">Đang tải danh sách nhạc...</div>
          ) : visibleTracks.length === 0 ? (
            <div className="empty-state" style={{ padding: 16 }}>
              {mode === "custom" ? "Chưa có file nhạc custom nào. Bấm 'Chọn file nhạc' để import." : "Thư viện nhạc đang trống."}
            </div>
          ) : (
            <div className="stack" style={{ gap: 6, maxHeight: 240, overflowY: "auto", paddingRight: 4 }}>
              {visibleTracks.map((t) => {
                const selected = selectedFile === t.relPath;
                const isPlaying = playingRel === t.relPath;
                return (
                  <div
                    key={t.relPath}
                    onClick={() => setSelectedFile(t.relPath)}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: 10,
                      padding: "8px 10px",
                      cursor: "pointer",
                      background: selected ? "var(--bg-hover)" : "var(--bg-layout)",
                      border: `1px solid ${selected ? "var(--color-primary)" : "var(--border-color)"}`,
                    }}
                  >
                    <div className="row" style={{ gap: 8, minWidth: 0 }}>
                      <Music size={14} style={{ flexShrink: 0, color: selected ? "var(--color-primary)" : undefined }} />
                      <div style={{ minWidth: 0 }}>
                        <div className="mono small" style={{ fontWeight: selected ? 700 : 500, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                          {t.id}
                        </div>
                        <div className="small subtle">
                          {formatBytes(t.sizeBytes)}
                          {t.durationSec ? ` · ${t.durationSec.toFixed(1)}s` : ""}
                          {t.note ? ` · ${t.note}` : ""}
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      className={`btn btn-sm ${isPlaying ? "btn-primary" : ""}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        togglePlay(t.relPath);
                      }}
                      title={isPlaying ? "Dừng nghe thử" : "Nghe thử"}
                    >
                      {isPlaying ? <Pause size={12} /> : <Play size={12} />}
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          <div className="grid-2" style={{ gap: 10, marginTop: 6 }}>
            <label className="field">
              <span className="field-label">Âm lượng nhạc nền ({gainDb} dB)</span>
              <input type="range" min={-32} max={-8} step={0.5} value={gainDb} onChange={(e) => setGainDb(Number(e.target.value))} />
            </label>
            <label className="field">
              <span className="field-label">Bắt đầu từ giây ({startSec}s)</span>
              <input type="number" className="input" min={0} max={600} step={0.5} value={startSec} onChange={(e) => setStartSec(Math.max(0, Number(e.target.value)))} />
            </label>
            <label className="field">
              <span className="field-label">Fade in ({fadeIn}s)</span>
              <input type="number" className="input" min={0} max={5} step={0.1} value={fadeIn} onChange={(e) => setFadeIn(Math.max(0, Number(e.target.value)))} />
            </label>
            <label className="field">
              <span className="field-label">Fade out ({fadeOut}s)</span>
              <input type="number" className="input" min={0} max={8} step={0.1} value={fadeOut} onChange={(e) => setFadeOut(Math.max(0, Number(e.target.value)))} />
            </label>
          </div>
        </div>
      ) : null}

      <div className="row-between" style={{ flexWrap: "wrap", paddingTop: 8, borderTop: "1px solid var(--border-color)" }}>
        <span className="small subtle">Sau khi lưu, bấm <b>Lưu &amp; Mix lại</b> để áp nhạc nền mới vào video.</span>
        <div className="row" style={{ gap: 6 }}>
          <button type="button" className="btn" disabled={busy || !canSave} onClick={() => void onSave(nextPayload)}>
            <Save size={13} /> Lưu
          </button>
          <button
            type="button"
            className="btn btn-primary"
            disabled={busy || !canSave}
            onClick={async () => {
              if (await onSave(nextPayload)) onMix();
            }}
          >
            <Volume2 size={13} /> Lưu &amp; Mix lại
          </button>
        </div>
      </div>
    </div>
  );
};
