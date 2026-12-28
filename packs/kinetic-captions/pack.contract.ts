import type { PackManifest } from "@core/engine/PackRegistry";

/** kinetic-captions: reusable animated subtitle styles, intro/outro title cards, and keyword cues. Depends on core only. */
export const KINETIC_CAPTIONS: PackManifest = {
  id: "kinetic-captions",
  version: "1.0.0",
  status: "active",
  description: "Phụ đề động & tiêu đề: pill, karaoke, box-word, outline, title card và từ khóa nhấn mạnh.",
  components: [
    { name: "CaptionShowcase", layer: "ui_pill", description: "4 kiểu phụ đề chạy từng chữ theo frame" },
    { name: "TitleCard", layer: "ui_card", description: "Thẻ tiêu đề intro/outro có gạch nhấn wipe" },
    { name: "HighlightCue", layer: "ui_pill", description: "Từ khóa nhấn mạnh spring-pop theo VO" },
  ],
};
