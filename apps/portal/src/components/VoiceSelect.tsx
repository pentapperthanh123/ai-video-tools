import React, { useId, useRef, useState } from "react";
import { Check, ChevronDown, Search } from "lucide-react";
import { ONLINE_VOICE_OPTIONS, TTS_ENGINE, TTS_ENGINE_OPTIONS, VOICE_REGION_LABEL } from "../constants/studio";
import type { ClipPlayer } from "../hooks/useClipPlayer";
import type { VoiceInfo } from "../types/studio";
import { foldText } from "../utils/foldText";
import { voiceSample } from "../utils/voiceSamples";
import { PlayButton } from "./PlayButton";

type VoiceSelectProps = {
  value: string;
  voices: VoiceInfo[];
  player: ClipPlayer;
  onChange: (voice: string) => void;
  /** Chỉ hiện giọng của engine này. */
  engine?: string;
};

type Item = { id: string; name: string; meta: string };
type Group = { key: string; label: string; items: Item[] };

const REGIONS = ["trung", "bac", "nam", ""] as const;
const PANEL_MAX_H = 420;
const PANEL_MIN_H = 220;
const PANEL_MIN_W = 320;
const GAP = 4;

const toItem = (v: VoiceInfo): Item => ({ id: v.id, name: v.name, meta: [v.gender === "nam" ? "nam" : v.gender === "nu" ? "nữ" : "", v.style].filter(Boolean).join(" · ") });

const buildGroups = (voices: VoiceInfo[], engine?: string): Group[] => {
  const vieneu = !engine || engine === TTS_ENGINE.VIENEU ? voices : [];
  return [
    { key: "clone", label: "Giọng clone của bạn", items: vieneu.filter((v) => v.kind === "clone").map(toItem) },
    ...REGIONS.map((r) => ({
      key: `vieneu-${r}`,
      label: r ? `VieNeu · miền ${VOICE_REGION_LABEL[r]}` : "VieNeu",
      items: vieneu.filter((v) => v.kind === "preset" && v.region === r).map(toItem),
    })),
    ...TTS_ENGINE_OPTIONS.filter((e) => e.value !== TTS_ENGINE.VIENEU && (!engine || e.value === engine)).map((e) => ({
      key: e.value,
      label: e.label,
      items: ONLINE_VOICE_OPTIONS.filter((v) => v.engine === e.value).map((v) => ({ id: v.value, name: v.label, meta: "" })),
    })),
  ].filter((g) => g.items.length > 0);
};

