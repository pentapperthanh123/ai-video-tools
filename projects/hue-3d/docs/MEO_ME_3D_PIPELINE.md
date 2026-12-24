# Nghiên Cứu & Quy Trình Chuẩn Nhân Vật 3D **Mèo Mệ** (`hue-3d`) — Hướng B

Tài liệu kỹ thuật – mỹ thuật tổng hợp quy trình tạo, rig, shade và tích hợp nhân vật 3D **Mèo Mệ** bằng **Blender 5.3.1** → **`.glb`** → **Three.js / Remotion** (`projects/hue-3d`), áp dụng trực tiếp vào không gian cảnh 3D (Hướng B) thay thế sticker/card 2D.

---

## 1. Nền Tảng Mỹ Thuật & Thiết Kế (Art Direction & Character Design)

### 1.1 Khóa nhận diện từ bản gốc 2D (`neutral.png` → `tokens.ts`)
- **Tỷ lệ Chibi Stylized (~2.25 head-to-body):** Tổng chiều cao chuẩn hóa `1.000 m` (`Z = 0.000` đế hài gấm → `Z = 1.000` chóp Nón Lá). Đầu tròn mũm mĩm chiếm phần lớn diện tích đọc biểu cảm trên khung dọc `1080×1920` (TikTok/Shorts) ngay cả ở cỡ trung cảnh (`25–45 m`).
- **Silhouette đọc nhanh ở 0.5 giây:**
  - **Nón Lá Huế (`MeoMe_NonLa`):** Vành nón bán kính `0.328 m`, nghiêng ngửa nhẹ ra sau `-10.5°` (trục X) và nghiêng ngang `-3.5°` (trục Y) để **mở sáng toàn bộ vùng trán – mắt – má**, không bị bóng vành nón che tối mặt dưới ánh nắng đứng, đồng thời để 2 tai mèo lọt gọn dưới vành nón.
  - **Áo Tấc / Áo Dài Ngũ Thân Huế (`MeoMe_Body`):** Thân chính màu chàm tối `#23263C`, vạt xẻ hai bên (`|cen.z| ≤ 0.214`) phối màu lam xám `#4A4F73`, cổ đứng kết hợp quai nón đỏ đô `#9E2218`, hàng 4 khuy vàng `#F6C445` chéo sang ngực trái nhân vật (`+X`).
  - **Chi tiết mèo đặc trưng:** Đầu kem sữa `#FFF6E6`, má hồng `#E29886`, mũi đỏ `#9E2218`, 4 sợi râu đen `#1D1B22`, đuôi mèo cong chữ `S` vươn sang hông phải (`-X`, dễ thấy ngay từ góc camera chính diện) và hài gấm đỏ `#9E2218` đế đen.

### 1.2 Bảng màu chuẩn (`sRGB → Linear`)
| Bộ phận | Hex | Vật liệu Blender | Xử lý Three.js (`mascot3d.ts`) |
|---|---|---|---|
| Da/lông kem | `#FFF6E6` | `Mat_CreamFur` | `twoTone(MeshLambertMaterial, 1.15)` |
| Thân Áo Tấc + họa tiết vân mây | `#23263C` | `Mat_AoTacNavy` (`tex_aotac.png`) | `twoTone(MeshLambertMaterial, 1.15)` |
| Vạt xẻ hai bên | `#4A4F73` | `Mat_AoTacSide` | `twoTone(MeshLambertMaterial, 1.15)` |
| Viền mực / đồng tử / râu | `#1D1B22` | `Mat_InkBlack` | `twoTone(MeshLambertMaterial, 1.15)` |
| Hài gấm / quai nón / mũi / miệng | `#9E2218` | `Mat_Crimson` | `twoTone(MeshLambertMaterial, 1.15)` |
| Má hồng | `#E29886` | `Mat_CheekBlush` | `twoTone(MeshLambertMaterial, 1.15)` |
| Nón lá + 12 vành nan | `#E6C46A` | `Mat_NonLa` (`tex_nonla.png`) | `twoTone(MeshLambertMaterial, 1.15)` |
| Khuy áo / viền kính lúp | `#F6C445` | `Mat_GoldTrim` | `twoTone(MeshLambertMaterial, 1.15)` |
| Đốm sáng mắt | `#FFFFFF` | `Mat_EyeSpec` | `MeshBasicMaterial` (unlit crisp) |

---

## 2. Quy Trình Kỹ Thuật 3D (`3D Character Pipeline`)

