import type { StillDef } from "../../episodes/registry";
import { Ep02Cover } from "./Cover";
import { Ep02S00Hook } from "./scenes/S00Hook";
import { Ep02S01Bao1904 } from "./scenes/S01Bao1904";
import { Ep02S02NoSap1946_1968 } from "./scenes/S02NoSap1946_1968";
import { Ep02S03DaiTu1995 } from "./scenes/S03DaiTu1995";
import { Ep02S04BonCaiLa } from "./scenes/S04BonCaiLa";
import { Ep02S05HoiSinh2026 } from "./scenes/S05HoiSinh2026";
import { Ep02S06ChotTap3 } from "./scenes/S06ChotTap3";

export const EP02_STILLS: readonly StillDef[] = [
  { id: "ep02-cover", label: "Ảnh bìa", component: Ep02Cover },
  { id: "ep02-s00-hook", label: "Mở đầu (Hook)", component: Ep02S00Hook },
  { id: "ep02-s01-bao-1904", label: "Hồi 1: Bão 1904", component: Ep02S01Bao1904 },
  { id: "ep02-s02-no-sap-1946-1968", label: "Hồi 2: Nổ sập 1946 & 1968", component: Ep02S02NoSap1946_1968 },
  { id: "ep02-s03-dai-tu-1995", label: "Hồi 3: Đại tu 1991–1995", component: Ep02S03DaiTu1995 },
  { id: "ep02-s04-bon-cai-la", label: "Hồi 4: 4 cái lạ & biển Tràng Tiền", component: Ep02S04BonCaiLa },
  { id: "ep02-s05-hoi-sinh-2026", label: "Hồi 5: Hồi sinh 2017–2026", component: Ep02S05HoiSinh2026 },
  { id: "ep02-s06-chot-tap3", label: "Chốt & Tập 3", component: Ep02S06ChotTap3 },
];
