import React, { useEffect, useState } from "react";
import {
  Bot,
  Check,
  ChevronRight,
  Code2,
  Copy,
  ExternalLink,
  Film,
  Hash,
  Image as ImageIcon,
  Mic,
  Music,
  Play,
  RefreshCw,
  Save,
  Send,
  Share2,
  Sliders,
  Stamp,
  Volume2,
} from "lucide-react";
import { api, formatBytes, formatTime } from "../api/client";
import type { EnqueueJobPayload } from "../api/client";
import { CollapsibleSection } from "../components/CollapsibleSection";
import { EpisodePreviewPlayer } from "../components/EpisodePreviewPlayer";
import { EpisodePublishKitPanel } from "../components/EpisodePublishKitPanel";
import { EpisodeVoiceoverPanel } from "../components/EpisodeVoiceoverPanel";
import { EpisodeBgmPanel } from "../components/EpisodeBgmPanel";
import { EpisodeWatermarkPanel } from "../components/EpisodeWatermarkPanel";
import { DEFAULT_PUBLISH_KIT, JOB_STATUS, CAPTION_BOX_MODE_OPTIONS, DEFAULT_SUBTITLE_PRESET, EPISODE_FILE_TYPE, EPISODE_QUICK_PROMPTS, SUBTITLE_EFFECT_OPTIONS } from "../constants/studio";
import { useEpisodeAgent } from "../hooks/useEpisodeAgent";
import { useEpisodeDetail } from "../hooks/useEpisodeDetail";
import { useUrlSearchParam } from "../hooks/usePortalRouter";
import { useTrackedJob } from "../hooks/useTrackedJob";
import { copyTextToClipboard, formatHashtags, normalizeHashtags } from "../utils/hashtags";
import type { CatalogData, EpisodeVoConfig, JobRecord, SubtitlePresetConfig } from "../types/studio";

type EpisodeDetailPageProps = {
  projectSlug: string;
  epId: string;
  catalog: CatalogData;
  onBackToProject: (slug: string) => void;
  onBackToCategory?: (catId: string) => void;
  onEnqueueJob: (payload: EnqueueJobPayload) => Promise<JobRecord | null> | void;
  onToast: (msg: string) => void;
};

type StudioTab = "output" | "customize" | "publish_kit" | "voiceover" | "bgm" | "watermark" | "subtitles" | "code";

