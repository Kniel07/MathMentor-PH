/**
 * Study streak and time aggregation. Days are computed in the learner's
 * time zone (default Asia/Manila) so that a session at 11 PM and one at
 * 1 AM the next day count as two consecutive days, as a learner expects.
 */

export const DEFAULT_TIME_ZONE = "Asia/Manila";

/** Returns the calendar date (YYYY-MM-DD) of an instant in a time zone. */
export function dayKey(instant: Date, timeZone: string = DEFAULT_TIME_ZONE): string {
  // en-CA formats as YYYY-MM-DD.
  return new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(instant);
}

function previousDay(key: string): string {
  const [y, m, d] = key.split("-").map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  date.setUTCDate(date.getUTCDate() - 1);
  return date.toISOString().slice(0, 10);
}

/**
 * Consecutive days with at least one activity, ending today — or ending
 * yesterday if nothing has been done yet today (the streak is not broken
 * until the day is over).
 */
export function computeStreak(
  activityInstants: readonly (string | Date)[],
  now: Date = new Date(),
  timeZone: string = DEFAULT_TIME_ZONE,
): number {
  if (activityInstants.length === 0) return 0;
  const days = new Set(activityInstants.map((i) => dayKey(new Date(i), timeZone)));

  let cursor = dayKey(now, timeZone);
  if (!days.has(cursor)) cursor = previousDay(cursor);

  let streak = 0;
  while (days.has(cursor)) {
    streak += 1;
    cursor = previousDay(cursor);
  }
  return streak;
}

export function totalMinutes(sessions: readonly { durationSeconds: number }[]): number {
  return Math.round(sessions.reduce((sum, s) => sum + Math.max(0, s.durationSeconds), 0) / 60);
}
