"use client";

import { Printer, Shuffle, Wand2 } from "lucide-react";
import { type ReactNode, useId, useMemo, useState } from "react";
import type { LessonGroup } from "@/components/exams/exam-center";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input, Label, Select } from "@/components/ui/input";
import { eligibleQuestions, type ExamQuestion } from "@/lib/exam/exam";
import { generateQuiz, MAX_VERSIONS, QUIZ_COUNT_OPTIONS, type QuizVersion, randomSeed } from "@/lib/teacher/quiz";
import { LETTERS } from "@/lib/teacher/lesson-plan";
import type { Difficulty } from "@/types/curriculum";

export interface QuizMarkup {
  prompt: ReactNode;
  choices: ReactNode[];
}

const DIFFICULTIES: { id: Difficulty | "all"; label: string }[] = [
  { id: "all", label: "All levels" },
  { id: "beginner", label: "Beginner" },
  { id: "intermediate", label: "Intermediate" },
  { id: "advanced", label: "Advanced" },
];

export function QuizBuilder({ bank, markup, groups }: { bank: ExamQuestion[]; markup: Record<string, QuizMarkup>; groups: LessonGroup[] }) {
  const id = useId();
  const [title, setTitle] = useState("Quiz");
  const [selected, setSelected] = useState<string[]>([]);
  const [difficulty, setDifficulty] = useState<Difficulty | "all">("all");
  const [count, setCount] = useState<number>(10);
  const [versions, setVersions] = useState(1);
  const [withKey, setWithKey] = useState(true);
  const [generated, setGenerated] = useState<{ versions: QuizVersion[]; seed: number; title: string; withKey: boolean } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const pool = useMemo(() => eligibleQuestions(bank, { lessonKeys: selected, difficulty }), [bank, selected, difficulty]);

  function toggle(keys: string[], on: boolean) {
    setSelected((s) => (on ? [...new Set([...s, ...keys])] : s.filter((k) => !keys.includes(k))));
  }

  function generate(seed = randomSeed()) {
    try {
      const vs = generateQuiz(bank, { lessonKeys: selected, count, difficulty, versions, seed });
      setGenerated({ versions: vs, seed, title: title.trim() || "Quiz", withKey });
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not create the quiz.");
    }
  }

  const byId = useMemo(() => new Map(bank.map((q) => [q.id, q])), [bank]);

  return (
    <div className="space-y-6">
      <Card className="space-y-5 p-4 sm:p-5 print:hidden">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="sm:col-span-2">
            <Label htmlFor={`${id}-title`}>Title</Label>
            <Input id={`${id}-title`} className="mt-1" maxLength={120} value={title} onChange={(e) => setTitle(e.target.value)} />
          </div>
          <div>
            <Label htmlFor={`${id}-diff`}>Difficulty</Label>
            <Select id={`${id}-diff`} className="mt-1" value={difficulty} onChange={(e) => setDifficulty(e.target.value as Difficulty | "all")}>
              {DIFFICULTIES.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.label}
                </option>
              ))}
            </Select>
          </div>
          <div>
            <Label htmlFor={`${id}-count`}>Number of items</Label>
            <Select id={`${id}-count`} className="mt-1" value={count} onChange={(e) => setCount(Number(e.target.value))}>
              {QUIZ_COUNT_OPTIONS.map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </Select>
          </div>
        </div>

        <fieldset>
          <legend className="mb-2 text-sm font-medium">Lessons to draw from</legend>
          <div className="grid gap-4 md:grid-cols-2">
            {groups.map((g) => {
              const keys = g.lessons.map((l) => l.key);
              const all = keys.every((k) => selected.includes(k));
              return (
                <div key={g.departmentName} className="rounded-lg border p-3">
                  <label className="flex items-center gap-2 text-sm font-medium">
                    <input type="checkbox" className="size-4 accent-[var(--primary)]" checked={all} onChange={(e) => toggle(keys, e.target.checked)} />
                    {g.departmentName}
                  </label>
                  <ul className="mt-2 space-y-1.5 pl-6">
                    {g.lessons.map((l) => (
                      <li key={l.key}>
                        <label className="flex items-start gap-2 text-sm">
                          <input
                            type="checkbox"
                            className="mt-0.5 size-4 shrink-0 accent-[var(--primary)]"
                            checked={selected.includes(l.key)}
                            onChange={(e) => toggle([l.key], e.target.checked)}
                          />
                          <span>
                            {l.title} <span className="text-muted-foreground">({l.questionCount})</span>
                          </span>
                        </label>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </fieldset>

        <div className="flex flex-wrap items-end gap-4">
          <div>
            <Label htmlFor={`${id}-ver`}>Versions</Label>
            <Select id={`${id}-ver`} className="mt-1 w-40" value={versions} onChange={(e) => setVersions(Number(e.target.value))}>
              {Array.from({ length: MAX_VERSIONS }, (_, i) => i + 1).map((v) => (
                <option key={v} value={v}>
                  {v === 1 ? "1 version" : `${v} versions (A–${String.fromCharCode(64 + v)})`}
                </option>
              ))}
            </Select>
          </div>
          <label className="flex h-10 items-center gap-2 text-sm">
            <input type="checkbox" className="size-4 accent-[var(--primary)]" checked={withKey} onChange={(e) => setWithKey(e.target.checked)} />
            Include answer key (printed on a separate page)
          </label>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Button onClick={() => generate()} disabled={pool.length === 0}>
            <Wand2 /> Create quiz
          </Button>
          <p className="text-sm text-muted-foreground" aria-live="polite">
            {selected.length === 0
              ? "Select at least one lesson."
              : `${pool.length} matching question${pool.length === 1 ? "" : "s"}${pool.length < count ? ` — the quiz will have ${pool.length}` : ""}.`}
          </p>
        </div>
        {error && (
          <p role="alert" className="text-sm text-danger">
            {error}
          </p>
        )}
        <p className="text-xs text-muted-foreground">
          Items come from MathMentor lessons. Their mathematics is checked by automated tests, but the lessons are pending expert review — read
          every item before giving the quiz. Versions contain the same items in a different order with shuffled choices.
        </p>
      </Card>

      {generated && (
        <section aria-label="Quiz preview" className="space-y-4">
          <div className="flex flex-wrap items-center gap-2 print:hidden">
            <Button onClick={() => window.print()}>
              <Printer /> Print
            </Button>
            <Button variant="outline" onClick={() => generate()}>
              <Shuffle /> Reshuffle
            </Button>
            <p className="text-sm text-muted-foreground">
              Set code <span className="font-mono">{generated.seed}</span> — note it to recreate this quiz with the same settings.
            </p>
          </div>

          {generated.versions.map((v, vi) => (
            <article key={v.label} className={vi > 0 ? "break-before-page" : undefined}>
              <Card className="p-5 sm:p-8 print:border-0 print:p-0 print:shadow-none">
                <header className="mb-4 border-b pb-3">
                  <h2 className="text-xl font-semibold">
                    {generated.title}
                    {generated.versions.length > 1 && <span className="font-normal"> — Version {v.label}</span>}
                  </h2>
                  <div className="mt-3 grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
                    {["Name", "Section", "Date", `Score: ______ / ${v.items.length}`].map((f) => (
                      <p key={f}>{f.startsWith("Score") ? f : `${f}: ____________________________`}</p>
                    ))}
                  </div>
                  <p className="mt-3 text-sm">Directions: Choose the letter of the correct answer.</p>
                </header>
                <ol className="space-y-4">
                  {v.items.map((item, i) => {
                    const m = markup[item.questionId];
                    return (
                      <li key={item.questionId} className="break-inside-avoid">
                        <div className="flex gap-2">
                          <span className="font-medium">{i + 1}.</span>
                          <div className="min-w-0 flex-1">
                            <div>{m?.prompt ?? byId.get(item.questionId)?.prompt}</div>
                            <ol className="mt-1.5 grid gap-x-6 gap-y-1 sm:grid-cols-2">
                              {item.choiceOrder.map((orig, pos) => (
                                <li key={pos} className="flex gap-1.5">
                                  <span className="font-medium">{LETTERS[pos]}.</span>
                                  <span>{m?.choices[orig]}</span>
                                </li>
                              ))}
                            </ol>
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ol>
              </Card>
            </article>
          ))}

          {generated.withKey && (
            <article className="break-before-page">
              <Card className="p-5 sm:p-8 print:border-0 print:p-0 print:shadow-none">
                <h2 className="mb-3 text-lg font-semibold">Answer key — {generated.title}</h2>
                <div className="grid gap-6 sm:grid-cols-3">
                  {generated.versions.map((v) => (
                    <div key={v.label}>
                      {generated.versions.length > 1 && <h3 className="mb-1 font-medium">Version {v.label}</h3>}
                      <ol className="space-y-0.5 font-mono text-sm">
                        {v.items.map((item, i) => (
                          <li key={item.questionId}>
                            {String(i + 1).padStart(2, " ")}. {LETTERS[item.answerPosition]}
                          </li>
                        ))}
                      </ol>
                    </div>
                  ))}
                </div>
                <p className="mt-4 text-xs text-muted-foreground">Set code {generated.seed}</p>
              </Card>
            </article>
          )}
        </section>
      )}
    </div>
  );
}
