import { Fragment, type ReactNode } from "react";
import { splitMath } from "@/lib/math/segments";
import { cn } from "@/lib/utils";
import { Tex } from "./tex";

/**
 * Renders lightweight Markdown with LaTeX:
 * paragraphs (blank line), **bold**, *italic*, `$inline$`, and `$$display$$`.
 * Intentionally small — lesson content does not need full Markdown, and a
 * tiny renderer avoids injecting raw HTML.
 */
export function MathText({ text, className, inline = false }: { text: string; className?: string; inline?: boolean }) {
  if (inline) return <span className={className}>{renderInline(text)}</span>;
  const paragraphs = text.split(/\n{2,}/);
  return (
    <div className={cn("space-y-3 leading-relaxed", className)}>
      {paragraphs.map((p, i) => (
        <p key={i}>{renderInline(p)}</p>
      ))}
    </div>
  );
}

function renderInline(text: string): ReactNode[] {
  return splitMath(text).map((seg, i) => {
    if (seg.type === "inline") return <Tex key={i} math={seg.value} />;
    if (seg.type === "display") return <Tex key={i} math={seg.value} display />;
    return <Fragment key={i}>{renderEmphasis(seg.value)}</Fragment>;
  });
}

function renderEmphasis(text: string): ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*|\*[^*\s][^*]*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return <strong key={i} className="font-semibold">{part.slice(2, -2)}</strong>;
    }
    if (part.startsWith("*") && part.endsWith("*") && part.length > 2) {
      return <em key={i}>{part.slice(1, -1)}</em>;
    }
    return <Fragment key={i}>{part}</Fragment>;
  });
}
