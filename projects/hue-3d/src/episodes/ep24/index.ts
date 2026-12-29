// BẢN KHUNG: chưa thu giọng, cảnh là khối thô. Cách đưa vào sản xuất: projects/hue-3d/docs/ban-khung.md
import { makeDraft } from "../draft";
import { CHAPTERS } from "./beats";
import { SETS } from "./set";
import { COVER_SHOT, SHOTS } from "./shots";
import { LINES } from "./texts";
import { TIMING } from "./timing";

export const EP24_3D = makeDraft({
  ep: "ep24",
  name: "EP24-Gio-Chung-23-Thang-5",
  title: "Ngày người Huế cúng giỗ những người mình không quen",
  timing: TIMING,
  chapters: CHAPTERS,
  sets: SETS,
  shots: SHOTS,
  lines: LINES,
  cover: { shot: COVER_SHOT.id, big: "GIỖ NGƯỜI LẠ", sub: "23 THÁNG 5 ÂM LỊCH" },
});
