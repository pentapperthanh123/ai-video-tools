import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { writeJsonAtomic } from "./atomic-write.mjs";
import { AGENT_PROVIDER, HTTP_STATUS, OLLAMA_DEFAULT_URL } from "./constants.mjs";
import { getEpisodeFullDetail, patchEpisodeConfig, saveEpisodeFile } from "./episode-service.mjs";
import { STUDIO_ROOT, isSafeEp, isSafeSlug } from "./security.mjs";

const HISTORY_DIR = path.join(STUDIO_ROOT, "audit", "agent_prompts");
const MAX_HISTORY_PER_EP = 40;
const SAFE_CONV_ID_RE = /^[a-zA-Z0-9_-]{8,128}$/;

const historyPathFor = (projectSlug, epId) => path.join(HISTORY_DIR, `${projectSlug}__${epId}.json`);

const getAntigravityBrainRoot = () => {
  const appDataDir = process.env.ANTIGRAVITY_APP_DATA_DIR || path.join(os.homedir(), ".gemini", "antigravity");
  return path.join(appDataDir, "brain");
};

const unwrapLogArg = (val) => {
  if (typeof val !== "string") return val;
  const trimmed = val.trim();
  if ((trimmed.startsWith('"') && trimmed.endsWith('"')) || (trimmed.startsWith("[") && trimmed.endsWith("]")) || (trimmed.startsWith("{") && trimmed.endsWith("}"))) {
    try {
      return JSON.parse(trimmed);
    } catch {
      return val;
    }
  }
  return val;
};

const toShortWorkspacePath = (rawPath) => {
  const text = String(unwrapLogArg(rawPath) ?? "").trim();
  if (!text) return "";
  const normalized = text.replace(/\\/g, "/");
  const rootNorm = STUDIO_ROOT.replace(/\\/g, "/").replace(/\/+$/, "") + "/";
  if (normalized.toLowerCase().startsWith(rootNorm.toLowerCase())) {
    return normalized.slice(rootNorm.length);
  }
  return path.basename(normalized) || normalized;
};

