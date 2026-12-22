# AI Image Prompt Template (Nguồn C)

Ảnh AI chỉ dùng làm **lớp nền hoặc minh họa không chữ**. Mọi chữ, con số, nhãn bản đồ, dấu mộc và biển tên tiếng Việt đều do tầng SVG/HTML của Remotion vẽ đè lên.

## Style anchor (bắt buộc, chép nguyên văn ở cuối mọi prompt; bản khóa của brief Micro-Episode 18/12)

```
2D flat editorial comic illustration, clean bold dark ink outlines (#1E1E1E), warm cream paper texture (#F5EFE6), Hue Vietnam heritage palette (#2B2D42, #9E3323, #C89B3C, #4D7C8A, #AEB6BF), subtle halftone shading, rich architectural details, no baked-in text, no watermark, vertical composition
```

## Khung prompt

```
[SUBJECT: chủ thể cụ thể, đúng dữ kiện khoá: số nhịp, số tầng, màu, hình dạng],
[ACTION/MOMENT: khoảnh khắc của scene],
[SETTING: Huế, sông Hương, thời điểm/thời tiết],
[COMPOSITION: góc nhìn, chừa trống vùng trên 22% cho tiêu đề và vùng phải/đáy an toàn TikTok],
[STYLE ANCHOR nguyên văn]
```

## Negative prompt mặc định

```
text, letters, numbers, captions, signage text, logo, watermark, signature, photorealistic, 3d render, low-poly, blurry, extra spans, square tower, modern cars, recognizable real faces, gore, fire on people
```

Thêm phủ định theo fact lock từng scene, ví dụ: `five spans` (Trường Tiền phải có 6 nhịp), `square pagoda` (Phước Duyên bát giác 7 tầng), `red car` (Austin A95 màu xanh).

## Ghi vào `projects/hue-history/src/episodes/epXX/ai_prompts.json`

```json
[
  {
    "id": "ep02-s01-bao-1904",
    "purpose": "Nền bão 1904 cuốn vài cầu (lớp 1–2), chữ do SVG vẽ",
    "prompt": "Six-span steel arch truss bridge over a wide river during a violent typhoon at dusk, … , 2D flat editorial comic illustration, …, vertical composition.",
    "negative": "text, letters, numbers, …, five spans"
  }
]
```

## Quy trình

1. Sinh 3–4 biến thể, chọn bản đúng fact lock nhất (đếm nhịp, tầng, màu).
2. Không có model ảnh trong phiên thì dùng vector (Nguồn A) và giữ prompt cho đợt sau. Ghi rõ trong báo cáo.
3. Lưu ảnh vào `projects/hue-history/assets/public/assets/ai/<scene-id>_<n>.png`, ghi `sources.json` với `kind: "ai_generated"`, `license: "AI-generated (nội bộ)"`, model, prompt id.
4. Dùng qua `<Img>` / `Polaroid kind="illustrated_reconstruction"`, sau đó vẽ chữ bằng SVG đè lên.
