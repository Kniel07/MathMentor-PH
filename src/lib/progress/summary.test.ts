import { describe, expect, it } from "vitest";
import { lessons } from "@/content/lessons";
import { defaultState, withAnswer, withLessonCompleted, withLessonVisit, withSession } from "@/lib/data/local-state";
import { dailyIndex, summarize } from "./summary";

const now = new Date("2026-12-05T04:00:00Z");

describe("summarize", () => {
  it("produces honest zeros for a new learner", () => {
    const s = summarize(defaultState(), lessons, now);
    expect(s.overall.level).toBe("insufficient");
    expect(s.streak).toBe(0);
    expect(s.lessonsCompleted).toBe(0);
    expect(s.continueLesson).toBeNull();
    expect(s.recommended.length).toBe(Math.min(3, lessons.length));
    expect(s.activityByDay).toHaveLength(14);
    expect(s.activityByDay.every((d) => d.minutes === 0 && d.answers === 0)).toBe(true);
  });

  it("does not raise mastery from completing lessons alone", () => {
    let st = defaultState();
    for (const l of lessons) st = withLessonCompleted(st, `${l.departmentSlug}/${l.subjectSlug}/${l.slug}`, l.title, now.toISOString());
    const s = summarize(st, lessons, now);
    expect(s.lessonsCompleted).toBe(lessons.length);
    expect(s.overall.percent).toBe(0);
    expect(s.overall.level).toBe("insufficient");
  });

  it("recommends lessons from weak topics first and tracks continue/streak/time", () => {
    const quad = lessons.find((l) => l.moduleSlug === "quadratic-formula")!;
    const topic = `${quad.departmentSlug}/${quad.subjectSlug}/${quad.moduleSlug}`;
    let st = defaultState();
    for (let i = 0; i < 10; i++) {
      st = withAnswer(st, {
        questionId: `q${i}`, topicKey: topic, subjectKey: "algebra/intermediate-algebra",
        difficulty: "beginner", correct: i < 3, answeredAt: now.toISOString(),
      });
    }
    st = withLessonVisit(st, "geometry/plane-geometry/the-pythagorean-theorem", "Pythagoras", now.toISOString());
    st = withSession(st, { startedAt: now.toISOString(), durationSeconds: 600, activity: "lesson", label: "x" });

    const s = summarize(st, lessons, now);
    expect(s.weakTopics).toEqual([topic]);
    expect(s.recommended[0].slug).toBe(quad.slug);
    expect(s.continueLesson?.title).toBe("Pythagoras");
    expect(s.streak).toBe(1);
    expect(s.minutesThisWeek).toBe(10);
    expect(s.activityByDay.at(-1)).toEqual({ day: "2026-12-05", minutes: 10, answers: 10 });
  });
});

describe("dailyIndex", () => {
  it("is stable within a Manila day and changes across days", () => {
    const a = dailyIndex(9, new Date("2026-12-04T16:30:00Z")); // Dec 5 00:30 Manila
    const b = dailyIndex(9, new Date("2026-12-05T15:00:00Z")); // Dec 5 23:00 Manila
    const c = dailyIndex(9, new Date("2026-12-05T16:30:00Z")); // Dec 6 Manila
    expect(a).toBe(b);
    expect(c).not.toBe(a);
    expect(dailyIndex(0)).toBe(-1);
  });
});
