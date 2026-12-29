// BẢN KHUNG: chưa thu giọng, cảnh là khối thô. Cách đưa vào sản xuất: projects/hue-3d/docs/ban-khung.md
import { makeDraft } from "../draft";
import { CHAPTERS } from "./beats";
import { SETS } from "./set";
import { COVER_SHOT, SHOTS } from "./shots";
import { LINES } from "./texts";
import { TIMING } from "./timing";

export const EP20_3D = makeDraft({
  ep: "ep20",
  name: "EP20-Cuu-Vi-Than-Cong",
  title: "9 khẩu súng được phong tướng, mà chưa từng ra trận",
  timing: TIMING,
  chapters: CHAPTERS,
  sets: SETS,
  shots: SHOTS,
  lines: LINES,
  cover: { shot: COVER_SHOT.id, big: "TƯỚNG 0 TRẬN", sub: "9 KHẨU THẦN CÔNG" },
});
