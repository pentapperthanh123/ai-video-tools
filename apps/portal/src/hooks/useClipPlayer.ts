import { useCallback, useEffect, useRef, useState } from "react";

/** Phát một đoạn tại một thời điểm. `key` phân biệt nút nào đang tải hoặc đang phát. */
export function useClipPlayer(onError: (msg: string) => void) {
  const audio = useRef<HTMLAudioElement | null>(null);
  const url = useRef<string | null>(null);
  const turn = useRef(0);
  const onErrorRef = useRef(onError);
  onErrorRef.current = onError;
  const [loadingKey, setLoadingKey] = useState<string | null>(null);
  const [playingKey, setPlayingKey] = useState<string | null>(null);

  const stop = useCallback(() => {
    turn.current += 1;
    audio.current?.pause();
    audio.current = null;
    if (url.current) URL.revokeObjectURL(url.current);
    url.current = null;
    setLoadingKey(null);
    setPlayingKey(null);
  }, []);

  useEffect(() => stop, [stop]);

  const play = useCallback(
    async (key: string, load: () => Promise<Blob>, rate = 1) => {
      stop();
      const mine = turn.current;
      setLoadingKey(key);
      try {
        const blob = await load();
        if (mine !== turn.current) return;
        url.current = URL.createObjectURL(blob);
        const el = new Audio(url.current);
        el.playbackRate = rate; // trình duyệt giữ nguyên cao độ, giống atempo khi sinh thật
        audio.current = el;
        el.onended = () => mine === turn.current && stop();
        setLoadingKey(null);
        setPlayingKey(key);
        await el.play();
      } catch (err) {
        if (mine !== turn.current) return;
        stop();
        onErrorRef.current(err instanceof Error ? err.message : String(err));
      }
    },
    [stop],
  );

  const toggle = useCallback((key: string, load: () => Promise<Blob>, rate?: number) => (playingKey === key || loadingKey === key ? stop() : void play(key, load, rate)), [loadingKey, play, playingKey, stop]);

  return { play, toggle, stop, loadingKey, playingKey };
}

export type ClipPlayer = ReturnType<typeof useClipPlayer>;
