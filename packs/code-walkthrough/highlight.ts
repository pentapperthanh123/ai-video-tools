/**
 * Lightweight synchronous syntax tokenizer for code-walkthrough.
 * Runs deterministically on every Remotion frame with zero async/WASM dependencies.
 */

export type TokenKind =
  | "plain"
  | "keyword"
  | "string"
  | "number"
  | "comment"
  | "type"
  | "func"
  | "operator"
  | "punct";

export interface CodeToken {
  kind: TokenKind;
  text: string;
}

export type CodeLanguage =
  | "ts"
  | "tsx"
  | "js"
  | "jsx"
  | "py"
  | "json"
  | "bash"
  | "css"
  | "html"
  | "sql"
  | "plain";

const KEYWORDS_JS = new Set([
  "import", "export", "from", "default", "const", "let", "var", "function", "return",
  "if", "else", "for", "while", "do", "switch", "case", "break", "continue",
  "try", "catch", "finally", "throw", "new", "class", "extends", "implements",
  "interface", "type", "enum", "async", "await", "yield", "true", "false", "null",
  "undefined", "typeof", "instanceof", "in", "of", "as", "readonly", "public",
  "private", "protected", "static", "void",
]);

const KEYWORDS_PY = new Set([
  "import", "from", "as", "def", "class", "return", "if", "elif", "else",
  "for", "while", "break", "continue", "pass", "try", "except", "finally",
  "raise", "with", "yield", "lambda", "and", "or", "not", "in", "is",
  "True", "False", "None", "async", "await", "global", "nonlocal",
]);

const KEYWORDS_SQL = new Set([
  "SELECT", "FROM", "WHERE", "JOIN", "INNER", "LEFT", "RIGHT", "ON", "GROUP",
  "BY", "ORDER", "ASC", "DESC", "LIMIT", "INSERT", "INTO", "VALUES", "UPDATE",
  "SET", "DELETE", "CREATE", "TABLE", "ALTER", "DROP", "AS", "AND", "OR", "NOT",
  "NULL", "IS", "IN", "LIKE", "COUNT", "SUM", "AVG", "MAX", "MIN",
]);

const KEYWORDS_BASH = new Set([
  "if", "then", "else", "elif", "fi", "for", "do", "done", "while", "case",
  "esac", "export", "local", "echo", "cd", "ls", "python", "node", "pnpm",
  "npm", "npx", "git", "curl", "ffmpeg",
]);

function getKeywords(lang: CodeLanguage): Set<string> | null {
  switch (lang) {
    case "ts":
    case "tsx":
    case "js":
    case "jsx":
      return KEYWORDS_JS;
    case "py":
      return KEYWORDS_PY;
    case "sql":
      return KEYWORDS_SQL;
    case "bash":
      return KEYWORDS_BASH;
    default:
      return null;
  }
}

export function tokenizeLine(line: string, lang: CodeLanguage = "ts"): CodeToken[] {
  if (lang === "plain" || line.length === 0) {
    return [{ kind: "plain", text: line }];
  }

  const keywords = getKeywords(lang);
  const tokens: CodeToken[] = [];
  let i = 0;

  while (i < line.length) {
    const ch = line[i];
    const next = line[i + 1];

    // Comments
    if ((lang === "py" || lang === "bash") && ch === "#") {
      tokens.push({ kind: "comment", text: line.slice(i) });
      break;
    }
    if (lang === "sql" && ch === "-" && next === "-") {
      tokens.push({ kind: "comment", text: line.slice(i) });
      break;
    }
    if (ch === "/" && next === "/") {
      tokens.push({ kind: "comment", text: line.slice(i) });
      break;
    }
    if (ch === "/" && next === "*") {
      const end = line.indexOf("*/", i + 2);
      const stop = end === -1 ? line.length : end + 2;
      tokens.push({ kind: "comment", text: line.slice(i, stop) });
      i = stop;
      continue;
    }

    // Strings
    if (ch === '"' || ch === "'" || ch === "`") {
      const quote = ch;
      let j = i + 1;
      while (j < line.length) {
        if (line[j] === "\\") {
          j += 2;
          continue;
        }
        if (line[j] === quote) {
          j += 1;
          break;
        }
        j += 1;
      }
      tokens.push({ kind: "string", text: line.slice(i, j) });
      i = j;
      continue;
    }

    // Numbers
    if (/\d/.test(ch)) {
      let j = i + 1;
      while (j < line.length && /[\d._xXbBoOa-fA-F]/.test(line[j])) j += 1;
      tokens.push({ kind: "number", text: line.slice(i, j) });
      i = j;
      continue;
    }

    // Identifiers / keywords
    if (/[A-Za-z_$]/.test(ch)) {
      let j = i + 1;
      while (j < line.length && /[A-Za-z0-9_$]/.test(line[j])) j += 1;
      const word = line.slice(i, j);
      if (keywords && (keywords.has(word) || (lang === "sql" && keywords.has(word.toUpperCase())))) {
        tokens.push({ kind: "keyword", text: word });
      } else if (line[j] === "(") {
        tokens.push({ kind: "func", text: word });
      } else if (/^[A-Z][A-Za-z0-9_]*$/.test(word)) {
        tokens.push({ kind: "type", text: word });
      } else {
        tokens.push({ kind: "plain", text: word });
      }
      i = j;
      continue;
    }

    // Operators
    if (/[=+\-*/%<>!&|?:]/.test(ch)) {
      let j = i + 1;
      while (j < line.length && /[=+\-*/%<>!&|?:]/.test(line[j])) j += 1;
      tokens.push({ kind: "operator", text: line.slice(i, j) });
      i = j;
      continue;
    }

    // Punctuation
    if (/[()[\]{}.,;]/.test(ch)) {
      tokens.push({ kind: "punct", text: ch });
      i += 1;
      continue;
    }

    // Whitespace / other
    let j = i + 1;
    while (j < line.length && /\s/.test(line[j])) j += 1;
    tokens.push({ kind: "plain", text: line.slice(i, j) });
    i = j;
  }

  return tokens;
}

export interface TokenPalette {
  bg: string;
  surface: string;
  border: string;
  text: string;
  muted: string;
  keyword: string;
  string: string;
  number: string;
  comment: string;
  type: string;
  func: string;
  operator: string;
  punct: string;
  focusBg: string;
  focusBorder: string;
  addBg: string;
  addText: string;
  removeBg: string;
  removeText: string;
}

export function defaultCodePalette(accent: string, ink: string): TokenPalette {
  return {
    bg: "#111318",
    surface: "#181B22",
    border: ink || "#2E3440",
    text: "#ECEFF4",
    muted: "#7B8499",
    keyword: "#C792EA",
    string: "#C3E88D",
    number: "#F78C6C",
    comment: "#676E95",
    type: "#FFCB6B",
    func: "#82AAFF",
    operator: "#89DDFF",
    punct: "#A6ACCD",
    focusBg: `${accent}26`,
    focusBorder: accent,
    addBg: "rgba(63, 185, 80, 0.18)",
    addText: "#7EE787",
    removeBg: "rgba(248, 81, 73, 0.18)",
    removeText: "#FFA198",
  };
}
