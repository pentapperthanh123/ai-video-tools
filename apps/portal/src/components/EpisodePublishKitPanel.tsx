import React, { useEffect, useMemo, useState } from "react";
import { AlertTriangle, Bot, Copy, ExternalLink, FileText, Pin, RotateCcw, Save, Sparkles } from "lucide-react";
import { api } from "../api/client";
import { DEFAULT_PUBLISH_KIT, PUBLISH_PLATFORM_META, PUBLISH_STATUS_OPTIONS } from "../constants/studio";
import { copyTextToClipboard, formatHashtags } from "../utils/hashtags";
import { Modal } from "./Modal";
import type { AgentProviderInfo, PublishKitConfig, PublishPlatformKey, PublishStatus } from "../types/studio";

type EpisodePublishKitPanelProps = {
  projectSlug: string;
  epId: string;
  epShort: string;
  episodeTitle: string;
  hashtags: string[];
  publishKit: PublishKitConfig;
  ollamaProvider?: AgentProviderInfo;
  selectedOllamaModel?: string;
  saving: boolean;
  onSave: (nextKit: PublishKitConfig) => Promise<boolean>;
  onToast: (msg: string) => void;
};

type PendingAction = "draft" | "ollama" | null;

const normalizeKitWithEpisodeTitle = (kit: PublishKitConfig | undefined, episodeTitle: string): PublishKitConfig => {
  const src = kit ?? DEFAULT_PUBLISH_KIT;
  return {
    title: src.title?.trim() ? src.title : episodeTitle,
    description: src.description ?? "",
    pinned_comment: src.pinned_comment ?? "",
    append_hashtags_on_copy: src.append_hashtags_on_copy !== false,
    platforms: {
      yt: { ...DEFAULT_PUBLISH_KIT.platforms.yt, ...(src.platforms?.yt ?? {}) },
      tt: { ...DEFAULT_PUBLISH_KIT.platforms.tt, ...(src.platforms?.tt ?? {}) },
      fb: { ...DEFAULT_PUBLISH_KIT.platforms.fb, ...(src.platforms?.fb ?? {}) },
    },
  };
};

