# Giọng đọc (`apps/voice`)

Đọc lời thoại tiếng Việt bằng [VieNeu-TTS](https://github.com/nghimestudio/vieneu-tts) (v3 Turbo), chạy hoàn toàn trên máy, không cần GPU. Có 25 giọng sẵn và clone được giọng từ một đoạn mẫu 6–8 giây.

## Dùng hằng ngày

1. `pnpm start`, mở trang **Giọng đọc** trong Portal, bấm vào một giọng để nghe; máy chủ đang tắt thì tự bật (chờ khoảng 30 giây). (Hoặc chạy `pnpm voice` ở một terminal.)
2. Gõ câu của bạn ở ô trên cùng rồi bấm lần lượt từng giọng để so. **Đổi cách đọc** phát lại giọng vừa nghe với nhịp khác.
3. **Dùng**: chọn làm mặc định của kênh hoặc cho riêng một tập.
4. Mở tập, tab **Giọng đọc**: nghe thử từng cảnh, đổi **Cách đọc khác** cho cảnh chưa ưng, rồi **Sinh lại giọng đọc**. Sau đó trộn âm thanh và render lại.

Mẫu nghe của các giọng có sẵn là file tĩnh ở `apps/portal/src/assets/voices/`: mọi giọng đọc cùng câu trong `sample.json`, nên nghe và chọn được khi máy chủ tắt. Có giọng mới hoặc đổi câu mẫu thì bật máy chủ rồi chạy `pnpm voice:samples` (thêm `--force` để tạo lại hết). Mẫu của giọng clone nằm trong thư mục riêng của giọng đó và không lên Git.

Lần đầu trên một máy mới: `pnpm voice:setup` (cần [`uv`](https://docs.astral.sh/uv/); tải khoảng 500 MB thư viện). Lần bật đầu tiên tải thêm khoảng 600 MB mô hình.

## Clone giọng

- Mẫu tốt: một người nói liền mạch 6–8 giây, phòng yên tĩnh, không nhạc nền. Máy chỉ dùng tối đa 8 giây.
- Bắt buộc xác nhận đó là giọng của bạn hoặc chủ giọng đã đồng ý; xác nhận được lưu kèm giọng.
- Sau khi clone, máy tự đọc thử và chấm **độ giống mẫu** (0–1). Dưới 0,75 thì nên thu lại.
- Xóa giọng là xóa hẳn đoạn mẫu, dấu giọng và mọi bản đọc thử. Giọng đang được tập nào dùng thì phải đổi trước.

Mọi thứ nằm trong `apps/voice/data/` và không lên Git. Muốn chuyển máy, chép thư mục `data/voices/`.

## Trong `vo.json`

```json
{ "engine": "vieneu", "voice": "quang-son", "seed": 0, "scenes": [{ "id": "s01", "text": "…", "seed": 3 }] }
```

- `voice`: mã giọng trong thư viện (`quang-son`, `clone-…`). Đổi tên giọng clone không đổi mã.
- `seed`: cùng giọng, cùng lời, cùng seed thì ra đúng một bản đọc. Đổi seed để lấy cách ngắt nghỉ khác; đặt riêng cho từng cảnh được.
- Clone lại giọng thì bản đọc cũ trong cache tự hết hạn.

VieNeu không trả mốc thời gian từng tiếng. `core/audio/word_align.py` ước lượng từ các quãng nghỉ trong tiếng đọc: đủ cho phụ đề theo cụm, còn hiệu ứng cần khớp từng tiếng thì nên nghe lại.

## Ngữ điệu theo từng câu

Trong tập, tab **Giọng đọc**, nút **Agent phân tích** gửi cả lời thoại (chia theo chương, kèm mốc giây của phụ đề) cho AI. AI đọc ngữ cảnh rồi chọn cho từng câu một kiểu đọc (mở đầu, kể chuyện, thông tin, câu hỏi, nhấn mạnh, dí dỏm, ca dao, trầm lắng, lời hẹn) và độ mạnh. Portal đổi lựa chọn đó thành thông số theo bảng `apps/portal/src/constants/voiceStyles.json`:

- VieNeu: `temperature`, `top_k`, `top_p`, `repetition_penalty`, `pause_scale`, `speed` (0,85–1,15, nhân với tốc độ của tập).
- Edge-TTS: `rate`, `pitch`, `volume`.

Khi bấm **Sinh lại giọng đọc**, câu nào chưa có ngữ điệu riêng thì được phân tích trước (tắt được). Câu đã chỉnh tay giữ nguyên. Chất âm (`audio_profile`) và `use_ref_codes` luôn dùng chung cả tập.

Thông số ghi ngay cạnh câu trong `vo.json`: trong từng mục `phrases` nếu cảnh có tách câu, không thì ở cảnh. `delivery` ghi lại kiểu đọc và lý do.

**AI & API key:** nút cùng tên mở danh sách nhà cung cấp, mỗi nơi nhiều key. Nơi có số ưu tiên nhỏ được hỏi trước; key bị 429/402/401 thì tạm nghỉ và đổi key khác, hết key thì sang nơi kế tiếp. Key lưu ở `config/llm_providers.local.json` (không lên Git), mẫu ở `config/llm_providers.example.json`. Mã ở `apps/portal/server/llm/`: chỗ khác cần AI thì gọi `askJson()`; thêm loại nhà cung cấp thì thêm một mục trong `BACKENDS`.

## Cấu hình

| Biến / cờ | Mặc định | Ý nghĩa |
|---|---|---|
| `VIENEU_URL` (`.env` ở gốc) | `http://127.0.0.1:8310` | Địa chỉ máy chủ mà Portal và `core/audio` gọi |
| `--precision int8` hoặc `STUDIO_VOICE_PRECISION` | `fp32` | `int8` nhẹ hơn, chất lượng có thể giảm |
| `--idle-exit <phút>` | `0` | Tự tắt khi rảnh. Bật từ Portal thì là 30 phút |

## Cho người sửa mã

- `voice_library.py`: thư viện giọng, không phụ thuộc mô hình. `voice_server.py`: API HTTP (danh sách route ở đầu file). Test: `pnpm voice:test`.
- `core/audio/vieneu_client.py` là phía gọi, dùng chung cho `make_episode_vo.py`, `tts_adapter.py` và script riêng của tập.
- VieNeu ghim theo commit trong `pyproject.toml`; `tokenizers` và `sea-g2p` ghim đúng bản VieNeu đã thử. Nâng cấp: đổi `rev`, chạy `uv lock --project apps/voice`, `pnpm voice:test`, rồi nghe lại.
