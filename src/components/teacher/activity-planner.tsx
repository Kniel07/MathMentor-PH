"use client";

import { ChevronDown, Clock, Plus, Users } from "lucide-react";
import Link from "next/link";
import { useId, useState } from "react";
import { MathText } from "@/components/math/math-text";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Label, Select } from "@/components/ui/input";
import { type Grouping, PURPOSE_LABEL, type StrategyPurpose, type TeachingStrategy, teachingStrategies } from "@/content/teaching-strategies";
import { updateLocalState, useHydrated, useLocalState } from "@/lib/data/local-store";
import { MAX_TEXT, withPlan } from "@/lib/data/local-state";
import { cn } from "@/lib/utils";

const GROUPINGS: Grouping[] = ["individual", "pairs", "small groups", "whole class"];

export function strategyToText(s: TeachingStrategy): string {
  return [
    `Activity: ${s.name} (${s.minutes[0]}–${s.minutes[1]} min, ${s.grouping})`,
    ...s.steps.map((step, i) => `${i + 1}. ${step}`),
    `Example: ${s.mathExample}`,
  ].join("\n");
}

export function ActivityPlanner() {
  const id = useId();
  const [purpose, setPurpose] = useState<StrategyPurpose | "all">("all");
  const [grouping, setGrouping] = useState<Grouping | "all">("all");
  const list = teachingStrategies.filter(
    (s) => (purpose === "all" || s.purposes.includes(purpose)) && (grouping === "all" || s.grouping === grouping),
  );

  return (
    <div className="space-y-4">
      <Card className="flex flex-col gap-4 p-4 sm:flex-row sm:items-end">
        <fieldset className="flex-1">
          <legend className="mb-1 text-sm font-medium">Purpose</legend>
          <div className="flex flex-wrap gap-1.5">
            {(["all", ...Object.keys(PURPOSE_LABEL)] as (StrategyPurpose | "all")[]).map((p) => (
              <label
                key={p}
                className={cn(
                  "cursor-pointer rounded-full border px-3 py-1 text-sm has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring",
                  purpose === p ? "border-primary bg-primary-soft font-medium text-primary" : "hover:bg-muted",
                )}
              >
                <input type="radio" name={`${id}-purpose`} className="sr-only" checked={purpose === p} onChange={() => setPurpose(p)} />
                {p === "all" ? "Any" : PURPOSE_LABEL[p]}
              </label>
            ))}
          </div>
        </fieldset>
        <div>
          <Label htmlFor={`${id}-group`}>Grouping</Label>
          <Select id={`${id}-group`} className="mt-1 sm:w-44" value={grouping} onChange={(e) => setGrouping(e.target.value as Grouping | "all")}>
            <option value="all">Any</option>
            {GROUPINGS.map((g) => (
              <option key={g} value={g}>
                {g[0].toUpperCase() + g.slice(1)}
              </option>
            ))}
          </Select>
        </div>
      </Card>
      <p className="text-sm text-muted-foreground" aria-live="polite">
        {list.length} {list.length === 1 ? "strategy" : "strategies"}
      </p>
      {list.length === 0 ? (
        <p className="rounded-xl border border-dashed p-6 text-center text-sm text-muted-foreground">No strategy matches both filters. Try “Any”.</p>
      ) : (
        <ul className="grid gap-4 lg:grid-cols-2">
          {list.map((s) => (
            <li key={s.id}>
              <StrategyCard strategy={s} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function StrategyCard({ strategy: s }: { strategy: TeachingStrategy }) {
  const [open, setOpen] = useState(false);
  const detailsId = useId();
  return (
    <Card className="flex h-full flex-col p-4">
      <h2 className="font-semibold">{s.name}</h2>
      <p className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
        <span className="inline-flex items-center gap-1">
          <Users className="size-4" aria-hidden /> {s.grouping}
        </span>
        <span className="inline-flex items-center gap-1">
          <Clock className="size-4" aria-hidden /> {s.minutes[0]}–{s.minutes[1]} min
        </span>
      </p>
      <div className="mt-2 flex flex-wrap gap-1">
        {s.purposes.map((p) => (
          <Badge key={p} variant="outline">
            {PURPOSE_LABEL[p]}
          </Badge>
        ))}
      </div>
      <p className="mt-2 text-sm">{s.summary}</p>
      <Button
        variant="ghost"
        size="sm"
        className="mt-2 self-start"
        aria-expanded={open}
        aria-controls={detailsId}
        onClick={() => setOpen((v) => !v)}
      >
        <ChevronDown className={cn("transition-transform", open && "rotate-180")} /> {open ? "Hide steps" : "Steps and example"}
      </Button>
      <div id={detailsId} hidden={!open} className="mt-2 space-y-3 text-sm">
        <ol className="list-decimal space-y-1 pl-5">
          {s.steps.map((step, i) => (
            <li key={i}>{step}</li>
          ))}
        </ol>
        <div className="rounded-lg bg-muted p-3">
          <p className="mb-1 text-xs font-medium text-muted-foreground">Mathematics example</p>
          <MathText inline text={s.mathExample} />
        </div>
        <ul className="list-disc space-y-1 pl-5 text-muted-foreground">
          {s.tips.map((t, i) => (
            <li key={i}>{t}</li>
          ))}
        </ul>
        <AddToPlan strategy={s} />
      </div>
    </Card>
  );
}

function AddToPlan({ strategy }: { strategy: TeachingStrategy }) {
  const state = useLocalState();
  const hydrated = useHydrated();
  const id = useId();
  const plans = state.teacher.plans;
  const [planId, setPlanId] = useState("");
  const [sectionId, setSectionId] = useState("");
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const plan = plans.find((p) => p.id === planId);

  if (!hydrated) return null;
  if (plans.length === 0)
    return (
      <p className="text-xs text-muted-foreground">
        <Link href="/teacher-toolkit/lesson-plans" className="text-primary hover:underline">
          Create a lesson plan
        </Link>{" "}
        to add this activity to it.
      </p>
    );

  function add() {
    if (!plan) return;
    const section = plan.sections.find((x) => x.id === sectionId);
    if (!section) return;
    const text = [section.text.trim(), strategyToText(strategy)].filter(Boolean).join("\n\n").slice(0, MAX_TEXT);
    const result = updateLocalState((s) =>
      withPlan(s, {
        ...plan,
        sections: plan.sections.map((x) => (x.id === sectionId ? { ...x, text } : x)),
        status: "draft",
        updatedAt: new Date().toISOString(),
      }),
    );
    setMessage(result.ok ? { ok: true, text: `Added to “${section.heading}” in “${plan.title || "Untitled lesson plan"}”.` } : { ok: false, text: result.error });
  }

  return (
    <div className="space-y-2 rounded-lg border p-3">
      <p className="text-xs font-medium">Add to a lesson plan</p>
      <div className="grid gap-2 sm:grid-cols-2">
        <Select
          aria-label="Lesson plan"
          value={planId}
          onChange={(e) => {
            setPlanId(e.target.value);
            setSectionId("");
            setMessage(null);
          }}
        >
          <option value="">Choose a plan…</option>
          {plans.map((p) => (
            <option key={p.id} value={p.id}>
              {p.title || "Untitled lesson plan"}
            </option>
          ))}
        </Select>
        <Select aria-label="Part of the plan" value={sectionId} disabled={!plan} onChange={(e) => setSectionId(e.target.value)}>
          <option value="">Choose a part…</option>
          {plan?.sections.map((x) => (
            <option key={x.id} value={x.id}>
              {x.heading}
            </option>
          ))}
        </Select>
      </div>
      <Button id={`${id}-add`} size="sm" onClick={add} disabled={!plan || !sectionId}>
        <Plus /> Add activity
      </Button>
      {message && (
        <p role="status" className={cn("text-xs", message.ok ? "text-success" : "text-danger")}>
          {message.text}
        </p>
      )}
    </div>
  );
}
