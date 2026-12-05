"use client";

import { Trophy } from "lucide-react";
import { useState } from "react";
import { QuestionCard, type QuestionCardProps } from "./question-card";

type QuizItem = Omit<QuestionCardProps, "onChecked" | "number">;

/** Short end-of-lesson quiz with a running score. */
export function LessonQuiz({ items }: { items: QuizItem[] }) {
  const [results, setResults] = useState<Record<string, boolean>>({});
  const answered = Object.keys(results).length;
  const score = Object.values(results).filter(Boolean).length;

  return (
    <div className="space-y-3">
      {items.map((q, i) => (
        <QuestionCard
          key={q.id}
          {...q}
          number={i + 1}
          onChecked={(c) => setResults((r) => (q.id in r ? r : { ...r, [q.id]: c }))}
        />
      ))}
      <div className="flex items-center gap-3 rounded-xl border bg-primary-soft p-4 text-sm" role="status">
        <Trophy className="size-5 text-primary" aria-hidden />
        {answered < items.length ? (
          <span>
            {answered} of {items.length} answered. Your first answer to each question counts toward topic mastery.
          </span>
        ) : (
          <span className="font-medium">
            Quiz complete: {score} / {items.length} correct on first attempt.
          </span>
        )}
      </div>
    </div>
  );
}
