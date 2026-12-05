"use client";

import { ListChecks, Save, Trash2 } from "lucide-react";
import Link from "next/link";
import { useId, useState } from "react";
import { EmptyState } from "@/components/shared/empty-state";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input, Label } from "@/components/ui/input";
import { updateLocalState, useHydrated, useLocalState } from "@/lib/data/local-store";
import { withObjective, withoutObjective } from "@/lib/data/local-state";
import { BLOOM_LEVELS, buildObjective, checkObjective } from "@/lib/teacher/objectives";
import { cn } from "@/lib/utils";
import type { BloomLevel } from "@/types/teacher";
import { CopyButton, IssueList } from "./toolkit-shared";

const CRITERIA = ["with at least 80% accuracy", "correctly in at least 4 of 5 items", "within 10 minutes", "showing complete solutions"];
const FIELD_MAX = 300;

export function ObjectiveBuilder() {
  const state = useLocalState();
  const hydrated = useHydrated();
  const id = useId();
  const [level, setLevel] = useState<BloomLevel>("apply");
  const [verb, setVerb] = useState("solve");
  const [content, setContent] = useState("");
  const [condition, setCondition] = useState("");
  const [criterion, setCriterion] = useState("");
  const [saveError, setSaveError] = useState<string | null>(null);
  const [justSaved, setJustSaved] = useState(false);

  const input = { verb, content, condition, criterion };
  const text = buildObjective(input);
  const issues = checkObjective(input);
  const blocked = issues.some((i) => i.severity === "error");
  const levelInfo = BLOOM_LEVELS.find((l) => l.id === level)!;
  const saved = state.teacher.objectives;

  function pickLevel(l: BloomLevel) {
    setLevel(l);
    setVerb(BLOOM_LEVELS.find((x) => x.id === l)!.verbs[0]);
  }

  function save() {
    if (blocked) return;
    const result = updateLocalState((s) =>
      withObjective(s, {
        id: crypto.randomUUID(),
        level,
        verb,
        content: content.trim(),
        condition: condition.trim(),
        criterion: criterion.trim(),
        text,
        createdAt: new Date().toISOString(),
      }),
    );
    if (!result.ok) return setSaveError(result.error);
    setSaveError(null);
    setContent("");
    setJustSaved(true);
  }

  const counts = BLOOM_LEVELS.map((l) => ({ ...l, n: saved.filter((o) => o.level === l.id).length }));

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,24rem)]">
      <div className="space-y-4">
        <Card className="space-y-5 p-4 sm:p-5">
          <fieldset>
            <legend className="mb-2 text-sm font-medium">1. Cognitive level (revised Bloom&apos;s taxonomy)</legend>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {BLOOM_LEVELS.map((l, i) => (
                <label
                  key={l.id}
                  className={cn(
                    "cursor-pointer rounded-lg border p-2.5 text-sm has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring",
                    level === l.id ? "border-primary bg-primary-soft" : "hover:bg-muted",
                  )}
                >
                  <input type="radio" name={`${id}-level`} className="sr-only" checked={level === l.id} onChange={() => pickLevel(l.id)} />
                  <span className={cn("font-medium", level === l.id && "text-primary")}>
                    {i + 1}. {l.label}
                  </span>
                  <span className="mt-0.5 block text-xs text-muted-foreground">{l.description}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset>
            <legend className="mb-2 text-sm font-medium">2. Action verb ({levelInfo.label})</legend>
            <div className="flex flex-wrap gap-2">
              {levelInfo.verbs.map((v) => (
                <label
                  key={v}
                  className={cn(
                    "cursor-pointer rounded-full border px-3 py-1 text-sm has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring",
                    verb === v ? "border-primary bg-primary-soft font-medium text-primary" : "hover:bg-muted",
                  )}
                >
                  <input type="radio" name={`${id}-verb`} className="sr-only" checked={verb === v} onChange={() => setVerb(v)} />
                  {v}
                </label>
              ))}
            </div>
          </fieldset>

          <div>
            <Label htmlFor={`${id}-content`}>3. What learners will act on (content)</Label>
            <Input
              id={`${id}-content`}
              className="mt-1"
              value={content}
              maxLength={FIELD_MAX}
              placeholder="e.g. quadratic equations by factoring"
              onChange={(e) => {
                setContent(e.target.value);
                setJustSaved(false);
              }}
            />
          </div>
          <div>
            <Label htmlFor={`${id}-condition`}>4. Condition (optional)</Label>
            <Input
              id={`${id}-condition`}
              className="mt-1"
              value={condition}
              maxLength={FIELD_MAX}
              placeholder="e.g. a set of quadratic equations with integer roots"
              onChange={(e) => setCondition(e.target.value)}
            />
          </div>
          <div>
            <Label htmlFor={`${id}-criterion`}>5. Criterion / degree</Label>
            <Input
              id={`${id}-criterion`}
              className="mt-1"
              value={criterion}
              maxLength={FIELD_MAX}
              placeholder="e.g. with at least 80% accuracy"
              onChange={(e) => setCriterion(e.target.value)}
            />
            <div className="mt-2 flex flex-wrap gap-1.5">
              {CRITERIA.map((c) => (
                <Button key={c} variant="ghost" size="sm" className="h-7 rounded-full border px-2.5 text-xs" onClick={() => setCriterion(c)}>
                  {c}
                </Button>
              ))}
            </div>
          </div>
        </Card>

        <Card className="space-y-3 p-4 sm:p-5" aria-live="polite">
          <h2 className="text-sm font-semibold">Your objective</h2>
          <p className={cn("rounded-lg bg-muted p-3 text-base", !text && "text-muted-foreground")}>
            {text || "Choose a verb and describe the content to see the objective."}
          </p>
          {text && (
            <dl className="grid gap-x-4 gap-y-1 text-sm sm:grid-cols-[auto_1fr]">
              <dt className="font-medium">Audience</dt>
              <dd className="text-muted-foreground">the learners</dd>
              <dt className="font-medium">Behavior</dt>
              <dd className="text-muted-foreground">
                {verb} {content.trim()}
              </dd>
              <dt className="font-medium">Condition</dt>
              <dd className="text-muted-foreground">{condition.trim() || "—"}</dd>
              <dt className="font-medium">Degree</dt>
              <dd className="text-muted-foreground">{criterion.trim() || "—"}</dd>
            </dl>
          )}
          <IssueList issues={justSaved && !content.trim() ? [] : issues} />
          <div className="flex flex-wrap gap-2 pt-1">
            <Button onClick={save} disabled={blocked}>
              <Save /> Save objective
            </Button>
            <CopyButton text={text} size="default" />
          </div>
          {justSaved && (
            <p role="status" className="text-sm text-success">
              Saved. It is available in the lesson-plan builder.
            </p>
          )}
          {saveError && (
            <p role="alert" className="text-sm text-danger">
              {saveError}
            </p>
          )}
        </Card>
        <p className="text-sm text-muted-foreground">
          New to writing objectives? Read the lesson{" "}
          <Link
            className="text-primary hover:underline"
            href="/curriculum/teaching-laboratory/lesson-planning-and-instructional-design/writing-measurable-learning-objectives"
          >
            Writing Measurable Learning Objectives
          </Link>
          .
        </p>
      </div>

      <div className="space-y-4">
        <Card className="p-4">
          <div className="mb-3 flex items-center justify-between gap-2">
            <h2 className="font-semibold">Saved objectives</h2>
            {saved.length > 0 && <CopyButton text={saved.map((o, i) => `${i + 1}. ${o.text}`).join("\n")} label="Copy all" />}
          </div>
          {!hydrated ? (
            <div className="h-24 animate-pulse rounded-lg bg-muted" aria-busy="true" />
          ) : saved.length === 0 ? (
            <EmptyState icon={ListChecks} title="No saved objectives yet" description="Saved objectives stay on this device and can be inserted into lesson plans." />
          ) : (
            <ul className="space-y-2">
              {saved.map((o) => (
                <li key={o.id} className="rounded-lg border p-3 text-sm">
                  <Badge variant="outline" className="mb-1">
                    {BLOOM_LEVELS.find((l) => l.id === o.level)?.label}
                  </Badge>
                  <p>{o.text}</p>
                  <div className="mt-2 flex gap-2">
                    <CopyButton text={o.text} />
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => window.confirm("Delete this objective?") && updateLocalState((s) => withoutObjective(s, o.id))}
                    >
                      <Trash2 /> Delete
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>
        {saved.length > 0 && (
          <Card className="p-4">
            <h2 className="mb-2 text-sm font-semibold">Balance across levels</h2>
            <table className="w-full text-sm">
              <caption className="sr-only">Number of saved objectives per cognitive level</caption>
              <tbody>
                {counts.map((c) => (
                  <tr key={c.id} className="border-b last:border-0">
                    <th scope="row" className="py-1 text-left font-normal">
                      {c.label}
                    </th>
                    <td className="py-1 text-right font-mono">{c.n}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {counts.slice(3).every((c) => c.n === 0) && (
              <p className="mt-2 text-xs text-muted-foreground">
                All saved objectives are at the first three levels. Consider adding one that asks learners to analyze, evaluate, or create.
              </p>
            )}
          </Card>
        )}
      </div>
    </div>
  );
}
