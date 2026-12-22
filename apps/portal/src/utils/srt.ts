export type SrtCue = {
  index: number;
  startSec: number;
  endSec: number;
  text: string;
};

const parseSrtTime = (raw: string): number => {
  const m = /(\d{2}):(\d{2}):(\d{2})[,.](\d{3})/.exec(raw.trim());
  if (!m) return 0;
  return Number(m[1]) * 3600 + Number(m[2]) * 60 + Number(m[3]) + Number(m[4]) / 1000;
};

export const parseSrtCues = (srtContent: string): SrtCue[] => {
  if (!srtContent || !srtContent.trim()) return [];
  const blocks = srtContent.replaceAll("\r\n", "\n").trim().split(/\n{2,}/);
  const cues: SrtCue[] = [];
  for (const block of blocks) {
    const lines = block.split("\n").map((l) => l.trim()).filter(Boolean);
    if (lines.length < 2) continue;
    const timeIdx = lines[0].includes("-->") ? 0 : 1;
    const timeLine = lines[timeIdx];
    if (!timeLine || !timeLine.includes("-->")) continue;
    const [startRaw, endRaw] = timeLine.split("-->");
    const text = lines.slice(timeIdx + 1).join(" ").trim();
    if (!text) continue;
    cues.push({
      index: cues.length + 1,
      startSec: parseSrtTime(startRaw),
      endSec: parseSrtTime(endRaw),
      text,
    });
  }
  return cues;
};

export const formatClock = (sec: number): string => {
  const s = Math.max(0, Math.floor(sec));
  const mins = Math.floor(s / 60);
  const rem = s % 60;
  return `${String(mins).padStart(2, "0")}:${String(rem).padStart(2, "0")}`;
};
