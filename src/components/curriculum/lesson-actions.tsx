"use client";

import { Bookmark, BookmarkCheck, CheckCircle2, Circle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { updateLocalState, useHydrated, useLocalState } from "@/lib/data/local-store";
import { withBookmarkToggled, withLessonCompleted } from "@/lib/data/local-state";

export function BookmarkButton({
  bookmarkKey,
  type,
  title,
  href,
}: {
  bookmarkKey: string;
  type: "lesson" | "word_problem";
  title: string;
  href: string;
}) {
  const state = useLocalState();
  const hydrated = useHydrated();
  const saved = state.bookmarks.some((b) => b.key === bookmarkKey);
  return (
    <Button
      variant="outline"
      size="sm"
      disabled={!hydrated}
      aria-pressed={saved}
      onClick={() =>
        updateLocalState((s) =>
          withBookmarkToggled(s, { key: bookmarkKey, type, title, href, createdAt: new Date().toISOString() }),
        )
      }
    >
      {saved ? <BookmarkCheck className="text-primary" /> : <Bookmark />}
      {saved ? "Bookmarked" : "Bookmark"}
    </Button>
  );
}

export function MarkCompleteButton({ lessonKey, title }: { lessonKey: string; title: string }) {
  const state = useLocalState();
  const hydrated = useHydrated();
  const done = state.lessonProgress[lessonKey]?.status === "completed";
  return (
    <Button
      variant={done ? "secondary" : "default"}
      disabled={!hydrated || done}
      onClick={() => updateLocalState((s) => withLessonCompleted(s, lessonKey, title, new Date().toISOString()))}
    >
      {done ? <CheckCircle2 /> : <Circle />}
      {done ? "Lesson completed" : "Mark lesson as completed"}
    </Button>
  );
}
