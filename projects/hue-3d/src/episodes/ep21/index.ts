// BẢN KHUNG: chưa thu giọng, cảnh là khối thô. Cách đưa vào sản xuất: projects/hue-3d/docs/ban-khung.md
import { makeDraft } from "../draft";
import { CHAPTERS } from "./beats";
import { SETS } from "./set";
import { COVER_SHOT, SHOTS } from "./shots";
import { LINES } from "./texts";
import { TIMING } from "./timing";

export const EP21_3D = makeDraft({
  ep: "ep21",
  name: "EP21-Thai-Giam-Tu-Hieu",
  title: "Khu mộ thái giám ở Huế, có 2 ngôi không người nằm",
  timing: TIMING,
  chapters: CHAPTERS,
  sets: SETS,
  shots: SHOTS,
  lines: LINES,
  cover: { shot: COVER_SHOT.id, big: "2 NGÔI TRỐNG", sub: "KHU MỘ THÁI GIÁM" },
});
