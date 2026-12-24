"""Word timing for TTS engines that return audio only.

Plain "share the duration by text length" drifts by several words after each breath. Here the silences found in the
audio are matched to the places where a reader would pause (punctuation first), then each stretch between two
silences is shared out on its own. Errors therefore stop at the next pause instead of adding up.

    words = estimate_words(text, samples, sample_rate)      # [{"t": sec, "d": sec, "w": token}]

It is an estimate, not forced alignment.
"""

from __future__ import annotations

import re

import numpy as np

HOP_SEC = 0.01
MIN_PAUSE_SEC = 0.09
#: silence = this far below the loud part of the clip
FLOOR_DB = 34.0
STRONG, WEAK = set(".!?…"), set(",;:—–)")
#: one written syllable lasts about BASE + PER_CHAR × letters (relative units)
BASE, PER_CHAR = 3.0, 0.55
_TAG = re.compile(r"\[[^\]]*\]")  # [cười], [thở dài] … are performed, not read


def tokens(text: str) -> list[str]:
    return [t for t in _TAG.sub(" ", text).split() if re.search(r"\w", t)]


def _weight(tok: str) -> float:
    core = re.sub(r"[^\w]+", "", tok)
    digits = sum(c.isdigit() for c in core)
    if digits:  # 1904 → một nghìn chín trăm lẻ bốn
        return (BASE + 3 * PER_CHAR) * (1 if digits == 1 else 2 * digits - 1) + PER_CHAR * (len(core) - digits)
    syllables = max(1, len([p for p in re.split(r"[-/]", tok) if p.strip(".,!?;:…")]))
    return BASE * syllables + PER_CHAR * len(core)


def _spans(x: np.ndarray, sr: int) -> list[tuple[float, float]]:
    """Voiced stretches in seconds."""
    mono = np.asarray(x, dtype=np.float64)
    if mono.ndim > 1:
        mono = mono.mean(axis=1)
    hop = max(1, int(HOP_SEC * sr))
    n = len(mono) // hop
    if n == 0:
        return []
    db = 10 * np.log10((mono[: n * hop].reshape(n, hop) ** 2).mean(axis=1) + 1e-12)
    loud = np.flatnonzero(db > max(np.percentile(db, 95) - FLOOR_DB, -75.0))
    if not len(loud):
        return []
    cuts = np.flatnonzero(np.diff(loud) > MIN_PAUSE_SEC / HOP_SEC)
    starts = np.r_[loud[0], loud[cuts + 1]]
    ends = np.r_[loud[cuts], loud[-1]] + 1
    return [(float(a) * hop / sr, float(b) * hop / sr) for a, b in zip(starts, ends)]


def estimate_words(text: str, x: np.ndarray, sr: int) -> list[dict]:
    toks = tokens(text)
    if not toks:
        return []
    spans = _spans(x, sr) or [(0.0, len(x) / sr)]
    w = np.array([_weight(t) for t in toks])
    share = np.cumsum(w) / w.sum()  # share of the voiced time used up after token i
    voiced = float(sum(b - a for a, b in spans))
    used = np.cumsum([b - a for a, b in spans])
    # Pause k (between span k and k+1) goes after token cut[k], or is left inside a word (cost SKIP).
    pauses = [(used[k], spans[k + 1][0] - spans[k][1]) for k in range(len(spans) - 1)]
    n = len(toks)
    ends = [t.rstrip("\"'”’»")[-1] for t in toks]
    cut_cost = np.zeros((len(pauses), max(0, n - 1)))
    for k, (at, length) in enumerate(pauses):
        for i in range(n - 1):
            miss = 0.0 if ends[i] in STRONG else (0.03 if ends[i] in WEAK else 0.35 + min(0.6, 2.0 * length))
            cut_cost[k, i] = abs(at - share[i] * voiced) + miss
    skip = [0.12 + 2.5 * length for _, length in pauses]
    unread = np.r_[0.0, np.cumsum([0.3 if e in STRONG else (0.08 if e in WEAK else 0.0) for e in ends])]  # mark without a pause
    inf = float("inf")
    best = [[inf] * n for _ in range(len(pauses) + 1)]  # best[k][j]: first k pauses placed, last cut before token j
    back: list[list[tuple[int, int] | None]] = [[None] * n for _ in range(len(pauses) + 1)]
    best[0][0] = 0.0
    for k in range(len(pauses)):
        for j in range(n):
            if best[k][j] == inf:
                continue
            if best[k][j] + skip[k] < best[k + 1][j]:
                best[k + 1][j], back[k + 1][j] = best[k][j] + skip[k], (j, -1)
            for i in range(j, n - 1):
                c = best[k][j] + cut_cost[k, i] + unread[i] - unread[j]
                if c < best[k + 1][i + 1]:
                    best[k + 1][i + 1], back[k + 1][i + 1] = c, (j, i)
    j = int(np.argmin([c + unread[n - 1] - unread[i] for i, c in enumerate(best[len(pauses)])]))
    cuts: list[tuple[int, int]] = []
    for k in range(len(pauses), 0, -1):
        prev, i = back[k][j]  # type: ignore[misc]
        if i >= 0:
            cuts.append((k - 1, i))
        j = prev
    cuts.reverse()

    out: list[dict] = []
    tok0, span0 = 0, 0
    for k, i in [*cuts, (len(spans) - 1, n - 1)]:
        a, b = spans[span0][0], spans[k][1]
        part = w[tok0 : i + 1] / w[tok0 : i + 1].sum()
        t = a
        for tok, p in zip(toks[tok0 : i + 1], part):
            d = float((b - a) * p)
            out.append({"t": round(t, 4), "d": round(d, 4), "w": tok})
            t += d
        tok0, span0 = i + 1, k + 1
    return out
