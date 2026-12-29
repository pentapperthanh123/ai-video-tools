// BẢN KHUNG: chưa thu giọng, cảnh là khối thô. Cách đưa vào sản xuất: projects/hue-3d/docs/ban-khung.md
import { makeDraft } from "../draft";
import { CHAPTERS } from "./beats";
import { SETS } from "./set";
import { COVER_SHOT, SHOTS } from "./shots";
import { LINES } from "./texts";
import { TIMING } from "./timing";

export const EP18_3D = makeDraft({
  ep: "ep18",
  name: "EP18-Bun-Bo-Hue",
  title: "Bán bún bò Huế có phải xin phép Huế không?",
  timing: TIMING,
  chapters: CHAPTERS,
  sets: SETS,
  shots: SHOTS,
  lines: LINES,
  cover: { shot: COVER_SHOT.id, big: "BÁN BÚN BÒ HUẾ", sub: "PHẢI XIN PHÉP?" },
});
