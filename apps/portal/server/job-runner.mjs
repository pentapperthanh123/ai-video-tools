import { spawn } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { writeJsonAtomic } from "./atomic-write.mjs";
import { JOB_STATUS, TTS_ENGINE } from "./constants.mjs";
import { episodeVoTool } from "./episode-service.mjs";
import { STUDIO_ROOT, isSafeEp, isSafeSlug } from "./security.mjs";

const JOBS_FILE = path.join(STUDIO_ROOT, "audit", "portal_jobs.json");
const MAX_STORED_JOBS = 100;
const MAX_LOG_LINES = 600;

const PYTHON = process.env.STUDIO_PYTHON || "python";

const loadInitialJobs = () => {
  try {
    const raw = JSON.parse(fs.readFileSync(JOBS_FILE, "utf8"));
    if (!Array.isArray(raw)) return [];
    // Any job that was mid-flight when the server stopped is marked failed.
    return raw.map((j) => (j.status === "running" || j.status === "queued" ? { ...j, status: "failed", error: "Server restarted before job completed" } : j));
  } catch {
    return [];
  }
};

const ACTION_DEFS = {
  audit: { label: "Audit dự án", needsProject: true, needsEp: false, heavy: false },
  "build-pack-list": { label: "Cập nhật pack & project registry", needsProject: false, needsEp: false, heavy: false },
  "check-boundaries": { label: "Kiểm tra ranh giới kiến trúc", needsProject: false, needsEp: false, heavy: false },
  "check-versions": { label: "Kiểm tra version Remotion", needsProject: false, needsEp: false, heavy: false },
  "check-schemas": { label: "Kiểm tra JSON schema", needsProject: false, needsEp: false, heavy: false },
  "check-fonts": { label: "Kiểm tra font tiếng Việt", needsProject: false, needsEp: false, heavy: false },
  "validate-workspace": { label: "Kiểm tra đồng bộ skills", needsProject: false, needsEp: false, heavy: false },
  "render-stills": { label: "Render ảnh tĩnh (stills)", needsProject: true, needsEp: false, heavy: true },
  render: { label: "Render video MP4", needsProject: true, needsEp: true, heavy: true },
  "qa-layout": { label: "QA Layout DOM", needsProject: true, needsEp: true, heavy: true },
  "qa-video": { label: "QA Video (FFprobe)", needsProject: true, needsEp: true, heavy: false },
  "qa-audio": { label: "QA Audio (LUFS/TP)", needsProject: true, needsEp: true, heavy: false },
  "make-vo": { label: "Sinh lại giọng đọc (VO)", needsProject: true, needsEp: true, heavy: true },
  mix: { label: "Mix âm thanh 5 lớp", needsProject: true, needsEp: true, heavy: true },
  "channel-doctor": { label: "Channel doctor (blueprint/knowledge/manifest)", needsProject: false, needsEp: false, heavy: false },
  "channel-sync": { label: "Đồng bộ kênh (link/extend)", needsProject: true, needsEp: false, heavy: false },
  "channel-diff": { label: "So sánh kênh với origin.lock", needsProject: true, needsEp: false, heavy: false },
  // API-only (POST /api/jobs + channelArgs). TODO(portal): form UI cho new/clone.
  "channel-new": { label: "Tạo kênh mới từ blueprint", needsProject: false, needsEp: false, heavy: false, needsChannelArgs: true },
  "channel-clone": { label: "Custom clone kênh", needsProject: false, needsEp: false, heavy: false, needsChannelArgs: true },
  "ref-to-skill": { label: "Reference Lab → Skill", needsProject: false, needsEp: false, heavy: false, needsRefArgs: true },
  "ref-to-project": { label: "Reference Lab → Project/Episode", needsProject: false, needsEp: false, heavy: false, needsRefArgs: true },
};

/** Không bắt đầu bằng "-" để không bị hiểu thành cờ dòng lệnh. */
const VOICE_ARG_RE = /^[\p{L}\p{N}][\p{L}\p{N}_ .-]{0,63}$/u;
const PARTS_ARG_RE = /^(?:(?:coreSkills|categorySkills|visualTheme|packs|voice|audioPalette|qaRules):(?:link|extend|fork)(?:@(?:blueprint|channel):[a-z0-9_-]+)?)(?:,(?:coreSkills|categorySkills|visualTheme|packs|voice|audioPalette|qaRules):(?:link|extend|fork)(?:@(?:blueprint|channel):[a-z0-9_-]+)?)*$/;
const KNOWLEDGE_ARG_RE = /^[a-z0-9_-]+(?::(?:ro|rw))?(?:,[a-z0-9_-]+(?::(?:ro|rw))?)*$/;

