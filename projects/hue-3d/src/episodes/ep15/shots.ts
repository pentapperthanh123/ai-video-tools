// EP15 (bản khung): một hàng cho mỗi đoạn lời. from / to: [khoảng cách m, góc quanh °, góc cao °].
import { type Row, storyboard } from "../../three/storyboard";
import { TIMING } from "./timing";
import { SPOKEN } from "./ui";

const ROWS: readonly Row[] = [
  // Ấn vàng xoay chậm, kim bản đồ bỏ qua Huế, cắm xuống Bắc Ninh
  { id: "s1", scene: "ep15-c1-s1", set: "khung15An", light: "golden", at: [0, 3.1, 0], from: [8.4, -20, 10], to: [7, 8, 9], meo: { pose: "pointing", x: 215, tall: 0.15, floor: 1.56 } },
  // Khuôn đúc mở, chữ triện hiện dưới mặt ấn
  { id: "s2", scene: "ep15-c1-s2", set: "khung15An", light: "golden", at: [0, 2.9, 0], from: [6.4, 26, 16], to: [7.6, 4, 12] },
  // Xẻng chạm hộp kẽm dưới nền nhà đổ
  { id: "s3", scene: "ep15-c2-s3", set: "khung15NenNha", light: "day", at: [0, 0.8, 0], from: [11, -22, 30], to: [8, -6, 36], meo: { pose: "surprised", x: 340 } },
  // Đường bay từ Việt Nam sang Pháp
  { id: "s4", scene: "ep15-c2-s4", set: "khungBanDo", light: "day", at: [-1.4, 1.6, 0], from: [15, 0, 38], to: [13, -14, 34], show: ["NGHIA_DO", "PHAP"] },
  // Búa đấu giá dừng giữa chừng
  { id: "s5", scene: "ep15-c3-s5", set: "khung15An", light: "night", at: [0, 3.1, 0], from: [9, 16, 8], to: [7.4, 0, 9], meo: { pose: "neutral", x: 215, tall: 0.15, floor: 1.56 } },
  // Con số chạy lên 153 tỷ, ấn hạ cánh
  { id: "s6", scene: "ep15-c3-s6", set: "khung15An", light: "golden", at: [0, 3.1, 0], from: [8, -10, 8], to: [6.6, 6, 10] },
  // Cân hai đĩa: một bên Ngọ Môn, một bên bảo tàng tư nhân
  { id: "s7", scene: "ep15-c4-s7", set: "khung15An", light: "day", at: [0, 4, -1.5], from: [13, -8, 8], to: [11.4, 6, 8], show: ["balance"], meo: { pose: "shrug_question", x: 250, tall: 0.13, floor: 1.56 } },
  // Tờ thỏa thuận, mũi tên một chiều về Nhà nước
  { id: "s8", scene: "ep15-c4-s8", set: "khung15An", light: "golden", at: [0, 3.1, 0], from: [8, 14, 9], to: [7.2, -6, 9], meo: { pose: "pointing", x: 215, tall: 0.15, floor: 1.56 } },
  // Bản đồ kéo từ Bắc Ninh vào Huế, đường nét đứt
  { id: "s9", scene: "ep15-c5-s9", set: "khungBanDo", light: "golden", at: [0.6, 1.6, 0.2], from: [13, 10, 40], to: [10.6, 2, 34], show: ["BAC_NINH", "HUE"] },
];

export const SHOTS = storyboard(TIMING.scenes, SPOKEN, ROWS);
export const COVER_SHOT = SHOTS[0];
