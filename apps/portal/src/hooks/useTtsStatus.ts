import { useCallback, useEffect, useRef, useState } from "react";
import { api } from "../api/client";
import { JOB_STATUS, VIET_TTS_DEFAULT_URL } from "../constants/studio";
import type { JobRecord, VietTtsStatusInfo } from "../types/studio";

export function useTtsStatus(initialUrl = VIET_TTS_DEFAULT_URL) {
  const [status, setStatus] = useState<VietTtsStatusInfo | null>(null);
  const [checking, setChecking] = useState(false);

  const checkHealth = useCallback(
    async (url?: string) => {
      setChecking(true);
      try {
        const res = await api.getTtsStatus(url || initialUrl);
        setStatus(res);
        return res;
      } catch (err) {
        const fallback: VietTtsStatusInfo = {
          online: false,
          url: url || initialUrl,
          models: [],
          error: err instanceof Error ? err.message : String(err),
        };
        setStatus(fallback);
        return fallback;
      } finally {
        setChecking(false);
      }
    },
    [initialUrl],
  );

  useEffect(() => {
    checkHealth(initialUrl);
  }, [checkHealth, initialUrl]);

  return { status, checking, checkHealth };
}

export function useTrackedJob(jobId: string | null, onSucceeded?: () => void) {
  const [job, setJob] = useState<JobRecord | null>(null);
  const onSucceededRef = useRef(onSucceeded);
  onSucceededRef.current = onSucceeded;

  useEffect(() => {
    if (!jobId) {
      setJob(null);
      return;
    }
    let cancelled = false;
    let timer = 0;

    const poll = async () => {
      try {
        const res = await api.getJob(jobId);
        if (cancelled) return;
        setJob(res.job);
        if (res.job.status === JOB_STATUS.SUCCEEDED) {
          onSucceededRef.current?.();
          return;
        }
        if (res.job.status === JOB_STATUS.FAILED || res.job.status === JOB_STATUS.CANCELLED) {
          return;
        }
      } catch {
        // ignore transient poll errors
      }
      if (!cancelled) {
        timer = window.setTimeout(poll, 1600);
      }
    };

    poll();
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [jobId]);

  return job;
}
