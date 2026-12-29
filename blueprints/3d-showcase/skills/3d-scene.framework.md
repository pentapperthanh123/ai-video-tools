# Framework: Cảnh 3D trong Remotion (tổng quát)

Khung cho kênh dựng cảnh 3D bằng `@remotion/three`. Không nạp toàn bộ các skill 3D/2D cùng lúc: mặc định chỉ dùng các tài liệu lõi của skill `threejs` cho hình khối procedural + `cartoon-3d-short` làm tham chiếu look (kênh Huế: skill `hue-3d-short` từ kho `vn-hue-heritage` mở rộng khung này). Nếu kênh có nạp file `.glb`/`.gltf`, animation xương hoặc tương tác chuột mới đọc thêm phần *Chỉ khi cần* trong `threejs/SKILL.md`.

## Luật bắt buộc

1. Bọc cảnh bằng `<ThreeCanvas width={width} height={height}>`. Không dùng `<Canvas>` của R3F.
2. Mọi chuyển động (camera, mesh, shader, ánh sáng) lấy từ `useCurrentFrame()`. **Cấm** `useFrame()` và animation tự chạy.
3. Mọi `<Sequence>` trong `<ThreeCanvas>` phải có `layout="none"`.
4. Mặc định `1080x1920 @ 30fps`. Chỉ dùng 60fps khi camera chuyển động nhanh cần mượt.
5. Asset tĩnh đặt ở `projects/{{CHANNEL_ID}}/assets/public/`, nạp bằng `staticFile()`. Mã nằm trong `projects/{{CHANNEL_ID}}/src/`. Không sửa `core/`.

## Hình khối, ánh sáng, góc máy (rút từ các tập đã dựng)

Luật ở mục này không gắn địa phương. Skill domain của kênh chỉ ghi tên hàm, thông số riêng và ngoại lệ.

1. **Lấy nét vào nhân vật.** Mặc định nét rơi vào nhân vật đầu tiên đang hiện trong shot, không rơi vào điểm camera nhìn tới: lấy nét vào công trình ở xa thì nhân vật tiền cảnh bị nhòe. Cần khóa vào một chi tiết thì khai báo riêng cho shot đó.
2. **Bóng đổ và mặt trời cố định theo shot.** Tính hộp bóng đổ một lần cho cả đường camera của shot. Bám theo camera từng khung thì mép bóng "bò" và nhấp nháy.
3. **Camera chuyển động êm.** Dùng ease sin (đều hơn smootherstep). Mỗi shot có một chuyển động rõ (đẩy vào, lùi ra hoặc lia); không giữ tĩnh từ 4 khung trở lên để tránh lỗi `FREEZE` khi QA.
4. **Khung dọc 9:16 hẹp ngang** (khoảng 23° ở FOV 40). Vật dài thì đặt camera chéo theo trục của nó để các phần lùi vào chiều sâu. Nhân vật cách tâm không quá khoảng 0,6 nửa bề ngang. Nửa bề ngang khung ≈ khoảng cách × tan(fov/2) × 0,5625: tính trước để không ai bị cắt nửa người.
5. **Nhân vật có hai tông sáng riêng,** tách khỏi tông của cảnh, để mặt vẫn sáng và đọc được khi ngược nắng, ban đêm hay trong bão.
6. **Chữ đi theo lời.** Nhãn, con số, dấu nhấn hiện đúng lúc đọc tới từ gọi tên nó, không sớm hơn.
7. **Cận cảnh cần model riêng.** Không dùng model giao thông tầm xa cho shot cận: dựng hero model có khớp cổ–vai–khuỷu–gối nối liền, không để đầu hay tay rời, không để khối hộp thô. Canh góc máy tránh cột đèn, cột biển báo cắt dọc đỉnh đầu nhân vật vào thẻ chữ.
8. **Tránh z-fighting.** Các lớp chồng nhau của mô hình mặt cắt (đất, cát, bê tông, mặt nước) phải lệch `x0`/`y`/`z` tối thiểu `0.01–0.02 m`, không cùng nằm tại `x = 0`. Sọc, viền trên mũ hay thân xe dùng `TorusGeometry` hoặc tách bán kính rõ.
9. **Nhãn đếm theo phối cảnh 3D.** Chiếu vị trí trực tiếp từ tọa độ 3D của từng mốc, không trộn tọa độ chiếu với độ lệch pixel cố định. Cỡ nút và độ dày viền co giãn mượt theo bề rộng khoang trên màn hình, căn giữa bằng flex. Pop-in ngắn, `s` bắt đầu từ khoảng `0.7` để số mới không nhỏ bất thường cạnh số trước.
10. **Che khuất đúng chiều sâu.** Vật gần camera phải hiển thị trước. Kiểm tra `depthWrite`, `renderOrder`, thứ tự vẽ transparent/overlay 2D và độ lệch `x`/`y`/`z` giữa các lớp.
11. **Giữ nhân vật trong khung.** Nhân vật đang đi thì rút ngắn điểm đến trước khi camera lia hoặc kéo xa.

## Quy trình một tập

1. Beat sheet và timing từ VO: `projects/{{CHANNEL_ID}}/src/episodes/<ep>/{beats,timing}.ts`.
2. Shot list: set, camera orbit/dolly theo frame, thời lượng từng shot.
3. Dựng set: geometry, materials (toon), lighting. Bake được thì bake.
4. Overlay 2D: caption, thẻ thông tin. Vị trí dùng tỉ lệ 0–1.
5. QA (khi sửa cảnh 3D hoặc nhãn động, render still đúng giây có hiệu ứng để soi z-fighting và phối cảnh):
   - `python scripts/studio.py render-stills --project {{CHANNEL_ID}} --ep <ep>`;
   - rồi `qa-video` và `qa-audio` theo profile `{{PROFILE}}`.
