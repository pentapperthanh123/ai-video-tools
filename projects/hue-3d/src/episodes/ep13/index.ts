// BẢN KHUNG: chưa thu giọng, cảnh là khối thô. Cách đưa vào sản xuất: projects/hue-3d/docs/ban-khung.md
import { makeDraft } from "../draft";
import { CHAPTERS } from "./beats";
import { SETS } from "./set";
import { COVER_SHOT, SHOTS } from "./shots";
import { LINES } from "./texts";
import { TIMING } from "./timing";

export const EP13_3D = makeDraft({
  ep: "ep13",
  name: "EP13-Ngai-Vua-14-Manh",
  title: "Ngai vua ở điện Thái Hòa từng vỡ 14 mảnh, vì một vị khách",
  timing: TIMING,
  chapters: CHAPTERS,
  sets: SETS,
  shots: SHOTS,
  lines: LINES,
  cover: { shot: COVER_SHOT.id, big: "14 MẢNH", sub: "NGAI VUA TỪNG GÃY" },
});
