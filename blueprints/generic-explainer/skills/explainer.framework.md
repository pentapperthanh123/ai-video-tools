# Framework: Explainer tối thiểu

Khung cho kênh kiến thức, dữ liệu, code hoặc smoke test, **không** gắn địa phương.

1. **Một câu hỏi, một câu trả lời:** hook 0–3 s nêu câu hỏi hoặc con số. Thân bài 3–5 beat. Kết bằng một câu chốt.
2. **Số liệu:**
   - Mọi con số có nguồn trong `projects/{{CHANNEL_ID}}/data/facts_lock.json`.
   - Thiếu nguồn thì đặt `[CẦN XÁC MINH: …]`.
3. **Giọng:** Level 1 (phổ thông), xưng hô `{{PRONOUNS}}`, câu VO 8–18 từ. Gọt bằng `humanizer-vi`.
4. **Hình:**
   - Theme và pack của kênh (`{{THEME}}`).
   - Vị trí dùng tỉ lệ 0–1, không dùng pixel cứng.
   - Mọi chuyển động lấy từ `useCurrentFrame()`.
5. **QA:**
   - Profile `{{PROFILE}}`.
   - Gate theo `qaRules.gates` của kênh.
