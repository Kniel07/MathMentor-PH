"use client";

import { Pause, Play, RotateCcw, SkipForward, Square } from "lucide-react";
import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Label, Select } from "@/components/ui/input";
import { updateLocalState, useHydrated, useLocalState } from "@/lib/data/local-store";
import { withDemoChecklist } from "@/lib/data/local-state";
import { DEMO_CHECKLIST, DEMO_ITEM_IDS, formatDuration, summarizeRehearsal } from "@/lib/teacher/demo";
import { cn } from "@/lib/utils";
import type { LessonPlan } from "@/types/teacher";

export function DemoPrep() {
  const state = useLocalState();
  const hydrated = useHydrated();
  if (!hydrated) return <div className="h-64 animate-pulse rounded-xl bg-muted" aria-busy="true" />;
  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <Checklist checked={state.teacher.demoChecklist} />
      <Rehearsal plans={state.teacher.plans} />
    </div>
  );
}

function Checklist({ checked }: { checked: string[] }) {
  const set = new Set(checked);
  const done = DEMO_ITEM_IDS.filter((i) => set.has(i)).length;
  const toggle = (itemId: string, on: boolean) =>
    updateLocalState((s) => withDemoChecklist(s, on ? [...s.teacher.demoChecklist, itemId] : s.teacher.demoChecklist.filter((x) => x !== itemId)));

  return (
    <Card className="space-y-4 p-4 sm:p-5">
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-semibold">Checklist</h2>
        <p className="font-mono text-sm" aria-live="polite">
          {done} / {DEMO_ITEM_IDS.length}
        </p>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-muted" aria-hidden>
        <div className="h-full rounded-full bg-primary transition-[width]" style={{ width: `${(done / DEMO_ITEM_IDS.length) * 100}%` }} />
      </div>
      {DEMO_CHECKLIST.map((g) => (
        <fieldset key={g.phase}>
          <legend className="mb-2 text-sm font-medium">{g.phase}</legend>
          <ul className="space-y-2">
            {g.items.map((item) => (
              <li key={item.id}>
                <label className="flex items-start gap-2 text-sm">
                  <input
                    type="checkbox"
                    className="mt-0.5 size-4 shrink-0 accent-[var(--primary)]"
                    checked={set.has(item.id)}
                    onChange={(e) => toggle(item.id, e.target.checked)}
                  />
                  <span className={cn(set.has(item.id) && "text-muted-foreground line-through")}>{item.text}</span>
                </label>
              </li>
            ))}
          </ul>
        </fieldset>
      ))}
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs text-muted-foreground">Saved on this device. Adapt it to your school&apos;s rating sheet.</p>
        <Button variant="ghost" size="sm" disabled={done === 0} onClick={() => window.confirm("Uncheck every item?") && updateLocalState((s) => withDemoChecklist(s, []))}>
          <RotateCcw /> Reset
        </Button>
      </div>
    </Card>
  );
}

type Run = { index: number; startedAt: number; pausedAt: number | null; actual: number[] };

