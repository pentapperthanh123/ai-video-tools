import { useCallback, useEffect, useRef, useState } from "react";
import { api } from "../api/client";
import type { VoiceLibraryData, VoiceServerStatus } from "../types/studio";

const BUSY_POLL_MS = 1500;
const IDLE_POLL_MS = 15000;
const START_TIMEOUT_MS = 90_000;

/** Trạng thái máy chủ giọng đọc + danh sách giọng (máy chủ tắt thì vẫn có danh sách lưu gần nhất). */
export function useVoiceLibrary() {
  const [status, setStatus] = useState<VoiceServerStatus | null>(null);
  const [library, setLibrary] = useState<VoiceLibraryData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const alive = useRef(true);
  const lastState = useRef<string | null>(null);

  const reload = useCallback(async () => {
    try {
      const lib = await api.getVoices();
      if (alive.current) setLibrary(lib);
    } catch (err) {
      if (alive.current) setError(err instanceof Error ? err.message : String(err));
    }
  }, []);

  const refreshStatus = useCallback(async () => {
    try {
      const next = await api.getVoiceStatus();
      if (!alive.current) return next;
      setStatus(next);
      if (lastState.current !== next.state) {
        lastState.current = next.state;
        await reload();
      }
      return next;
    } catch (err) {
      if (alive.current) setError(err instanceof Error ? err.message : String(err));
      return null;
    }
  }, [reload]);

  const busy = status?.state === "starting" || status?.state === "loading";
  useEffect(() => {
    alive.current = true;
    refreshStatus();
    const timer = window.setInterval(refreshStatus, busy ? BUSY_POLL_MS : IDLE_POLL_MS);
    return () => {
      alive.current = false;
      window.clearInterval(timer);
    };
  }, [refreshStatus, busy]);

  const start = useCallback(async () => {
    setError(null);
    try {
      setStatus(await api.startVoiceServer());
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    }
  }, []);

  const stop = useCallback(async () => {
    setError(null);
    try {
      await api.stopVoiceServer();
      window.setTimeout(refreshStatus, 900);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    }
  }, [refreshStatus]);

  /** Bật máy chủ nếu đang tắt rồi chờ nạp xong mô hình, để nút nghe bấm được bất cứ lúc nào. */
  const ensureReady = useCallback(async () => {
    let now = await api.getVoiceStatus();
    if (now.state === "ready") return;
    setError(null);
    if (!now.online) now = await api.startVoiceServer();
    const deadline = Date.now() + START_TIMEOUT_MS;
    while (now.state !== "ready") {
      if (alive.current) setStatus(now);
      if (now.error || now.state === "error" || now.state === "conflict") throw new Error(now.error ?? "Máy chủ giọng đọc gặp lỗi.");
      if (Date.now() > deadline) throw new Error("Máy chủ giọng đọc khởi động quá lâu. Xem apps/voice/data/server.log");
      await new Promise((resolve) => window.setTimeout(resolve, BUSY_POLL_MS));
      now = await api.getVoiceStatus();
    }
    await refreshStatus();
  }, [refreshStatus]);

  return { status, library, voices: library?.voices ?? [], ready: status?.state === "ready", error, start, stop, reload, ensureReady };
}

export type VoiceLibraryState = ReturnType<typeof useVoiceLibrary>;
