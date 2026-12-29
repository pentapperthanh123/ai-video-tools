// BẢN KHUNG: chưa thu giọng, cảnh là khối thô. Cách đưa vào sản xuất: projects/hue-3d/docs/ban-khung.md
import { makeDraft } from "../draft";
import { CHAPTERS } from "./beats";
import { SETS } from "./set";
import { COVER_SHOT, SHOTS } from "./shots";
import { LINES } from "./texts";
import { TIMING } from "./timing";

export const EP23_3D = makeDraft({
  ep: "ep23",
  name: "EP23-Con-Rong-Ho-Thuy-Tien",
  title: "Con rồng ở Huế nổi tiếng thế giới nhờ bị bỏ hoang",
  timing: TIMING,
  chapters: CHAPTERS,
  sets: SETS,
  shots: SHOTS,
  lines: LINES,
  cover: { shot: COVER_SHOT.id, big: "SUÝT BỊ ĐẬP", sub: "CON RỒNG BỎ HOANG" },
});
