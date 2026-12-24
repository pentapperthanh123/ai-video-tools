import { useEffect, useRef, useState } from "react";
import { api } from "../api/client";
import { JOB_STATUS } from "../constants/studio";
import type { JobRecord } from "../types/studio";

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
