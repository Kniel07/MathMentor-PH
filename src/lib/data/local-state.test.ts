import { describe, expect, it } from "vitest";
import {
  defaultState,
  parseState,
  withAnswer,
  withBookmarkToggled,
  withExamAttempt,
  withLessonCompleted,
  withLessonVisit,
  withNotebookEntry,
  withoutNotebookEntry,
  withSession,
} from "./local-state";

const now = "2026-12-05T04:00:00.000Z";

describe("parseState", () => {
  it("returns defaults for missing, malformed, or wrong-version data", () => {
    expect(parseState(null)).toEqual(defaultState());
    expect(parseState("{not json")).toEqual(defaultState());
    expect(parseState(JSON.stringify({ version: 2 }))).toEqual(defaultState());
  });

  it("repairs invalid fields", () => {
    const s = parseState(JSON.stringify({ version: 1, profile: { displayName: 5, preferredLanguage: "xx" }, evidence: "bad" }));
    expect(s.profile.displayName).toBe("");
    expect(s.profile.preferredLanguage).toBe("en");
    expect(s.evidence).toEqual([]);
  });

  it("round-trips valid state", () => {
    const s = withLessonVisit(defaultState(), "a/b/c", "Lesson", now);
    expect(parseState(JSON.stringify(s))).toEqual(s);
  });
});

describe("lesson progress", () => {
  it("marks visits in progress and keeps completion", () => {
    let s = withLessonVisit(defaultState(), "k", "T", now);
    expect(s.lessonProgress.k.status).toBe("in_progress");
    s = withLessonCompleted(s, "k", "T", now);
    s = withLessonVisit(s, "k", "T", "2026-12-06T00:00:00.000Z");
    expect(s.lessonProgress.k.status).toBe("completed");
    expect(s.lessonProgress.k.completedAt).toBe(now);
  });
});

describe("withAnswer", () => {
  it("counts only the first attempt at a question", () => {
    const e = { questionId: "q1", topicKey: "t", subjectKey: "s", difficulty: "beginner" as const, correct: false, answeredAt: now };
    let s = withAnswer(defaultState(), e);
    s = withAnswer(s, { ...e, correct: true });
    expect(s.evidence).toHaveLength(1);
    expect(s.evidence[0].correct).toBe(false);
  });
});

describe("sessions, bookmarks, notebook", () => {
  it("ignores zero-length sessions", () => {
    expect(withSession(defaultState(), { startedAt: now, durationSeconds: 0, activity: "lesson", label: "x" }).sessions).toHaveLength(0);
  });

  it("toggles bookmarks", () => {
    const b = { key: "k", type: "lesson" as const, title: "T", href: "/x", createdAt: now };
    const s = withBookmarkToggled(defaultState(), b);
    expect(s.bookmarks).toHaveLength(1);
    expect(withBookmarkToggled(s, b).bookmarks).toHaveLength(0);
  });

  it("creates, updates, and deletes notebook entries", () => {
    const entry = { id: "n1", kind: "note" as const, title: "A", body: "", pinned: false, createdAt: now, updatedAt: now };
    let s = withNotebookEntry(defaultState(), entry);
    s = withNotebookEntry(s, { ...entry, title: "B" });
    expect(s.notebook).toHaveLength(1);
    expect(s.notebook[0].title).toBe("B");
    expect(withoutNotebookEntry(s, "n1").notebook).toHaveLength(0);
  });
});

describe("exam attempts", () => {
  const attempt = {
    id: "exam-1",
    startedAt: "2026-12-01T10:00:00.000Z",
    finishedAt: "2026-12-01T10:08:00.000Z",
    durationSeconds: 480,
    timeLimitMinutes: 10,
    timedOut: false,
    scopeLabel: "All lessons",
    total: 2,
    correct: 1,
    questionIds: ["q1", "q2"],
  };
  const evidence = (questionId: string, correct: boolean) => ({
    questionId,
    topicKey: "a/b/c",
    subjectKey: "a/b",
    difficulty: "beginner" as const,
    correct,
    answeredAt: "2026-12-01T10:08:00.000Z",
  });

  it("parses old saves without the field as an empty list", () => {
    const old = JSON.stringify({ ...defaultState(), examAttempts: undefined });
    expect(parseState(old).examAttempts).toEqual([]);
  });

  it("keeps valid attempts and drops malformed ones", () => {
    const raw = JSON.stringify({
      ...defaultState(),
      examAttempts: [attempt, { ...attempt, id: 5 }, { ...attempt, correct: 3 }, "junk", { ...attempt, timeLimitMinutes: -1 }],
    });
    expect(parseState(raw).examAttempts).toEqual([attempt]);
  });

  it("records the attempt, first-attempt evidence, and a study session", () => {
    const before = withAnswer(defaultState(), evidence("q1", false));
    const after = withExamAttempt(before, attempt, [evidence("q1", true), evidence("q2", true)]);
    expect(after.examAttempts).toEqual([attempt]);
    // q1 was already answered in a lesson, so only q2 is new evidence
    expect(after.evidence.map((e) => [e.questionId, e.correct])).toEqual([
      ["q1", false],
      ["q2", true],
    ]);
    expect(after.sessions.at(-1)).toMatchObject({ activity: "exam", durationSeconds: 480 });
  });
});