const readAntigravityTranscriptProgress = (conversationId) => {
  if (!conversationId || !SAFE_CONV_ID_RE.test(conversationId)) return null;
  const transcriptPath = path.join(getAntigravityBrainRoot(), conversationId, ".system_generated", "logs", "transcript.jsonl");
  if (!fs.existsSync(transcriptPath)) return null;

  let raw = "";
  try {
    raw = fs.readFileSync(transcriptPath, "utf8");
  } catch {
    return null;
  }

  const lines = raw.split(/\r?\n/).filter((l) => l.trim().length > 0);
  const steps = [];
  const editedSet = new Set();
  let currentFocus = "";
  let planSteps = [];
  let finalReply = "";
  let detectedModel = null;
  let totalSteps = 0;

  const pushReadStep = (stepIndex, fileLabel, time) => {
    const prev = steps[steps.length - 1];
    if (prev && prev.kind === "read") {
      const files = prev._files || [];
      if (!files.includes(fileLabel)) files.push(fileLabel);
      prev._files = files;
      prev.label = `Đọc ${files.length} file`;
      prev.detail = files.slice(-4).join(", ") + (files.length > 4 ? ` (+${files.length - 4})` : "");
      prev.stepIndex = stepIndex;
      if (time) prev.time = time;
      return;
    }
    steps.push({
      stepIndex,
      kind: "read",
      label: `Đọc ${fileLabel}`,
      detail: fileLabel,
      time,
      _files: [fileLabel],
    });
  };

  for (const line of lines) {
    let entry = null;
    try {
      entry = JSON.parse(line);
    } catch {
      continue;
    }
    if (!entry || typeof entry !== "object") continue;

    const stepIndex = typeof entry.step_index === "number" ? entry.step_index : totalSteps;
    totalSteps = Math.max(totalSteps, stepIndex + 1);
    const time = typeof entry.created_at === "string" ? entry.created_at : undefined;

    if (entry.type === "PLANNER_RESPONSE") {
      if (entry.model && !detectedModel) detectedModel = entry.model;
      if (typeof entry.content === "string" && entry.content.trim()) {
        finalReply = entry.content.trim();
        steps.push({
          stepIndex,
          kind: "reply",
          label: "Hoàn tất & tổng kết thay đổi",
          time,
        });
      }
      const toolCalls = Array.isArray(entry.tool_calls) ? entry.tool_calls : [];
      for (const tc of toolCalls) {
        const name = String(tc?.name ?? "");
        const args = tc?.args && typeof tc.args === "object" ? tc.args : {};
        if (name === "update_focus") {
          const focus = String(unwrapLogArg(args.focus) ?? "").trim();
          if (focus) {
            currentFocus = focus;
            steps.push({ stepIndex, kind: "focus", label: focus, time });
          }
        } else if (name === "update_steps") {
          const rawSteps = unwrapLogArg(args.steps);
          if (Array.isArray(rawSteps)) {
            planSteps = rawSteps
              .filter((s) => s && typeof s.title === "string")
              .map((s) => ({ title: String(s.title), status: String(s.status || "pending") }));
            steps.push({ stepIndex, kind: "plan", label: `Cập nhật checklist (${planSteps.length} bước)`, time });
          }
        } else if (name === "read_file") {
          const rel = toShortWorkspacePath(args.Path);
          if (rel) pushReadStep(stepIndex, path.basename(rel), time);
        } else if (name === "edit_file" || name === "write_file") {
          const rel = toShortWorkspacePath(args.Path);
          if (rel) {
            editedSet.add(rel);
            const actionLabel = name === "write_file" ? "Ghi file" : "Chỉnh sửa";
            currentFocus = `${actionLabel} ${path.basename(rel)}`;
            steps.push({ stepIndex, kind: "edit", label: `${actionLabel} ${path.basename(rel)}`, detail: rel, time });
          }
        } else if (name === "run_command") {
          const summary = String(unwrapLogArg(args.toolSummary) ?? "").trim();
          const cmd = String(unwrapLogArg(args.CommandLine) ?? "").trim();
          const label = summary || (cmd ? cmd.slice(0, 72) : "Chạy lệnh kiểm tra");
          currentFocus = label;
          steps.push({ stepIndex, kind: "cmd", label, detail: cmd.slice(0, 140), time });
        } else if (name === "invoke_subagent") {
          const role = String(unwrapLogArg(args.Role) ?? "Subagent").trim();
          currentFocus = `Ủy quyền: ${role}`;
          steps.push({ stepIndex, kind: "other", label: `Gọi subagent: ${role}`, time });
        } else if (name === "list_dir" || name === "find_by_name" || name === "grep_search") {
          pushReadStep(stepIndex, "tìm kiếm mã nguồn", time);
        }
      }
    }
  }

  const cleanSteps = steps.slice(-40).map(({ _files, ...rest }) => rest);
  if (!currentFocus && cleanSteps.length > 0) {
    currentFocus = cleanSteps[cleanSteps.length - 1].label;
  }

  return {
    finalReply,
    detectedModel,
    progress: {
      totalSteps,
      currentFocus,
      editedFiles: Array.from(editedSet),
      planSteps,
      steps: cleanSteps,
    },
  };
};

const isPlaceholderReply = (reply) => {
  const txt = String(reply ?? "").trim();
  return (
    !txt ||
    txt.startsWith("Yêu cầu tùy chỉnh trực tiếp cho 1 video cụ thể") ||
    txt.startsWith("Đã gửi yêu cầu tới Antigravity Agent") ||
    txt.startsWith("Đã khởi tạo phiên làm việc") ||
    txt.startsWith("Agent đang xử lý")
  );
};

export const getAgentHistory = (projectSlug, epId) => {
  if (!isSafeSlug(projectSlug) || !isSafeEp(epId)) return [];
  try {
    const raw = JSON.parse(fs.readFileSync(historyPathFor(projectSlug, epId), "utf8"));
    if (!Array.isArray(raw)) return [];
    let dirty = false;
    const enriched = raw.map((item) => {
      if (item && item.conversationId && (!item.progress || isPlaceholderReply(item.reply))) {
        const transcript = readAntigravityTranscriptProgress(item.conversationId);
        if (transcript) {
          dirty = true;
          return {
            ...item,
            progress: transcript.progress,
            reply: transcript.finalReply || item.reply,
          };
        }
      }
      return item;
    });
    if (dirty) {
      saveAgentHistory(projectSlug, epId, enriched);
    }
    return enriched;
  } catch {
    return [];
  }
};

