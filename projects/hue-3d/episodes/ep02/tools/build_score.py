"""EP02: ghép nhạc nền cả tập từ hai bản CC0 của cùng một tác giả (đàn tranh, sáo, trống; cùng giọng La thứ ngũ cung).

Dragon Dance (140 BPM): mở bài, xưởng đúc, người Huế gọi tên cầu, đoạn chốt.   Lotus Pond (120 BPM): giấy tờ cũ, câu hỏi chữ "Tràng".
Mỗi đoạn được ghim một vạch nhịp vào đúng một mốc của hình, nên chỗ đổi nhạc luôn rơi vào chỗ đổi cảnh.
Nguồn và giấy phép: assets/audio/sources_audio.json (bgm_lotus_pond, bgm_dragon_dance).

Chạy:  python projects/hue-3d/episodes/ep02/tools/build_score.py      -> episodes/ep02/sfx/score.wav (48 kHz, 24-bit, stereo)
"""
import sys
from pathlib import Path

EP = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(EP.parents[1] / "scripts"))
from episode_sound import DRAGON, LOTUS, Marks, build_score  # noqa: E402

M = Marks(EP.name)
B, (C2, C3, C4, C5) = M.beats, (M.chapters[k]["start"] for k in ("c2", "c3", "c4", "c5"))
END, TAIL = M.chapters["c5"]["end"], 1.8  # khung kết 1,8 giây (project.config.json → outro_sec)
BAR, NGHI, VAN, RA = DRAGON[1], B["c2_nghi"], B["c3_van"], B["c5_ra"]
CHOT = END + 0.45  # tiếng cuối của bản nhạc rơi ngay sau câu hỏi mở sang tập 3

# (bản nhạc, vạch nhịp số mấy, rơi vào giây nào của lời đọc, từ giây, đến giây, vào dần, ra dần, độ to LUFS)
PARTS = [
    (DRAGON, 12, C2, 0.0, NGHI + 0.15, 0.02, 0.50, -21.0),  # trống dẫn vào, chủ đề chính nổi lên đúng lúc chui qua lỗ đồng tiền
    (LOTUS, 18, C3, NGHI - 0.15, VAN - 0.10, 0.40, 0.45, -23.5),  # xưởng nghỉ: chiêng và sáo; đi suốt phần giấy tờ
    (DRAGON, 23, C4, VAN - 0.45, C4 + 0.05, 0.25, 0.25, -21.5),  # "Vẫn cứ gọi Trường Tiền": chủ đề chính trở lại
    (LOTUS, 8, C4, C4 - 0.15, C5 + 0.25, 0.25, 0.60, -24.0),  # chiêng mở cảnh đêm, đàn tranh dưới câu hỏi "Tràng"
    (DRAGON, 40 - (CHOT - RA) / BAR - 7, RA, C5 - 0.10, RA + 0.02, 0.25, 0.08, -21.5),  # đoạn chốt
    (DRAGON, 40, CHOT, RA - 0.06, END + TAIL + 0.4, 0.08, 0.40, -20.5),  # ba ô nhịp kết của bản nhạc, dừng cùng video
]

if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    raise SystemExit(build_score(EP, PARTS, END + TAIL + 0.4))
