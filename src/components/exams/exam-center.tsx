"use client";

import { AlertTriangle, CheckCircle2, ChevronLeft, ChevronRight, Clock, History, RotateCcw, XCircle } from "lucide-react";
import { type ReactNode, useEffect, useId, useMemo, useRef, useState } from "react";
import { MasteryChip } from "@/components/dashboard/mastery-chip";
import { DifficultyBadge } from "@/components/shared/badges";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label, Select } from "@/components/ui/input";
import { describeTopic } from "@/lib/data/curriculum";
import { withExamAttempt } from "@/lib/data/local-state";
import { updateLocalState, useHydrated, useLocalState } from "@/lib/data/local-store";
import {
  createExam,
  eligibleQuestions,
  EXAM_COUNT_OPTIONS,
  EXAM_TIME_OPTIONS,
  type Exam,
  type ExamAnswers,
  type ExamConfig,
  type ExamQuestion,
  type ExamResult,
  formatClock,
  gradeExam,
  mulberry32,
  secondsRemaining,
} from "@/lib/exam/exam";
import { levelForPercent } from "@/lib/mastery/mastery";
import { cn } from "@/lib/utils";
import type { Difficulty } from "@/types/curriculum";
import type { ExamAttempt } from "@/types/progress";

export interface RenderedQuestion {
  prompt: ReactNode;
  choices: ReactNode[];
  explanation: ReactNode;
}

export interface LessonGroup {
  departmentName: string;
  lessons: { key: string; title: string; questionCount: number }[];
}

type Phase =
  | { name: "setup" }
  | { name: "running"; exam: Exam }
  | { name: "results"; exam: Exam; answers: ExamAnswers; result: ExamResult; attempt: ExamAttempt; newEvidence: number };

const DIFFICULTIES: (Difficulty | "all")[] = ["all", "beginner", "intermediate", "advanced"];

/**
 * Practice Examination Center: configure → take (timed or untimed) → review.
 * Grading happens on this device; the page says so plainly.
 */
export function ExamCenter({
  bank,
  rendered,
  groups,
}: {
  bank: ExamQuestion[];
  rendered: Record<string, RenderedQuestion>;
  groups: LessonGroup[];
}) {
  const [phase, setPhase] = useState<Phase>({ name: "setup" });
  const allKeys = useMemo(() => groups.flatMap((g) => g.lessons.map((l) => l.key)), [groups]);
  const [config, setConfig] = useState<ExamConfig>({
    lessonKeys: allKeys,
    count: 10,
    timeLimitMinutes: 10,
    difficulty: "all",
  });

  function start() {
    const seed = crypto.getRandomValues(new Uint32Array(1))[0];
    setPhase({ name: "running", exam: createExam(bank, config, mulberry32(seed)) });
    window.scrollTo({ top: 0 });
  }

  function finish(exam: Exam, answers: ExamAnswers, timedOut: boolean) {
    const result = gradeExam(bank, exam, answers);
    const finishedAt = new Date();
    const byId = new Map(bank.map((q) => [q.id, q]));
    const attempt: ExamAttempt = {
      id: `exam-${finishedAt.getTime()}`,
      startedAt: exam.startedAt,
      finishedAt: finishedAt.toISOString(),
      durationSeconds: Math.max(0, Math.round((finishedAt.getTime() - new Date(exam.startedAt).getTime()) / 1000)),
      timeLimitMinutes: exam.config.timeLimitMinutes,
      timedOut,
      scopeLabel: scopeLabel(exam.config.lessonKeys, allKeys, groups),
      total: result.total,
      correct: result.correct,
      questionIds: exam.questionIds,
    };
    // Unanswered items are not evidence of anything, so they are not recorded.
    const evidence = result.items
      .filter((it) => it.chosenIndex !== null)
      .map((it) => {
        const q = byId.get(it.questionId)!;
        return {
          questionId: q.id,
          topicKey: q.topicKey,
          subjectKey: q.subjectKey,
          difficulty: q.difficulty,
          correct: it.correct,
          answeredAt: attempt.finishedAt,
        };
      });
    let newEvidence = 0;
    updateLocalState((s) => {
      const next = withExamAttempt(s, attempt, evidence);
      newEvidence = next.evidence.length - s.evidence.length;
      return next;
    });
    setPhase({ name: "results", exam, answers, result, attempt, newEvidence });
    window.scrollTo({ top: 0 });
  }

  if (phase.name === "running") {
    return (
      <ExamRunner
        key={phase.exam.startedAt}
        exam={phase.exam}
        bank={bank}
        rendered={rendered}
        onFinish={(answers, timedOut) => finish(phase.exam, answers, timedOut)}
      />
    );
  }

  if (phase.name === "results") {
    return (
      <ExamResults
        phase={phase}
        bank={bank}
        rendered={rendered}
        onRetake={start}
        onNew={() => setPhase({ name: "setup" })}
      />
    );
  }

  return <ExamSetup config={config} setConfig={setConfig} bank={bank} groups={groups} allKeys={allKeys} onStart={start} />;
}

