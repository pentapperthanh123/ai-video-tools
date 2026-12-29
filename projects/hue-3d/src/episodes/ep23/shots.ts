// EP23 (bản khung): một hàng cho mỗi đoạn lời. from / to: [khoảng cách m, góc quanh °, góc cao °].
import { type Row, storyboard } from "../../three/storyboard";
import { TIMING } from "./timing";
import { SPOKEN } from "./ui";

const ROWS: readonly Row[] = [
  // Sương trên hồ, đầu rồng hiện ra, chim bay khỏi miệng
  { id: "s1", scene: "ep23-c1-s1", set: "khung23Ho", light: "storm", at: [0, 13, -12], from: [78, -16, 6], to: [62, -6, 5], show: ["moss"] },
  // Công viên mới tinh, cờ hoa, ghế trống
  { id: "s2", scene: "ep23-c2-s2", set: "khung23CongVien", light: "day", at: [0, 5.4, -3], from: [42, 18, 12], to: [35, 4, 11], meo: { pose: "neutral", x: 260, y: 1640 } },
  // Rêu phủ dần, tờ báo tiếng Anh bay vào khung
  { id: "s3", scene: "ep23-c2-s3", set: "khung23Ho", light: "golden", at: [0, 12, -14], from: [56, 26, 6], to: [46, 12, 5], show: ["moss"] },
  // Lịch Tết Giáp Thìn, quả tạ phá dỡ lơ lửng
  { id: "s4", scene: "ep23-c3-s4", set: "khung23Ho", light: "storm", at: [4, 15, -8], from: [62, -12, 6], to: [52, -4, 5], show: ["moss", "ball"] },
  // Quả tạ rút ra, rồng còn nguyên giữa hồ
  { id: "s5", scene: "ep23-c3-s5", set: "khung23Ho", light: "golden", at: [0, 13, -12], from: [54, 10, 6], to: [46, 0, 5] },
  // Lối đi, đèn, gia đình dạo hồ; biển cấm leo
  { id: "s6", scene: "ep23-c4-s6", set: "khung23Ho", light: "day", at: [0, 9, 14], from: [70, -20, 9], to: [60, -8, 8], show: ["park"], meo: { pose: "pointing", x: 280, y: 1660, floor: 0.2 } },
  // Tách đôi: công viên mới vắng, phế tích đông khách
  { id: "s7", scene: "ep23-c5-s7", set: "khung23Ho", light: "golden", at: [0, 13, -12], from: [56, 6, 6], to: [82, -10, 9], show: ["park"] },
];

export const SHOTS = storyboard(TIMING.scenes, SPOKEN, ROWS);
export const COVER_SHOT = SHOTS[0];
