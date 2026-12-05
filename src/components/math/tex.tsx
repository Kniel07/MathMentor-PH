import katex from "katex";
import { cn } from "@/lib/utils";

/**
 * Renders a LaTeX string with KaTeX. Works in Server and Client
 * Components (no hooks), so lesson math is rendered to HTML on the server
 * and ships no KaTeX JavaScript to the browser.
 *
 * Content is authored by MathMentor and validated in tests under strict
 * mode; `trust: false` (the default) blocks \href, \includegraphics, etc.
 */
export function Tex({ math, display = false, className }: { math: string; display?: boolean; className?: string }) {
  const html = katex.renderToString(math, {
    displayMode: display,
    throwOnError: false,
    strict: "ignore",
    output: "htmlAndMathml", // MathML keeps equations readable by screen readers
  });
  return (
    <span
      className={cn(display ? "math-display block" : "", className)}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
