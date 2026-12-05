"use client";

import {
  ArrowRight,
  BookOpen,
  CalendarClock,
  Clock,
  Flame,
  GraduationCap,
  History,
  Sparkles,
  Target,
} from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { InstallBanner } from "@/components/pwa/install-banner";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { describeTopic, getLessons, lessonHref } from "@/lib/data/curriculum";
import { useHydrated, useLocalState } from "@/lib/data/local-store";
import { MIN_EVIDENCE_FOR_LEVEL } from "@/lib/mastery/mastery";
import { dailyIndex, summarize } from "@/lib/progress/summary";
import { MasteryChip } from "./mastery-chip";
import { StatCard } from "./stat-card";

export interface DailyChallenge {
  href: string;
  title: string;
  category: string;
  difficulty: ReactNode;
  statement: ReactNode;
}

function greeting(now: Date): string {
  const hour = Number(new Intl.DateTimeFormat("en-US", { hour: "numeric", hour12: false, timeZone: "Asia/Manila" }).format(now));
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

export function DashboardView({ challenges }: { challenges: DailyChallenge[] }) {
  const state = useLocalState();
  const hydrated = useHydrated();

  // Learner data lives in the browser, so render a skeleton until hydrated.
  if (!hydrated) {
    return <div className="h-96 animate-pulse rounded-xl bg-muted" aria-busy="true" aria-label="Loading your dashboard" />;
  }

  const now = new Date();
  const s = summarize(state, getLessons(), now);
  // Shown when nothing is in progress: weak-topic lessons first, then unstarted ones.
  const upNext = s.continueLesson ? null : (s.recommended[0] ?? null);
  const moreLessons = s.recommended.filter((l) => l !== upNext);
  const name = state.profile.displayName.trim();
  const challenge = challenges[dailyIndex(challenges.length, now)] ?? null;

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm text-muted-foreground">
          {new Intl.DateTimeFormat("en-PH", { weekday: "long", month: "long", day: "numeric", timeZone: "Asia/Manila" }).format(now)}
        </p>
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
          {greeting(now)}
          {name ? `, ${name}` : ""}.
        </h1>
        {!name && (
          <p className="mt-1 text-sm text-muted-foreground">
            <Link href="/settings" className="text-primary hover:underline">
              Add your name
            </Link>{" "}
            to personalize MathMentor.
          </p>
        )}
      </div>

      <InstallBanner />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard
          icon={Target}
          label="Overall mastery"
          value={s.overall.level === "insufficient" ? "—" : `${s.overall.percent}%`}
          hint={
            s.overall.level === "insufficient" ? (
              `Answer at least ${MIN_EVIDENCE_FOR_LEVEL} questions`
            ) : (
              <MasteryChip level={s.overall.level} />
            )
          }
        />
        <StatCard icon={Flame} label="Study streak" value={`${s.streak} ${s.streak === 1 ? "day" : "days"}`} hint="Days in a row with study activity" />
        <StatCard icon={GraduationCap} label="Lessons completed" value={s.lessonsCompleted} hint={`${s.lessonsStarted} started`} />
        <StatCard icon={Clock} label="Study time (7 days)" value={`${s.minutesThisWeek} min`} hint="Time with a lesson open and visible" />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>{s.continueLesson || !upNext ? "Continue learning" : "Up next"}</CardTitle>
            <CardDescription>
              {s.continueLesson
                ? "Pick up where you left off."
                : upNext
                  ? "No lesson in progress — here is a good one to start."
                  : "Pick up where you left off."}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {s.continueLesson ? (
              <div className="flex flex-col gap-3 rounded-lg border p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-3">
                  <BookOpen className="size-5 text-primary" aria-hidden />
                  <div>
                    <p className="font-medium">{s.continueLesson.title}</p>
                    <p className="text-xs text-muted-foreground">
                      Last opened {new Date(s.continueLesson.lastAccessedAt).toLocaleDateString("en-PH")}
                    </p>
                  </div>
                </div>
                <Button asChild>
                  <Link href={`/curriculum/${s.continueLesson.lessonKey}`}>
                    Resume <ArrowRight />
                  </Link>
                </Button>
              </div>
            ) : upNext ? (
              <div className="flex flex-col gap-3 rounded-lg border p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-3">
                  <BookOpen className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden />
                  <div>
                    <p className="font-medium">{upNext.title}</p>
                    <p className="text-sm text-muted-foreground">{upNext.summaryLine}</p>
                    <p className="mt-1 text-xs text-muted-foreground">About {upNext.estimatedMinutes} min</p>
                  </div>
                </div>
                <div className="flex shrink-0 gap-2">
                  <Button asChild>
                    <Link href={lessonHref(upNext)}>
                      Start <ArrowRight />
                    </Link>
                  </Button>
                  <Button asChild variant="outline">
                    <Link href="/curriculum">Browse</Link>
                  </Button>
                </div>
              </div>
            ) : (
              <EmptyState
                icon={BookOpen}
                title="No lesson in progress"
                description="Open a lesson from the curriculum and it will appear here."
                action={
                  <Button asChild variant="outline" size="sm">
                    <Link href="/curriculum">Browse curriculum</Link>
                  </Button>
                }
              />
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="size-4 text-accent" aria-hidden /> Daily challenge
            </CardTitle>
            <CardDescription>A new word problem every day.</CardDescription>
          </CardHeader>
          <CardContent>
            {challenge ? (
              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                  {challenge.category} {challenge.difficulty}
                </div>
                <p className="font-medium">{challenge.title}</p>
                <div className="line-clamp-4 text-sm text-muted-foreground">{challenge.statement}</div>
                <Button asChild size="sm" variant="secondary">
                  <Link href={challenge.href}>Solve it</Link>
                </Button>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">No challenge available.</p>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Recommended for you</CardTitle>
            <CardDescription>
              {s.weakTopics.length > 0
                ? "Based on topics where your answers show you need more practice."
                : "Lessons you have not started yet. Recommendations adapt once you answer questions."}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {s.weakTopics.length > 0 && (
              <div className="space-y-2">
                <p className="text-sm font-medium">Topics to strengthen</p>
                {s.weakTopics.map((t) => {
                  const r = s.byTopic.get(t)!;
                  return (
                    <div key={t} className="space-y-1">
                      <div className="flex items-center justify-between gap-2 text-sm">
                        <span>{describeTopic(t)}</span>
                        <MasteryChip level={r.level} />
                      </div>
                      <Progress value={r.percent} label={`${describeTopic(t)} mastery`} />
                    </div>
                  );
                })}
              </div>
            )}
            {moreLessons.length > 0 ? (
              <ul className="space-y-2">
                {moreLessons.map((l) => (
                  <li key={l.slug}>
                    <Link
                      href={lessonHref(l)}
                      className="flex items-center justify-between gap-3 rounded-lg border p-3 text-sm transition-colors hover:border-primary/50"
                    >
                      <span className="font-medium">{l.title}</span>
                      <ArrowRight className="size-4 shrink-0 text-muted-foreground" aria-hidden />
                    </Link>
                  </li>
                ))}
              </ul>
            ) : upNext ? (
              <p className="text-sm text-muted-foreground">Start with the lesson under Up next.</p>
            ) : (
              <p className="text-sm text-muted-foreground">
                You have completed every available lesson. More lessons are being authored.
              </p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <History className="size-4" aria-hidden /> Recently studied
            </CardTitle>
          </CardHeader>
          <CardContent>
            {s.recent.length === 0 ? (
              <p className="text-sm text-muted-foreground">Nothing yet — your recent lessons will be listed here.</p>
            ) : (
              <ul className="space-y-2 text-sm">
                {s.recent.map((p) => (
                  <li key={p.lessonKey}>
                    <Link href={`/curriculum/${p.lessonKey}`} className="flex items-center justify-between gap-2 hover:text-primary">
                      <span className="line-clamp-1">{p.title}</span>
                      <span className="shrink-0 text-xs text-muted-foreground">
                        {p.status === "completed" ? "Completed" : "In progress"}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="flex items-center gap-3 rounded-xl border border-dashed p-4 text-sm text-muted-foreground">
        <CalendarClock className="size-5 shrink-0" aria-hidden />
        <p>
          <span className="font-medium text-foreground">Upcoming assessments:</span> none scheduled. Timed examinations
          arrive with the Examination Center (Phase 3).
        </p>
      </div>
    </div>
  );
}