Script dựng hoàn toàn tái lập được bằng code đặt tại `projects/hue-3d/assets/src/blender/build_meo_me.py`, xuất file gốc `meo_me.blend` và `projects/hue-3d/assets/public/models/meo_me.glb`:

1. **Hệ tọa độ & Tỉ lệ:** Blender `+Z up`, `-Y forward` (tự động chuyển sang glTF/Three.js `+Y up`, `+Z forward` với `export_yup=True`). Chân nhân vật chạm tuyệt đối `Z ≥ 0.000`.
2. **Clean Quad Topology (`4,442` vertices / `4,756` faces toàn nhân vật + đạo cụ):**
   - **Đầu (`MeoMe_Head`):** Spherified cube subdivide `4×` (không có cực chụm tam giác ở đỉnh đầu và cằm). Tách riêng mesh đầu khỏi thân để **11 Shape Keys** chỉ chạy trên tập đỉnh vùng mặt, giảm chi phí CPU/GPU morph buffer.
   - **Thân & Áo Tấc (`MeoMe_Body`):** Loft vòng tròn siêu elip `28` cạnh × `11` tầng, mép gấu áo có gờ gập trong tránh bị rỗng mỏng khi góc camera nhìn hắt từ dưới. Cánh tay dựng ở **A-pose 42°** (`Shoulder → UpperArm → Forearm → Hand`), giảm tối đa kéo giãn khớp vai khi vừa hạ tay (`Idle`) vừa giơ tay cao (`Surprised`/`Pointing`).
   - **Nón Lá (`MeoMe_NonLa`):** Vành nón 2 lớp (ngoài + lòng nón) + viền cạp mực đen 3D, map UV cực (polar top-down UV) để `12` vòng nan trúc và `8` nan dọc không méo ở đỉnh nón.
   - **Đạo cụ mô-đun (`Prop_Magnifier`, `Prop_Archive`):** Gắn bone riêng (`Prop_Magnifier` con `Hand_L`, `Prop_Archive` con `Chest` kèm UV `tex_dossier.png`), thu phóng `0.0001` và ẩn node khi không thuộc pose tương ứng.
3. **Quy tắc Export glTF 2.0 (`.glb` `~1.36 MB`, không cần Draco WASM):**
   - **Bắt buộc `export_apply=False`** để không phá mất `Shape Keys` (`MorphTargets`) và `Armature` modifier.
   - **Bắt buộc ghi nhận index đỉnh (`bm.verts.ensure_lookup_table()`) trước `bm.to_mesh(mesh)`** khi gán vertex weights từ `bmesh` (tránh lệch tham chiếu `BMVert` vs `MeshVertex`).
   - Chuẩn hóa tổng trọng số `= 1.0`, tối đa `4 bones/vertex` (`export_influence_nb=4`, `export_def_bones=True`).

---

## 3. Rigging & Deformation (Hệ xương `MeoMe_Rig`, 33 Bones)

### 3.1 Phân cấp xương (`FK` sạch cho WebGL/glTF)
```text
Root (0,0,0)
└── Pelvis
    ├── Spine ─► Chest ─► Neck ─► Head ─► Hat / Ear_L / Ear_R
    │                  ├── Shoulder_L ─► UpperArm_L ─► Forearm_L ─► Hand_L ─► Prop_Magnifier
    │                  ├── Shoulder_R ─► UpperArm_R ─► Forearm_R ─► Hand_R
    │                  └── Prop_Archive
    ├── Coat_F / Coat_B / Coat_L / Coat_R   (xương phụ vạt áo Tấc, tránh chân đâm xuyên tà khi Walk)
    ├── Thigh_L ─► Shin_L ─► Foot_L
    ├── Thigh_R ─► Shin_R ─► Foot_R
    └── Tail_01 ─► Tail_02 ─► Tail_03 ─► Tail_04   (chuỗi 4 đốt ve vẩy mượt)
```

### 3.2 Chiến lược Blend Weight & Pose Solver
- **Chống đâm xuyên tà áo:** Tầng hạ (`Z < 0.235`) pha mượt trọng số giữa `Pelvis` và 4 xương `Coat_F/B/L/R` theo góc phương vị quanh hông; trong `Walk`, `Coat_F`/`Coat_B` tự vung nhẹ theo bước chân.
- **World-Space Rotation Solver (`set_bone_world_rot`):** Chuyển trực tiếp góc xoay thế giới (`±X` trước/sau, `±Y` nâng/hạ tay, `±Z` vặn trong/ngoài) qua `M_bone.inverted() @ R_world @ M_bone` vào quaternion cục bộ, loại bỏ hoàn toàn nhầm lẫn bone-roll cục bộ.

