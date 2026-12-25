import React, { useEffect, useMemo, useRef, useState } from "react";
import { Camera, Captions, FastForward, Layers, Pause, Play, Rewind, RotateCcw, SkipBack, SkipForward, Volume2, VolumeX } from "lucide-react";
import { api } from "../api/client";
import { NO_BOX_SUBTITLE_EFFECTS, SAFEZONE_MODE_OPTIONS, SAFEZONE_MODE_STORAGE_KEY } from "../constants/studio";
import type { SafeZoneMode } from "../constants/studio";
import type { EpisodeSceneTiming, ProfileInfo, SubtitlePresetConfig } from "../types/studio";
import { formatClock, parseSrtCues } from "../utils/srt";

type SubtitleStyleResolved = Required<
  Pick<
    SubtitlePresetConfig,
    "effect" | "boxMode" | "fontSizeScale" | "bottomRatio" | "maxWordsPerLine" | "uppercase" | "fontWeight" | "textColor" | "highlightColor" | "boxColor" | "strokeColor"
  >
>;

type EpisodePreviewPlayerProps = {
  projectSlug: string;
  epId?: string;
  epShort: string;
  epTitle: string;
  qaProfile: string;
  profiles?: ProfileInfo[];
  profileAliases?: Record<string, string>;
  aspectRatio: [number, number];
  durationSec: number;
  outroStartSec?: number | null;
  videoRelPath: string | null;
  audioRelPath: string | null;
  thumbnailRelPath: string | null;
  previewImages: string[];
  scenes: EpisodeSceneTiming[];
  srtContent: string;
  showSubtitles: boolean;
  audioEnabled: boolean;
  subtitle: SubtitleStyleResolved;
  onToggleShowSubtitles: () => void;
  onToggleAudioEnabled: () => void;
  onRequestRenderMp4?: () => void;
  onToast?: (msg: string) => void;
};

const PLAYBACK_RATES = [0.5, 1, 1.5, 2] as const;

type SafeBounds = {
  topPct: number;
  bottomPct: number;
  leftPct: number;
  rightPct: number;
};

const readStoredSafeZone = (): SafeZoneMode => {
  try {
    const raw = window.localStorage.getItem(SAFEZONE_MODE_STORAGE_KEY);
    if (raw === "none" || raw === "tiktok" || raw === "shorts" || raw === "fb_reels_1x1") {
      return raw;
    }
  } catch {
    // ignore storage restrictions
  }
  return "none";
};

const parseTupleRatio = (val: unknown): [number, number, number, number] | null => {
  if (Array.isArray(val) && val.length === 4 && val.every((n) => typeof n === "number" && Number.isFinite(n))) {
    return [val[0], val[1], val[2], val[3]];
  }
  return null;
};

/**
 * Resolve platform SafeZone percentages from `config/qa_profiles.json` first.
 * When `qa_profiles.json` only stores minimal detector bounds or aliases `youtube_shorts -> reels_9x16`,
 * apply the distinct platform UI reference bounds so TikTok UI and Shorts UI are clearly distinguishable.
 */
