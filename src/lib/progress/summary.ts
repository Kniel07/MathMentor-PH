import { computeMastery, masteryByKey, weakestKeys, type MasteryResult } from "@/lib/mastery/mastery";
import type { Lesson } from "@/types/curriculum";
import type { LessonProgress } from "@/types/progress";
import type { LocalState } from "@/lib/data/local-state";
import { computeStreak, dayKey, DEFAULT_TIME_ZONE, totalMinutes } from "./streak";

/**
 * Derives everything the dashboard and progress pages display from raw
 * learner data. Pure, so it is unit-tested and reusable once the data
 * comes from Supabase instead of localStorage.
 */
export interface LearnerSummary {
  overall: MasteryResult;
  byTopic: Map<string, MasteryResult>;
  bySubject: Map<string, MasteryResult>;
  weakTopics: string[];
  streak: number;
  minutesThisWeek: number;
  minutesTotal: number;
  lessonsCompleted: number;
  lessonsStarted: number;
  recent: LessonProgress[];
  continueLesson: LessonProgress | null;
  recommended: Lesson[];
  activityByDay: { day: string; minutes: number; answers: number }[];
}

const topicOf = (l: Lesson) => `${l.departmentSlug}/${l.subjectSlug}/${l.moduleSlug}`;
const keyOf = (l: Lesson) => `${l.departmentSlug}/${l.subjectSlug}/${l.slug}`;

export function summarize(
  state: LocalState,
  lessons: readonly Lesson[],
  now: Date = new Date(),
  timeZone: string = DEFAULT_TIME_ZONE,
): LearnerSummary {
  const t = state.profile.masteryThresholds;
  const byTopic = masteryByKey(state.evidence, (e) => e.topicKey, t);
  const bySubject = masteryByKey(state.evidence, (e) => e.subjectKey, t);
  const weakTopics = weakestKeys(byTopic);

  const progress = Object.values(state.lessonProgress);
  const recent = [...progress].sort((a, b) => b.lastAccessedAt.localeCompare(a.lastAccessedAt)).slice(0, 5);
  const continueLesson = recent.find((p) => p.status === "in_progress") ?? null;

  const weekAgo = now.getTime() - 7 * 24 * 60 * 60 * 1000;
  const weekSessions = state.sessions.filter((s) => new Date(s.startedAt).getTime() >= weekAgo);

  // Recommendations: lessons in weak topics first, then lessons not yet started.
  const notCompleted = lessons.filter((l) => state.lessonProgress[keyOf(l)]?.status !== "completed");
  const inWeak = notCompleted.filter((l) => weakTopics.includes(topicOf(l)));
  const notStarted = notCompleted.filter((l) => !state.lessonProgress[keyOf(l)] && !inWeak.includes(l));
  const recommended = [...inWeak, ...notStarted].slice(0, 3);

  // Last 14 days of activity (minutes studied + questions answered).
  const days: { day: string; minutes: number; answers: number }[] = [];
  for (let i = 13; i >= 0; i--) {
    days.push({ day: dayKey(new Date(now.getTime() - i * 86400000), timeZone), minutes: 0, answers: 0 });
  }
  const index = new Map(days.map((d, i) => [d.day, i]));
  for (const s of state.sessions) {
    const i = index.get(dayKey(new Date(s.startedAt), timeZone));
    if (i !== undefined) days[i].minutes += s.durationSeconds / 60;
  }
  for (const e of state.evidence) {
    const i = index.get(dayKey(new Date(e.answeredAt), timeZone));
    if (i !== undefined) days[i].answers += 1;
  }
  days.forEach((d) => (d.minutes = Math.round(d.minutes)));

  return {
    overall: computeMastery(state.evidence, t),
    byTopic,
    bySubject,
    weakTopics,
    streak: computeStreak(
      [...state.sessions.map((s) => s.startedAt), ...state.evidence.map((e) => e.answeredAt)],
      now,
      timeZone,
    ),
    minutesThisWeek: totalMinutes(weekSessions),
    minutesTotal: totalMinutes(state.sessions),
    lessonsCompleted: progress.filter((p) => p.status === "completed").length,
    lessonsStarted: progress.length,
    recent,
    continueLesson,
    recommended,
    activityByDay: days,
  };
}

/** Deterministic "daily" pick: the same item for everyone on a given Manila calendar day. */
export function dailyIndex(count: number, now: Date = new Date(), timeZone: string = DEFAULT_TIME_ZONE): number {
  if (count <= 0) return -1;
  const [y, m, d] = dayKey(now, timeZone).split("-").map(Number);
  const daysSinceEpoch = Math.floor(Date.UTC(y, m - 1, d) / 86400000);
  return daysSinceEpoch % count;
}
