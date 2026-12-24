import React from "react";
import type { ClipPlayer } from "../hooks/useClipPlayer";
import type { EpisodeVoLine } from "../types/studio";
import { applyDelivery, clearDelivery, deliverySummary, hasOwnDelivery, VOICE_ENERGY, VOICE_STYLES } from "../utils/voiceDelivery";
import { PlayButton } from "./PlayButton";

type Props = {
  line: EpisodeVoLine;
  index: number;
  engine: string;
  /** Cảnh chỉ có một câu thì lời đã nằm ở ô phía trên, không lặp lại. */
  showText: boolean;
  onChange: (next: EpisodeVoLine) => void;
  preview?: { player: ClipPlayer; clipKey: string; rate: number; disabled: boolean; load: () => Promise<Blob> };
};

export const VoiceLineRow: React.FC<Props> = ({ line, index, engine, showText, onChange, preview }) => {
  const own = hasOwnDelivery(line, engine);
  const d = line.delivery ?? null;
  const custom = own && !d; // thông số đặt tay trong vo.json, không theo kiểu nào
  return (
    <div className="voice-line">
      {preview ? <PlayButton player={preview.player} clipKey={preview.clipKey} label={`Nghe thử câu ${index}`} rate={preview.rate} disabled={preview.disabled} load={preview.load} /> : null}
      <div className="voice-line-body">
        {showText ? <div className="voice-line-text">{line.text}</div> : null}
        <div className="voice-line-params">
          {deliverySummary(line, engine)}
          {d?.why ? <span className="voice-line-why"> — {d.why}</span> : null}
        </div>
      </div>
      <select
        className="select voice-line-style"
        aria-label={`Kiểu đọc câu ${index}`}
        value={own && d ? d.style : custom ? "custom" : ""}
        onChange={(e) => onChange(e.target.value ? applyDelivery(line, { style: e.target.value, energy: d?.energy ?? 2 }, engine) : clearDelivery(line, engine))}
      >
        <option value="">Theo chung</option>
        {custom ? (
          <option value="custom" disabled>
            Đặt tay
          </option>
        ) : null}
        {VOICE_STYLES.map((s) => (
          <option key={s.id} value={s.id} title={s.hint}>
            {s.label}
          </option>
        ))}
      </select>
      <select
        className="select voice-line-energy"
        aria-label={`Độ mạnh câu ${index}`}
        value={d?.energy ?? 2}
        disabled={!own || !d}
        onChange={(e) => d && onChange(applyDelivery(line, { ...d, energy: Number(e.target.value) }, engine))}
      >
        {VOICE_ENERGY.map((x) => (
          <option key={x.value} value={x.value}>
            {x.label}
          </option>
        ))}
      </select>
    </div>
  );
};