export const EpisodePublishKitPanel: React.FC<EpisodePublishKitPanelProps> = ({
  projectSlug,
  epId,
  epShort,
  episodeTitle,
  hashtags,
  publishKit,
  ollamaProvider,
  selectedOllamaModel,
  saving,
  onSave,
  onToast,
}) => {
  const [form, setForm] = useState<PublishKitConfig>(() => normalizeKitWithEpisodeTitle(publishKit, episodeTitle));
  const [usedSources, setUsedSources] = useState<string[]>([]);
  const [loadingDraft, setLoadingDraft] = useState(false);
  const [rewritingOllama, setRewritingOllama] = useState(false);
  const [confirmAction, setConfirmAction] = useState<PendingAction>(null);
  const [undoSnapshot, setUndoSnapshot] = useState<Pick<PublishKitConfig, "title" | "description" | "pinned_comment"> | null>(null);

  useEffect(() => {
    setForm(normalizeKitWithEpisodeTitle(publishKit, episodeTitle));
  }, [publishKit, episodeTitle, projectSlug, epId]);

  const hashtagsLine = useMemo(() => formatHashtags(hashtags), [hashtags]);

  const fullDescriptionForCopy = useMemo(() => {
    const base = form.description.trim();
    if (!form.append_hashtags_on_copy || !hashtagsLine) return base;
    if (!base) return hashtagsLine;
    return `${base}\n\n${hashtagsLine}`;
  }, [form.description, form.append_hashtags_on_copy, hashtagsLine]);

  const isDirty = useMemo(() => {
    const baseline = normalizeKitWithEpisodeTitle(publishKit, episodeTitle);
    return JSON.stringify(form) !== JSON.stringify(baseline);
  }, [form, publishKit, episodeTitle]);

  const hasEditedContent = useMemo(() => {
    const hasCustomTitle = Boolean(form.title.trim() && form.title.trim() !== episodeTitle.trim());
    return hasCustomTitle || Boolean(form.description.trim()) || Boolean(form.pinned_comment.trim());
  }, [form.title, form.description, form.pinned_comment, episodeTitle]);

  const ollamaOnline = Boolean(ollamaProvider?.available);
  const preferredOllamaModel = useMemo(() => {
    if (selectedOllamaModel && ollamaProvider?.models.some((m) => m.id === selectedOllamaModel)) {
      return selectedOllamaModel;
    }
    const qwen = ollamaProvider?.models.find((m) => m.id.toLowerCase().startsWith("qwen3.5:4b"));
    return qwen?.id ?? ollamaProvider?.models[0]?.id ?? "qwen3.5:4b";
  }, [ollamaProvider, selectedOllamaModel]);

  const executeGenerateDraft = async (onlyEmptyFields = false) => {
    setConfirmAction(null);
    setLoadingDraft(true);
    try {
      const res = await api.generatePublishDraft(projectSlug, epId);
      setUndoSnapshot({ title: form.title, description: form.description, pinned_comment: form.pinned_comment });
      setUsedSources(res.usedSources ?? []);
      setForm((prev) => ({
        ...prev,
        title: onlyEmptyFields && prev.title.trim() && prev.title.trim() !== episodeTitle.trim() ? prev.title : res.title || prev.title || episodeTitle,
        description: onlyEmptyFields && prev.description.trim() ? prev.description : res.description,
        pinned_comment: onlyEmptyFields && prev.pinned_comment.trim() ? prev.pinned_comment : res.pinned_comment,
      }));
      onToast(`Đã tổng hợp nháp cho ${epShort.toUpperCase()} từ ${res.usedSources?.length ?? 0} file tư liệu (bấm Lưu để ghi).`);
    } catch (err) {
      onToast(err instanceof Error ? err.message : String(err));
    } finally {
      setLoadingDraft(false);
    }
  };

  const handleClickGenerateDraft = () => {
    if (hasEditedContent) {
      setConfirmAction("draft");
      return;
    }
    void executeGenerateDraft(false);
  };

  const executeOllamaRewrite = async () => {
    setConfirmAction(null);
    setRewritingOllama(true);
    try {
      const res = await api.rewritePublishDraft(projectSlug, epId, {
        title: form.title,
        description: form.description,
        pinned_comment: form.pinned_comment,
        model: preferredOllamaModel,
      });
      setUndoSnapshot({ title: form.title, description: form.description, pinned_comment: form.pinned_comment });
      setForm((prev) => ({
        ...prev,
        title: res.title || prev.title,
        description: res.description || prev.description,
        pinned_comment: res.pinned_comment || prev.pinned_comment,
      }));
      onToast(`Ollama (${res.model}) đã chuốt lại câu chữ — kiểm tra số liệu rồi bấm Lưu.`);
    } catch (err) {
      onToast(err instanceof Error ? err.message : String(err));
    } finally {
      setRewritingOllama(false);
    }
  };

  const handleClickOllamaRewrite = () => {
    if (!ollamaOnline) {
      onToast("Chưa phát hiện Ollama local đang chạy (http://127.0.0.1:11434).");
      return;
    }
    if (hasEditedContent) {
      setConfirmAction("ollama");
      return;
    }
    void executeOllamaRewrite();
  };

  const handleUndoDraft = () => {
    if (!undoSnapshot) return;
    setForm((prev) => ({
      ...prev,
      title: undoSnapshot.title,
      description: undoSnapshot.description,
      pinned_comment: undoSnapshot.pinned_comment,
    }));
    setUndoSnapshot(null);
    onToast("Đã khôi phục nội dung trước khi tạo nháp / viết lại.");
  };

  const updatePlatform = (key: PublishPlatformKey, patch: Partial<PublishKitConfig["platforms"][PublishPlatformKey]>) => {
    setForm((prev) => ({
      ...prev,
      platforms: {
        ...prev.platforms,
        [key]: {
          ...prev.platforms[key],
          ...patch,
        },
      },
    }));
  };

  const handleSave = async () => {
    const ok = await onSave(form);
    if (ok) {
      onToast(`Đã lưu Bộ đăng bài cho ${epShort.toUpperCase()}`);
    }
  };

  const titleLen = form.title.length;
  const descLen = fullDescriptionForCopy.length;
  const pinnedLen = form.pinned_comment.length;

  return (
    <div className="pub-kit-panel">
      {/* Toolbar: Draft Synthesis + Ollama Polish + Save */}
      <div className="pub-kit-toolbar">
        <div className="row-wrap" style={{ gap: 6 }}>
          <button
            type="button"
            className="btn btn-sm"
            disabled={loadingDraft || rewritingOllama || saving}
            onClick={handleClickGenerateDraft}
            title="Đọc caption.md, pinned_comment.md, sources.facts.json, vo.json, audio_cue_sheet.json của tập để dựng nháp"
          >
            <Sparkles size={12} /> {loadingDraft ? "Đang đọc tư liệu..." : "Tạo nháp từ tư liệu tập"}
          </button>

          <button
            type="button"
            className="btn btn-sm"
            disabled={!ollamaOnline || rewritingOllama || loadingDraft || saving}
            onClick={handleClickOllamaRewrite}
            title={
              ollamaOnline
                ? `Nhờ Ollama local (${preferredOllamaModel}) chuốt lại câu chữ, giữ nguyên 100% số liệu & nguồn`
                : "Ollama local đang offline (bật Ollama với qwen3.5:4b để dùng tính năng này)"
            }
          >
            <Bot size={12} /> {rewritingOllama ? "Ollama đang viết..." : `Nhờ Ollama viết lại${ollamaOnline ? ` (${preferredOllamaModel})` : " (Offline)"}`}
          </button>

          {undoSnapshot ? (
            <button type="button" className="btn btn-sm" onClick={handleUndoDraft} title="Hoàn tác về bản trước đó">
              <RotateCcw size={12} /> Hoàn tác
            </button>
          ) : null}
        </div>

        <div className="row" style={{ gap: 8 }}>
          {isDirty ? <span className="badge badge-warning">Chưa lưu</span> : <span className="badge badge-neutral">Đã đồng bộ</span>}
          <button type="button" className="btn btn-sm btn-primary" disabled={saving} onClick={handleSave}>
            <Save size={12} /> {saving ? "Đang lưu..." : "Lưu Bộ đăng bài"}
          </button>
        </div>
      </div>

      {usedSources.length > 0 ? (
        <div className="row-wrap small subtle" style={{ gap: 4 }}>
          <FileText size={12} />
          <span>Nguồn tư liệu đã nạp:</span>
          {usedSources.map((src) => (
            <span key={src} className="asset-pill ok mono" title={src}>
              {src.split("/").slice(-2).join("/")}
            </span>
          ))}
        </div>
      ) : null}

      {/* 1. Standard Title */}
      <div className="field">
        <div className="row-between">
          <span className="field-label">1. Tiêu đề chuẩn (Shorts / TikTok / Reels)</span>
          <div className="row" style={{ gap: 8 }}>
            <span className={`mono small ${titleLen > 100 ? "pub-char-warn" : "subtle"}`}>
              {titleLen}/100 ký tự {titleLen > 100 ? "(dễ bị cắt trên Shorts)" : ""}
            </span>
            <button
              type="button"
              className="btn btn-sm"
              disabled={!form.title.trim()}
              onClick={async () => {
                const ok = await copyTextToClipboard(form.title.trim());
                onToast(ok ? `Đã copy tiêu đề (${form.title.trim().length} ký tự)` : "Không thể copy clipboard");
              }}
            >
              <Copy size={11} /> Copy tiêu đề
            </button>
          </div>
        </div>
        <input
          className="input"
          value={form.title}
          placeholder={episodeTitle}
          onChange={(e) => setForm((prev) => ({ ...prev, title: e.target.value }))}
        />
      </div>

      {/* 2. Video Description + Append Hashtags Checkbox */}
      <div className="field">
        <div className="row-between" style={{ flexWrap: "wrap", gap: 6 }}>
          <span className="field-label">2. Mô tả video (Caption đăng bài)</span>
          <div className="row-wrap" style={{ gap: 10 }}>
            <label className="row small" style={{ cursor: "pointer", gap: 5 }}>
              <input
                type="checkbox"
                checked={form.append_hashtags_on_copy}
                onChange={(e) => setForm((prev) => ({ ...prev, append_hashtags_on_copy: e.target.checked }))}
              />
              <span>Kèm #hashtag khi copy ({hashtags.length} thẻ)</span>
            </label>
            <span className={`mono small ${descLen > 2200 ? "pub-char-warn" : "subtle"}`}>{descLen} ký tự</span>
            <button
              type="button"
              className="btn btn-sm"
              disabled={!fullDescriptionForCopy}
              onClick={async () => {
                const ok = await copyTextToClipboard(fullDescriptionForCopy);
                onToast(
                  ok
                    ? `Đã copy mô tả${form.append_hashtags_on_copy && hashtagsLine ? ` + ${hashtags.length} hashtag` : ""}`
                    : "Không thể copy clipboard",
                );
              }}
            >
              <Copy size={11} /> Copy mô tả
            </button>
          </div>
        </div>
        <textarea
          className="textarea"
          rows={4}
          placeholder="Nhập mô tả ngắn gọn chứa địa danh, câu hỏi mở hoặc lát cắt chính của tập..."
          value={form.description}
          onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
        />
        {form.append_hashtags_on_copy ? (
          <div className="small subtle mono">
            {hashtagsLine ? `Sẽ tự nối khi copy: ${hashtagsLine}` : "Tập này chưa khai báo hashtag trong tab Tuỳ chỉnh."}
          </div>
        ) : null}
      </div>

      {/* 3. Pinned Comment (Sources & Facts) */}
      <div className="field">
        <div className="row-between">
          <span className="field-label" style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
            <Pin size={12} /> 3. Bình luận ghim (Nguồn &amp; số liệu kiểm chứng)
          </span>
          <div className="row" style={{ gap: 8 }}>
            <span className="mono small subtle">{pinnedLen} ký tự</span>
            <button
              type="button"
              className="btn btn-sm"
              disabled={!form.pinned_comment.trim()}
              onClick={async () => {
                const ok = await copyTextToClipboard(form.pinned_comment.trim());
                onToast(ok ? `Đã copy bình luận ghim nguồn (${form.pinned_comment.trim().length} ký tự)` : "Không thể copy clipboard");
              }}
            >
              <Copy size={11} /> Copy bình luận ghim
            </button>
          </div>
        </div>
        <textarea
          className="textarea"
          rows={7}
          placeholder="Ghi rõ mốc năm, số liệu, các điểm tư liệu còn lệch nhau và danh sách nguồn dẫn..."
          value={form.pinned_comment}
          onChange={(e) => setForm((prev) => ({ ...prev, pinned_comment: e.target.value }))}
        />
      </div>

      {/* 4. Multi-Platform Publishing Status Table */}
      <div style={{ borderTop: "1px solid var(--border-color)", paddingTop: 10 }}>
        <div className="row-between" style={{ marginBottom: 8 }}>
          <span style={{ fontWeight: 700, fontSize: 13 }}>Trạng thái đăng bài đa nền tảng (YT · TT · FB)</span>
          <span className="small subtle">Đồng bộ trực tiếp với badge trên thẻ tập ở trang Danh mục</span>
        </div>

        <div className="table-wrap" style={{ border: "1px solid var(--border-color)" }}>
          <table className="table pub-table">
            <thead>
              <tr>
                <th>Nền tảng</th>
                <th>Trạng thái</th>
                <th>Ngày giờ đăng</th>
                <th>Link bài đăng</th>
                <th>Ghim nguồn</th>
              </tr>
            </thead>
            <tbody>
              {PUBLISH_PLATFORM_META.map((plat) => {
                const st = form.platforms[plat.key];
                const needsPinWarning = st.status === "published" && !st.pinned_done;
                const hasValidUrl = /^https?:\/\//i.test(st.url.trim());
                return (
                  <tr key={plat.key}>
                    <td style={{ whiteSpace: "nowrap" }}>
                      <div className="row" style={{ gap: 5 }}>
                        <span className={`pub-pill pub-pill-${st.status}`} style={{ cursor: "default" }}>
                          {plat.short}
                          {needsPinWarning ? <span className="pub-unpinned-dot" /> : null}
                        </span>
                        <span style={{ fontWeight: 600, fontSize: 12 }}>{plat.label}</span>
                      </div>
                    </td>
                    <td style={{ width: 120 }}>
                      <select
                        className={`select filter-select pub-status-select-${st.status}`}
                        style={{ width: "100%", minWidth: 112 }}
                        value={st.status}
                        onChange={(e) => updatePlatform(plat.key, { status: e.target.value as PublishStatus })}
                        aria-label={`Trạng thái ${plat.label}`}
                      >
                        {PUBLISH_STATUS_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td style={{ width: 158 }}>
                      <input
                        type="datetime-local"
                        className="input mono"
                        style={{ height: 28, fontSize: 11.5, padding: "2px 6px" }}
                        value={st.scheduled_at}
                        onChange={(e) => updatePlatform(plat.key, { scheduled_at: e.target.value })}
                        aria-label={`Ngày giờ đăng ${plat.label}`}
                      />
                    </td>
                    <td style={{ minWidth: 130 }}>
                      <div className="row" style={{ gap: 4 }}>
                        <input
                          type="url"
                          className="input mono"
                          style={{ height: 28, fontSize: 11.5, padding: "2px 7px" }}
                          placeholder="https://..."
                          value={st.url}
                          onChange={(e) => updatePlatform(plat.key, { url: e.target.value })}
                          aria-label={`Link bài đăng ${plat.label}`}
                        />
                        {hasValidUrl ? (
                          <a
                            href={st.url.trim()}
                            target="_blank"
                            rel="noreferrer"
                            className="btn btn-sm"
                            title={`Mở bài đăng ${plat.label} trong tab mới`}
                          >
                            <ExternalLink size={12} />
                          </a>
                        ) : null}
                      </div>
                    </td>
                    <td style={{ whiteSpace: "nowrap" }}>
                      <label className="row small" style={{ cursor: "pointer", gap: 5 }} title="Đánh dấu đã ghim bình luận dẫn nguồn dưới bài đăng">
                        <input
                          type="checkbox"
                          checked={st.pinned_done}
                          onChange={(e) => updatePlatform(plat.key, { pinned_done: e.target.checked })}
                        />
                        <span className={needsPinWarning ? "pub-char-warn" : ""}>
                          {needsPinWarning ? "Chưa ghim!" : "Đã ghim bình luận nguồn"}
                        </span>
                      </label>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div className="row-between" style={{ paddingTop: 4 }}>
        <span className="small subtle">Lưu vào `project.config.json` → `episode_overrides.{epId}.publish_kit`</span>
        <button type="button" className="btn btn-primary" disabled={saving} onClick={handleSave}>
          <Save size={13} /> {saving ? "Đang lưu..." : "Lưu Bộ đăng bài"}
        </button>
      </div>

      {/* Overwrite Confirmation Modal */}
      {confirmAction ? (
        <Modal
          title={confirmAction === "draft" ? "Xác nhận ghi đè bản nháp từ tư liệu tập" : "Xác nhận nhờ Ollama viết lại"}
          onClose={() => setConfirmAction(null)}
        >
          <div className="stack" style={{ gap: 12 }}>
            <div className="alert row" style={{ alignItems: "flex-start", gap: 8 }}>
              <AlertTriangle size={16} style={{ color: "var(--color-warning)", flexShrink: 0, marginTop: 2 }} />
              <div>
                {confirmAction === "draft" ? (
                  <>
                    Các ô <b>Tiêu đề / Mô tả / Bình luận ghim</b> hiện đã có nội dung. Bạn muốn điền bổ sung vào các ô còn trống hay thay thế toàn bộ bằng bản nháp tổng hợp từ tư liệu gốc của tập?
                  </>
                ) : (
                  <>
                    Ollama local (<code>{preferredOllamaModel}</code>) sẽ chuốt lại câu chữ cho các ô hiện tại (giữ nguyên mốc năm, số liệu và nguồn dẫn). Bạn vẫn có thể bấm <b>Hoàn tác</b> ngay sau đó.
                  </>
                )}
              </div>
            </div>
            <div className="row" style={{ justifyContent: "flex-end", gap: 8 }}>
              <button type="button" className="btn" onClick={() => setConfirmAction(null)}>
                Huỷ
              </button>
              {confirmAction === "draft" ? (
                <>
                  <button type="button" className="btn" onClick={() => void executeGenerateDraft(true)}>
                    Chỉ điền ô trống
                  </button>
                  <button type="button" className="btn btn-primary" onClick={() => void executeGenerateDraft(false)}>
                    Ghi đè bản nháp mới
                  </button>
                </>
              ) : (
                <button type="button" className="btn btn-primary" onClick={() => void executeOllamaRewrite()}>
                  Đồng ý viết lại
                </button>
              )}
            </div>
          </div>
        </Modal>
      ) : null}
    </div>
  );
};
