"use client";

import { Calculator, PencilLine, Plus, Printer, Table2, Trash2, X } from "lucide-react";
import { useId, useState } from "react";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input, Label, Textarea } from "@/components/ui/input";
import { updateLocalState, useHydrated, useLocalState } from "@/lib/data/local-store";
import { MAX_TEXT, withoutRubric, withRubric } from "@/lib/data/local-state";
import { MAX_CRITERIA, RUBRIC_PRESETS, rubricFromPreset, scoreRubric } from "@/lib/teacher/rubric";
import { cn } from "@/lib/utils";
import type { Rubric } from "@/types/teacher";
import { formatDate } from "./toolkit-shared";

type Mode = "edit" | "score" | "print";

export function RubricBuilder() {
  const state = useLocalState();
  const hydrated = useHydrated();
  const [openId, setOpenId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const rubrics = state.teacher.rubrics;
  const open = openId ? rubrics.find((r) => r.id === openId) : undefined;

  function persist(r: Rubric) {
    const result = updateLocalState((s) => withRubric(s, r));
    setError(result.ok ? null : result.error);
  }

  function create(presetId: string) {
    const r = rubricFromPreset(presetId, crypto.randomUUID(), new Date().toISOString(), () => crypto.randomUUID());
    persist(r);
    setOpenId(r.id);
  }

  if (!hydrated) return <div className="h-64 animate-pulse rounded-xl bg-muted" aria-busy="true" />;
  if (open) return <RubricEditor key={open.id} rubric={open} onChange={persist} onClose={() => setOpenId(null)} saveError={error} />;

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)]">
      <Card className="h-fit space-y-3 p-4">
        <h2 className="font-semibold">New rubric</h2>
        {RUBRIC_PRESETS.map((p) => (
          <Button key={p.id} variant="outline" className="h-auto w-full justify-start py-2 text-left whitespace-normal" onClick={() => create(p.id)}>
            <Plus />
            <span>
              {p.title}
              <span className="block text-xs font-normal text-muted-foreground">
                {p.criteria.length} criteria, 4 levels, editable
              </span>
            </span>
          </Button>
        ))}
        <Button variant="ghost" className="w-full justify-start" onClick={() => create("blank")}>
          <Plus /> Blank rubric
        </Button>
        <p className="text-xs text-muted-foreground">Preset descriptors are a starting point written by MathMentor; adapt them to your task and learners.</p>
      </Card>
      <section aria-labelledby="saved-rubrics">
        <h2 id="saved-rubrics" className="mb-3 font-semibold">
          Your rubrics
        </h2>
        {error && (
          <p role="alert" className="mb-3 text-sm text-danger">
            {error}
          </p>
        )}
        {rubrics.length === 0 ? (
          <EmptyState icon={Table2} title="No rubrics yet" description="Start from a preset or a blank rubric. Rubrics are saved on this device." />
        ) : (
          <ul className="space-y-3">
            {rubrics.map((r) => (
              <li key={r.id}>
                <Card className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0">
                    <p className="truncate font-medium">{r.title || "Untitled rubric"}</p>
                    <p className="text-sm text-muted-foreground">
                      {r.criteria.length} criteria · edited {formatDate(r.updatedAt)}
                    </p>
                  </div>
                  <div className="flex shrink-0 gap-2">
                    <Button variant="outline" size="sm" onClick={() => setOpenId(r.id)}>
                      <PencilLine /> Open
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      aria-label={`Delete ${r.title || "untitled rubric"}`}
                      onClick={() => window.confirm(`Delete “${r.title || "Untitled rubric"}”? This cannot be undone.`) && updateLocalState((s) => withoutRubric(s, r.id))}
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

function RubricEditor({ rubric, onChange, onClose, saveError }: { rubric: Rubric; onChange: (r: Rubric) => void; onClose: () => void; saveError: string | null }) {
  const id = useId();
  const [mode, setMode] = useState<Mode>("edit");
  const [chosen, setChosen] = useState<(number | null)[]>(() => rubric.criteria.map(() => null));
  const score = scoreRubric(rubric, chosen);
  const clip = (s: string) => s.slice(0, MAX_TEXT);

  function edit(patch: Partial<Rubric>) {
    onChange({ ...rubric, ...patch, updatedAt: new Date().toISOString() });
  }
  function editCriterion(i: number, patch: Partial<Rubric["criteria"][number]>) {
    edit({ criteria: rubric.criteria.map((c, j) => (j === i ? { ...c, ...patch } : c)) });
  }

  const modes: { id: Mode; label: string; icon: typeof PencilLine }[] = [
    { id: "edit", label: "Edit", icon: PencilLine },
    { id: "score", label: "Score a learner", icon: Calculator },
    { id: "print", label: "Print view", icon: Table2 },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2 print:hidden">
        <Button variant="ghost" size="sm" onClick={onClose}>
          <X /> Close
        </Button>
        <div role="group" aria-label="Mode" className="flex flex-wrap gap-1 rounded-lg border bg-card p-1">
          {modes.map((m) => (
            <Button key={m.id} size="sm" variant={mode === m.id ? "default" : "ghost"} aria-pressed={mode === m.id} onClick={() => setMode(m.id)}>
              <m.icon /> {m.label}
            </Button>
          ))}
        </div>
        {mode === "print" && (
          <Button size="sm" variant="outline" onClick={() => window.print()}>
            <Printer /> Print
          </Button>
        )}
        <p className="ml-auto text-xs text-muted-foreground" aria-live="polite">
          {saveError ?? "Saved on this device as you type."}
        </p>
      </div>

      {mode === "edit" && (
        <div className="space-y-4">
          <Card className="space-y-3 p-4">
            <div>
              <Label htmlFor={`${id}-title`}>Title</Label>
              <Input id={`${id}-title`} className="mt-1" maxLength={200} value={rubric.title} onChange={(e) => edit({ title: e.target.value })} />
            </div>
            <fieldset>
              <legend className="mb-1 text-sm font-medium">Levels (highest first)</legend>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {rubric.levels.map((l, i) => (
                  <div key={i} className="flex gap-1.5">
                    <Input
                      aria-label={`Level ${i + 1} name`}
                      maxLength={40}
                      value={l.label}
                      onChange={(e) => edit({ levels: rubric.levels.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)) })}
                    />
                    <Input
                      aria-label={`Level ${i + 1} points`}
                      type="number"
                      inputMode="decimal"
                      min={0}
                      max={100}
                      className="w-16 shrink-0 font-mono"
                      value={l.points}
                      onChange={(e) => {
                        const v = Math.max(0, Math.min(100, Number(e.target.value) || 0));
                        edit({ levels: rubric.levels.map((x, j) => (j === i ? { ...x, points: v } : x)) });
                      }}
                    />
                  </div>
                ))}
              </div>
            </fieldset>
          </Card>

          {rubric.criteria.map((c, i) => (
            <Card key={c.id} className="space-y-3 p-4">
              <div className="flex flex-wrap items-end gap-2">
                <div className="min-w-48 flex-1">
                  <Label htmlFor={`${id}-c${i}`}>Criterion {i + 1}</Label>
                  <Input id={`${id}-c${i}`} className="mt-1" maxLength={120} value={c.name} onChange={(e) => editCriterion(i, { name: e.target.value })} />
                </div>
                <div>
                  <Label htmlFor={`${id}-w${i}`}>Weight</Label>
                  <Input
                    id={`${id}-w${i}`}
                    type="number"
                    inputMode="decimal"
                    min={0}
                    max={10}
                    step={0.5}
                    className="mt-1 w-20 font-mono"
                    value={c.weight}
                    onChange={(e) => editCriterion(i, { weight: Math.max(0, Math.min(10, Number(e.target.value) || 0)) })}
                  />
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={`Remove criterion ${i + 1}`}
                  disabled={rubric.criteria.length <= 1}
                  onClick={() => {
                    edit({ criteria: rubric.criteria.filter((_, j) => j !== i) });
                    setChosen((ch) => ch.filter((_, j) => j !== i));
                  }}
                >
                  <Trash2 />
                </Button>
              </div>
              <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
                {rubric.levels.map((l, li) => (
                  <div key={li}>
                    <Label htmlFor={`${id}-d${i}-${li}`} className="text-xs text-muted-foreground">
                      {l.label} ({l.points})
                    </Label>
                    <Textarea
                      id={`${id}-d${i}-${li}`}
                      rows={3}
                      className="mt-0.5 min-h-0 text-sm"
                      value={c.descriptors[li] ?? ""}
                      onChange={(e) => editCriterion(i, { descriptors: c.descriptors.map((d, k) => (k === li ? clip(e.target.value) : d)) })}
                    />
                  </div>
                ))}
              </div>
            </Card>
          ))}
          <Button
            variant="outline"
            disabled={rubric.criteria.length >= MAX_CRITERIA}
            onClick={() => {
              edit({ criteria: [...rubric.criteria, { id: crypto.randomUUID(), name: "", weight: 1, descriptors: rubric.levels.map(() => "") }] });
              setChosen((ch) => [...ch, null]);
            }}
          >
            <Plus /> Add criterion
          </Button>
        </div>
      )}

      {mode === "score" && (
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_18rem]">
          <div className="space-y-3">
            {rubric.criteria.map((c, i) => (
              <Card key={c.id} className="p-4">
                <fieldset>
                  <legend className="mb-2 font-medium">
                    {c.name || `Criterion ${i + 1}`}
                    {c.weight !== 1 && <span className="ml-1 text-sm font-normal text-muted-foreground">(weight {c.weight})</span>}
                  </legend>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {rubric.levels.map((l, li) => (
                      <label
                        key={li}
                        className={cn(
                          "cursor-pointer rounded-lg border p-2.5 text-sm has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring",
                          chosen[i] === li ? "border-primary bg-primary-soft" : "hover:bg-muted",
                        )}
                      >
                        <input
                          type="radio"
                          name={`${id}-score-${i}`}
                          className="sr-only"
                          checked={chosen[i] === li}
                          onChange={() => setChosen((ch) => rubric.criteria.map((_, k) => (k === i ? li : (ch[k] ?? null))))}
                        />
                        <span className="font-medium">
                          {l.label} · {l.points}
                        </span>
                        {c.descriptors[li] && <span className="mt-0.5 block text-muted-foreground">{c.descriptors[li]}</span>}
                      </label>
                    ))}
                  </div>
                </fieldset>
              </Card>
            ))}
          </div>
          <Card className="h-fit space-y-2 p-4 lg:sticky lg:top-6" aria-live="polite">
            <h2 className="text-sm font-semibold">Score</h2>
            <p className="font-mono text-3xl">
              {formatNum(score.earned)} / {formatNum(score.possible)}
            </p>
            <p className="font-mono text-lg">{score.percent}%</p>
            {!score.complete && <p className="text-xs text-muted-foreground">Unscored criteria count as 0 until you choose a level.</p>}
            <p className="text-xs text-muted-foreground">Score = Σ weight × level points, out of Σ weight × top points. Scores are not saved.</p>
            <Button variant="ghost" size="sm" onClick={() => setChosen(rubric.criteria.map(() => null))}>
              Clear
            </Button>
          </Card>
        </div>
      )}

      {mode === "print" && (
        <Card className="overflow-x-auto p-4 sm:p-6 print:overflow-visible print:border-0 print:p-0">
          <h1 className="mb-3 text-lg font-semibold">{rubric.title || "Untitled rubric"}</h1>
          <table className="w-full min-w-[40rem] border-collapse text-sm">
            <thead>
              <tr>
                <th scope="col" className="border p-2 text-left">
                  Criterion
                </th>
                {rubric.levels.map((l, i) => (
                  <th key={i} scope="col" className="border p-2 text-left">
                    {l.label} ({l.points})
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rubric.criteria.map((c, i) => (
                <tr key={c.id} className="break-inside-avoid">
                  <th scope="row" className="border p-2 text-left align-top font-medium">
                    {c.name || `Criterion ${i + 1}`}
                    {c.weight !== 1 && <span className="block text-xs font-normal">Weight {c.weight}</span>}
                  </th>
                  {rubric.levels.map((_, li) => (
                    <td key={li} className="border p-2 align-top">
                      {c.descriptors[li]}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-3 text-sm">
            Total: ______ / {formatNum(score.possible)}
          </p>
        </Card>
      )}
    </div>
  );
}

function formatNum(n: number): string {
  return Number.isInteger(n) ? String(n) : n.toFixed(1);
}
