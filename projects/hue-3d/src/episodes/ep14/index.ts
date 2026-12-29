// BẢN KHUNG: chưa thu giọng, cảnh là khối thô. Cách đưa vào sản xuất: projects/hue-3d/docs/ban-khung.md
import { makeDraft } from "../draft";
import { CHAPTERS } from "./beats";
import { SETS } from "./set";
import { COVER_SHOT, SHOTS } from "./shots";
import { LINES } from "./texts";
import { TIMING } from "./timing";

export const EP14_3D = makeDraft({
  ep: "ep14",
  name: "EP14-Cau-Noi-Bao-Dai",
  title: "Câu nổi tiếng nhất lễ thoái vị, vua Bảo Đại không hề đọc?",
  timing: TIMING,
  chapters: CHAPTERS,
  sets: SETS,
  shots: SHOTS,
  lines: LINES,
  cover: { shot: COVER_SHOT.id, big: "CÂU NÓI Ở NGỌ MÔN", sub: "KHÔNG HỀ ĐỌC?" },
});
