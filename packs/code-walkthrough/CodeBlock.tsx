import React from "react";
import { Easing, interpolate, useCurrentFrame } from "remotion";
import type { ThemeTokens } from "@core/contracts/theme";
import { defaultCodePalette, tokenizeLine, type CodeLanguage, type TokenKind, type TokenPalette } from "./highlight";
import { fontsOf } from "./theme";

export interface CodeBlockProps {
  /** Mã nguồn cần hiển thị. */
  code: string;
  /** Ngôn ngữ để tô màu cú pháp. */
  language?: CodeLanguage;
  /** Tiêu đề/tên file trên thanh header. */
  title?: string;
  /** Hiện số dòng ở lề trái. */
  showLineNumbers?: boolean;
  /** Danh sách dòng (1-indexed) cần làm nổi bật. */
  highlightLines?: number[];
  /** Hiệu ứng gõ chữ từ startFrame trong revealFrames khung. */
  revealFrames?: number;
  /** Frame bắt đầu hiệu ứng hiện (tương đối trong Sequence). */
  startFrame?: number;
  /** Cỡ chữ (px). */
  fontSize?: number;
  /** Theme của kênh. */
  theme: ThemeTokens;
  /** Ghi đè bảng màu token nếu cần. */
  palette?: Partial<TokenPalette>;
  style?: React.CSSProperties;
}

const colorFor = (kind: TokenKind, p: TokenPalette): string => {
  switch (kind) {
    case "keyword":
      return p.keyword;
    case "string":
      return p.string;
    case "number":
      return p.number;
    case "comment":
      return p.comment;
    case "type":
      return p.type;
    case "func":
      return p.func;
    case "operator":
      return p.operator;
    case "punct":
      return p.punct;
    default:
      return p.text;
  }
};

/**
 * CodeBlock: Khối code có tô màu cú pháp, thanh tiêu đề và highlight dòng.
 * Chạy đồng bộ theo `useCurrentFrame()`.
 */
export const CodeBlock: React.FC<CodeBlockProps> = ({
  code,
  language = "ts",
  title,
  showLineNumbers = true,
  highlightLines = [],
  revealFrames = 0,
  startFrame = 0,
  fontSize = 26,
  theme,
  palette,
  style,
}) => {
  const frame = useCurrentFrame();
  const fonts = fontsOf(theme);
  const p: TokenPalette = {
    ...defaultCodePalette(theme.palette.accent, theme.palette.ink),
    ...palette,
  };

  const lines = code.replace(/\r\n/g, "\n").split("\n");
  const focusSet = new Set(highlightLines);
  const hasFocus = focusSet.size > 0;

  const progress =
    revealFrames > 0
      ? interpolate(frame, [startFrame, startFrame + revealFrames], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing.out(Easing.cubic),
        })
      : 1;

  const enterOpacity = interpolate(frame, [startFrame, startFrame + 10], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const visibleChars = Math.floor(code.length * progress);
  let consumed = 0;

  return (
    <div
      style={{
        backgroundColor: p.bg,
        border: `3px solid ${p.border}`,
        borderRadius: 16,
        overflow: "hidden",
        boxShadow: "0 18px 40px rgba(0, 0, 0, 0.35)",
        opacity: enterOpacity,
        fontFamily: fonts.mono,
        ...style,
      }}
    >
      {title !== undefined && (
        <div
          style={{
            backgroundColor: p.surface,
            borderBottom: `2px solid ${p.border}`,
            padding: "12px 18px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", gap: 8 }}>
            <span style={{ width: 12, height: 12, borderRadius: "50%", backgroundColor: "#FF5F56" }} />
            <span style={{ width: 12, height: 12, borderRadius: "50%", backgroundColor: "#FFBD2E" }} />
            <span style={{ width: 12, height: 12, borderRadius: "50%", backgroundColor: "#27C93F" }} />
          </div>
          <span
            style={{
              color: p.muted,
              fontSize: Math.max(16, fontSize - 6),
              fontFamily: fonts.mono,
            }}
          >
            {title}
          </span>
          <span style={{ width: 52 }} />
        </div>
      )}

      <div style={{ padding: "20px 0", overflow: "hidden" }}>
        {lines.map((rawLine, idx) => {
          const lineNo = idx + 1;
          const remaining = visibleChars - consumed;
          consumed += rawLine.length + 1;
          const lineText = revealFrames > 0 ? rawLine.slice(0, Math.max(0, remaining)) : rawLine;
          const tokens = tokenizeLine(lineText, language);
          const isFocused = focusSet.has(lineNo);

          return (
            <div
              key={lineNo}
              style={{
                display: "flex",
                alignItems: "baseline",
                padding: "3px 22px",
                minHeight: fontSize * 1.5,
                lineHeight: 1.5,
                fontSize,
                whiteSpace: "pre",
                backgroundColor: isFocused ? p.focusBg : "transparent",
                borderLeft: `4px solid ${isFocused ? p.focusBorder : "transparent"}`,
                opacity: hasFocus && !isFocused ? 0.62 : 1,
              }}
            >
              {showLineNumbers && (
                <span
                  style={{
                    width: 44,
                    flexShrink: 0,
                    textAlign: "right",
                    marginRight: 18,
                    color: isFocused ? p.focusBorder : p.muted,
                    userSelect: "none",
                  }}
                >
                  {lineNo}
                </span>
              )}
              <span>
                {tokens.map((tok, tIdx) => (
                  <span key={tIdx} style={{ color: colorFor(tok.kind, p) }}>
                    {tok.text}
                  </span>
                ))}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
