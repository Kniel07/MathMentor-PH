"use client";

import { ChartNoAxesCombined, Clock, Flame, GraduationCap, Info, Target } from "lucide-react";
import Link from "next/link";
import { MasteryChip } from "@/components/dashboard/mastery-chip";
import { StatCard } from "@/components/dashboard/stat-card";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { describeTopic, getLessons, getSubject } from "@/lib/data/curriculum";
import { useHydrated, useLocalState } from "@/lib/data/local-store";
import { FULL_CONFIDENCE_EVIDENCE, MIN_EVIDENCE_FOR_LEVEL, type MasteryResult } from "@/lib/mastery/mastery";
import { summarize } from "@/lib/progress/summary";
import { ActivityChart } from "./activity-chart";

function MasteryRow({ label, r }: { label: string; r: MasteryResult }) {
  return (
    <li className="space-y-1.5">
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
        <span className="font-medium">{label}</span>
        <span className="flex items-center gap-2 text-xs text-muted-foreground">
          {r.correctCount}/{r.evidenceCount} correct · {r.level === "insufficient" ? "—" : `${r.percent}%`}
          <MasteryChip level={r.level} />
        </span>
      </div>
      <Progress value={r.level === "insufficient" ? 0 : r.percent} label={`${label} mastery`} />
    </li>
  );
}

export function ProgressView() {
  const state = useLocalState();
  const hydrated = useHydrated();
  if (!hydrated) return <div className="h-96 animate-pulse rounded-xl bg-muted" aria-busy="true" />;

  const s = summarize(state, getLessons(), new Date());
  const t = state.profile.masteryThresholds;
  const subjects = [...s.bySubject.entries()].sort((a, b) => b[1].evidenceCount - a[1].evidenceCount);
  const topics = [...s.byTopic.entries()].sort((a, b) => a[1].percent - b[1].percent);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard
          icon={Target}
          label="Overall mastery"
          value={s.overall.level === "insufficient" ? "—" : `${s.overall.percent}%`}
          hint={<MasteryChip level={s.overall.level} />}
        />
        <StatCard icon={GraduationCap} label="Questions answered" value={s.overall.evidenceCount} hint={`${s.overall.correctCount} correct on first attempt`} />
        <StatCard icon={Flame} label="Study streak" value={`${s.streak} ${s.streak === 1 ? "day" : "days"}`} />
        <StatCard icon={Clock} label="Total study time" value={`${s.minutesTotal} min`} hint={`${s.lessonsCompleted} ${s.lessonsCompleted === 1 ? "lesson" : "lessons"} completed`} />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Study minutes per day</CardTitle>
          <CardDescription>Last 14 days (Philippine time)</CardDescription>
        </CardHeader>
        <CardContent>
          <ActivityChart data={s.activityByDay} />
        </CardContent>
      </Card>

      {s.overall.evidenceCount === 0 ? (
        <EmptyState
          icon={ChartNoAxesCombined}
          title="No mastery data yet"
          description="Mastery is measured from your answers to practice and quiz questions — not from pages opened. Answer questions in a lesson to see your subject and topic mastery."
          action={
            <Button asChild size="sm">
              <Link href="/curriculum">Find a lesson</Link>
            </Button>
          }
        />
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Subject mastery</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-4">
                {subjects.map(([key, r]) => {
                  const [d, sub] = key.split("/");
                  return <MasteryRow key={key} label={getSubject(d, sub)?.name ?? key} r={r} />;
                })}
              </ul>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Topic mastery</CardTitle>
              <CardDescription>Weakest first</CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-4">
                {topics.map(([key, r]) => (
                  <MasteryRow key={key} label={describeTopic(key)} r={r} />
                ))}
              </ul>
            </CardContent>
          </Card>
        </div>
      )}

      <div className="flex gap-3 rounded-xl border border-dashed p-4 text-sm text-muted-foreground">
        <Info className="mt-0.5 size-4 shrink-0" aria-hidden />
        <p>
          <span className="font-medium text-foreground">How mastery is calculated:</span> only your first answer to each
          question counts, harder questions carry more weight, and scores are discounted until you have answered{" "}
          {FULL_CONFIDENCE_EVIDENCE} questions in an area. No level is shown below {MIN_EVIDENCE_FOR_LEVEL} answers. Levels:
          Needs Improvement below {t.developing}%, Developing from {t.developing}%, Proficient from {t.proficient}%,
          Advanced from {t.advanced}% (
          <Link href="/settings" className="text-primary hover:underline">
            change thresholds
          </Link>
          ).
        </p>
      </div>
    </div>
  );
}
