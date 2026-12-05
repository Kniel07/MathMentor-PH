"use client";

import { useEffect } from "react";
import { updateLocalState } from "@/lib/data/local-store";
import { withSession } from "@/lib/data/local-state";

const MIN_SECONDS = 15;
const MAX_SECONDS = 60 * 60;

/** Records visible time spent on a word problem as a study session. */
export function ProblemTracker({ title }: { title: string }) {
  useEffect(() => {
    const startedAt = new Date().toISOString();
    let visibleMs = 0;
    let since: number | null = document.visibilityState === "visible" ? Date.now() : null;
    const onVisibility = () => {
      if (document.visibilityState === "visible") since = Date.now();
      else if (since !== null) {
        visibleMs += Date.now() - since;
        since = null;
      }
    };
    const flush = () => {
      if (since !== null) {
        visibleMs += Date.now() - since;
        since = Date.now();
      }
      const seconds = Math.min(MAX_SECONDS, Math.round(visibleMs / 1000));
      visibleMs = 0;
      if (seconds >= MIN_SECONDS) {
        updateLocalState((s) => withSession(s, { startedAt, durationSeconds: seconds, activity: "word_problem", label: title }));
      }
    };
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pagehide", flush);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pagehide", flush);
      flush();
    };
  }, [title]);
  return null;
}
