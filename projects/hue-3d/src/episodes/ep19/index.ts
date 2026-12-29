// BẢN KHUNG: chưa thu giọng, cảnh là khối thô. Cách đưa vào sản xuất: projects/hue-3d/docs/ban-khung.md
import { makeDraft } from "../draft";
import { CHAPTERS } from "./beats";
import { SETS } from "./set";
import { COVER_SHOT, SHOTS } from "./shots";
import { LINES } from "./texts";
import { TIMING } from "./timing";

export const EP19_3D = makeDraft({
  ep: "ep19",
  name: "EP19-Lang-Khai-Dinh",
  title: "Lăng Khải Định: phung phí hay kiệt tác?",
  timing: TIMING,
  chapters: CHAPTERS,
  sets: SETS,
  shots: SHOTS,
  lines: LINES,
  cover: { shot: COVER_SHOT.id, big: "PHUNG PHÍ", sub: "HAY KIỆT TÁC?" },
});