export const EpisodeDetailPage: React.FC<EpisodeDetailPageProps> = ({
  projectSlug,
  epId,
  catalog,
  onBackToProject,
  onBackToCategory,
  onEnqueueJob,
  onToast,
}) => {
  const { detail, setDetail, loading, saving, refresh, saveConfig, saveFile } = useEpisodeDetail(projectSlug, epId, onToast);
  const { providers, history, sending, applyingId, sendPrompt, applyPatch } = useEpisodeAgent(
    projectSlug,
    epId,
    detail?.agentHistory ?? [],
    (next) => setDetail((prev) => ({ ...next, agentHistory: prev?.agentHistory ?? [] })),
    onToast,
    refresh,
  );

  const [tabRaw, setTabRaw] = useUrlSearchParam("tab", "customize");
  const tab: StudioTab =
    tabRaw === "output" || tabRaw === "publish_kit" || tabRaw === "voiceover" || tabRaw === "bgm" || tabRaw === "watermark" || tabRaw === "subtitles" || tabRaw === "code"
      ? tabRaw
      : "customize";
  const setTab = (next: StudioTab) => setTabRaw(next);
  const [selectedImageIdx, setSelectedImageIdx] = useState(0);
  const [trackedVoJobId, setTrackedVoJobId] = useState<string | null>(null);
  const [trackedRenderJobId, setTrackedRenderJobId] = useState<string | null>(null);
  const [pendingRenderNotice, setPendingRenderNotice] = useState(false);

  const trackedRenderJob = useTrackedJob(trackedRenderJobId, () => {
    setPendingRenderNotice(false);
    refresh();
    onToast(`Đã render xong MP4 mới cho ${epId.toUpperCase()}`);
  });
  const isRenderingMp4 = trackedRenderJob?.status === JOB_STATUS.QUEUED || trackedRenderJob?.status === JOB_STATUS.RUNNING;

  // Per-episode custom config state
  const [epTitle, setEpTitle] = useState("");
  const [epDescription, setEpDescription] = useState("");
  const [qaProfile, setQaProfile] = useState("");
  const [cueSheetName, setCueSheetName] = useState("");
  const [note, setNote] = useState("");
  const [hashtagsText, setHashtagsText] = useState("");
  const [showSubtitles, setShowSubtitles] = useState(true);
  const [audioEnabled, setAudioEnabled] = useState(true);
  const [sub, setSub] = useState({ ...DEFAULT_SUBTITLE_PRESET });

  // Editable files state
  const [srtText, setSrtText] = useState("");
  const [captionsText, setCaptionsText] = useState("");
  const [indexCode, setIndexCode] = useState("");
  const [cueSheetText, setCueSheetText] = useState("");
  const [voJsonText, setVoJsonText] = useState("");

  // Agent prompt composer
  const [provider, setProvider] = useState<string>("");
  const [model, setModel] = useState<string>("");
  const [promptInput, setPromptInput] = useState("");

  useEffect(() => {
    if (!detail) return;
    setEpTitle(detail.episode.title);
    setEpDescription(detail.override.description || detail.episode.description || "");
    setQaProfile(detail.override.qa_profile || detail.project.defaultProfile);
    setCueSheetName(detail.override.cue_sheet || detail.episode.cueSheetFile || "audio_cue_sheet.json");
    setNote(detail.override.note || "");
    setHashtagsText(formatHashtags(detail.override.hashtags));
    setShowSubtitles(detail.override.show_subtitles);
    setAudioEnabled(detail.override.audio_enabled ?? true);
    setSub({
      ...DEFAULT_SUBTITLE_PRESET,
      ...(detail.project.subtitle ?? {}),
      ...(detail.override.subtitle ?? {}),
    });
    setSrtText(detail.files.srt.content);
    setCaptionsText(detail.files.captions.content);
    setIndexCode(detail.files.index.content);
    setCueSheetText(detail.files.cue_sheet.content);
    setVoJsonText(detail.files.vo?.content ?? "");
  }, [detail]);

  useEffect(() => {
    if (providers.length === 0) return;
    if (!provider) {
      const firstAvail = providers.find((p) => p.available) ?? providers[0];
      setProvider(firstAvail.id);
      setModel(firstAvail.models[0]?.id ?? "");
    }
  }, [providers, provider]);

  if (loading || !detail) {
    return (
      <div className="card">
        <div className="empty-state">{loading ? "Đang tải studio chi tiết tập video..." : "Không tìm thấy tập video."}</div>
      </div>
    );
  }

  const { project, episode, audioRelPath, scenes, beats, files } = detail;
  const categoryObj = catalog.categories.find((c) => c.id === project.category);
  const profileObj = catalog.profiles.find((p) => p.id === (qaProfile || project.defaultProfile)) ?? catalog.profiles[0];
  const aspectRatio = profileObj?.aspect_ratio ?? ([9, 16] as [number, number]);

  const selectedProviderObj = providers.find((p) => p.id === provider);

  const buildEpisodePatch = () => ({
    title: epTitle,
    description: epDescription.trim(),
    qa_profile: qaProfile !== project.defaultProfile ? qaProfile : "",
    cue_sheet: cueSheetName !== "audio_cue_sheet.json" ? cueSheetName : "",
    note,
    hashtags: normalizeHashtags(hashtagsText),
    show_subtitles: showSubtitles,
    audio_enabled: audioEnabled,
    subtitle: sub,
  });

  const enqueueRenderMp4 = async () => {
    const job = await onEnqueueJob({
      action: "render",
      project: project.slug,
      ep: episode.short,
      profile: qaProfile || project.defaultProfile,
      props: {
        showSubtitles,
        ...(audioEnabled ? {} : { voiceoverSrc: "" }),
        subtitle: sub,
      },
    });
    if (job && typeof job === "object" && "id" in job) {
      setTrackedRenderJobId(job.id);
      setPendingRenderNotice(false);
    }
  };

  const handleSaveEpisodeCustom = async () => {
    const updated = await saveConfig(buildEpisodePatch());
    if (updated) setPendingRenderNotice(true);
  };

  const handleSaveAndRenderMp4 = async () => {
    const updated = await saveConfig(buildEpisodePatch());
    if (!updated) return;
    await enqueueRenderMp4();
  };

  const handleSendPrompt = async (e: React.FormEvent) => {
    e.preventDefault();
    const text = promptInput.trim();
    if (!text) return;
    const res = await sendPrompt(text, provider, model || undefined);
    if (res && !res.error) setPromptInput("");
  };

  const handleCopyPromptContext = async () => {
    const context = [
      `Tuỳ chỉnh video: ${project.slug} / ${episode.id} ("${episode.title}")`,
      `- Source: ${files.index.path}`,
      `- Captions: ${files.captions.path}`,
      `- SRT: ${files.srt.path}`,
      `- Audio Cue Sheet: ${files.cue_sheet.path}`,
      promptInput.trim() ? `- Yêu cầu: ${promptInput.trim()}` : "",
    ]
      .filter(Boolean)
      .join("\n");
    try {
      await navigator.clipboard.writeText(context);
      onToast("Đã copy ngữ cảnh + prompt của tập vào clipboard");
    } catch {
      onToast("Không copy được clipboard");
    }
  };

  return (
    <>
      {/* Compact Breadcrumbs + Actions */}
      <div className="detail-bar">
        <div className="detail-bar-left">
          <nav className="breadcrumbs" aria-label="Breadcrumb">
            {categoryObj && onBackToCategory ? (
              <>
                <button type="button" className="breadcrumb-btn" onClick={() => onBackToCategory(categoryObj.id)}>
                  {categoryObj.label}
                </button>
                <ChevronRight size={12} className="breadcrumb-sep" />
              </>
            ) : null}
            <button type="button" className="breadcrumb-btn mono" onClick={() => onBackToProject(project.slug)}>
              {project.slug}
            </button>
            <ChevronRight size={12} className="breadcrumb-sep" />
            <span className="breadcrumb-current mono">{episode.short}</span>
          </nav>
          <div className="detail-title-row">
            <h2 className="detail-title" title={episode.title}>
              {episode.short.toUpperCase()} — {episode.title}
            </h2>
            {episode.isStub ? <span className="badge badge-warning">Stub</span> : <span className="badge badge-success">Hoàn chỉnh</span>}
            {episode.durationSec !== null ? <span className="badge badge-neutral mono">{episode.durationSec}s</span> : null}
          </div>
          <div className="detail-sub mono">
            {files.index.path} · {qaProfile} · {episode.videos.length} MP4 · {episode.previewImages.length} frames
          </div>
        </div>
        <div className="detail-bar-actions">
          <button type="button" className="btn btn-sm" onClick={() => onEnqueueJob({ action: "render-stills", project: project.slug, ep: episode.short })}>
            <ImageIcon size={12} /> Stills
          </button>
          <button type="button" className="btn btn-sm" onClick={() => onEnqueueJob({ action: "mix", project: project.slug, ep: episode.short })}>
            <Volume2 size={12} /> Mix
          </button>
          <button type="button" className="btn btn-sm" onClick={() => onEnqueueJob({ action: "qa-layout", project: project.slug, ep: episode.short })}>
            QA-L
          </button>
          <button type="button" className="btn btn-sm" onClick={() => onEnqueueJob({ action: "qa-video", project: project.slug, ep: episode.short })}>
            QA-V
          </button>
          <button type="button" className="btn btn-sm btn-primary" disabled={isRenderingMp4} onClick={enqueueRenderMp4}>
            <Play size={12} /> {isRenderingMp4 ? "Đang Render..." : "Render MP4"}
          </button>
          <button type="button" className="btn btn-sm" onClick={refresh} title="Làm mới">
            <RefreshCw size={12} />
          </button>
        </div>
      </div>

      {/* Main Split: Video Customizer (Left) + AI Agent Prompt Dock (Right) */}
      <div className="studio-split">
        <section className="card stack" style={{ gap: 12 }}>
          <div className="tabs">
            <button type="button" className={`tab-btn ${tab === "customize" ? "active" : ""}`} onClick={() => setTab("customize")}>
              <Sliders size={12} style={{ verticalAlign: "middle", marginRight: 4 }} />
              Tuỳ chỉnh Video & Phụ đề
            </button>
            <button type="button" className={`tab-btn ${tab === "publish_kit" ? "active" : ""}`} onClick={() => setTab("publish_kit")}>
              <Share2 size={12} style={{ verticalAlign: "middle", marginRight: 4 }} />
              Bộ đăng bài
            </button>
            <button type="button" className={`tab-btn ${tab === "output" ? "active" : ""}`} onClick={() => setTab("output")}>
              <Film size={12} style={{ verticalAlign: "middle", marginRight: 4 }} />
              Output & Timeline ({episode.videos.length} MP4)
            </button>
            <button type="button" className={`tab-btn ${tab === "voiceover" ? "active" : ""}`} onClick={() => setTab("voiceover")}>
              <Mic size={12} style={{ verticalAlign: "middle", marginRight: 4 }} />
              Giọng đọc
            </button>
            <button type="button" className={`tab-btn ${tab === "bgm" ? "active" : ""}`} onClick={() => setTab("bgm")}>
              <Music size={12} style={{ verticalAlign: "middle", marginRight: 4 }} />
              Nhạc nền (BGM)
            </button>
            <button type="button" className={`tab-btn ${tab === "watermark" ? "active" : ""}`} onClick={() => setTab("watermark")}>
              <Stamp size={12} style={{ verticalAlign: "middle", marginRight: 4 }} />
              Watermark
            </button>
            <button type="button" className={`tab-btn ${tab === "subtitles" ? "active" : ""}`} onClick={() => setTab("subtitles")}>
              Phụ đề SRT & Captions
            </button>
            <button type="button" className={`tab-btn ${tab === "code" ? "active" : ""}`} onClick={() => setTab("code")}>
              <Code2 size={12} style={{ verticalAlign: "middle", marginRight: 4 }} />
              Code & Audio Cue
            </button>
          </div>

          {tab === "customize" ? (
            <div className="grid-2" style={{ gridTemplateColumns: "1.15fr 0.85fr", alignItems: "start" }}>
              <div className="stack" style={{ gap: 10 }}>
                <label className="field">
                  <span className="field-label">Tiêu đề tập (`title` trong {files.index.path})</span>
                  <input className="input" value={epTitle} onChange={(e) => setEpTitle(e.target.value)} />
                </label>

                <label className="field">
                  <span className="field-label row-between">
                    <span>Mô tả ngắn (`episode_overrides.description`)</span>
                    <span className="mono subtle">{epDescription.trim().length} ký tự</span>
                  </span>
                  <textarea
                    className="input"
                    rows={2}
                    value={epDescription}
                    placeholder="Tóm tắt ngắn 1–2 câu đi kèm tiêu đề video..."
                    onChange={(e) => setEpDescription(e.target.value)}
                    style={{ resize: "vertical", minHeight: 54 }}
                  />
                </label>

                <div className="grid-2">
                  <label className="field">
                    <span className="field-label">Profile khung hình / QA</span>
                    <select className="select" value={qaProfile} onChange={(e) => setQaProfile(e.target.value)}>
                      {catalog.profiles.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.id}
                        </option>
                      ))}
                    </select>
                  </label>
                  <div className="field">
                    <span className="field-label">Giọng đọc</span>
                    <button type="button" className="btn" style={{ justifyContent: "space-between" }} onClick={() => setTab("voiceover")}>
                      <span className="mono">{detail.vo.voice || "Chưa chọn"}</span>
                      <span className="subtle">Đổi giọng</span>
                    </button>
                  </div>
                </div>

                <div className="grid-2">
                  <label className="field">
                    <span className="field-label">File Cue Sheet</span>
                    <input className="input mono" value={cueSheetName} onChange={(e) => setCueSheetName(e.target.value)} />
                  </label>
                  <label className="field">
                    <span className="field-label">Ghi chú tập</span>
                    <input className="input" value={note} placeholder="Ghi chú cut / override..." onChange={(e) => setNote(e.target.value)} />
                  </label>
                </div>

                <div className="field" style={{ borderTop: "1px solid var(--border-color)", paddingTop: 10 }}>
                  <div className="row-between" style={{ marginBottom: 4 }}>
                    <span className="field-label" style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
                      <Hash size={12} /> Hashtag đăng bài (`episode_overrides.hashtags`)
                    </span>
                    <button
                      type="button"
                      className="btn btn-sm"
                      disabled={normalizeHashtags(hashtagsText).length === 0}
                      onClick={async () => {
                        const txt = formatHashtags(hashtagsText);
                        if (!txt) return;
                        const ok = await copyTextToClipboard(txt);
                        onToast(ok ? `Đã copy hashtag: ${txt}` : "Không thể copy clipboard");
                      }}
                    >
                      <Copy size={11} /> Copy #
                    </button>
                  </div>
                  <input
                    className="input mono"
                    value={hashtagsText}
                    placeholder="#huecuatui #hue #lichsuhue #disanhue"
                    onChange={(e) => setHashtagsText(e.target.value)}
                  />
                  {normalizeHashtags(hashtagsText).length > 0 ? (
                    <div className="tag-row" style={{ marginTop: 6, flexWrap: "wrap", gap: 4 }}>
                      {normalizeHashtags(hashtagsText).map((tag) => (
                        <span key={tag} className="badge badge-neutral mono">
                          #{tag}
                        </span>
                      ))}
                    </div>
                  ) : null}
                </div>

                <div style={{ borderTop: "1px solid var(--border-color)", paddingTop: 10 }}>
                  <div className="row-between" style={{ marginBottom: 8, flexWrap: "wrap" }}>
                    <span style={{ fontWeight: 700, fontSize: 13 }}>Tuỳ chỉnh Phụ đề & Âm thanh riêng</span>
                    <div className="row" style={{ gap: 12 }}>
                      <label className="row small" style={{ cursor: "pointer" }}>
                        <input type="checkbox" checked={audioEnabled} onChange={(e) => setAudioEnabled(e.target.checked)} />
                        <span>Hiện âm thanh</span>
                      </label>
                      <label className="row small" style={{ cursor: "pointer" }}>
                        <input type="checkbox" checked={showSubtitles} onChange={(e) => setShowSubtitles(e.target.checked)} />
                        <span>Hiện phụ đề</span>
                      </label>
                    </div>
                  </div>

                  <div className="grid-2">
                    <label className="field">
                      <span className="field-label">Hiệu ứng</span>
                      <select
                        className="select"
                        value={sub.effect}
                        onChange={(e) => setSub({ ...sub, effect: e.target.value as NonNullable<SubtitlePresetConfig["effect"]> })}
                      >
                        {SUBTITLE_EFFECT_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="field">
                      <span className="field-label">Box Mode</span>
                      <select
                        className="select"
                        value={sub.boxMode}
                        onChange={(e) => setSub({ ...sub, boxMode: e.target.value as NonNullable<SubtitlePresetConfig["boxMode"]> })}
                      >
                        {CAPTION_BOX_MODE_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>

                  <div className="grid-3" style={{ gridTemplateColumns: "repeat(3, minmax(0, 1fr))", marginTop: 8 }}>
                    <label className="field">
                      <span className="field-label">Cỡ chữ ({sub.fontSizeScale}x)</span>
                      <input
                        type="number"
                        step={0.05}
                        min={0.6}
                        max={1.8}
                        className="input mono"
                        value={sub.fontSizeScale}
                        onChange={(e) => setSub({ ...sub, fontSizeScale: Number(e.target.value) || 1 })}
                      />
                    </label>
                    <label className="field">
                      <span className="field-label">Vị trí đáy ({Math.round(sub.bottomRatio * 100)}%)</span>
                      <input
                        type="number"
                        step={0.01}
                        min={0.02}
                        max={0.55}
                        className="input mono"
                        value={sub.bottomRatio}
                        onChange={(e) => setSub({ ...sub, bottomRatio: Number(e.target.value) || 0.05 })}
                      />
                    </label>
                    <label className="field">
                      <span className="field-label">Số từ / dòng</span>
                      <input
                        type="number"
                        min={2}
                        max={10}
                        className="input mono"
                        value={sub.maxWordsPerLine}
                        onChange={(e) => setSub({ ...sub, maxWordsPerLine: Number(e.target.value) || 5 })}
                      />
                    </label>
                  </div>

                  <div className="grid-4" style={{ gridTemplateColumns: "repeat(4, minmax(0, 1fr))", marginTop: 8 }}>
                    <label className="field">
                      <span className="field-label">Chữ</span>
                      <input
                        type="color"
                        value={sub.textColor}
                        onChange={(e) => setSub({ ...sub, textColor: e.target.value })}
                        style={{ width: "100%", height: 30, background: "var(--bg-layout)", border: "1px solid var(--border-strong)" }}
                      />
                    </label>
                    <label className="field">
                      <span className="field-label">Highlight</span>
                      <input
                        type="color"
                        value={sub.highlightColor}
                        onChange={(e) => setSub({ ...sub, highlightColor: e.target.value })}
                        style={{ width: "100%", height: 30, background: "var(--bg-layout)", border: "1px solid var(--border-strong)" }}
                      />
                    </label>
                    <label className="field">
                      <span className="field-label">Hộp</span>
                      <input
                        type="color"
                        value={sub.boxColor}
                        onChange={(e) => setSub({ ...sub, boxColor: e.target.value })}
                        style={{ width: "100%", height: 30, background: "var(--bg-layout)", border: "1px solid var(--border-strong)" }}
                      />
                    </label>
                    <label className="field">
                      <span className="field-label">Viền</span>
                      <input
                        type="color"
                        value={sub.strokeColor}
                        onChange={(e) => setSub({ ...sub, strokeColor: e.target.value })}
                        style={{ width: "100%", height: 30, background: "var(--bg-layout)", border: "1px solid var(--border-strong)" }}
                      />
                    </label>
                  </div>

                  {trackedRenderJob ? (
                    <div
                      className={`alert ${
                        trackedRenderJob.status === JOB_STATUS.FAILED
                          ? "alert-danger"
                          : trackedRenderJob.status === JOB_STATUS.SUCCEEDED
                            ? "alert-success"
                            : "alert-info"
                      }`}
                      style={{ marginTop: 10 }}
                    >
                      <div className="row-between" style={{ marginBottom: trackedRenderJob.lastLog ? 4 : 0 }}>
                        <span style={{ fontWeight: 600 }}>
                          {trackedRenderJob.label} · {trackedRenderJob.status}
                          {trackedRenderJob.durationSec !== null ? ` (${trackedRenderJob.durationSec}s)` : ""}
                        </span>
                        {trackedRenderJob.error ? <span className="mono small">{trackedRenderJob.error}</span> : null}
                      </div>
                      {trackedRenderJob.lastLog ? <div className="mono small">{trackedRenderJob.lastLog}</div> : null}
                    </div>
                  ) : pendingRenderNotice ? (
                    <div className="alert" style={{ marginTop: 10 }}>
                      Đã lưu cấu hình ra đĩa — file MP4 hiện tại vẫn là bản cũ cho tới khi bấm <b>Lưu &amp; Render lại MP4</b>.
                    </div>
                  ) : null}

                  <div className="row-between" style={{ marginTop: 10, flexWrap: "wrap", gap: 8 }}>
                    <label className="row small" style={{ cursor: "pointer" }}>
                      <input type="checkbox" checked={sub.uppercase} onChange={(e) => setSub({ ...sub, uppercase: e.target.checked })} />
                      <span>UPPERCASE</span>
                    </label>
                    <div className="row" style={{ gap: 6, flexWrap: "wrap" }}>
                      <button type="button" className="btn btn-sm" disabled={saving || isRenderingMp4} onClick={handleSaveEpisodeCustom}>
                        <Save size={12} /> {saving ? "Đang lưu..." : "Chỉ lưu cấu hình"}
                      </button>
                      <button type="button" className="btn btn-sm btn-primary" disabled={saving || isRenderingMp4} onClick={handleSaveAndRenderMp4}>
                        <Play size={12} /> {isRenderingMp4 ? "Đang Render MP4..." : "Lưu & Render lại MP4"}
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Interactive Video / Timeline Preview Player */}
              <EpisodePreviewPlayer
                projectSlug={project.slug}
                epId={episode.id}
                epShort={episode.short}
                epTitle={episode.title}
                qaProfile={qaProfile || project.defaultProfile}
                profiles={catalog.profiles}
                profileAliases={catalog.profileAliases}
                aspectRatio={aspectRatio}
                durationSec={episode.durationSec ?? 55}
                outroStartSec={detail.outroStartSec}
                videoRelPath={episode.videos[0]?.relPath ?? null}
                audioRelPath={audioRelPath}
                thumbnailRelPath={episode.thumbnailRelPath}
                previewImages={episode.previewImages}
                scenes={scenes}
                srtContent={srtText}
                showSubtitles={showSubtitles}
                audioEnabled={audioEnabled}
                subtitle={sub}
                onToggleShowSubtitles={() => setShowSubtitles((v) => !v)}
                onToggleAudioEnabled={() => setAudioEnabled((v) => !v)}
                onRequestRenderMp4={enqueueRenderMp4}
                onToast={onToast}
              />
            </div>
          ) : null}

          {tab === "publish_kit" ? (
            <EpisodePublishKitPanel
              projectSlug={project.slug}
              epId={episode.id}
              epShort={episode.short}
              episodeTitle={epTitle || episode.title}
              hashtags={normalizeHashtags(hashtagsText)}
              publishKit={detail.override.publish_kit ?? DEFAULT_PUBLISH_KIT}
              ollamaProvider={providers.find((p) => p.id === "ollama")}
              selectedOllamaModel={provider === "ollama" ? model : undefined}
              saving={saving}
              onSave={async (nextKit) => Boolean(await saveConfig({ publish_kit: nextKit }))}
              onToast={onToast}
            />
          ) : null}

          {tab === "output" ? (
            <div className="stack" style={{ gap: 12 }}>
              {episode.videos.length > 0 ? (
                <div className="stack">
                  <video className="video-player" controls poster={episode.thumbnailRelPath ? api.mediaUrl(project.slug, episode.thumbnailRelPath) : undefined} src={api.mediaUrl(project.slug, episode.videos[0].relPath)} />
                  <div className="row-between small mono muted">
                    <span>{episode.videos[0].relPath}</span>
                    <span>
                      {formatBytes(episode.videos[0].sizeBytes)} · {formatTime(episode.videos[0].modifiedAt)}
                    </span>
                  </div>
                </div>
              ) : (
                <div className="alert">
                  Tập này chưa có file MP4 trên đĩa. Bấm <b>Render MP4</b> trên thanh công cụ để xuất video với cấu hình hiện tại.
                </div>
              )}

              {episode.previewImages.length > 0 ? (
                <div className="stack">
                  <div className="row-between">
                    <span style={{ fontWeight: 600 }}>Frames & Thumbnail ({episode.previewImages.length})</span>
                    <a
                      href={api.mediaUrl(project.slug, episode.previewImages[selectedImageIdx] ?? episode.previewImages[0])}
                      target="_blank"
                      rel="noreferrer"
                      className="btn btn-sm"
                    >
                      Mở ảnh gốc <ExternalLink size={11} />
                    </a>
                  </div>
                  <div style={{ background: "var(--bg-layout)", border: "1px solid var(--border-color)", padding: 8, textAlign: "center" }}>
                    <img
                      src={api.mediaUrl(project.slug, episode.previewImages[selectedImageIdx] ?? episode.previewImages[0])}
                      alt={episode.title}
                      style={{ maxHeight: 340, maxWidth: "100%", objectFit: "contain" }}
                    />
                  </div>
                  <div className="preview-gallery-strip">
                    {episode.previewImages.map((img, idx) => (
                      <button
                        key={img}
                        type="button"
                        className={`preview-thumb-item ${idx === selectedImageIdx ? "active" : ""}`}
                        onClick={() => setSelectedImageIdx(idx)}
                      >
                        <img src={api.mediaUrl(project.slug, img)} alt="" loading="lazy" />
                      </button>
                    ))}
                  </div>
                </div>
              ) : null}

              {scenes.length > 0 || beats.length > 0 ? (
                <CollapsibleSection
                  sectionKey={`ep:${project.slug}:${episode.id}:timeline`}
                  title={`Timing các cảnh (${scenes.length}) & VO Beats (${beats.length})`}
                  subtitle="Đọc từ timing.ts và beats.json"
                >
                  <div className="grid-2">
                    <div>
                      <div style={{ fontWeight: 600, marginBottom: 6 }}>Timing các cảnh ({scenes.length})</div>
                      <div className="table-wrap" style={{ border: "1px solid var(--border-color)" }}>
                        <table className="table">
                          <thead>
                            <tr>
                              <th>Scene</th>
                              <th>Bắt đầu</th>
                              <th>Kết thúc</th>
                            </tr>
                          </thead>
                          <tbody>
                            {scenes.map((sc) => (
                              <tr key={sc.id}>
                                <td className="mono small">{sc.id}</td>
                                <td className="mono small">{sc.start}s</td>
                                <td className="mono small">{sc.end}s</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                    <div>
                      <div style={{ fontWeight: 600, marginBottom: 6 }}>VO Beats ({beats.length})</div>
                      <div className="table-wrap" style={{ border: "1px solid var(--border-color)", maxHeight: 240, overflowY: "auto" }}>
                        <table className="table">
                          <thead>
                            <tr>
                              <th>Key</th>
                              <th>Thời điểm</th>
                              <th>Cụm từ / Mô tả</th>
                            </tr>
                          </thead>
                          <tbody>
                            {beats.map((b) => (
                              <tr key={`${b.key}-${b.t}`}>
                                <td className="mono small">{b.key}</td>
                                <td className="mono small">{b.t}s</td>
                                <td className="small">{b.phrase || b.what || "—"}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                </CollapsibleSection>
              ) : null}
            </div>
          ) : null}

          {tab === "watermark" ? (
            <EpisodeWatermarkPanel
              detail={detail}
              profile={profileObj}
              busy={saving || isRenderingMp4}
              onSave={async (watermark) => Boolean(await saveConfig({ watermark }))}
              onRender={enqueueRenderMp4}
              onToast={onToast}
            />
          ) : null}

          {tab === "voiceover" ? (
            <EpisodeVoiceoverPanel
              projectSlug={project.slug}
              epId={episode.id}
              epShort={episode.short}
              voExists={detail.voExists}
              voTool={detail.voTool}
              onToast={onToast}
              voConfig={detail.vo}
              voFilePath={detail.files.vo.path}
              audioRelPath={audioRelPath}
              saving={saving}
              trackedJobId={trackedVoJobId}
              onSaveVo={async (nextVo: EpisodeVoConfig) => {
                await saveConfig({ vo: nextVo });
              }}
              onRegenerateVo={async (nextVo: EpisodeVoConfig) => {
                const updated = await saveConfig({ vo: nextVo });
                if (!updated) return;
                const job = await onEnqueueJob({
                  action: "make-vo",
                  project: project.slug,
                  ep: episode.short,
                  engine: nextVo.engine,
                  voice: nextVo.voice,
                  tempo: nextVo.tempo,
                });
                if (job && typeof job === "object" && "id" in job) {
                  setTrackedVoJobId(job.id);
                }
              }}
              onJobSucceeded={() => {
                refresh();
                onToast(`Đã sinh xong giọng đọc mới cho ${episode.short.toUpperCase()}`);
              }}
            />
          ) : null}

          {tab === "bgm" ? (
            <EpisodeBgmPanel
              detail={detail}
              busy={saving}
              onSave={async (bgm) => {
                try {
                  await saveConfig({ bgm });
                  onToast(bgm ? (bgm.mode === "off" ? "Đã tắt nhạc nền cho tập này" : "Đã lưu cấu hình nhạc nền") : "Đã chuyển về nhạc nền theo series");
                  return true;
                } catch {
                  return false;
                }
              }}
              onMix={() => {
                void onEnqueueJob({ action: "mix", project: project.slug, ep: episode.short });
              }}
              onToast={onToast}
            />
          ) : null}

          {tab === "subtitles" ? (
            <div className="stack" style={{ gap: 12 }}>
              <div className="stack">
                <div className="row-between">
                  <span className="mono small muted">{files.captions.path}</span>
                  <button
                    type="button"
                    className="btn btn-sm btn-primary"
                    disabled={saving}
                    onClick={() => saveFile(EPISODE_FILE_TYPE.CAPTIONS, captionsText)}
                  >
                    <Save size={12} /> Lưu captions.json
                  </button>
                </div>
                <textarea className="code-editor" style={{ minHeight: 200 }} value={captionsText} onChange={(e) => setCaptionsText(e.target.value)} />
              </div>

              <div className="stack">
                <div className="row-between">
                  <span className="mono small muted">{files.srt.path}</span>
                  <button type="button" className="btn btn-sm btn-primary" disabled={saving} onClick={() => saveFile(EPISODE_FILE_TYPE.SRT, srtText)}>
                    <Save size={12} /> Lưu file SRT
                  </button>
                </div>
                <textarea className="code-editor" style={{ minHeight: 220 }} value={srtText} onChange={(e) => setSrtText(e.target.value)} />
              </div>
            </div>
          ) : null}

          {tab === "code" ? (
            <div className="stack" style={{ gap: 12 }}>
              <div className="stack">
                <div className="row-between">
                  <span className="mono small muted">{files.index.path}</span>
                  <button type="button" className="btn btn-sm btn-primary" disabled={saving} onClick={() => saveFile(EPISODE_FILE_TYPE.INDEX, indexCode)}>
                    <Save size={12} /> Lưu scene code (`index.ts`)
                  </button>
                </div>
                <textarea className="code-editor" value={indexCode} onChange={(e) => setIndexCode(e.target.value)} />
              </div>

              <div className="stack">
                <div className="row-between">
                  <span className="mono small muted">{files.cue_sheet.path}</span>
                  <button
                    type="button"
                    className="btn btn-sm btn-primary"
                    disabled={saving}
                    onClick={() => saveFile(EPISODE_FILE_TYPE.CUE_SHEET, cueSheetText)}
                  >
                    <Save size={12} /> Lưu Audio Cue Sheet
                  </button>
                </div>
                <textarea className="code-editor" style={{ minHeight: 220 }} value={cueSheetText} onChange={(e) => setCueSheetText(e.target.value)} />
              </div>

              <div className="stack">
                <div className="row-between">
                  <span className="mono small muted">{detail.files.vo.path}</span>
                  <button type="button" className="btn btn-sm btn-primary" disabled={saving} onClick={() => saveFile(EPISODE_FILE_TYPE.VO, voJsonText)}>
                    <Save size={12} /> Lưu vo.json
                  </button>
                </div>
                <textarea className="code-editor" style={{ minHeight: 220 }} value={voJsonText} onChange={(e) => setVoJsonText(e.target.value)} />
              </div>
            </div>
          ) : null}
        </section>

        {/* AI Agent Prompt Dock scoped to THIS specific video */}
        <aside className="agent-dock">
          <div className="row-between" style={{ borderBottom: "1px solid var(--border-color)", paddingBottom: 8 }}>
            <div className="row">
              <Bot size={16} style={{ color: "var(--color-primary)" }} />
              <div>
                <div style={{ fontWeight: 700, fontSize: 13 }}>AI Agent · {episode.short.toUpperCase()}</div>
                <div className="subtle small">Prompt trực tiếp để chỉnh riêng video này</div>
              </div>
            </div>
            <button type="button" className="btn btn-sm" onClick={handleCopyPromptContext} title="Copy prompt + ngữ cảnh file">
              <Copy size={12} /> Copy
            </button>
          </div>

          <div className="grid-2" style={{ gap: 6 }}>
            <select
              className="select filter-select"
              value={provider}
              onChange={(e) => {
                const nextId = e.target.value;
                setProvider(nextId);
                const found = providers.find((p) => p.id === nextId);
                setModel(found?.models[0]?.id ?? "");
              }}
            >
              {providers.map((p) => (
                <option key={p.id} value={p.id} disabled={!p.available}>
                  {p.label} {p.available ? "" : "(Offline)"}
                </option>
              ))}
            </select>

            <select className="select filter-select" value={model} onChange={(e) => setModel(e.target.value)}>
              {(selectedProviderObj?.models ?? []).map((m) => (
                <option key={m.id} value={m.id}>
                  {m.label}
                </option>
              ))}
            </select>
          </div>

          {selectedProviderObj ? <div className="subtle small">{selectedProviderObj.description}</div> : null}

          <div className="row-wrap" style={{ gap: 4 }}>
            {EPISODE_QUICK_PROMPTS.map((qp) => (
              <button key={qp} type="button" className="btn btn-sm" style={{ height: "auto", padding: "3px 6px", fontSize: 11, whiteSpace: "normal", textAlign: "left" }} onClick={() => setPromptInput(qp)}>
                {qp}
              </button>
            ))}
          </div>

          <form className="stack" style={{ gap: 6 }} onSubmit={handleSendPrompt}>
            <textarea
              className="textarea"
              rows={3}
              placeholder={`Ví dụ: Sửa cảnh s1a của ${episode.short} chậm lại 1 chút, đổi phụ đề sang capcut_karaoke vàng...`}
              value={promptInput}
              onChange={(e) => setPromptInput(e.target.value)}
            />
            <button type="submit" className="btn btn-primary" disabled={sending || !promptInput.trim() || !selectedProviderObj?.available}>
              <Send size={13} /> {sending ? "Đang gửi tới Agent..." : `Gửi Prompt cho ${episode.short.toUpperCase()}`}
            </button>
          </form>

          <div style={{ fontWeight: 600, fontSize: 12, color: "var(--text-secondary)" }}>
            Lịch sử Agent cho tập này ({history.length})
          </div>
          <div className="agent-history-list">
            {history.length === 0 ? (
              <div className="subtle small">Chưa có prompt nào cho tập {episode.short}.</div>
            ) : (
              history.map((item) => {
                const prog = item.progress;
                const stepCount = prog?.totalSteps ?? 0;
                const traceSteps = prog?.steps ?? [];
                const editedFiles = prog?.editedFiles ?? [];
                return (
                  <div key={item.id} className="agent-entry">
                    <div className="row-between">
                      <span className="mono small subtle">
                        {item.provider}
                        {item.model ? ` · ${item.model}` : ""}
                        {stepCount > 0 ? ` · ${stepCount} bước` : ""}
                      </span>
                      <span className={`badge ${item.status === "failed" ? "badge-danger" : item.status === "running" ? "badge-accent" : "badge-success"}`}>
                        {item.status === "running" ? "Đang chạy" : item.status === "failed" ? "Lỗi" : "Xong"}
                      </span>
                    </div>
                    <div className="small" style={{ fontWeight: 600 }}>
                      “{item.prompt}”
                    </div>

                    {item.status === "running" && prog?.currentFocus ? (
                      <div className="agent-live-focus">
                        <span className="agent-pulse-dot" />
                        <span>{prog.currentFocus}</span>
                      </div>
                    ) : null}

                    {editedFiles.length > 0 ? (
                      <div className="row-wrap" style={{ gap: 4 }}>
                        {editedFiles.map((fp) => (
                          <span key={fp} className="asset-pill ok" title={fp}>
                            Sửa: {fp.split("/").pop()}
                          </span>
                        ))}
                      </div>
                    ) : null}

                    {traceSteps.length > 0 ? (
                      <details className="agent-trace">
                        <summary className="agent-trace-summary">
                          Tiến trình ({traceSteps.length} hành động{editedFiles.length > 0 ? ` · ${editedFiles.length} file` : ""})
                        </summary>
                        <div className="agent-trace-list">
                          {traceSteps.map((st, idx) => (
                            <div key={`${st.stepIndex}-${idx}`} className={`agent-trace-row kind-${st.kind}`}>
                              <span className="agent-trace-idx mono">#{st.stepIndex}</span>
                              <span className="agent-trace-label" title={st.detail || st.label}>
                                {st.label}
                              </span>
                            </div>
                          ))}
                        </div>
                      </details>
                    ) : null}

                    {item.error ? <div className="alert alert-danger">{item.error}</div> : null}
                    {item.reply ? (
                      <details className="agent-trace">
                        <summary className="agent-trace-summary">Xem kết quả trả lời</summary>
                        <div className="agent-reply">{item.reply}</div>
                      </details>
                    ) : null}
                    {item.proposedPatch ? (
                      <div className="row-between" style={{ paddingTop: 4, borderTop: "1px solid var(--border-color)" }}>
                        <span className="small subtle">Có đề xuất cấu hình JSON</span>
                        <button
                          type="button"
                          className="btn btn-sm btn-primary"
                          disabled={applyingId === item.id}
                          onClick={() => applyPatch(item.id, item.proposedPatch!)}
                        >
                          <Check size={12} /> {applyingId === item.id ? "Đang áp dụng..." : "Áp dụng vào tập"}
                        </button>
                      </div>
                    ) : null}
                  </div>
                );
              })
            )}
          </div>
        </aside>
      </div>
    </>
  );
};
