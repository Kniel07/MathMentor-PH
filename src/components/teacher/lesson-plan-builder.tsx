"use client";

import { CheckCircle2, Copy as CopyIcon, Download, Eye, FilePlus2, NotebookTabs, PencilLine, Plus, Printer, Trash2, X } from "lucide-react";
import { useId, useState } from "react";
import { MathText } from "@/components/math/math-text";
import { EmptyState } from "@/components/shared/empty-state";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input, Label, Select, Textarea } from "@/components/ui/input";
import { updateLocalState, useHydrated, useLocalState } from "@/lib/data/local-store";
import { MAX_TEXT, withoutPlan, withPlan } from "@/lib/data/local-state";
import {
  allocateMinutes,
  checkPlan,
  createPlan,
  DURATION_OPTIONS,
  PLAN_TEMPLATES,
  type PlanSourceLesson,
  plannedMinutes,
  planToMarkdown,
  templateGuidance,
} from "@/lib/teacher/lesson-plan";
import { cn } from "@/lib/utils";
import type { LessonPlan, PlanTemplateId } from "@/types/teacher";
import { CopyButton, downloadText, formatDate, IssueList, safeFilename } from "./toolkit-shared";

export interface SourceGroup {
  departmentName: string;
  lessons: PlanSourceLesson[];
}

const MAX_OBJECTIVE_ROWS = 10;

