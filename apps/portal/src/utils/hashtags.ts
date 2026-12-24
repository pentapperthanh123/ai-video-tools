/** Chuẩn hóa danh sách hashtag từ mảng hoặc chuỗi cách nhau bởi khoảng trắng/dấu phẩy. */
export const normalizeHashtags = (input: string | readonly string[] | null | undefined): string[] => {
  const parts = Array.isArray(input) ? input : String(input ?? "").split(/[\s,;]+/);
  const seen = new Set<string>();
  const out: string[] = [];
  for (const raw of parts) {
    const clean = String(raw ?? "").trim().replace(/^#+/, "");
    if (!clean) continue;
    const key = clean.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(clean);
  }
  return out;
};

/** Định dạng chuỗi sẵn để copy dán lên TikTok / YouTube / Facebook. */
export const formatHashtags = (tags: string | readonly string[] | null | undefined): string =>
  normalizeHashtags(tags)
    .map((t) => `#${t}`)
    .join(" ");

/** Copy vào clipboard kèm fallback cho môi trường HTTP local không có HTTPS. */
export const copyTextToClipboard = async (text: string): Promise<boolean> => {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // fallback below
  }
  try {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
};