/** Ô chọn giọng: mỗi dòng có nút nghe mẫu, nghe bao nhiêu giọng cũng được rồi mới bấm tên để chọn. */
export const VoiceSelect: React.FC<VoiceSelectProps> = ({ value, voices, player, onChange, engine }) => {
  const panelId = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");

  const groups = buildGroups(voices, engine);
  const current = groups.flatMap((g) => g.items).find((i) => i.id === value);
  const q = foldText(query.trim());
  const shown = q ? groups.map((g) => ({ ...g, items: g.items.filter((i) => foldText(`${i.name} ${i.meta} ${g.label}`).includes(q)) })).filter((g) => g.items.length > 0) : groups;

  const play = (item: Item, where: string) => {
    const load = voiceSample(item.id, voices);
    return (
      <PlayButton
        player={player}
        clipKey={`sample:${item.id}`}
        label={load ? `Nghe mẫu giọng ${item.name}` : `Giọng ${item.name} chưa có mẫu nghe`}
        disabled={!load}
        load={load ?? (() => Promise.reject(new Error("Giọng này chưa có mẫu nghe")))}
        key={where}
      />
    );
  };

  /** Khung nổi ở lớp trên cùng của trình duyệt nên không bị thẻ cha cắt; phải tự đặt chỗ theo ô bấm. */
  const place = () => {
    const el = panel.current;
    const box = trigger.current?.getBoundingClientRect();
    if (!el || !box) return;
    const below = window.innerHeight - box.bottom - GAP * 2;
    const above = box.top - GAP * 2;
    const up = below < PANEL_MIN_H && above > below;
    const width = Math.min(Math.max(box.width, PANEL_MIN_W), window.innerWidth - GAP * 2);
    el.style.width = `${width}px`;
    el.style.left = `${Math.max(GAP, Math.min(box.left, window.innerWidth - width - GAP))}px`;
    el.style.maxHeight = `${Math.min(PANEL_MAX_H, up ? above : below)}px`;
    el.style.top = up ? "auto" : `${box.bottom + GAP}px`;
    el.style.bottom = up ? `${window.innerHeight - box.top + GAP}px` : "auto";
  };

  const onToggle = (isOpen: boolean) => {
    setOpen(isOpen);
    if (!isOpen) {
      player.stop();
      setQuery("");
      return;
    }
    panel.current?.querySelector('[aria-current="true"]')?.scrollIntoView({ block: "center" });
    panel.current?.querySelector("input")?.focus({ preventScroll: true });
  };

  const close = () => {
    panel.current?.hidePopover();
    trigger.current?.focus({ preventScroll: true });
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      e.preventDefault();
      e.stopPropagation(); // hộp thoại chứa ô này không đóng theo
      close();
      return;
    }
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    e.preventDefault();
    const rows = [...(panel.current?.querySelectorAll<HTMLButtonElement>(".voice-option-pick") ?? [])];
    const row = (document.activeElement as HTMLElement | null)?.closest(".voice-option");
    const at = rows.findIndex((r) => r.closest(".voice-option") === row);
    const next = rows[e.key === "ArrowDown" ? at + 1 : at - 1];
    if (next) next.focus();
    else if (e.key === "ArrowUp") panel.current?.querySelector("input")?.focus();
  };

  return (
    <div className="row voice-select">
      <button ref={trigger} type="button" className="select voice-select-trigger" popoverTarget={panelId} aria-haspopup="dialog" aria-expanded={open}>
        <span className="voice-select-value">
          {current ? [current.name, current.meta].filter(Boolean).join(" · ") : value ? `${value} (không có trong thư viện)` : "Chọn giọng…"}
        </span>
        <ChevronDown size={14} />
      </button>
      {current ? play(current, "current") : null}

      <div
        ref={panel}
        id={panelId}
        popover="auto"
        role="dialog"
        aria-label="Chọn giọng đọc"
        className="voice-select-panel"
        onBeforeToggle={(e) => e.newState === "open" && place()}
        onToggle={(e) => onToggle(e.newState === "open")}
        onKeyDown={onKeyDown}
      >
        <div className="voice-select-search">
          <Search size={13} />
          <input className="input" value={query} placeholder="Tìm tên, vùng, phong cách" aria-label="Tìm giọng" onChange={(e) => setQuery(e.target.value)} />
        </div>
        <div className="voice-select-list">
          {shown.map((g) => (
            <div key={g.key} role="group" aria-label={g.label}>
              <div className="voice-select-group">{g.label}</div>
              {g.items.map((i) => (
                <div key={i.id} className={`voice-option ${i.id === value ? "is-current" : ""}`}>
                  {play(i, "row")}
                  <button
                    type="button"
                    className="voice-option-pick"
                    aria-current={i.id === value}
                    onClick={() => {
                      onChange(i.id);
                      close();
                    }}
                  >
                    <span className="voice-option-name">{i.name}</span>
                    <span className="voice-option-meta">{i.meta}</span>
                    {i.id === value ? <Check size={14} /> : null}
                  </button>
                </div>
              ))}
            </div>
          ))}
          {shown.length === 0 ? <div className="voice-select-empty">{q ? "Không có giọng nào khớp." : "Chưa có danh sách giọng. Bật máy chủ một lần để tải."}</div> : null}
        </div>
      </div>
    </div>
  );
};