const saveAgentHistory = (projectSlug, epId, entries) => {
  try {
    writeJsonAtomic(historyPathFor(projectSlug, epId), entries.slice(0, MAX_HISTORY_PER_EP));
  } catch {
    // ignore read-only fs errors
  }
};

const getAntigravityConfig = () => {
  const address = process.env.ANTIGRAVITY_LS_ADDRESS;
  const token = process.env.ANTIGRAVITY_CSRF_TOKEN;
  const projectId = process.env.ANTIGRAVITY_PROJECT_ID || "";
  if (!address || !token) return null;
  return { address, token, projectId };
};

const callAntigravityService = async (cfg, method, payload) => {
  const res = await fetch(`http://${cfg.address}/product.v1.ConversationService/${method}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Connect-Protocol-Version": "1",
      "x-antigravity-csrf-token": cfg.token,
    },
    body: JSON.stringify(payload),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.message || data.error || `Antigravity HTTP ${res.status}`);
  }
  return data;
};

const getOllamaModels = async () => {
  const baseUrl = process.env.OLLAMA_URL || OLLAMA_DEFAULT_URL;
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 1500);
    const res = await fetch(`${baseUrl}/api/tags`, { signal: controller.signal });
    clearTimeout(timer);
    if (!res.ok) return { available: false, models: [] };
    const data = await res.json();
    const models = Array.isArray(data?.models) ? data.models.map((m) => m.name).filter(Boolean) : [];
    return { available: true, baseUrl, models };
  } catch {
    return { available: false, baseUrl, models: [] };
  }
};

export const getAgentStatus = async () => {
  const agy = getAntigravityConfig();
  const ollama = await getOllamaModels();
  return {
    providers: [
      {
        id: AGENT_PROVIDER.ANTIGRAVITY,
        label: "Antigravity Agent (IDE)",
        available: Boolean(agy),
        description: agy
          ? "Chạy trực tiếp Agent trên mã nguồn tập video (sửa file 3D/2D/audio/SRT)"
          : "Khả dụng khi chạy Portal từ môi trường Antigravity",
        models: [
          { id: "flash", label: "Flash (Nhanh)" },
          { id: "pro", label: "Pro (Chuyên sâu)" },
        ],
      },
      {
        id: AGENT_PROVIDER.OLLAMA,
        label: "Ollama Local AI",
        available: ollama.available && ollama.models.length > 0,
        description: ollama.available
          ? `Model local đang chạy tại ${ollama.baseUrl}`
          : "Chưa phát hiện Ollama local (http://127.0.0.1:11434)",
        models: ollama.models.map((m) => ({ id: m, label: m })),
      },
    ],
  };
};

const buildEpisodePromptContext = (detail) => {
  const { project, episode, override, scenes, files } = detail;
  const sceneLines = scenes.map((s) => `  - ${s.id}: ${s.start}s → ${s.end}s`).join("\n");
  const subtitleConfig = override.subtitle ?? project.subtitle ?? {};

  return [
    `Ngữ cảnh video đang tùy chỉnh:`,
    `- Project: ${project.slug} (${project.title})`,
    `- Tập (Episode): ${episode.id} (short: ${episode.short}) — "${episode.title}"`,
    `- Profile mặc định: ${override.qa_profile || project.defaultProfile}`,
    `- File source Remotion: ${files.index.path}`,
    `- File captions JSON: ${files.captions.path}`,
    `- File phụ đề SRT: ${files.srt.path}`,
    `- File audio cue sheet: ${files.cue_sheet.path}`,
    `- Cấu hình phụ đề hiện tại: ${JSON.stringify(subtitleConfig)}`,
    scenes.length > 0 ? `- Các cảnh trong timing:\n${sceneLines}` : "",
  ]
    .filter(Boolean)
    .join("\n");
};

const extractJsonPatchFromText = (text) => {
  const fenced = /```json\s*([\s\S]*?)```/i.exec(text);
  const raw = fenced ? fenced[1].trim() : null;
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : null;
  } catch {
    return null;
  }
};

export const runEpisodeAgentPrompt = async ({ projectSlug, epId, prompt, provider, model }) => {
  const cleanPrompt = String(prompt ?? "").trim();
  if (!cleanPrompt) {
    return { error: "Cần nhập nội dung prompt cho Agent", status: HTTP_STATUS.BAD_REQUEST };
  }

  const epRes = getEpisodeFullDetail(projectSlug, epId);
  if (epRes.error) return epRes;
  const detail = epRes.data;
  const contextText = buildEpisodePromptContext(detail);

  const entryId = `prm_${Date.now()}_${crypto.randomBytes(3).toString("hex")}`;
  const record = {
    id: entryId,
    projectSlug: detail.project.slug,
    epId: detail.episode.id,
    short: detail.episode.short,
    provider,
    model: model || null,
    prompt: cleanPrompt,
    contextText,
    createdAt: new Date().toISOString(),
    status: "completed",
    reply: "",
    proposedPatch: null,
    conversationId: null,
    runState: null,
    error: null,
  };

  if (provider === AGENT_PROVIDER.ANTIGRAVITY) {
    const agy = getAntigravityConfig();
    if (!agy) {
      return { error: "Antigravity ConversationService không khả dụng trong phiên hiện tại", status: HTTP_STATUS.SERVICE_UNAVAILABLE };
    }
    const fullPrompt = [
      `Yêu cầu tùy chỉnh trực tiếp cho 1 video cụ thể trong workspace:`,
      contextText,
      "",
      `Yêu cầu của người dùng:`,
      cleanPrompt,
      "",
      `Hãy đọc các file của tập video nêu trên và chỉnh sửa trực tiếp chính xác cho tập này (không làm hỏng các tập khác). Sau khi sửa xong hãy tóm tắt những gì đã thay đổi.`,
    ].join("\n");

    try {
      const resp = await callAntigravityService(agy, "CreateConversation", {
        ...(agy.projectId ? { projectId: agy.projectId } : {}),
        title: `[Video ${detail.project.slug}/${detail.episode.short}] ${cleanPrompt.slice(0, 60)}`,
        model: model || "flash",
        tags: ["studio-portal", detail.project.slug, detail.episode.short],
        prompt: [{ text: fullPrompt }],
      });
      const conv = resp.conversation ?? {};
      record.conversationId = conv.id ?? null;
      record.runState = conv.state?.runState ?? "RUN_STATE_RUNNING";
      record.status = record.runState === "RUN_STATE_IDLE" ? "completed" : "running";
      const transcript = record.conversationId ? readAntigravityTranscriptProgress(record.conversationId) : null;
      record.progress = transcript?.progress ?? {
        totalSteps: 0,
        currentFocus: "Đang khởi tạo Antigravity Agent...",
        editedFiles: [],
        planSteps: [],
        steps: [],
      };
      record.reply = transcript?.finalReply || "Đã khởi tạo phiên Antigravity Agent. Đang đọc ngữ cảnh và xử lý trực tiếp trên tập video...";
    } catch (err) {
      record.status = "failed";
      record.error = err instanceof Error ? err.message : String(err);
    }
  } else if (provider === AGENT_PROVIDER.OLLAMA) {
    const ollama = await getOllamaModels();
    if (!ollama.available || ollama.models.length === 0) {
      return { error: "Ollama local chưa chạy hoặc không có model nào", status: HTTP_STATUS.SERVICE_UNAVAILABLE };
    }
    const chosenModel = model && ollama.models.includes(model) ? model : ollama.models[0];
    record.model = chosenModel;

    const systemInstruction = [
      "Bạn là trợ lý kỹ thuật video studio (Remotion + Three.js + Subtitle + Audio). Trả lời ngắn gọn bằng tiếng Việt.",
      "Nếu yêu cầu của người dùng liên quan đến đổi tiêu đề, style phụ đề (effect/boxMode/fontSizeScale/bottomRatio/textColor/highlightColor/boxColor/uppercase), bật/tắt phụ đề, ghi chú hoặc nội dung SRT/captions,",
      "hãy kèm theo 1 khối ```json ... ``` chứa các khóa hợp lệ trong schema sau (chỉ đưa khóa cần thay đổi):",
      '{ "title": "...", "show_subtitles": true, "subtitle": { "effect": "capcut_karaoke", "highlightColor": "#FACC15", ... }, "note": "...", "srt": "...", "captions": { "phrases": [...] } }',
    ].join("\n");

    const userMsg = [
      contextText,
      detail.files.srt.content ? `\nSRT hiện tại (trích):\n${detail.files.srt.content.slice(0, 1200)}` : "",
      `\nYêu cầu tùy chỉnh từ người dùng:\n${cleanPrompt}`,
    ].join("\n");

    try {
      const res = await fetch(`${ollama.baseUrl}/api/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: chosenModel,
          stream: false,
          messages: [
            { role: "system", content: systemInstruction },
            { role: "user", content: userMsg },
          ],
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || `Ollama HTTP ${res.status}`);
      const content = data?.message?.content ?? "";
      record.reply = content;
      record.proposedPatch = extractJsonPatchFromText(content);
    } catch (err) {
      record.status = "failed";
      record.error = err instanceof Error ? err.message : String(err);
    }
  } else {
    return { error: `Agent provider '${provider}' không được hỗ trợ`, status: HTTP_STATUS.BAD_REQUEST };
  }

  const history = getAgentHistory(detail.project.slug, detail.episode.id);
  history.unshift(record);
  saveAgentHistory(detail.project.slug, detail.episode.id, history);

  return { data: record };
};

