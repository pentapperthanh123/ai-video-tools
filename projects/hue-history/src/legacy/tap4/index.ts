import type { StillDef } from "../../episodes/registry";
import { Ep04Cover } from "./Cover";
import { Ep04S00Hook } from "./scenes/S00Hook";
import { Ep04S01LopTenGoi } from "./scenes/S01LopTenGoi";
import { Ep04S02ThapPhuocDuyen } from "./scenes/S02ThapPhuocDuyen";
import { Ep04S03BaoVat } from "./scenes/S03BaoVat";
import { Ep04S04TheKyXX } from "./scenes/S04TheKyXX";
import { Ep04S05LoiNguyen108 } from "./scenes/S05LoiNguyen108";
import { Ep04S06ChotTap5 } from "./scenes/S06ChotTap5";

export const EP04_STILLS: readonly StillDef[] = [
  { id: "ep04-cover", label: "Ảnh bìa", component: Ep04Cover },
  { id: "ep04-s00-hook", label: "Mở đầu (Hook)", component: Ep04S00Hook },
  { id: "ep04-s01-lop-ten-goi", label: "Hồi 1: Tên gọi & mốc 1601", component: Ep04S01LopTenGoi },
  { id: "ep04-s02-thap-phuoc-duyen", label: "Hồi 2: Tháp Phước Duyên & đình 1904", component: Ep04S02ThapPhuocDuyen },
  { id: "ep04-s03-bao-vat", label: "Hồi 3: 2 Bảo vật Quốc gia", component: Ep04S03BaoVat },
  { id: "ep04-s04-the-ky-xx", label: "Hồi 4: Dấu tích thế kỷ XX", component: Ep04S04TheKyXX },
  { id: "ep04-s05-loi-nguyen-108", label: "Hồi 5: Lời nguyền & 108 tiếng chuông", component: Ep04S05LoiNguyen108 },
  { id: "ep04-s06-chot-tap5", label: "Chốt & mồi Tập 5", component: Ep04S06ChotTap5 },
];