const resolvePlatformSafeBounds = (
  mode: "tiktok" | "shorts",
  profiles: ProfileInfo[] = [],
  aliases: Record<string, string> = {},
): SafeBounds => {
  const findProfile = (idOrAlias: string): ProfileInfo | undefined => {
    const direct = profiles.find((p) => p.id === idOrAlias);
    if (direct) return direct;
    const target = aliases[idOrAlias];
    return target ? profiles.find((p) => p.id === target) : undefined;
  };

  if (mode === "tiktok") {
    const prof = findProfile("tiktok_9x16");
    const sz = prof?.safe_zones_ratio ?? {};
    const top = parseTupleRatio(sz.top_chrome);
    const bottom = parseTupleRatio(sz.bottom_caption_bar);
    const right = parseTupleRatio(sz.right_action_rail);
    const left = parseTupleRatio(sz.left_edge_guard);
    return {
      topPct: Math.round(Math.max(top ? top[3] : 0, 0.12) * 1000) / 10,
      bottomPct: Math.round(Math.max(bottom ? 1 - bottom[1] : 0, 0.28) * 1000) / 10,
      rightPct: Math.round(Math.max(right ? 1 - right[0] : 0, 0.19) * 1000) / 10,
      leftPct: Math.round(Math.max(left ? left[2] : 0, 0.035) * 1000) / 10,
    };
  }

  // Shorts UI / tight cross-post safe zone
  const dedicatedShorts = profiles.find((p) => p.id === "youtube_shorts");
  const prof = dedicatedShorts ?? findProfile("youtube_shorts") ?? findProfile("reels_9x16");
  const sz = prof?.safe_zones_ratio ?? {};
  const top = parseTupleRatio(sz.top_chrome);
  const bottom = parseTupleRatio(sz.bottom_caption_bar);
  const right = parseTupleRatio(sz.right_action_rail);
  const left = parseTupleRatio(sz.left_edge_guard);

  return {
    topPct: Math.round(Math.max(top ? top[3] : 0, 0.15) * 1000) / 10,
    bottomPct: Math.round(Math.max(bottom ? 1 - bottom[1] : 0, 0.35) * 1000) / 10,
    leftPct: Math.round(Math.max(left ? left[2] : 0, 0.11) * 1000) / 10,
    rightPct: Math.round(Math.max(right ? 1 - right[0] : 0, 0.18) * 1000) / 10,
  };
};