function scopeLabel(keys: string[], allKeys: string[], groups: LessonGroup[]): string {
  if (keys.length === allKeys.length) return "All lessons";
  const titles = groups.flatMap((g) => g.lessons).filter((l) => keys.includes(l.key)).map((l) => l.title);
  return titles.length === 1 ? titles[0] : `${titles.length} lessons`;
}

/* ───────────────────────────── Setup ───────────────────────────── */

function ExamSetup({
  config,
  setConfig,
  bank,
  groups,
  allKeys,
  onStart,
}: {
  config: ExamConfig;
  setConfig: (c: ExamConfig) => void;
  bank: ExamQuestion[];
  groups: LessonGroup[];
  allKeys: string[];
  onStart: () => void;
}) {
  const id = useId();
  const available = eligibleQuestions(bank, config).length;
  const willAsk = Math.min(config.count, available);
  const selected = new Set(config.lessonKeys);
  const toggle = (key: string) =>
    setConfig({
      ...config,
      lessonKeys: selected.has(key) ? config.lessonKeys.filter((k) => k !== key) : [...config.lessonKeys, key],
    });

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <Card>
        <CardHeader>
          <CardTitle>Set up a practice exam</CardTitle>
          <CardDescription>
            Questions are drawn at random from the lessons you choose, and the answer choices are shuffled.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <fieldset>
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <legend className="text-sm font-medium">Lessons</legend>
              <div className="flex gap-2">
                <Button variant="ghost" size="sm" onClick={() => setConfig({ ...config, lessonKeys: allKeys })}>
                  Select all
                </Button>
                <Button variant="ghost" size="sm" onClick={() => setConfig({ ...config, lessonKeys: [] })}>
                  Clear
                </Button>
              </div>
            </div>
            <div className="space-y-4">
              {groups.map((g) => (
                <div key={g.departmentName}>
                  <p className="mb-1 text-xs font-semibold tracking-wide text-muted-foreground uppercase">{g.departmentName}</p>
                  <ul className="space-y-1">
                    {g.lessons.map((l) => (
                      <li key={l.key}>
                        <label className="flex cursor-pointer items-start gap-3 rounded-lg px-2 py-2 hover:bg-muted">
                          <input
                            type="checkbox"
                            className="mt-0.5 size-4 accent-[var(--primary)]"
                            checked={selected.has(l.key)}
                            onChange={() => toggle(l.key)}
                          />
                          <span className="flex-1 text-sm">{l.title}</span>
                          <span className="text-xs text-muted-foreground">{l.questionCount} q</span>
                        </label>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </fieldset>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <Label htmlFor={`${id}-count`}>Questions</Label>
              <Select
                id={`${id}-count`}
                className="mt-1"
                value={config.count}
                onChange={(e) => setConfig({ ...config, count: Number(e.target.value) })}
              >
                {EXAM_COUNT_OPTIONS.map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <Label htmlFor={`${id}-time`}>Time limit</Label>
              <Select
                id={`${id}-time`}
                className="mt-1"
                value={config.timeLimitMinutes ?? "none"}
                onChange={(e) =>
                  setConfig({ ...config, timeLimitMinutes: e.target.value === "none" ? null : Number(e.target.value) })
                }
              >
                {EXAM_TIME_OPTIONS.map((t) => (
                  <option key={t ?? "none"} value={t ?? "none"}>
                    {t === null ? "No time limit" : `${t} minutes`}
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <Label htmlFor={`${id}-diff`}>Difficulty</Label>
              <Select
                id={`${id}-diff`}
                className="mt-1"
                value={config.difficulty}
                onChange={(e) => setConfig({ ...config, difficulty: e.target.value as Difficulty | "all" })}
              >
                {DIFFICULTIES.map((d) => (
                  <option key={d} value={d}>
                    {d === "all" ? "All levels" : d[0].toUpperCase() + d.slice(1)}
                  </option>
                ))}
              </Select>
            </div>
          </div>

          <div className="flex flex-col gap-3 rounded-lg bg-muted p-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm" aria-live="polite">
              {available === 0 ? (
                "No questions match. Select at least one lesson or change the difficulty."
              ) : (
                <>
                  <strong>{willAsk}</strong> {willAsk === 1 ? "question" : "questions"}
                  {willAsk < config.count && ` (only ${available} available)`}
                  {config.timeLimitMinutes !== null && <> · {config.timeLimitMinutes} minutes</>}
                </>
              )}
            </p>
            <Button onClick={onStart} disabled={available === 0}>
              Start exam <ChevronRight />
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="space-y-4">
        <ExamHistory />
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">About practice exams</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm text-muted-foreground">
            <p>Answers are checked on this device. Official, server-graded exams arrive with the backend phase.</p>
            <p>
              Your answers count toward mastery the first time you answer each question, whether in a lesson or here.
              Unanswered questions are not counted.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function ExamHistory() {
  const hydrated = useHydrated();
  const state = useLocalState();
  const attempts = [...state.examAttempts].reverse().slice(0, 8);
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-sm">
          <History className="size-4" aria-hidden /> Recent attempts
        </CardTitle>
      </CardHeader>
      <CardContent>
        {!hydrated ? (
          <p className="text-sm text-muted-foreground">Loading…</p>
        ) : attempts.length === 0 ? (
          <p className="text-sm text-muted-foreground">No exams yet. Your results will appear here.</p>
        ) : (
          <ul className="divide-y text-sm">
            {attempts.map((a) => {
              const pct = Math.round((a.correct / Math.max(1, a.total)) * 100);
              return (
                <li key={a.id} className="flex items-center justify-between gap-3 py-2">
                  <span className="min-w-0">
                    <span className="block truncate font-medium">{a.scopeLabel}</span>
                    <span className="text-xs text-muted-foreground">
                      {new Date(a.finishedAt).toLocaleDateString("en-PH", { month: "short", day: "numeric" })} ·{" "}
                      {formatClock(a.durationSeconds)}
                      {a.timedOut && " · time ran out"}
                    </span>
                  </span>
                  <span className="shrink-0 text-right font-mono">
                    {a.correct}/{a.total} <span className="text-muted-foreground">({pct}%)</span>
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}

/* ───────────────────────────── Runner ───────────────────────────── */

function ExamRunner({
  exam,
  bank,
  rendered,
  onFinish,
}: {
  exam: Exam;
  bank: ExamQuestion[];
  rendered: Record<string, RenderedQuestion>;
  onFinish: (answers: ExamAnswers, timedOut: boolean) => void;
}) {
  const [answers, setAnswers] = useState<ExamAnswers>(() => exam.questionIds.map(() => null));
  const [index, setIndex] = useState(0);
  const [confirming, setConfirming] = useState(false);
  const [now, setNow] = useState(() => new Date());
  const finished = useRef(false);
  const groupId = useId();
  const headingRef = useRef<HTMLHeadingElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);

  const limit = exam.config.timeLimitMinutes;
  const remaining = limit === null ? null : secondsRemaining(exam.startedAt, limit, now);
  const unanswered = answers.filter((a) => a === null).length;
  const qid = exam.questionIds[index];
  const q = bank.find((x) => x.id === qid)!;
  const r = rendered[qid];
  const order = exam.choiceOrders[index];

  // Ticking clock; computed from the deadline so it stays correct if the tab sleeps.
  useEffect(() => {
    if (limit === null) return;
    const t = setInterval(() => setNow(new Date()), 500);
    return () => clearInterval(t);
  }, [limit]);

  // Auto-submit when time runs out.
  useEffect(() => {
    if (remaining === 0 && !finished.current) {
      finished.current = true;
      onFinish(answers, true);
    }
  }, [remaining, answers, onFinish]);

  // Warn before leaving mid-exam.
  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, []);

  function go(i: number) {
    setIndex(i);
    setConfirming(false);
    // Move focus for screen readers without letting the browser scroll the
    // prompt under the sticky timer bar; scroll the card (with a top margin) instead.
    headingRef.current?.focus({ preventScroll: true });
    cardRef.current?.scrollIntoView({ block: "start" });
  }

  function submit() {
    if (finished.current) return;
    if (unanswered > 0 && !confirming) return setConfirming(true);
    finished.current = true;
    onFinish(answers, false);
  }

  const lowTime = remaining !== null && remaining <= 60;

  return (
    <div className="mx-auto max-w-3xl">
      <div className="sticky top-[calc(3.5rem+env(safe-area-inset-top))] z-10 -mx-4 mb-4 flex items-center justify-between gap-3 border-b bg-background/95 px-4 py-2 backdrop-blur lg:top-0">
        <p className="text-sm font-medium">
          Question {index + 1} of {exam.questionIds.length}
          <span className="ml-2 text-muted-foreground">· {exam.questionIds.length - unanswered} answered</span>
        </p>
        {remaining !== null && (
          <p
            className={cn(
              "flex items-center gap-1.5 rounded-md px-2 py-1 font-mono text-sm",
              lowTime ? "bg-danger-soft text-danger" : "bg-muted",
            )}
            aria-label={`Time remaining ${formatClock(remaining)}`}
          >
            <Clock className="size-4" aria-hidden /> {formatClock(remaining)}
          </p>
        )}
      </div>
      {lowTime && (
        <p className="sr-only" role="alert">
          Less than one minute remaining.
        </p>
      )}

      <Card ref={cardRef} className="scroll-mt-[calc(7rem+env(safe-area-inset-top))] p-4 sm:p-6 lg:scroll-mt-16">
        <div className="mb-3 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          <DifficultyBadge difficulty={q.difficulty} />
          <span>{q.lessonTitle}</span>
        </div>
        <h2 ref={headingRef} tabIndex={-1} id={`${groupId}-prompt`} className="mb-4 text-base font-medium outline-none">
          {r.prompt}
        </h2>
        <div role="radiogroup" aria-labelledby={`${groupId}-prompt`} className="grid gap-2">
          {order.map((orig, shown) => {
            const isSel = answers[index] === shown;
            return (
              <label
                key={orig}
                className={cn(
                  "flex min-h-12 cursor-pointer items-center gap-3 rounded-lg border px-3 py-2.5 text-sm transition-colors",
                  isSel ? "border-primary bg-primary-soft" : "hover:bg-muted",
                )}
              >
                <input
                  type="radio"
                  name={`${groupId}-${index}`}
                  className="accent-[var(--primary)]"
                  checked={isSel}
                  onChange={() => setAnswers((a) => a.map((v, i) => (i === index ? shown : v)))}
                />
                <span className="font-medium text-muted-foreground">{String.fromCharCode(65 + shown)}.</span>
                <span>{r.choices[orig]}</span>
              </label>
            );
          })}
        </div>
        {answers[index] !== null && (
          <Button
            variant="link"
            size="sm"
            className="mt-2 px-0"
            onClick={() => setAnswers((a) => a.map((v, i) => (i === index ? null : v)))}
          >
            Clear answer
          </Button>
        )}

        <div className="mt-6 flex items-center justify-between gap-2">
          <Button variant="outline" onClick={() => go(index - 1)} disabled={index === 0}>
            <ChevronLeft /> Previous
          </Button>
          {index < exam.questionIds.length - 1 ? (
            <Button onClick={() => go(index + 1)}>
              Next <ChevronRight />
            </Button>
          ) : (
            <Button onClick={submit}>Submit exam</Button>
          )}
        </div>
      </Card>

      <nav aria-label="Questions" className="mt-4">
        <ol className="flex flex-wrap gap-2">
          {exam.questionIds.map((id, i) => (
            <li key={id}>
              <button
                type="button"
                onClick={() => go(i)}
                aria-current={i === index ? "step" : undefined}
                aria-label={`Question ${i + 1}${answers[i] === null ? ", unanswered" : ", answered"}`}
                className={cn(
                  "grid size-10 place-items-center rounded-lg border text-sm font-medium transition-colors",
                  answers[i] !== null && "border-primary/40 bg-primary-soft text-primary",
                  i === index && "ring-2 ring-ring ring-offset-2 ring-offset-background",
                )}
              >
                {i + 1}
              </button>
            </li>
          ))}
        </ol>
      </nav>

      <div className="mt-6">
        {confirming ? (
          <div role="alert" className="rounded-lg border border-warning bg-warning-soft p-4 text-sm">
            <p className="flex items-center gap-2 font-medium">
              <AlertTriangle className="size-4" aria-hidden /> {unanswered} {unanswered === 1 ? "question is" : "questions are"}{" "}
              unanswered.
            </p>
            <p className="mt-1">Unanswered questions are marked wrong. Submit anyway?</p>
            <div className="mt-3 flex gap-2">
              <Button size="sm" onClick={submit}>
                Submit anyway
              </Button>
              <Button size="sm" variant="outline" onClick={() => go(answers.findIndex((a) => a === null))}>
                Go to first unanswered
              </Button>
            </div>
          </div>
        ) : (
          index < exam.questionIds.length - 1 && (
            <Button variant="outline" onClick={submit}>
              Submit exam
            </Button>
          )
        )}
      </div>
    </div>
  );
}

/* ───────────────────────────── Results ───────────────────────────── */

function ExamResults({
  phase,
  bank,
  rendered,
  onRetake,
  onNew,
}: {
  phase: Extract<Phase, { name: "results" }>;
  bank: ExamQuestion[];
  rendered: Record<string, RenderedQuestion>;
  onRetake: () => void;
  onNew: () => void;
}) {
  const state = useLocalState();
  const [onlyWrong, setOnlyWrong] = useState(false);
  const { result, attempt, exam, newEvidence } = phase;
  const level = levelForPercent(result.percent, state.profile.masteryThresholds);
  const byId = new Map(bank.map((q) => [q.id, q]));
  const items = result.items.map((it, i) => ({ it, i })).filter(({ it }) => !onlyWrong || !it.correct);

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Exam results</CardTitle>
          <CardDescription>
            {attempt.scopeLabel} · {formatClock(attempt.durationSeconds)} taken
            {attempt.timeLimitMinutes !== null && ` of ${attempt.timeLimitMinutes}:00`}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {attempt.timedOut && (
            <p className="flex items-center gap-2 rounded-lg bg-warning-soft p-3 text-sm">
              <Clock className="size-4" aria-hidden /> Time ran out. Your answers were submitted automatically.
            </p>
          )}
          <div className="flex flex-wrap items-end gap-x-6 gap-y-2">
            <p className="text-4xl font-bold">
              {result.correct}
              <span className="text-2xl text-muted-foreground">/{result.total}</span>
            </p>
            <p className="text-2xl font-semibold">{result.percent}%</p>
            <MasteryChip level={level} />
          </div>
          <p className="text-sm text-muted-foreground">
            {result.unanswered > 0 && `${result.unanswered} unanswered. `}
            {newEvidence > 0
              ? `${newEvidence} ${newEvidence === 1 ? "answer was" : "answers were"} added to your mastery record.`
              : "No new mastery evidence: you had already answered these questions before (only first attempts count)."}
          </p>
          <div className="flex flex-wrap gap-2">
            <Button onClick={onRetake}>
              <RotateCcw /> New exam, same settings
            </Button>
            <Button variant="outline" onClick={onNew}>
              Change settings
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">By topic</CardTitle>
        </CardHeader>
        <CardContent>
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-left text-muted-foreground">
                <th scope="col" className="py-2 font-medium">
                  Topic
                </th>
                <th scope="col" className="py-2 text-right font-medium">
                  Score
                </th>
              </tr>
            </thead>
            <tbody>
              {result.byTopic.map((t) => (
                <tr key={t.topicKey} className="border-b last:border-0">
                  <td className="py-2 pr-3">{describeTopic(t.topicKey)}</td>
                  <td className="py-2 text-right font-mono">
                    {t.correct}/{t.total}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>

      <section aria-labelledby="review-heading">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 id="review-heading" className="text-lg font-semibold">
            Review answers
          </h2>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              className="size-4 accent-[var(--primary)]"
              checked={onlyWrong}
              onChange={(e) => setOnlyWrong(e.target.checked)}
            />
            Show only questions to review
          </label>
        </div>
        {items.length === 0 ? (
          <p className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">
            Every answer was correct. Nothing to review.
          </p>
        ) : (
          <ol className="space-y-3">
            {items.map(({ it, i }) => {
              const q = byId.get(it.questionId)!;
              const r = rendered[it.questionId];
              const order = exam.choiceOrders[i];
              const shownLetter = (orig: number) => String.fromCharCode(65 + order.indexOf(orig));
              return (
                <li key={it.questionId}>
                  <Card className="p-4">
                    <div className="mb-2 flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-muted-foreground">{i + 1}.</span>
                      {it.correct ? (
                        <Badge variant="success">
                          <CheckCircle2 aria-hidden /> Correct
                        </Badge>
                      ) : (
                        <Badge variant="danger">
                          <XCircle aria-hidden /> {it.chosenIndex === null ? "Unanswered" : "Incorrect"}
                        </Badge>
                      )}
                      <span className="text-xs text-muted-foreground">{q.lessonTitle}</span>
                    </div>
                    <div className="mb-3">{r.prompt}</div>
                    <dl className="grid gap-2 text-sm sm:grid-cols-2">
                      <div
                        className={cn(
                          "rounded-lg border p-2",
                          it.chosenIndex !== null && !it.correct ? "border-danger bg-danger-soft" : "",
                        )}
                      >
                        <dt className="text-xs text-muted-foreground">Your answer</dt>
                        <dd>
                          {it.chosenIndex === null ? (
                            "—"
                          ) : (
                            <>
                              {shownLetter(it.chosenIndex)}. {r.choices[it.chosenIndex]}
                            </>
                          )}
                        </dd>
                      </div>
                      <div className="rounded-lg border border-success bg-success-soft p-2">
                        <dt className="text-xs text-muted-foreground">Correct answer</dt>
                        <dd>
                          {shownLetter(it.correctIndex)}. {r.choices[it.correctIndex]}
                        </dd>
                      </div>
                    </dl>
                    <div className="mt-3 rounded-lg bg-muted p-3 text-sm">{r.explanation}</div>
                  </Card>
                </li>
              );
            })}
          </ol>
        )}
      </section>
    </div>
  );
}
