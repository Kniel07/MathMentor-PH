"use client";

import { useEffect } from "react";
import { updateLocalState } from "@/lib/data/local-store";
import { withLessonVisit, withSession } from "@/lib/data/local-state";

/** Sessions shorter than this are not recorded (accidental opens). */
const MIN_SESSION_SECONDS = 15;
/** Cap a single session so a forgotten open tab doesn't inflate study time. */
const MAX_SESSION_SECONDS = 60 * 60;

/**
 * Records a lesson visit and the time the lesson tab was actually visible.
 * Renders nothing.
 */
export function LessonTracker({ lessonKey, title }: { lessonKey: string; title: string }) {
  useEffect(() => {
    updateLocalState((s) => withLessonVisit(s, lessonKey, title, new Date().toISOString()));

    const startedAt = new Date().toISOString();
    let visibleMs = 0;
    let since = document.visibilityState === "visible" ? Date.now() : null;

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
      const seconds = Math.min(MAX_SESSION_SECONDS, Math.round(visibleMs / 1000));
      visibleMs = 0;
      if (seconds >= MIN_SESSION_SECONDS) {
        updateLocalState((s) => withSession(s, { startedAt, durationSeconds: seconds, activity: "lesson", label: title }));
      }
    };

    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pagehide", flush);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pagehide", flush);
      flush();
    };
  }, [lessonKey, title]);

  return null;
}