/** Validate channel_ctl arguments for channel-new / channel-clone (every value goes to argv, never a shell). */
const sanitizeChannelArgs = (action, raw) => {
  const a = raw && typeof raw === "object" ? raw : {};
  const str = (v) => (v === undefined || v === null ? "" : String(v).trim());
  const out = {};
  if (action === "channel-new") {
    out.id = str(a.id);
    out.blueprint = str(a.blueprint);
    if (!isSafeSlug(out.id) || !isSafeSlug(out.blueprint)) return { error: "channelArgs.id / blueprint không hợp lệ" };
  } else {
    out.from = str(a.from);
    out.to = str(a.to);
    out.parts = str(a.parts);
    if (!isSafeSlug(out.from) || !isSafeSlug(out.to)) return { error: "channelArgs.from / to không hợp lệ" };
    if (out.parts && !PARTS_ARG_RE.test(out.parts)) return { error: "channelArgs.parts phải dạng part:mode[@source],..." };
  }
  out.knowledge = str(a.knowledge);
  if (out.knowledge && !KNOWLEDGE_ARG_RE.test(out.knowledge)) return { error: "channelArgs.knowledge phải dạng kb[:ro|rw],..." };
  out.category = str(a.category);
  if (out.category && !isSafeSlug(out.category)) return { error: "channelArgs.category không hợp lệ" };
  return { data: out };
};

const SKILL_NAME_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const SKILL_SCOPE_RE = /^(?:shared|blueprint:[a-z0-9_-]+|channel:[a-z0-9_-]+)$/;

/** Validate promote_ref arguments (every value goes to argv, never a shell). */
const sanitizeRefArgs = (action, raw) => {
  const a = raw && typeof raw === "object" ? raw : {};
  const str = (v) => (v === undefined || v === null ? "" : String(v).trim());
  const out = { channel: str(a.channel), refId: str(a.refId) };
  if (!isSafeSlug(out.channel) || !isSafeSlug(out.refId)) return { error: "refArgs.channel / refId không hợp lệ" };
  if (action === "ref-to-skill") {
    out.name = str(a.name);
    out.scope = str(a.scope) || "shared";
    if (!SKILL_NAME_RE.test(out.name) || out.name.length > 64) return { error: "refArgs.name phải theo chuẩn Agent Skills (a-z0-9-)" };
    if (!SKILL_SCOPE_RE.test(out.scope)) return { error: "refArgs.scope phải là shared | blueprint:<id> | channel:<id>" };
  } else {
    out.mode = str(a.mode) || "new-episode";
    if (out.mode !== "new-channel" && out.mode !== "new-episode") return { error: "refArgs.mode phải là new-channel | new-episode" };
    out.id = str(a.id);
    out.blueprint = str(a.blueprint);
    if (!isSafeSlug(out.id)) return { error: "refArgs.id (kênh mới hoặc kênh đích) không hợp lệ" };
    if (out.blueprint && !isSafeSlug(out.blueprint)) return { error: "refArgs.blueprint không hợp lệ" };
  }
  out.dryRun = a.dryRun === true;
  return { data: out };
};

