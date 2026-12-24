import React, { useEffect, useMemo, useRef, useState } from "react";
import { Captions, FastForward, Pause, Play, Rewind, RotateCcw, Volume2, VolumeX } from "lucide-react";
import { api } from "../api/client";
import { NO_BOX_SUBTITLE_EFFECTS } from "../constants/studio";
import type { EpisodeSceneTiming, SubtitlePresetConfig } from "../types/studio";
import { formatClock, parseSrtCues } from "../utils/srt";

type SubtitleStyleResolved = Required<
  Pick<
    SubtitlePresetConfig,
    "effect" | "boxMode" | "fontSizeScale" | "bottomRatio" | "maxWordsPerLine" | "uppercase" | "fontWeight" | "textColor" | "highlightColor" | "boxColor" | "strokeColor"
  >
>;

type EpisodePreviewPlayerProps = {
  projectSlug: string;
  epShort: string;
  epTitle: string;
  qaProfile: string;
  aspectRatio: [number, number];
  durationSec: number;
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
};

const PLAYBACK_RATES = [0.5, 1, 1.5, 2] as const;

export const EpisodePreviewPlayer: React.FC<EpisodePreviewPlayerProps> = ({
  projectSlug,
  epShort,
  epTitle,
  qaProfile,
  aspectRatio,
  durationSec,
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
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [videoDuration, setVideoDuration] = useState(0);
  const [volume, setVolume] = useState(0.9);
  const [rateIdx, setRateIdx] = useState(1);

  const hasMp4 = Boolean(videoRelPath);
  const totalSec = Math.max(1, videoDuration || durationSec || 55);
  const rate = PLAYBACK_RATES[rateIdx];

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

  // Reset player on episode switch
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

  const [aw, ah] = aspectRatio;
  const previewW = aw >= ah ? 310 : 210;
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
          <span className="preview-scene-chip mono">{activeScene.id}</span>
        ) : null}

        {!audioEnabled ? (
          <span className="preview-mute-chip">
            <VolumeX size={11} /> Tắt âm
          </span>
        ) : null}

        {/* Live Subtitle Overlay */}
        {showSubtitles ? (
          <div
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
          <div className="row" style={{ gap: 4 }}>
            <button type="button" className="btn btn-sm btn-primary" onClick={togglePlay} title={isPlaying ? "Tạm dừng" : "Phát"}>
              {isPlaying ? <Pause size={12} /> : <Play size={12} />}
            </button>
            <button type="button" className="btn btn-sm" onClick={replay} title="Xem lại từ đầu">
              <RotateCcw size={12} /> Xem lại
            </button>
            <button type="button" className="btn btn-sm" onClick={() => seekTo(currentTime - 5)} title="Tua lùi 5s">
              <Rewind size={12} /> -5s
            </button>
            <button type="button" className="btn btn-sm" onClick={() => seekTo(currentTime + 5)} title="Tua tới 5s">
              +5s <FastForward size={12} />
            </button>
          </div>

          <div className="row" style={{ gap: 4 }}>
            <button
              type="button"
              className={`btn btn-sm ${!audioEnabled ? "btn-danger" : ""}`}
              onClick={onToggleAudioEnabled}
              title={audioEnabled ? "Ẩn / tắt âm thanh" : "Hiện / bật âm thanh"}
            >
              {audioEnabled ? <Volume2 size={12} /> : <VolumeX size={12} />}
              {audioEnabled ? "Âm" : "Tắt âm"}
            </button>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={audioEnabled ? volume : 0}
              onChange={(e) => setVolume(Number(e.target.value))}
              style={{ width: 54, accentColor: "var(--color-primary)" }}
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