### 3.3 Biểu cảm & Lip-Sync (11 Shape Keys + 8 Animation Clips NLA)
- Các cụm biểu cảm mặt thay thế (`Eyes_Shock`, `Blink`, `Wink_L`, `Brows_Question`, `Brows_Focused`, `Mouth_Open`, `Mouth_O`, `Mouth_Smile`, `Mouth_Wavy`) nằm ép theo phương trình mặt elip sọ (`head_front_y`) ở `Basis` giấu sâu `+0.024 m` vào trong hộp sọ và đẩy ra mặt ngoài khi trọng số `→ 1.0`.
- **8 Clip NLA đồng bộ cả xương lẫn Shape Keys (`extrapolation = 'NOTHING'`):**
  `Idle` (`61f`), `Walk` (`31f`), `Talk` (`49f`), `Pointing` (`37f`), `Surprised` (`37f`), `ShrugQuestion` (`37f`), `MagnifyingGlass` (`37f`), `ReadingArchive` (`41f`).
- **Lip-sync theo VO (`mascot3d.ts`):** Dùng `talkState(t, talk)` đọc `vo_timing.json` điều khiển trực tiếp `morphTargetInfluences["Mouth_Open"]` / `"Mouth_O"` trong các tư thế nói chuyện (`Idle`, `Talk`, `Walk`).

---

## 4. Shading, Lighting & Tối Ưu Render (`Blender Lookdev` & `hue-3d Stage3D`)

### 4.1 Giải pháp đồng bộ viền mực `InkPass` cho `SkinnedMesh` (Khám phá kỹ thuật quan trọng)
- `InkPass` (`projects/hue-3d/src/three/engine/ink.ts`) dùng `scene.overrideMaterial` với shader `NORMAL_VERT` **không chứa chunk `<skinning_vertex>` và `<morphtarget_vertex>`**. Nếu đặt `SkinnedMesh` trên layer `0`, `InkPass` sẽ vẽ nét mực bóng ma ở tư thế rest T/A-pose!
- **Giải pháp chuẩn:**
  1. Đặt toàn bộ nhân vật 3D lên layer **`NOINK`** (giống nhân vật 2D trước đây; `tMainDepth` vẫn che được nét nền phía sau chính xác).
  2. Gắn **Inverted-Hull Skinned Outline shell** (`side: THREE.BackSide`, `#1D1B22`, `uOutlineWidth = 0.0052`) cho các slot silhouette (`MeoMe_Body`, `MeoMe_NonLa`, `Mat_CreamFur` của đầu, `Prop_Magnifier`) và **bỏ qua** các slot chi tiết nhỏ trên mặt (`Mat_InkBlack`, `Mat_CheekBlush`, `Mat_Crimson`, `Mat_EyeSpec`) để mặt luôn sạch sắc nét.
  3. Độ dày viền được đùn ở `#include <begin_vertex>` **trước** `<morphtarget_vertex>` và `<skinning_vertex>` nên viền đi theo từng nhịp xương và khẩu hình không trễ khung.

### 4.2 Đồng bộ ánh sáng 4 thời điểm (`LIGHTS` trong `lights.ts`)
- Chuyển đổi `MeshStandardMaterial` từ glTF sang `twoTone(new THREE.MeshLambertMaterial(...), 1.15)` giúp nhân vật tự động ăn màu nắng/bóng đổ theo `day`, `golden`, `storm`, `night` của từng shot, thay vì bị tối đen khi scene không có IBL `scene.environment`.
- Bật `castShadow = true` + `receiveShadow = true` trên lưới nhân vật (tắt trên vỏ outline) để Mèo Mệ đổ bóng thật xuống mặt cầu/công trình Huế.

### 4.3 Tối ưu Render trong Remotion (render đa luồng an toàn)
- **Tài sản tải một lần & nhân bản an toàn:** `loadMascot3D()` cache `GLTF`, mỗi actor dùng `SkeletonUtils.clone(gltf.scene)` tạo skeleton độc lập.
- **Định thời tuyệt đối (Zero `useFrame`):** Thay cho `mixer.update(delta)` (gây lệch frame giữa các worker Remotion) hay `mixer.setTime()` (vốn reset `action.time = 0` trên mọi action), gán trực tiếp `action.time = ((t % dur) + dur) % dur`, `action.setEffectiveWeight(1)` rồi gọi `mixer.update(0)`!
- **Chi phí hình học thấp (`4.7K` polys):** Tương đương ~1 nhịp vòm cầu trong `hue-3d`, giữ nguyên tốc độ render và dung lượng nén video.