export const EpisodePreviewPlayer: React.FC<EpisodePreviewPlayerProps> = ({
  projectSlug,
  epId,
  epShort,
  epTitle,
  qaProfile,
  profiles,
  profileAliases,
  aspectRatio,
  durationSec,
  outroStartSec,
  videoRelPath,
  audioRelPath,
  thumbnailRelPath,
  previewImages,
  scenes,
  srtContent,
  showSubtitles,
  audioEnabled,
  subtitle,
  onToggleShowSubtitles,
  onToggleAudioEnabled,
  onRequestRenderMp4,
  onToast,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [videoDuration, setVideoDuration] = useState(0);
  const [volume, setVolume] = useState(0.9);
  const [rateIdx, setRateIdx] = useState(1);
  const [safeZoneMode, setSafeZoneMode] = useState<SafeZoneMode>(() => readStoredSafeZone());
  const [exportingCover, setExportingCover] = useState(false);

  const hasMp4 = Boolean(videoRelPath);
  const totalSec = Math.max(1, videoDuration || durationSec || 55);
  const rate = PLAYBACK_RATES[rateIdx];
  const resolvedOutroSec = useMemo(() => {
    if (typeof outroStartSec === "number" && Number.isFinite(outroStartSec) && outroStartSec >= 0 && outroStartSec < totalSec) {
      return outroStartSec;
    }
    return Math.max(0, Number((totalSec - 2).toFixed(2)));
  }, [outroStartSec, totalSec]);

  const handleSelectSafeZone = (next: SafeZoneMode) => {
    setSafeZoneMode(next);
    try {
      window.localStorage.setItem(SAFEZONE_MODE_STORAGE_KEY, next);
    } catch {
      // ignore storage errors
    }
  };

  const tiktokBounds = useMemo(() => resolvePlatformSafeBounds("tiktok", profiles, profileAliases), [profiles, profileAliases]);
  const shortsBounds = useMemo(() => resolvePlatformSafeBounds("shorts", profiles, profileAliases), [profiles, profileAliases]);

  const cues = useMemo(() => parseSrtCues(srtContent), [srtContent]);

  // Map frame-numbered preview images (e.g. f00345.png -> 11.5s at 30fps)
  const timedFrames = useMemo(() => {
    const frames = previewImages
      .filter((p) => !p.endsWith("_sheet.png"))
      .map((relPath) => {
        const m = /f(\d+)\.png$/i.exec(relPath);
        const timeSec = m ? Number.parseInt(m[1], 10) / 30 : null;
        return { relPath, timeSec };
      })
      .filter((f): f is { relPath: string; timeSec: number } => f.timeSec !== null)
      .sort((a, b) => a.timeSec - b.timeSec);
    return frames;
  }, [previewImages]);

  // Reset player on episode switch (note: safeZoneMode intentionally stays persisted across episodes)
  useEffect(() => {
    setIsPlaying(false);
    setCurrentTime(0);
    setVideoDuration(0);
  }, [projectSlug, epShort, videoRelPath]);

  // Sync audio element state when running timeline-mode with separate audio track
  useEffect(() => {
    const el = hasMp4 ? videoRef.current : audioRef.current;
    if (!el) return;
    el.muted = !audioEnabled;
    el.volume = volume;
    el.playbackRate = rate;
  }, [hasMp4, audioEnabled, volume, rate]);

  // Timer-driven playback when no MP4 is rendered yet
  useEffect(() => {
    if (hasMp4 || !isPlaying) return;
    let last = performance.now();
    const timer = window.setInterval(() => {
      const now = performance.now();
      const dt = ((now - last) / 1000) * rate;
      last = now;
      setCurrentTime((prev) => {
        const next = prev + dt;
        if (next >= totalSec) {
          setIsPlaying(false);
          if (audioRef.current) audioRef.current.pause();
          return totalSec;
        }
        return next;
      });
    }, 80);
    return () => window.clearInterval(timer);
  }, [hasMp4, isPlaying, rate, totalSec]);

  const activeFramePath = useMemo(() => {
    if (timedFrames.length === 0) return thumbnailRelPath;
    let best = timedFrames[0];
    for (const f of timedFrames) {
      if (f.timeSec <= currentTime + 0.25) best = f;
      else break;
    }
    return best.relPath;
  }, [timedFrames, currentTime, thumbnailRelPath]);

  const activeScene = useMemo(() => scenes.find((s) => currentTime >= s.start && currentTime <= s.end) ?? null, [scenes, currentTime]);

  const activeCue = useMemo(() => {
    const hit = cues.find((c) => currentTime >= c.startSec && currentTime <= c.endSec);
    if (hit) return hit;
    return null;
  }, [cues, currentTime]);

  const seekTo = (targetSec: number) => {
    const clamped = Math.max(0, Math.min(totalSec, targetSec));
    setCurrentTime(clamped);
    if (hasMp4 && videoRef.current) {
      videoRef.current.currentTime = clamped;
    } else if (audioRef.current) {
      audioRef.current.currentTime = clamped;
    }
  };

  const togglePlay = async () => {
    if (hasMp4 && videoRef.current) {
      if (videoRef.current.paused) {
        if (videoRef.current.currentTime >= totalSec - 0.1) videoRef.current.currentTime = 0;
        await videoRef.current.play().catch(() => {});
        setIsPlaying(true);
      } else {
        videoRef.current.pause();
        setIsPlaying(false);
      }
      return;
    }

    if (isPlaying) {
      setIsPlaying(false);
      if (audioRef.current) audioRef.current.pause();
    } else {
      const startFrom = currentTime >= totalSec - 0.1 ? 0 : currentTime;
      if (startFrom === 0) setCurrentTime(0);
      if (audioRef.current) {
        audioRef.current.currentTime = startFrom;
        await audioRef.current.play().catch(() => {});
      }
      setIsPlaying(true);
    }
  };

  const replay = async () => {
    seekTo(0);
    if (hasMp4 && videoRef.current) {
      await videoRef.current.play().catch(() => {});
      setIsPlaying(true);
    } else {
      if (audioRef.current) {
        audioRef.current.currentTime = 0;
        await audioRef.current.play().catch(() => {});
      }
      setIsPlaying(true);
    }
  };

  const triggerDownloadUrl = (href: string, fileName: string) => {
    const a = document.createElement("a");
    a.href = href;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  const captureFromVideoCanvas = (targetName: string): boolean => {
    const video = videoRef.current;
    if (!video || !video.videoWidth || !video.videoHeight) return false;
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) return false;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    canvas.toBlob((blob) => {
      if (!blob) {
        onToast?.("Không thể chụp khung hình từ thẻ video.");
        return;
      }
      const url = URL.createObjectURL(blob);
      triggerDownloadUrl(url, targetName);
      window.setTimeout(() => URL.revokeObjectURL(url), 5000);
      onToast?.(`Đã xuất ảnh bìa (${canvas.width}×${canvas.height}) tải xuống: ${targetName}`);
    }, "image/png");
    return true;
  };

  const handleExportCover = async () => {
    const targetEp = epId || epShort;
    const exactTime = hasMp4 && videoRef.current ? videoRef.current.currentTime : currentTime;
    const defaultFileName = `${targetEp}_cover.png`;

    if (!hasMp4) {
      onToast?.("Tập này chưa có file MP4 để trích xuất ảnh bìa.");
      return;
    }

    setExportingCover(true);
    try {
      const res = await api.exportEpisodeCover(projectSlug, targetEp, {
        timestampSec: exactTime,
        videoRelPath,
      });
      if (!res.fallbackCanvas && res.mediaRelPath) {
        const dlUrl = `${api.mediaUrl(projectSlug, res.mediaRelPath, true)}&t=${Date.now()}`;
        triggerDownloadUrl(dlUrl, res.fileName || defaultFileName);
        const dimLabel = res.width && res.height ? `${res.width}×${res.height}` : "PNG gốc";
        onToast?.(`Đã xuất Cover (${dimLabel} @ ${formatClock(exactTime)}) → ${res.savedRelPath}`);
        return;
      }
      // Fallback to clean HTML <canvas> capture directly from <video> element (no overlay)
      if (!captureFromVideoCanvas(defaultFileName)) {
        onToast?.(res.reason || "Không thể trích xuất khung hình tại thời điểm này.");
      }
    } catch (err) {
      if (!captureFromVideoCanvas(defaultFileName)) {
        onToast?.(err instanceof Error ? err.message : String(err));
      }
    } finally {
      setExportingCover(false);
    }
  };

  const [aw, ah] = aspectRatio;
  const previewW = aw >= ah ? 310 : 224;
  const previewH = Math.round((previewW * ah) / aw);
  const showContainerBox = subtitle.boxMode === "pill" ? true : subtitle.boxMode === "none" ? false : !NO_BOX_SUBTITLE_EFFECTS.has(subtitle.effect);

  // Split active cue text so karaoke/highlight styles show live word progression
  const cueWords = (activeCue?.text ?? "Cầu Trường Tiền sáu vài, mười hai nhịp").split(/\s+/);
  const cueProgress = activeCue ? Math.max(0, Math.min(1, (currentTime - activeCue.startSec) / Math.max(0.2, activeCue.endSec - activeCue.startSec))) : 0.6;
  const highlightCount = activeCue ? Math.max(1, Math.ceil(cueProgress * cueWords.length)) : Math.max(1, cueWords.length - 2);

  return (
    <div className="preview-player-wrap">
      <div className="row-between" style={{ width: "100%" }}>
        <span className="small muted mono">
          {aw}:{ah} · {qaProfile}
        </span>
        <span className={`badge ${hasMp4 ? "badge-success" : "badge-info"}`}>
          {hasMp4 ? "MP4 Output" : timedFrames.length > 0 ? `Frames (${timedFrames.length})` : "Cover"}
        </span>
      </div>

      {/* Multi-platform SafeZone Overlay Switcher */}
      <div className="safezone-bar" role="group" aria-label="Chế độ lớp phủ SafeZone">
        <span className="safezone-bar-icon" title="Soi vùng an toàn hiển thị đa nền tảng">
          <Layers size={12} />
        </span>
        {SAFEZONE_MODE_OPTIONS.map((opt) => (
          <button
            key={opt.value}
            type="button"
            className={`safezone-btn ${safeZoneMode === opt.value ? "active" : ""}`}
            aria-pressed={safeZoneMode === opt.value}
            title={opt.title}
            onClick={() => handleSelectSafeZone(opt.value)}
          >
            {opt.label}
          </button>
        ))}
      </div>

      {/* Viewport */}
      <div className="preview-stage" style={{ width: previewW, height: previewH }}>
        {hasMp4 && videoRelPath ? (
          <video
            ref={videoRef}
            src={api.mediaUrl(projectSlug, videoRelPath)}
            poster={thumbnailRelPath ? api.mediaUrl(projectSlug, thumbnailRelPath) : undefined}
            muted={!audioEnabled}
            playsInline
            onClick={togglePlay}
            onLoadedMetadata={(e) => setVideoDuration(e.currentTarget.duration || 0)}
            onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
            onEnded={() => setIsPlaying(false)}
            style={{ width: "100%", height: "100%", objectFit: "cover", cursor: "pointer" }}
          />
        ) : activeFramePath ? (
          <img
            src={api.mediaUrl(projectSlug, activeFramePath)}
            alt={epTitle}
            onClick={togglePlay}
            style={{ width: "100%", height: "100%", objectFit: "cover", cursor: "pointer" }}
          />
        ) : (
          <div className="ep-thumb-placeholder" onClick={togglePlay} style={{ cursor: "pointer" }}>
            <div className="ep-thumb-code">{epShort.toUpperCase()}</div>
            <div className="subtle small">Chưa có frame / MP4</div>
          </div>
        )}

        {!hasMp4 && audioRelPath ? <audio ref={audioRef} src={api.mediaUrl(projectSlug, audioRelPath)} muted={!audioEnabled} /> : null}

        {activeScene ? (
          <span className="preview-scene-chip mono pointer-events-none">{activeScene.id}</span>
        ) : null}

        {!audioEnabled ? (
          <span className="preview-mute-chip pointer-events-none">
            <VolumeX size={11} /> Tắt âm
          </span>
        ) : null}

        {/* Live Subtitle Overlay */}
        {showSubtitles ? (
          <div
            className="pointer-events-none"
            style={{
              position: "absolute",
              left: 10,
              right: 10,
              bottom: `${Math.min(55, Math.max(2, subtitle.bottomRatio * 100))}%`,
              display: "flex",
              justifyContent: "center",
              pointerEvents: "none",
            }}
          >
            <div
              style={{
                background: showContainerBox ? subtitle.boxColor : "transparent",
                color: subtitle.textColor,
                padding: showContainerBox ? "5px 8px" : "2px 4px",
                border: showContainerBox ? `2px solid ${subtitle.strokeColor}` : "none",
                fontWeight: subtitle.fontWeight,
                fontSize: Math.round(12 * subtitle.fontSizeScale),
                lineHeight: 1.25,
                textAlign: "center",
                textTransform: subtitle.uppercase ? "uppercase" : "none",
                textShadow: !showContainerBox ? `0 1px 4px ${subtitle.strokeColor}, 0 0 2px ${subtitle.strokeColor}` : "none",
              }}
            >
              {cueWords.map((w, idx) => {
                const isHl = idx < highlightCount;
                return (
                  <span
                    key={`${idx}-${w}`}
                    style={{
                      color: isHl ? (subtitle.effect === "capcut_box_word" ? "#111" : subtitle.highlightColor) : subtitle.textColor,
                      background: isHl && subtitle.effect === "capcut_box_word" ? subtitle.highlightColor : "transparent",
                      padding: isHl && subtitle.effect === "capcut_box_word" ? "0 3px" : 0,
                    }}
                  >
                    {w}
                    {idx < cueWords.length - 1 ? " " : ""}
                  </span>
                );
              })}
            </div>
          </div>
        ) : null}

        {/* SafeZone Overlay: TikTok UI */}
        {safeZoneMode === "tiktok" ? (
          <div className="safezone-layer pointer-events-none" data-safezone="tiktok" aria-hidden="true">
            <div className="sz-mask sz-top" style={{ height: `${tiktokBounds.topPct}%` }}>
              <span className="sz-tag">TikTok Top ({tiktokBounds.topPct}%)</span>
            </div>
            <div
              className="sz-mask sz-right"
              style={{
                top: `${tiktokBounds.topPct}%`,
                bottom: `${tiktokBounds.bottomPct}%`,
                width: `${tiktokBounds.rightPct}%`,
              }}
            >
              <svg viewBox="0 0 36 168" className="sz-rail-svg">
                <circle cx="18" cy="18" r="12" />
                <circle cx="18" cy="54" r="9" />
                <circle cx="18" cy="86" r="9" />
                <circle cx="18" cy="118" r="9" />
                <circle cx="18" cy="150" r="10" />
              </svg>
            </div>
            <div className="sz-mask sz-bottom" style={{ height: `${tiktokBounds.bottomPct}%` }}>
              <div className="sz-caption-mock">
                <div className="sz-caption-line">@huecuatui · Caption ({tiktokBounds.bottomPct}%)</div>
                <div className="sz-caption-sub">♫ Âm thanh gốc — Huế Của Tui</div>
              </div>
            </div>
            {/* Profile grid bottom-left view counter warning */}
            <div className="sz-grid-views" title="Góc dưới trái hiện số lượt xem ▷ trên lưới trang cá nhân TikTok">
              ▷ 12.4K (Lưới)
            </div>
            <div
              className="sz-safe-guide"
              style={{
                top: `${tiktokBounds.topPct}%`,
                bottom: `${tiktokBounds.bottomPct}%`,
                left: `${tiktokBounds.leftPct}%`,
                right: `${tiktokBounds.rightPct}%`,
              }}
            />
          </div>
        ) : null}

        {/* SafeZone Overlay: YouTube Shorts UI */}
        {safeZoneMode === "shorts" ? (
          <div className="safezone-layer pointer-events-none" data-safezone="shorts" aria-hidden="true">
            <div className="sz-mask sz-top" style={{ height: `${shortsBounds.topPct}%` }}>
              <span className="sz-tag">Shorts Top ({shortsBounds.topPct}%)</span>
            </div>
            <div
              className="sz-mask sz-left"
              style={{
                top: `${shortsBounds.topPct}%`,
                bottom: `${shortsBounds.bottomPct}%`,
                width: `${shortsBounds.leftPct}%`,
              }}
            />
            <div
              className="sz-mask sz-right"
              style={{
                top: `${shortsBounds.topPct}%`,
                bottom: `${shortsBounds.bottomPct}%`,
                width: `${shortsBounds.rightPct}%`,
              }}
            >
              <svg viewBox="0 0 36 168" className="sz-rail-svg">
                <circle cx="18" cy="20" r="9" />
                <circle cx="18" cy="52" r="9" />
                <circle cx="18" cy="84" r="9" />
                <circle cx="18" cy="116" r="9" />
                <rect x="9" y="140" width="18" height="18" rx="3" />
              </svg>
            </div>
            <div className="sz-mask sz-bottom" style={{ height: `${shortsBounds.bottomPct}%` }}>
              <div className="sz-caption-mock">
                <div className="sz-caption-line">@HueCuaTui · Đăng ký</div>
                <div className="sz-caption-sub">Tiêu đề &amp; Âm thanh Shorts ({shortsBounds.bottomPct}%)</div>
              </div>
            </div>
            <div
              className="sz-safe-guide sz-safe-guide-shorts"
              style={{
                top: `${shortsBounds.topPct}%`,
                bottom: `${shortsBounds.bottomPct}%`,
                left: `${shortsBounds.leftPct}%`,
                right: `${shortsBounds.rightPct}%`,
              }}
            />
          </div>
        ) : null}

        {/* SafeZone Overlay: FB Reels 1:1 Center Feed Crop (y: 21.875%..78.125% = 420px..1500px on 1080x1920) */}
        {safeZoneMode === "fb_reels_1x1" ? (
          <div className="safezone-layer pointer-events-none" data-safezone="fb_reels_1x1" aria-hidden="true">
            <div className="sz-fb-crop" style={{ top: 0, height: "21.875%" }} />
            <div className="sz-fb-crop" style={{ bottom: 0, height: "21.875%" }} />
            <div className="sz-fb-square" style={{ top: "21.875%", height: "56.25%" }}>
              <span className="sz-fb-label">Khung cắt vuông 1:1 (FB)</span>
            </div>
          </div>
        ) : null}
      </div>

      {/* Transport & Scrub Controls */}
      <div className="preview-controls">
        <div className="preview-scrub-row">
          <span className="mono small">{formatClock(currentTime)}</span>
          <input
            type="range"
            className="preview-scrubber"
            min={0}
            max={totalSec}
            step={0.1}
            value={Math.min(currentTime, totalSec)}
            onChange={(e) => seekTo(Number(e.target.value))}
            aria-label="Tua video"
          />
          <span className="mono small subtle">{formatClock(totalSec)}</span>
        </div>

        <div className="preview-btn-row">
          <div className="row" style={{ gap: 4, flexWrap: "wrap" }}>
            <button type="button" className="btn btn-sm btn-primary" onClick={togglePlay} title={isPlaying ? "Tạm dừng" : "Phát"}>
              {isPlaying ? <Pause size={12} /> : <Play size={12} />}
            </button>
            <button type="button" className="btn btn-sm" onClick={replay} title="Xem lại từ đầu">
              <RotateCcw size={12} />
            </button>
            <button type="button" className="btn btn-sm" onClick={() => seekTo(currentTime - 5)} title="Tua lùi 5s">
              <Rewind size={11} /> -5s
            </button>
            <button type="button" className="btn btn-sm" onClick={() => seekTo(currentTime + 5)} title="Tua tới 5s">
              +5s <FastForward size={11} />
            </button>
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => seekTo(0)}
              title="Nhảy về khung mở đầu Hook (0–3s)"
            >
              <SkipBack size={11} /> Hook (0–3s)
            </button>
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => seekTo(resolvedOutroSec)}
              title={`Nhảy tới mốc kết Outro (${formatClock(resolvedOutroSec)})`}
            >
              Outro (2s cuối) <SkipForward size={11} />
            </button>
          </div>
        </div>

        <div className="preview-btn-row" style={{ borderTop: "1px solid var(--border-color)", paddingTop: 6 }}>
          <div className="row" style={{ gap: 4 }}>
            <button
              type="button"
              className={`btn btn-sm ${!audioEnabled ? "btn-danger" : ""}`}
              onClick={onToggleAudioEnabled}
              title={audioEnabled ? "Ẩn / tắt âm thanh" : "Hiện / bật âm thanh"}
            >
              {audioEnabled ? <Volume2 size={12} /> : <VolumeX size={12} />}
            </button>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={audioEnabled ? volume : 0}
              onChange={(e) => setVolume(Number(e.target.value))}
              style={{ width: 50, accentColor: "var(--color-primary)" }}
              title="Âm lượng"
              disabled={!audioEnabled}
            />
            <button
              type="button"
              className={`btn btn-sm ${showSubtitles ? "btn-primary" : ""}`}
              onClick={onToggleShowSubtitles}
              title={showSubtitles ? "Ẩn phụ đề" : "Hiện phụ đề"}
            >
              <Captions size={12} />
            </button>
            <button
              type="button"
              className="btn btn-sm mono"
              onClick={() => setRateIdx((i) => (i + 1) % PLAYBACK_RATES.length)}
              title="Tốc độ phát"
            >
              {rate}x
            </button>
          </div>

          <button
            type="button"
            className="btn btn-sm"
            disabled={!hasMp4 || exportingCover}
            onClick={handleExportCover}
            title={hasMp4 ? `Trích xuất khung hình sạch tại ${formatClock(currentTime)} ra file PNG độ phân giải gốc` : "Cần có file MP4 để xuất Cover"}
          >
            <Camera size={12} /> {exportingCover ? "Đang xuất..." : "Xuất Cover (.png)"}
          </button>
        </div>

        {!hasMp4 && onRequestRenderMp4 ? (
          <div className="row-between small subtle" style={{ paddingTop: 2 }}>
            <span>{audioRelPath ? "Đang preview Frames + SRT + Audio" : "Đang preview Frames + SRT (chưa có MP4)"}</span>
            <button type="button" className="breadcrumb-btn" onClick={onRequestRenderMp4}>
              Render MP4
            </button>
          </div>
        ) : null}
      </div>
    </div>
  );
};