export const syncAntigravityConversation = async (conversationId, projectSlug, epId) => {
  const agy = getAntigravityConfig();
  if (!agy) {
    return { error: "Antigravity ConversationService không khả dụng", status: HTTP_STATUS.SERVICE_UNAVAILABLE };
  }
  try {
    const resp = await callAntigravityService(agy, "GetConversation", { conversationId });
    const conv = resp.conversation ?? resp;
    const runState = conv.state?.runState ?? null;
    const summary = conv.state?.summary ?? "";
    const transcript = readAntigravityTranscriptProgress(conversationId);
    const progress = transcript?.progress ?? null;
    const finalReply = transcript?.finalReply || "";

    if (projectSlug && epId) {
      const history = getAgentHistory(projectSlug, epId);
      const item = history.find((h) => h.conversationId === conversationId);
      if (item) {
        item.runState = runState;
        item.status = runState === "RUN_STATE_IDLE" ? "completed" : "running";
        if (progress) item.progress = progress;
        if (finalReply) {
          item.reply = finalReply;
        } else if (runState !== "RUN_STATE_IDLE" && progress?.currentFocus) {
          item.reply = `Đang xử lý: ${progress.currentFocus}`;
        }
        saveAgentHistory(projectSlug, epId, history);
      }
    }
    return {
      data: {
        id: conversationId,
        runState,
        summary,
        reply: finalReply,
        progress,
        updateTime: conv.state?.updateTime ?? null,
      },
    };
  } catch (err) {
    return { error: err instanceof Error ? err.message : String(err), status: HTTP_STATUS.INTERNAL_ERROR };
  }
};