const buildCommand = (job) => {
  const { action, project, ep, profile, concurrency, props } = job;
  switch (action) {
    case "audit":
      return { cmd: PYTHON, args: ["scripts/studio.py", "audit", "--project", project], cwd: STUDIO_ROOT };
    case "build-pack-list":
      return { cmd: PYTHON, args: ["scripts/studio.py", "build-pack-list"], cwd: STUDIO_ROOT };
    case "check-boundaries":
      return { cmd: PYTHON, args: ["scripts/check_boundaries.py"], cwd: STUDIO_ROOT };
    case "check-versions":
      return { cmd: PYTHON, args: ["scripts/check_versions.py"], cwd: STUDIO_ROOT };
    case "check-schemas":
      return { cmd: PYTHON, args: ["-m", "core.contracts.export_schemas", "--check"], cwd: STUDIO_ROOT };
    case "check-fonts":
      return { cmd: process.execPath, args: ["video/scripts/verify-fonts.mjs"], cwd: STUDIO_ROOT };
    case "validate-workspace":
      return { cmd: PYTHON, args: ["scripts/validate_workspace.py"], cwd: STUDIO_ROOT };
    case "render-stills": {
      const args = ["scripts/studio.py", "render-stills", "--project", project];
      if (ep) args.push("--ep", ep);
      if (job.stillId) args.push("--id", job.stillId);
      return { cmd: PYTHON, args, cwd: STUDIO_ROOT };
    }
    case "render": {
      const args = ["scripts/studio.py", "render", "--project", project, "--ep", ep];
      if (profile) args.push("--profile", profile);
      if (concurrency) args.push("--concurrency", String(concurrency));
      if (props) args.push("--props", typeof props === "string" ? props : JSON.stringify(props));
      return { cmd: PYTHON, args, cwd: STUDIO_ROOT };
    }
    case "qa-layout": {
      const args = ["scripts/studio.py", "qa-layout", "--project", project, "--ep", ep];
      if (profile) args.push("--profile", profile);
      return { cmd: PYTHON, args, cwd: STUDIO_ROOT };
    }
    case "qa-video": {
      const args = ["scripts/studio.py", "qa-video", "--project", project, "--ep", ep];
      if (profile) args.push("--profile", profile);
      return { cmd: PYTHON, args, cwd: STUDIO_ROOT };
    }
    case "qa-audio": {
      const args = ["scripts/studio.py", "qa-audio", "--project", project, "--ep", ep];
      if (profile) args.push("--profile", profile);
      return { cmd: PYTHON, args, cwd: STUDIO_ROOT };
    }
    case "mix": {
      const args = ["scripts/studio.py", "mix", "--project", project, "--ep", ep];
      if (profile) args.push("--profile", profile);
      return { cmd: PYTHON, args, cwd: STUDIO_ROOT };
    }
    case "make-vo": {
      // Tập có script riêng (chương, phụ đề tách, beat) phải sinh bằng script đó: bản chung ghi timing khác định dạng.
      const tool = episodeVoTool(project, ep);
      if (tool) return { cmd: PYTHON, args: [tool], cwd: STUDIO_ROOT }; // giọng, tốc độ đọc từ vo.json đã lưu
      const args = ["core/audio/make_episode_vo.py", "--project", project, "--ep", ep];
      if (job.engine) args.push("--engine", job.engine);
      if (job.voice) args.push("--voice", job.voice);
      if (Number.isFinite(job.tempo)) args.push("--tempo", String(job.tempo));
      return { cmd: PYTHON, args, cwd: STUDIO_ROOT };
    }
    case "channel-doctor":
      return { cmd: PYTHON, args: ["scripts/channel_ctl.py", "doctor"], cwd: STUDIO_ROOT };
    case "channel-sync":
      return { cmd: PYTHON, args: ["scripts/channel_ctl.py", "sync", "--channel", project], cwd: STUDIO_ROOT };
    case "channel-diff":
      return { cmd: PYTHON, args: ["scripts/channel_ctl.py", "diff", "--channel", project], cwd: STUDIO_ROOT };
    case "channel-new":
    case "channel-clone": {
      const c = job.channelArgs ?? {};
      const args =
        action === "channel-new"
          ? ["scripts/channel_ctl.py", "new", "--id", c.id, "--blueprint", c.blueprint]
          : ["scripts/channel_ctl.py", "clone", "--from", c.from, "--to", c.to];
      if (c.parts) args.push("--parts", c.parts);
      if (c.knowledge) args.push("--knowledge", c.knowledge);
      if (c.category) args.push("--category", c.category);
      return { cmd: PYTHON, args, cwd: STUDIO_ROOT };
    }
    case "ref-to-skill":
    case "ref-to-project": {
      const r = job.refArgs ?? {};
      const args = ["-m", "core.analyzer.promote_ref", "--ref", `content/${r.channel}/02_research/${r.refId}`];
      if (r.dryRun) args.push("--dry-run");
      if (action === "ref-to-skill") {
        args.push("to-skill", "--name", r.name, "--scope", r.scope);
      } else {
        args.push("to-project", "--mode", r.mode);
        args.push(r.mode === "new-channel" ? "--id" : "--target-channel", r.id);
        if (r.blueprint) args.push("--blueprint", r.blueprint);
      }
      return { cmd: PYTHON, args, cwd: STUDIO_ROOT };
    }
    default:
      throw new Error(`Unsupported action: ${action}`);
  }
};

