import { useEffect, useState } from "react";
import { api } from "../api/client";
import { POLL_INTERVALS } from "../constants/api";
import type { JobRecord } from "../types/studio";

export function useJobDetail(selectedId: string | null) {
  const [job, setJob] = useState<JobRecord | null>(null);

  useEffect(() => {
    if (!selectedId) {
      setJob(null);
      return;
    }
    let cancelled = false;
    const fetchDetail = async () => {
      try {
        const res = await api.getJob(selectedId);
        if (!cancelled) setJob(res.job);
      } catch {
        // ignore transient error
      }
    };
    fetchDetail();
    const timer = window.setInterval(fetchDetail, POLL_INTERVALS.JOB_DETAIL_MS);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, [selectedId]);

  return job;
}