export function LessonPlanBuilder({ sources }: { sources: SourceGroup[] }) {
  const state = useLocalState();
  const hydrated = useHydrated();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const plans = state.teacher.plans;
  const editing = editingId ? plans.find((p) => p.id === editingId) : undefined;

  function persist(plan: LessonPlan) {
    const result = updateLocalState((s) => withPlan(s, plan));
    setError(result.ok ? null : result.error);
  }

  if (!hydrated) return <div className="h-64 animate-pulse rounded-xl bg-muted" aria-busy="true" />;

  if (editing) {
    return (
      <PlanEditor
        key={editing.id}
        plan={editing}
        objectives={state.teacher.objectives.map((o) => o.text)}
        onChange={persist}
        onClose={() => setEditingId(null)}
        saveError={error}
      />
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)]">
      <NewPlanForm
        sources={sources}
        onCreate={(plan) => {
          persist(plan);
          setEditingId(plan.id);
        }}
      />
      <section aria-labelledby="saved-plans">
        <h2 id="saved-plans" className="mb-3 font-semibold">
          Your lesson plans
        </h2>
        {error && (
          <p role="alert" className="mb-3 text-sm text-danger">
            {error}
          </p>
        )}
        {plans.length === 0 ? (
          <EmptyState
            icon={NotebookTabs}
            title="No lesson plans yet"
            description="Create one from a template, or start from a MathMentor lesson to pre-fill objectives, examples, and a quiz with its answer key."
          />
        ) : (
          <ul className="space-y-3">
            {plans.map((p) => (
              <li key={p.id}>
                <Card className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0">
                    <p className="truncate font-medium">{p.title || "Untitled lesson plan"}</p>
                    <p className="text-sm text-muted-foreground">
                      {PLAN_TEMPLATES.find((t) => t.id === p.template)?.name} · {p.durationMinutes} min · edited {formatDate(p.updatedAt)}
                    </p>
                    <StatusBadge status={p.status} className="mt-1" />
                  </div>
                  <div className="flex shrink-0 gap-2">
                    <Button variant="outline" size="sm" onClick={() => setEditingId(p.id)}>
                      <PencilLine /> Open
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        const now = new Date().toISOString();
                        persist({ ...p, id: crypto.randomUUID(), title: `${p.title} (copy)`.trim(), status: "draft", createdAt: now, updatedAt: now });
                      }}
                    >
                      <CopyIcon /> Duplicate
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      aria-label={`Delete ${p.title || "untitled plan"}`}
                      onClick={() => window.confirm(`Delete “${p.title || "Untitled lesson plan"}”? This cannot be undone.`) && updateLocalState((s) => withoutPlan(s, p.id))}
                    >
                      <Trash2 />
                    </Button>
                  </div>
                </Card>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

function StatusBadge({ status, className }: { status: LessonPlan["status"]; className?: string }) {
  return status === "reviewed" ? (
    <Badge variant="success" className={className}>
      <CheckCircle2 aria-hidden /> Reviewed by you
    </Badge>
  ) : (
    <Badge variant="warning" className={className}>
      Draft — not yet reviewed
    </Badge>
  );
}

function NewPlanForm({ sources, onCreate }: { sources: SourceGroup[]; onCreate: (p: LessonPlan) => void }) {
  const id = useId();
  const [template, setTemplate] = useState<PlanTemplateId>("4as");
  const [duration, setDuration] = useState(60);
  const [sourceKey, setSourceKey] = useState("");
  const all = sources.flatMap((g) => g.lessons);
  const info = PLAN_TEMPLATES.find((t) => t.id === template)!;

  return (
    <Card className="h-fit space-y-4 p-4">
      <h2 className="flex items-center gap-2 font-semibold">
        <FilePlus2 className="size-4" aria-hidden /> New lesson plan
      </h2>
      <div>
        <Label htmlFor={`${id}-t`}>Format</Label>
        <Select id={`${id}-t`} className="mt-1" value={template} onChange={(e) => setTemplate(e.target.value as PlanTemplateId)}>
          {PLAN_TEMPLATES.map((t) => (
            <option key={t.id} value={t.id}>
              {t.name}
            </option>
          ))}
        </Select>
        <p className="mt-1 text-xs text-muted-foreground">{info.description}</p>
      </div>
      <div>
        <Label htmlFor={`${id}-d`}>Period length</Label>
        <Select id={`${id}-d`} className="mt-1" value={duration} onChange={(e) => setDuration(Number(e.target.value))}>
          {DURATION_OPTIONS.map((d) => (
            <option key={d} value={d}>
              {d} minutes
            </option>
          ))}
        </Select>
      </div>
      <div>
        <Label htmlFor={`${id}-s`}>Start from a MathMentor lesson (optional)</Label>
        <Select id={`${id}-s`} className="mt-1" value={sourceKey} onChange={(e) => setSourceKey(e.target.value)}>
          <option value="">Blank plan</option>
          {sources.map((g) => (
            <optgroup key={g.departmentName} label={g.departmentName}>
              {g.lessons.map((l) => (
                <option key={l.key} value={l.key}>
                  {l.title}
                </option>
              ))}
            </optgroup>
          ))}
        </Select>
        <p className="mt-1 text-xs text-muted-foreground">
          Pre-fills the objectives, motivation, concept, worked examples, practice, and a quiz with its answer key. Lesson content is
          pending expert review: check it before class.
        </p>
      </div>
      <Button
        className="w-full"
        onClick={() =>
          onCreate(
            createPlan(
              { template, durationMinutes: duration, source: all.find((l) => l.key === sourceKey) },
              crypto.randomUUID(),
              new Date().toISOString(),
            ),
          )
        }
      >
        <Plus /> Create plan
      </Button>
      <p className="text-xs text-muted-foreground">
        Formats differ between schools and change with DepEd policy. Confirm the required format with your cooperating teacher.
      </p>
    </Card>
  );
}

function PlanEditor({
  plan,
  objectives: savedObjectives,
  onChange,
  onClose,
  saveError,
}: {
  plan: LessonPlan;
  objectives: string[];
  onChange: (p: LessonPlan) => void;
  onClose: () => void;
  saveError: string | null;
}) {
  const id = useId();
  const [preview, setPreview] = useState(false);
  const issues = checkPlan(plan);
  const blocked = issues.some((i) => i.severity === "error");
  const used = plannedMinutes(plan);

  /** Every edit is saved immediately and returns the plan to draft. */
  function edit(patch: Partial<LessonPlan>) {
    onChange({ ...plan, ...patch, status: "draft", updatedAt: new Date().toISOString() });
  }
  const clip = (s: string) => s.slice(0, MAX_TEXT);

  function markReviewed() {
    if (blocked) return;
    const ok = window.confirm(
      "Mark this plan as reviewed? Confirm that you have checked the mathematics, the objectives, and the timing yourself. Any later edit returns it to draft.",
    );
    if (ok) onChange({ ...plan, status: "reviewed", updatedAt: new Date().toISOString() });
  }

  const toolbar = (
    <div className="flex flex-wrap items-center gap-2 print:hidden">
      <Button variant="ghost" size="sm" onClick={onClose}>
        <X /> Close
      </Button>
      <Button variant={preview ? "default" : "outline"} size="sm" onClick={() => setPreview((v) => !v)} aria-pressed={preview}>
        {preview ? <PencilLine /> : <Eye />} {preview ? "Back to editing" : "Preview"}
      </Button>
      <Button variant="outline" size="sm" onClick={() => (preview ? window.print() : (setPreview(true), setTimeout(() => window.print(), 50)))}>
        <Printer /> Print
      </Button>
      <CopyButton text={planToMarkdown(plan)} label="Copy as text" />
      <Button variant="outline" size="sm" onClick={() => downloadText(safeFilename(plan.title || "lesson-plan", "md"), planToMarkdown(plan))}>
        <Download /> Download
      </Button>
      <Button size="sm" onClick={markReviewed} disabled={blocked || plan.status === "reviewed"}>
        <CheckCircle2 /> {plan.status === "reviewed" ? "Reviewed" : "Mark as reviewed"}
      </Button>
    </div>
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
        <StatusBadge status={plan.status} />
        <p className="text-xs text-muted-foreground" aria-live="polite">
          {saveError ?? "Changes are saved on this device as you type."}
        </p>
      </div>
      {toolbar}

      {preview ? (
        <PlanDocument plan={plan} />
      ) : (
        <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_18rem]">
          <div className="space-y-4">
            <Card className="grid gap-3 p-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <Label htmlFor={`${id}-title`}>Title</Label>
                <Input id={`${id}-title`} className="mt-1" maxLength={200} value={plan.title} onChange={(e) => edit({ title: e.target.value })} />
              </div>
              <div>
                <Label htmlFor={`${id}-subj`}>Subject</Label>
                <Input id={`${id}-subj`} className="mt-1" maxLength={200} value={plan.subjectArea} onChange={(e) => edit({ subjectArea: e.target.value })} />
              </div>
              <div>
                <Label htmlFor={`${id}-grade`}>Grade level</Label>
                <Input
                  id={`${id}-grade`}
                  className="mt-1"
                  maxLength={200}
                  placeholder="e.g. Grade 10"
                  value={plan.gradeLevel}
                  onChange={(e) => edit({ gradeLevel: e.target.value })}
                />
              </div>
              <div>
                <Label htmlFor={`${id}-dur`}>Period length</Label>
                <Select id={`${id}-dur`} className="mt-1" value={plan.durationMinutes} onChange={(e) => edit({ durationMinutes: Number(e.target.value) })}>
                  {[...new Set([...DURATION_OPTIONS, plan.durationMinutes])].sort((a, b) => a - b).map((d) => (
                    <option key={d} value={d}>
                      {d} minutes
                    </option>
                  ))}
                </Select>
              </div>
            </Card>

            <Card className="space-y-3 p-4">
              <h2 className="font-semibold">I. Objectives</h2>
              <ol className="space-y-2">
                {plan.objectives.map((o, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="mt-2 w-5 shrink-0 text-right text-sm text-muted-foreground">{i + 1}.</span>
                    <Textarea
                      aria-label={`Objective ${i + 1}`}
                      className="min-h-0"
                      rows={2}
                      value={o}
                      onChange={(e) => edit({ objectives: plan.objectives.map((x, j) => (j === i ? clip(e.target.value) : x)) })}
                    />
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={`Remove objective ${i + 1}`}
                      onClick={() => edit({ objectives: plan.objectives.filter((_, j) => j !== i) })}
                    >
                      <Trash2 />
                    </Button>
                  </li>
                ))}
              </ol>
              <div className="flex flex-wrap gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={plan.objectives.length >= MAX_OBJECTIVE_ROWS}
                  onClick={() => edit({ objectives: [...plan.objectives, ""] })}
                >
                  <Plus /> Add objective
                </Button>
                {savedObjectives.length > 0 && (
                  <Select
                    aria-label="Insert a saved objective"
                    className="h-8 w-full min-w-0 text-sm sm:w-auto sm:max-w-md"
                    value=""
                    disabled={plan.objectives.length >= MAX_OBJECTIVE_ROWS}
                    onChange={(e) => {
                      if (!e.target.value) return;
                      const rows = plan.objectives.filter((x) => x.trim());
                      edit({ objectives: [...rows, e.target.value] });
                    }}
                  >
                    <option value="">Insert a saved objective…</option>
                    {savedObjectives.map((o, i) => (
                      <option key={i} value={o}>
                        {o.length > 90 ? `${o.slice(0, 90)}…` : o}
                      </option>
                    ))}
                  </Select>
                )}
              </div>
            </Card>

            <Card className="grid gap-3 p-4">
              <h2 className="font-semibold">II. Subject matter</h2>
              <div>
                <Label htmlFor={`${id}-topic`}>Topic</Label>
                <Input id={`${id}-topic`} className="mt-1" maxLength={300} value={plan.topic} onChange={(e) => edit({ topic: e.target.value })} />
              </div>
              <div>
                <Label htmlFor={`${id}-ref`}>References</Label>
                <Textarea id={`${id}-ref`} rows={2} className="mt-1 min-h-0" value={plan.references} onChange={(e) => edit({ references: clip(e.target.value) })} />
              </div>
              <div>
                <Label htmlFor={`${id}-mat`}>Materials</Label>
                <Textarea
                  id={`${id}-mat`}
                  rows={2}
                  className="mt-1 min-h-0"
                  placeholder="e.g. activity sheets, graphing paper, manila paper and markers"
                  value={plan.materials}
                  onChange={(e) => edit({ materials: clip(e.target.value) })}
                />
              </div>
            </Card>

            <section className="space-y-3" aria-labelledby={`${id}-proc`}>
              <h2 id={`${id}-proc`} className="font-semibold">
                III. Procedure
              </h2>
              {plan.sections.map((s, i) => {
                const guidance = templateGuidance(plan.template, s.id);
                return (
                  <Card key={s.id} className="space-y-2 p-4">
                    <div className="flex flex-wrap items-end justify-between gap-2">
                      <Label htmlFor={`${id}-sec-${s.id}`} className="text-base font-semibold">
                        {s.heading}
                      </Label>
                      <div className="flex items-center gap-2">
                        <Label htmlFor={`${id}-min-${s.id}`} className="text-xs font-normal text-muted-foreground">
                          Minutes
                        </Label>
                        <Input
                          id={`${id}-min-${s.id}`}
                          type="number"
                          inputMode="numeric"
                          min={0}
                          max={600}
                          className="h-8 w-20 font-mono"
                          value={s.minutes}
                          onChange={(e) => {
                            const m = Math.max(0, Math.min(600, Math.round(Number(e.target.value) || 0)));
                            edit({ sections: plan.sections.map((x, j) => (j === i ? { ...x, minutes: m } : x)) });
                          }}
                        />
                      </div>
                    </div>
                    {guidance && <p className="text-xs text-muted-foreground">{guidance}</p>}
                    <Textarea
                      id={`${id}-sec-${s.id}`}
                      rows={Math.min(16, Math.max(4, s.text.split("\n").length + 1))}
                      value={s.text}
                      onChange={(e) => edit({ sections: plan.sections.map((x, j) => (j === i ? { ...x, text: clip(e.target.value) } : x)) })}
                    />
                  </Card>
                );
              })}
            </section>
          </div>

          <aside className="space-y-4 xl:sticky xl:top-6 xl:h-fit">
            <Card className="space-y-2 p-4">
              <h2 className="text-sm font-semibold">Time budget</h2>
              <p className={cn("font-mono text-2xl", used > plan.durationMinutes && "text-danger")}>
                {used} / {plan.durationMinutes} min
              </p>
              <div className="h-2 overflow-hidden rounded-full bg-muted" aria-hidden>
                <div
                  className={cn("h-full rounded-full", used > plan.durationMinutes ? "bg-danger" : "bg-primary")}
                  style={{ width: `${Math.min(100, (used / plan.durationMinutes) * 100)}%` }}
                />
              </div>
              {used !== plan.durationMinutes && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    const shares = plan.sections.map((s) => s.minutes);
                    const base = shares.some((m) => m > 0)
                      ? shares
                      : (PLAN_TEMPLATES.find((t) => t.id === plan.template)?.sections.map((s) => s.minutes) ?? shares);
                    const next = allocateMinutes(base, plan.durationMinutes);
                    edit({ sections: plan.sections.map((s, i) => ({ ...s, minutes: next[i] ?? 0 })) });
                  }}
                >
                  Fit minutes to {plan.durationMinutes}
                </Button>
              )}
            </Card>
            <Card className="space-y-2 p-4">
              <h2 className="text-sm font-semibold">Checklist</h2>
              {issues.length === 0 ? <p className="text-sm text-success">Everything is filled in and the timing fits.</p> : <IssueList issues={issues} />}
              <p className="text-xs text-muted-foreground">
                Write in math with <code>$…$</code>, e.g. <code>$x^2 + 1$</code>; it is typeset in the preview and printout.
              </p>
            </Card>
          </aside>
        </div>
      )}
    </div>
  );
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <span className="font-semibold">{label}: </span>
      {value.trim() ? <MathText inline text={value} /> : <span className="text-muted-foreground">—</span>}
    </div>
  );
}