export const applyAgentPatchToEpisode = ({ projectSlug, epId, patch }) => {
  if (!patch || typeof patch !== "object") {
    return { error: "Không có dữ liệu patch hợp lệ để áp dụng", status: HTTP_STATUS.BAD_REQUEST };
  }
  const configPatch = {};
  if (patch.title !== undefined) configPatch.title = patch.title;
  if (patch.show_subtitles !== undefined) configPatch.show_subtitles = patch.show_subtitles;
  if (patch.subtitle !== undefined) configPatch.subtitle = patch.subtitle;
  if (patch.note !== undefined) configPatch.note = patch.note;
  if (patch.qa_profile !== undefined) configPatch.qa_profile = patch.qa_profile;
  if (patch.tts_voice !== undefined) configPatch.tts_voice = patch.tts_voice;

  let latest = null;
  if (Object.keys(configPatch).length > 0) {
    const res = patchEpisodeConfig(projectSlug, epId, configPatch);
    if (res.error) return res;
    latest = res.data;
  }
  if (typeof patch.srt === "string" && patch.srt.trim()) {
    const res = saveEpisodeFile(projectSlug, epId, "srt", patch.srt);
    if (res.error) return res;
    latest = res.data;
  }
  if (patch.captions && typeof patch.captions === "object") {
    const res = saveEpisodeFile(projectSlug, epId, "captions", JSON.stringify(patch.captions, null, 2));
    if (res.error) return res;
    latest = res.data;
  }
  if (!latest) {
    return getEpisodeFullDetail(projectSlug, epId);
  }
  return { data: latest };
};