const killProcessTree = (child) => {
  if (!child || child.exitCode !== null) return;
  if (process.platform === "win32" && child.pid) {
    spawn("taskkill", ["/pid", String(child.pid), "/t", "/f"], { stdio: "ignore" });
  } else {
    child.kill("SIGTERM");
  }
};

class PortalJobRunner {
  constructor() {
    this.jobs = loadInitialJobs();
    this.activeChild = null;
    this.activeJobId = null;
  }

  persist() {
    try {
      const trimmed = this.jobs.slice(0, MAX_STORED_JOBS).map((j) => ({
        ...j,
        logs: j.logs.slice(-120),
      }));
      writeJsonAtomic(JOBS_FILE, trimmed);
    } catch {
      // ignore persistence errors on read-only environments
    }
  }

  listJobs() {
    return this.jobs.map(({ logs, ...rest }) => ({
      ...rest,
      logCount: logs.length,
      lastLog: logs.length > 0 ? logs[logs.length - 1] : null,
    }));
  }

  getJob(id) {
    return this.jobs.find((j) => j.id === id) ?? null;
  }

  summary() {
    const counts = { queued: 0, running: 0, succeeded: 0, failed: 0, cancelled: 0 };
    for (const j of this.jobs) {
      counts[j.status] = (counts[j.status] ?? 0) + 1;
    }
    return counts;
  }

  enqueue(input) {
    const action = String(input?.action ?? "").trim();
    const def = ACTION_DEFS[action];
    if (!def) {
      return { error: `Action '${action}' không hợp lệ`, status: 400 };
    }
    const project = input?.project ? String(input.project).trim() : null;
    const ep = input?.ep ? String(input.ep).trim() : null;
    const profile = input?.profile ? String(input.profile).trim() : null;
    const concurrencyRaw = input?.concurrency;
    const concurrency = concurrencyRaw ? Math.max(1, Math.min(16, Number.parseInt(String(concurrencyRaw), 10) || 4)) : null;
    const engine = input?.engine ? String(input.engine).trim() : null;
    const voice = input?.voice ? String(input.voice).trim() : null;
    const tempoNum = input?.tempo !== undefined && input?.tempo !== null && input?.tempo !== "" ? Number(input.tempo) : null;
    const tempo = tempoNum !== null && Number.isFinite(tempoNum) ? Math.max(0.5, Math.min(2.0, tempoNum)) : null;
    if (engine && !Object.values(TTS_ENGINE).includes(engine)) {
      return { error: `Engine '${engine}' không hỗ trợ`, status: 400 };
    }
    if (voice && !VOICE_ARG_RE.test(voice)) {
      return { error: "Mã giọng đọc không hợp lệ", status: 400 };
    }

    if (def.needsProject && !isSafeSlug(project)) {
      return { error: "Cần chọn project hợp lệ", status: 400 };
    }
    if (project && !isSafeSlug(project)) {
      return { error: "Project slug không hợp lệ", status: 400 };
    }
    if (def.needsEp && !isSafeEp(ep)) {
      return { error: "Cần chọn episode hợp lệ", status: 400 };
    }
    if (ep && !isSafeEp(ep)) {
      return { error: "Episode id không hợp lệ", status: 400 };
    }
    if (profile && !isSafeSlug(profile)) {
      return { error: "Profile id không hợp lệ", status: 400 };
    }
    let channelArgs = null;
    if (def.needsChannelArgs) {
      const res = sanitizeChannelArgs(action, input?.channelArgs);
      if (res.error) return { error: res.error, status: 400 };
      channelArgs = res.data;
    }

    let refArgs = null;
    if (def.needsRefArgs) {
      const res = sanitizeRefArgs(action, input?.refArgs);
      if (res.error) return { error: res.error, status: 400 };
      refArgs = res.data;
    }

    const job = {
      id: `job_${Date.now()}_${crypto.randomBytes(3).toString("hex")}`,
      action,
      label: def.label,
      project,
      ep,
      stillId: input?.stillId ? String(input.stillId).trim() : null,
      channelArgs,
      refArgs,
      profile,
      concurrency,
      engine,
      voice,
      tempo,
      props: input?.props ?? null,
      status: "queued",
      createdAt: new Date().toISOString(),
      startedAt: null,
      finishedAt: null,
      durationSec: null,
      exitCode: null,
      error: null,
      logs: [`[${new Date().toLocaleTimeString("vi-VN")}] Đã thêm vào hàng đợi: ${def.label}${project ? ` · ${project}` : ""}${ep ? ` · ${ep}` : ""}`],
    };
    this.jobs.unshift(job);
    if (this.jobs.length > MAX_STORED_JOBS) this.jobs.length = MAX_STORED_JOBS;
    this.persist();
    this.pump();
    return { data: job };
  }

