// BẢN KHUNG: chưa thu giọng, cảnh là khối thô. Cách đưa vào sản xuất: projects/hue-3d/docs/ban-khung.md
import { makeDraft } from "../draft";
import { CHAPTERS } from "./beats";
import { SETS } from "./set";
import { COVER_SHOT, SHOTS } from "./shots";
import { LINES } from "./texts";
import { TIMING } from "./timing";

export const EP16_3D = makeDraft({
  ep: "ep16",
  name: "EP16-Mo-Vua-Tu-Duc",
  title: "Mộ vua Tự Đức là mộ giả? Lời đồn 200 người từ đâu ra",
  timing: TIMING,
  chapters: CHAPTERS,
  sets: SETS,
  shots: SHOTS,
  lines: LINES,
  cover: { shot: COVER_SHOT.id, big: "MỘ GIẢ?", sub: "LỜI ĐỒN 200 NGƯỜI" },
});
