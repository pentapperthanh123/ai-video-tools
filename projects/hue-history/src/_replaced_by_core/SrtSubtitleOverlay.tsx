import { parseSrt, type Caption } from "@remotion/captions";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { staticFile, useCurrentFrame, useDelayRender, useVideoConfig } from "remotion";
import { C, FONT_BODY } from "./tokens";

/** Burned-in SRT captions, placed in the TikTok caption zone (bottom), series palette. */
export const SrtSubtitleOverlay: React.FC<{ readonly srtPath: string; readonly visible?: boolean }> = ({ srtPath, visible = true }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const [captions, setCaptions] = useState<Caption[] | null>(null);
  const { delayRender, continueRender, cancelRender } = useDelayRender();
  const [handle] = useState(() => delayRender("Loading SRT captions"));

  const loadSrt = useCallback(async () => {
    try {
      const response = await fetch(staticFile(srtPath));
      const { captions: parsed } = parseSrt({ input: await response.text() });
      setCaptions(parsed);
      continueRender(handle);
    } catch (err) {
      cancelRender(err);
    }
  }, [cancelRender, continueRender, handle, srtPath]);

  useEffect(() => {
    loadSrt();
  }, [loadSrt]);

  const ms = (frame / fps) * 1000;
  const active = useMemo(() => captions?.find((c) => ms >= c.startMs && ms < c.endMs) ?? null, [captions, ms]);
  if (!visible || !active) {
    return null;
  }
  return (
    <div style={{ position: "absolute", left: 72, right: 150, bottom: 96, display: "flex", justifyContent: "center", pointerEvents: "none" }}>
      <div
        style={{
          backgroundColor: C.indigo,
          border: `4px solid ${C.ink}`,
          boxShadow: `6px 6px 0 ${C.gold}`,
          borderRadius: 14,
          padding: "12px 22px",
          color: C.paper,
          fontFamily: FONT_BODY,
          fontSize: 34,
          fontWeight: 700,
          lineHeight: 1.3,
          textAlign: "center",
          whiteSpace: "pre-line",
        }}
      >
        {active.text.trim()}
      </div>
    </div>
  );
};
