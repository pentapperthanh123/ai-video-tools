import { useEffect, useState } from "react";
import { POLL_INTERVALS } from "../constants/api";

export function useDebouncedValue<T>(value: T, delayMs: number = POLL_INTERVALS.SEARCH_DEBOUNCE_MS): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = window.setTimeout(() => setDebounced(value), delayMs);
    return () => window.clearTimeout(t);
  }, [value, delayMs]);
  return debounced;
}
