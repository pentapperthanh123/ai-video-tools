import { useCallback } from "react";
import { api, type EnqueueJobPayload } from "../api/client";
import type { JobRecord } from "../types/studio";

export function useJobActions(onChanged: () => Promise<void> | void, showToast: (msg: string) => void) {
  const enqueueJob = useCallback(
    async (payload: EnqueueJobPayload): Promise<JobRecord | null> => {
      try {
        const { job } = await api.enqueueJob(payload);
        showToast(`Đã đưa vào hàng đợi: ${job.label}`);
        await onChanged();
        return job;
      } catch (err) {
        showToast(err instanceof Error ? err.message : String(err));
        return null;
      }
    },
    [onChanged, showToast],
  );

  const cancelJob = useCallback(
    async (id: string) => {
      try {
        await api.cancelJob(id);
        showToast("Đã gửi yêu cầu hủy job");
        await onChanged();
      } catch (err) {
        showToast(err instanceof Error ? err.message : String(err));
      }
    },
    [onChanged, showToast],
  );

  const rerunJob = useCallback(
    (job: JobRecord) =>
      enqueueJob({
        action: job.action,
        project: job.project ?? undefined,
        ep: job.ep ?? undefined,
        profile: job.profile ?? undefined,
        concurrency: job.concurrency ?? undefined,
      }),
    [enqueueJob],
  );

  return { enqueueJob, cancelJob, rerunJob };
}
