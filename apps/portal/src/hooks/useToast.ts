import { useCallback, useRef, useState } from "react";
import { POLL_INTERVALS } from "../constants/api";

export function useToast() {
  const [toast, setToast] = useState<string | null>(null);
  const timerRef = useRef<number | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      setToast(null);
      timerRef.current = null;
    }, POLL_INTERVALS.TOAST_MS);
  }, []);

  return { toast, showToast };
}
