import type { RenderTargetEntry } from "./registry";

/**
 * Render targets. Only local_cpu is implemented (scripts/studio.py render --job → video/scripts/render-job.mjs,
 * one bundle, props passed as a FILE path). lan_worker / cloud are contract stubs: registering them documents
 * the seam; calling submit() fails loudly.
 */
export const LOCAL_CPU_TARGET: RenderTargetEntry = {
  id: "local_cpu",
  status: "implemented",
  description: "python scripts/studio.py pipeline --job <job.json> (Remotion renderer, CPU, --props=<file>)",
  capabilities: ["render:local_cpu"],
};

const stub = (id: string, description: string): RenderTargetEntry => ({
  id,
  status: "stub",
  description,
  submit: async () => {
    throw new Error(`render target "${id}" chưa được triển khai (stub). Xem core/EXTENDING.md.`);
  },
});

export const LAN_WORKER_TARGET = stub("lan_worker", "Gửi render_job.json + render.lock.json tới máy khác trong LAN (chưa triển khai).");
export const CLOUD_TARGET = stub("cloud", "Remotion Lambda/Cloud Run hoặc dịch vụ tương đương (chưa triển khai, cần license phù hợp).");
