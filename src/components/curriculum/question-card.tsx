"use client";

import { CheckCircle2, XCircle } from "lucide-react";
import { useId, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { updateLocalState } from "@/lib/data/local-store";
import { withAnswer } from "@/lib/data/local-state";
import { cn } from "@/lib/utils";
import type { Difficulty } from "@/types/curriculum";

export interface QuestionCardProps {
  id: string;
  number: number;
  /** Pre-rendered (server-side KaTeX) prompt, choices and explanation. */
  prompt: ReactNode;
  choices: ReactNode[];
  explanation: ReactNode;
  correctIndex: number;
  difficulty: Difficulty;
  topicKey: string;
  subjectKey: string;
  /** Called once with the result of the first check (used by quizzes). */
  onChecked?: (correct: boolean) => void;
}

/**
 * Multiple-choice item with immediate feedback. The first check is
 * recorded as mastery evidence; later attempts are practice only.
 *
 * Note (initial phase): answer keys ship with static content. In the
 * backend phase grading moves server-side so keys are never sent to the
 * browser (see docs/ARCHITECTURE.md §4.3).
 */
export function QuestionCard(p: QuestionCardProps) {
  const [selected, setSelected] = useState<number | null>(null);
  const [checked, setChecked] = useState(false);
  const [recorded, setRecorded] = useState(false);
  const groupId = useId();
  const correct = selected === p.correctIndex;

  function check() {
    if (selected === null) return;
    setChecked(true);
    if (!recorded) {
      setRecorded(true);
      updateLocalState((s) =>
        withAnswer(s, {
          questionId: p.id,
          topicKey: p.topicKey,
          subjectKey: p.subjectKey,
          difficulty: p.difficulty,
          correct: selected === p.correctIndex,
          answeredAt: new Date().toISOString(),
        }),
      );
      p.onChecked?.(selected === p.correctIndex);
    }
  }

  return (
    <fieldset className="rounded-xl border bg-card p-4">
      <legend className="sr-only">Question {p.number}</legend>
      <div className="mb-3 flex gap-2">
        <span className="font-semibold text-muted-foreground">{p.number}.</span>
        <div id={`${groupId}-prompt`}>{p.prompt}</div>
      </div>
      <div role="radiogroup" aria-labelledby={`${groupId}-prompt`} className="grid gap-2 sm:grid-cols-2">
        {p.choices.map((choice, i) => {
          const isSel = selected === i;
          const showRight = checked && i === p.correctIndex;
          const showWrong = checked && isSel && !correct;
          return (
            <label
              key={i}
              className={cn(
                "flex cursor-pointer items-center gap-3 rounded-lg border px-3 py-2.5 text-sm transition-colors",
                isSel && !checked && "border-primary bg-primary-soft",
                showRight && "border-success bg-success-soft",
                showWrong && "border-danger bg-danger-soft",
                !isSel && !showRight && "hover:bg-muted",
              )}
            >
              <input
                type="radio"
                name={groupId}
                className="accent-[var(--primary)]"
                checked={isSel}
                onChange={() => {
                  setSelected(i);
                  setChecked(false);
                }}
              />
              <span className="font-medium text-muted-foreground">{String.fromCharCode(65 + i)}.</span>
              <span>{choice}</span>
            </label>
          );
        })}
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <Button size="sm" onClick={check} disabled={selected === null}>
          Check answer
        </Button>
        {checked && (
          <p role="status" className={cn("flex items-center gap-1.5 text-sm font-medium", correct ? "text-success" : "text-danger")}>
            {correct ? <CheckCircle2 className="size-4" /> : <XCircle className="size-4" />}
            {correct ? "Correct" : "Not quite — review the explanation"}
          </p>
        )}
      </div>
      {checked && <div className="mt-3 rounded-lg bg-muted p-3 text-sm">{p.explanation}</div>}
    </fieldset>
  );
}
