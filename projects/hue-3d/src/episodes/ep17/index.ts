// BẢN KHUNG: chưa thu giọng, cảnh là khối thô. Cách đưa vào sản xuất: projects/hue-3d/docs/ban-khung.md
import { makeDraft } from "../draft";
import { CHAPTERS } from "./beats";
import { SETS } from "./set";
import { COVER_SHOT, SHOTS } from "./shots";
import { LINES } from "./texts";
import { TIMING } from "./timing";

export const EP17_3D = makeDraft({
  ep: "ep17",
  name: "EP17-Ho-Quyen",
  title: "Đấu trường voi và hổ ở Huế: trận nào cũng biết trước kết quả",
  timing: TIMING,
  chapters: CHAPTERS,
  sets: SETS,
  shots: SHOTS,
  lines: LINES,
  cover: { shot: COVER_SHOT.id, big: "VOI ĐẤU HỔ", sub: "BIẾT TRƯỚC KẾT QUẢ" },
});
