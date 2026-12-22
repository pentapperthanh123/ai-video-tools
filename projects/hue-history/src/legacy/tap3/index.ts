import type { StillDef } from "../../episodes/registry";
import { Ep03Cover } from "./Cover";
import { Ep03S00Hook } from "./scenes/S00Hook";
import { Ep03S01CauMoi } from "./scenes/S01CauMoi";
import { Ep03S02TuanNguyenHoang } from "./scenes/S02TuanNguyenHoang";
import { Ep03S03DaVienBachHo } from "./scenes/S03DaVienBachHo";
import { Ep03S04TrungTamHaLuu } from "./scenes/S04TrungTamHaLuu";
import { Ep03S05ThuanAnConHen } from "./scenes/S05ThuanAnConHen";
import { Ep03S06ChotTap4 } from "./scenes/S06ChotTap4";

export const EP03_STILLS: readonly StillDef[] = [
  { id: "ep03-cover", label: "Ảnh bìa", component: Ep03Cover },
  { id: "ep03-s00-hook", label: "Mở đầu (Hook)", component: Ep03S00Hook },
  { id: "ep03-s01-cau-moi", label: "Hồi 1: Vì sao “Cầu Mới”", component: Ep03S01CauMoi },
  { id: "ep03-s02-tuan-nguyen-hoang", label: "Hồi 2: Cầu Tuần & Nguyễn Hoàng", component: Ep03S02TuanNguyenHoang },
  { id: "ep03-s03-da-vien-bach-ho", label: "Hồi 3: Bạch Hổ & Dã Viên", component: Ep03S03DaVienBachHo },
  { id: "ep03-s04-trung-tam-ha-luu", label: "Hồi 4: Chợ Dinh & Thảo Long", component: Ep03S04TrungTamHaLuu },
  { id: "ep03-s05-thuan-an-con-hen", label: "Hồi 5: Thuận An & Cồn Hến", component: Ep03S05ThuanAnConHen },
  { id: "ep03-s06-chot-tap4", label: "Chốt & mồi Tập 4", component: Ep03S06ChotTap4 },
];
