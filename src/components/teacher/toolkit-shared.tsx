"use client";

import { AlertCircle, AlertTriangle, ArrowLeft, Check, Copy, Lightbulb } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export type Issue = { severity: "error" | "warning" | "tip"; message: string };

const ISSUE_STYLE = {
  error: { icon: AlertCircle, className: "text-danger", label: "Required" },
  warning: { icon: AlertTriangle, className: "text-warning", label: "Check" },
  tip: { icon: Lightbulb, className: "text-muted-foreground", label: "Tip" },
} as const;

export function IssueList({ issues, className }: { issues: Issue[]; className?: string }) {
  if (issues.length === 0) return null;
  return (
    <ul className={cn("space-y-1.5 text-sm", className)}>
      {issues.map((i, k) => {
        const s = ISSUE_STYLE[i.severity];
        return (
          <li key={k} className="flex gap-2">
            <s.icon aria-hidden className={cn("mt-0.5 size-4 shrink-0", s.className)} />
            <span>
              <span className="sr-only">{s.label}: </span>
              {i.message}
            </span>
          </li>
        );
      })}
    </ul>
  );
}

/** Copies text to the clipboard and shows "Copied" briefly. */
export function CopyButton({ text, label = "Copy", className, size = "sm" }: { text: string; label?: string; className?: string; size?: "sm" | "default" }) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);
  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setState("copied");
    } catch {
      setState("failed");
    }
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setState("idle"), 2000);
  }
  return (
    <Button variant="outline" size={size} onClick={copy} disabled={!text} className={className}>
      {state === "copied" ? <Check /> : <Copy />}
      <span aria-live="polite">{state === "copied" ? "Copied" : state === "failed" ? "Copy failed" : label}</span>
    </Button>
  );
}

/** Saves text as a file on the device. */
export function downloadText(filename: string, text: string, type = "text/markdown") {
  const url = URL.createObjectURL(new Blob([text], { type: `${type};charset=utf-8` }));
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export function safeFilename(name: string, ext: string): string {
  const base = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
  return `${base || "untitled"}.${ext}`;
}

export function BackToToolkit() {
  return (
    <Link href="/teacher-toolkit" className="mb-3 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground print:hidden">
      <ArrowLeft className="size-4" aria-hidden /> Teacher Toolkit
    </Link>
  );
}

export function formatDate(iso: string): string {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? "" : d.toLocaleDateString("en-PH", { month: "short", day: "numeric", year: "numeric" });
}