  appendLog(job, chunk) {
    const text = chunk.toString("utf8");
    const lines = text.split(/\r?\n|\r/).map((l) => l.trimEnd()).filter((l) => l.length > 0);
    for (const line of lines) {
      job.logs.push(line);
      if (job.logs.length > MAX_LOG_LINES) job.logs.shift();
    }
  }

  pump() {
    if (this.activeChild) return;
    // FIFO among queued jobs (jobs array is newest-first)
    const next = [...this.jobs].reverse().find((j) => j.status === "queued");
    if (!next) return;

    let cmdSpec;
    try {
      cmdSpec = buildCommand(next);
    } catch (err) {
      next.status = "failed";
      next.error = err.message;
      next.finishedAt = new Date().toISOString();
      this.persist();
      this.pump();
      return;
    }

    next.status = "running";
    next.startedAt = new Date().toISOString();
    next.logs.push(`$ ${cmdSpec.cmd} ${cmdSpec.args.join(" ")}`);
    this.activeJobId = next.id;
    this.persist();

    const env = {
      ...process.env,
      PYTHONIOENCODING: "utf-8",
      FORCE_COLOR: "0",
      VIENEU_WAIT_SEC: "45", // máy chủ giọng đọc có thể vừa được bật
      ...(next.project ? { STUDIO_PROJECT: next.project } : {}),
    };

    const child = spawn(cmdSpec.cmd, cmdSpec.args, {
      cwd: cmdSpec.cwd,
      env,
      shell: false,
      stdio: ["ignore", "pipe", "pipe"],
    });
    this.activeChild = child;

    child.stdout.on("data", (d) => this.appendLog(next, d));
    child.stderr.on("data", (d) => this.appendLog(next, d));

    child.on("error", (err) => {
      next.status = "failed";
      next.error = String(err.message);
      next.finishedAt = new Date().toISOString();
      next.durationSec = Number(((Date.now() - Date.parse(next.startedAt)) / 1000).toFixed(1));
      this.activeChild = null;
      this.activeJobId = null;
      this.persist();
      this.pump();
    });

    child.on("close", (code) => {
      next.exitCode = code;
      if (next.status !== "cancelled") {
        next.status = code === 0 ? "succeeded" : "failed";
        if (code !== 0) next.error = `Exited with code ${code}`;
      }
      next.finishedAt = new Date().toISOString();
      next.durationSec = Number(((Date.now() - Date.parse(next.startedAt)) / 1000).toFixed(1));
      this.activeChild = null;
      this.activeJobId = null;
      this.persist();
      this.pump();
    });
  }

  cancel(id) {
    const job = this.getJob(id);
    if (!job) return { error: "Không tìm thấy job", status: 404 };
    if (job.status === JOB_STATUS.QUEUED) {
      job.status = JOB_STATUS.CANCELLED;
      job.finishedAt = new Date().toISOString();
      job.logs.push("Đã hủy khi đang chờ trong hàng đợi.");
      this.persist();
      return { data: job };
    }
    if (job.status === JOB_STATUS.RUNNING && this.activeJobId === id) {
      job.status = JOB_STATUS.CANCELLED;
      job.logs.push("Đang dừng tiến trình...");
      killProcessTree(this.activeChild);
      this.persist();
      return { data: job };
    }
    return { data: job };
  }
}

export const getJobActions = () => Object.entries(ACTION_DEFS).map(([id, def]) => ({ id, ...def }));

let singleton = null;
export const getJobRunner = () => {
  if (!singleton) singleton = new PortalJobRunner();
  return singleton;
};