/** Printable view of a plan; math in $…$ is typeset. */
function PlanDocument({ plan }: { plan: LessonPlan }) {
  const template = PLAN_TEMPLATES.find((t) => t.id === plan.template);
  return (
    <article className="rounded-xl border bg-card p-5 text-sm leading-relaxed sm:p-8 print:border-0 print:p-0">
      <header className="mb-4 border-b pb-3">
        <h1 className="text-xl font-semibold">{plan.title || "Untitled lesson plan"}</h1>
        <div className="mt-2 grid gap-x-6 gap-y-1 sm:grid-cols-2">
          <Field label="Subject" value={plan.subjectArea} />
          <Field label="Grade level" value={plan.gradeLevel} />
          <Field label="Duration" value={`${plan.durationMinutes} minutes`} />
          <Field label="Format" value={template?.name ?? ""} />
        </div>
        {plan.status === "draft" && <p className="mt-2 text-xs font-medium text-warning">DRAFT — not yet reviewed by the author</p>}
      </header>
      <h2 className="mb-1 font-semibold">I. Objectives</h2>
      <ol className="mb-4 list-decimal space-y-1 pl-6">
        {plan.objectives
          .filter((o) => o.trim())
          .map((o, i) => (
            <li key={i}>
              <MathText inline text={o} />
            </li>
          ))}
      </ol>
      <h2 className="mb-1 font-semibold">II. Subject matter</h2>
      <div className="mb-4 space-y-1">
        <Field label="Topic" value={plan.topic} />
        <Field label="References" value={plan.references} />
        <Field label="Materials" value={plan.materials} />
      </div>
      <h2 className="mb-2 font-semibold">III. Procedure</h2>
      <div className="space-y-4">
        {plan.sections.map((s) => (
          <section key={s.id} className="break-inside-avoid-page">
            <h3 className="font-semibold">
              {s.heading}
              {s.minutes > 0 && <span className="font-normal text-muted-foreground"> ({s.minutes} min)</span>}
            </h3>
            {s.text.trim() ? <MathText text={s.text} className="mt-1 whitespace-pre-line" /> : <p className="text-muted-foreground">—</p>}
          </section>
        ))}
      </div>
    </article>
  );
}
