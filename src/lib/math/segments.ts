/**
 * Splits text containing `$inline$` and `$$display$$` LaTeX into segments.
 * A backslash-escaped dollar (`\$`) is treated as a literal dollar sign.
 * Unterminated delimiters are left as plain text rather than throwing,
 * so malformed content degrades gracefully.
 */
export type MathSegment =
  | { type: "text"; value: string }
  | { type: "inline"; value: string }
  | { type: "display"; value: string };

export function splitMath(input: string): MathSegment[] {
  const segments: MathSegment[] = [];
  let text = "";
  let i = 0;

  const flushText = () => {
    if (text) segments.push({ type: "text", value: text });
    text = "";
  };

  while (i < input.length) {
    const ch = input[i];
    if (ch === "\\" && input[i + 1] === "$") {
      text += "$";
      i += 2;
      continue;
    }
    if (ch === "$") {
      const display = input[i + 1] === "$";
      const delim = display ? "$$" : "$";
      const start = i + delim.length;
      const end = findClosing(input, start, delim);
      if (end === -1) {
        text += input.slice(i);
        break;
      }
      flushText();
      segments.push({ type: display ? "display" : "inline", value: input.slice(start, end).trim() });
      i = end + delim.length;
      continue;
    }
    text += ch;
    i += 1;
  }
  flushText();
  return segments;
}

function findClosing(input: string, from: number, delim: string): number {
  let j = from;
  while (j < input.length) {
    if (input[j] === "\\") {
      j += 2; // skip escaped character inside math (e.g. \$ or \\)
      continue;
    }
    if (input.startsWith(delim, j)) {
      // For inline math, don't treat the first `$` of a `$$` as a closer.
      if (delim === "$" && input[j + 1] === "$") return -1;
      return j;
    }
    j += 1;
  }
  return -1;
}