function Rehearsal({ plans }: { plans: LessonPlan[] }) {
  const id = useId();
  const [planId, setPlanId] = useState(plans[0]?.id ?? "");
  const plan = plans.find((p) => p.id === planId);
  const sections = plan?.sections.filter((s) => s.minutes > 0 || s.text.trim()) ?? [];
  const [run, setRun] = useState<Run | null>(null);
  const [finished, setFinished] = useState<number[] | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const tick = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (run && run.pausedAt === null) {
      tick.current = setInterval(() => setNow(Date.now()), 250);
      return () => {
        if (tick.current) clearInterval(tick.current);
      };
    }
  }, [run]);

  if (plans.length === 0)
    return (
      <Card className="space-y-2 p-4 sm:p-5">
        <h2 className="font-semibold">Rehearsal timer</h2>
        <p className="text-sm text-muted-foreground">
          The timer walks through the parts of a lesson plan.{" "}
          <Link href="/teacher-toolkit/lesson-plans" className="text-primary hover:underline">
            Create a lesson plan
          </Link>{" "}
          first.
        </p>
      </Card>
    );

  const elapsedInPart = run ? ((run.pausedAt ?? now) - run.startedAt) / 1000 : 0;
  const current = run ? sections[run.index] : undefined;
  const plannedPart = current ? current.minutes * 60 : 0;

  function start() {
    const t = Date.now();
    setNow(t);
    setFinished(null);
    setRun({ index: 0, startedAt: t, pausedAt: null, actual: [] });
  }
  function next() {
    if (!run) return;
    const t = Date.now();
    const actual = [...run.actual, ((run.pausedAt ?? t) - run.startedAt) / 1000];
    if (run.index + 1 >= sections.length) {
      setRun(null);
      setFinished(actual);
    } else {
      setNow(t);
      setRun({ index: run.index + 1, startedAt: t, pausedAt: null, actual });
    }
  }
  function togglePause() {
    if (!run) return;
    const t = Date.now();
    if (run.pausedAt === null) setRun({ ...run, pausedAt: t });
    else {
      setNow(t);
      setRun({ ...run, startedAt: run.startedAt + (t - run.pausedAt), pausedAt: null });
    }
  }

  const summary = finished ? summarizeRehearsal(sections, finished) : null;

  return (
    <Card className="space-y-4 p-4 sm:p-5">
      <h2 className="font-semibold">Rehearsal timer</h2>
      <div>
        <Label htmlFor={`${id}-plan`}>Lesson plan</Label>
        <Select
          id={`${id}-plan`}
          className="mt-1"
          value={planId}
          disabled={run !== null}
          onChange={(e) => {
            setPlanId(e.target.value);
            setFinished(null);
          }}
        >
          {plans.map((p) => (
            <option key={p.id} value={p.id}>
              {p.title || "Untitled lesson plan"}
            </option>
          ))}
        </Select>
      </div>

      {sections.length === 0 ? (
        <p className="text-sm text-muted-foreground">This plan has no parts with minutes or text yet.</p>
      ) : run && current ? (
        <div className="space-y-3" aria-live="polite">
          <p className="text-sm text-muted-foreground">
            Part {run.index + 1} of {sections.length}
          </p>
          <p className="text-lg font-semibold">{current.heading}</p>
          <p className={cn("font-mono text-5xl tabular-nums", elapsedInPart > plannedPart && plannedPart > 0 && "text-danger")}>
            {formatDuration(elapsedInPart)}
          </p>
          <p className="text-sm text-muted-foreground">
            Planned {formatDuration(plannedPart)}
            {elapsedInPart > plannedPart && plannedPart > 0 && <span className="text-danger"> · over by {formatDuration(elapsedInPart - plannedPart)}</span>}
          </p>
          <div className="flex flex-wrap gap-2">
            <Button onClick={next}>
              {run.index + 1 >= sections.length ? <Square /> : <SkipForward />} {run.index + 1 >= sections.length ? "Finish" : "Next part"}
            </Button>
            <Button variant="outline" onClick={togglePause}>
              {run.pausedAt === null ? <Pause /> : <Play />} {run.pausedAt === null ? "Pause" : "Resume"}
            </Button>
            <Button variant="ghost" onClick={() => setRun(null)}>
              Cancel
            </Button>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          <p className="text-sm text-muted-foreground">
            Rehearse aloud, pressing <strong>Next part</strong> as you move on. You will see how each part compares with your plan.
          </p>
          <Button onClick={start}>
            <Play /> Start rehearsal
          </Button>
        </div>
      )}

      {summary && (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <caption className="mb-1 text-left text-xs text-muted-foreground">Rehearsal compared with the plan (not saved)</caption>
            <thead>
              <tr className="border-b text-right">
                <th scope="col" className="py-1 text-left">
                  Part
                </th>
                <th scope="col" className="px-2 py-1">
                  Planned
                </th>
                <th scope="col" className="px-2 py-1">
                  Actual
                </th>
                <th scope="col" className="py-1">
                  Difference
                </th>
              </tr>
            </thead>
            <tbody className="font-mono">
              {summary.rows.map((r, i) => (
                <tr key={i} className="border-b text-right last:border-0">
                  <th scope="row" className="py-1 text-left font-sans font-normal">
                    {r.heading}
                  </th>
                  <td className="px-2 py-1">{formatDuration(r.plannedSeconds)}</td>
                  <td className="px-2 py-1">{formatDuration(r.actualSeconds)}</td>
                  <td className={cn("py-1", r.differenceSeconds > 60 && "text-danger")}>{formatDuration(r.differenceSeconds, true)}</td>
                </tr>
              ))}
              <tr className="border-t-2 text-right font-semibold">
                <th scope="row" className="py-1 text-left font-sans">
                  Total
                </th>
                <td className="px-2 py-1">{formatDuration(summary.totalPlanned)}</td>
                <td className="px-2 py-1">{formatDuration(summary.totalActual)}</td>
                <td className="py-1">{formatDuration(summary.totalActual - summary.totalPlanned, true)}</td>
              </tr>
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
}
