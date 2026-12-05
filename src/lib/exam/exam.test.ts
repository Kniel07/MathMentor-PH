import { describe, expect, it } from "vitest";
import { lessons } from "@/content/lessons";
import {
  buildQuestionBank,
  createExam,
  type ExamConfig,
  eligibleQuestions,
  formatClock,
  gradeExam,
  mulberry32,
  secondsRemaining,
  shuffle,
} from "./exam";

const bank = buildQuestionBank(lessons);
const allKeys = [...new Set(bank.map((q) => q.lessonKey))];
const config = (over: Partial<ExamConfig> = {}): ExamConfig => ({
  lessonKeys: allKeys,
  count: 10,
  timeLimitMinutes: null,
  difficulty: "all",
  ...over,
});

describe("question bank", () => {
  it("includes every practice and quiz item with globally unique ids", () => {
    const expected = lessons.reduce((n, l) => n + l.practice.length + l.quiz.length, 0);
    expect(bank).toHaveLength(expected);
    expect(new Set(bank.map((q) => q.id)).size).toBe(bank.length);
  });

  it("filters by lesson and difficulty", () => {
    const one = eligibleQuestions(bank, { lessonKeys: [allKeys[0]], difficulty: "all" });
    expect(one.length).toBeGreaterThan(0);
    expect(one.every((q) => q.lessonKey === allKeys[0])).toBe(true);
    const beginner = eligibleQuestions(bank, { lessonKeys: allKeys, difficulty: "beginner" });
    expect(beginner.every((q) => q.difficulty === "beginner")).toBe(true);
  });
});

describe("shuffle", () => {
  it("is a deterministic permutation", () => {
    const items = [1, 2, 3, 4, 5, 6, 7, 8];
    const a = shuffle(items, mulberry32(42));
    expect([...a].sort()).toEqual(items);
    expect(shuffle(items, mulberry32(42))).toEqual(a);
    expect(items).toEqual([1, 2, 3, 4, 5, 6, 7, 8]); // input untouched
  });
});

describe("createExam", () => {
  it("draws distinct questions and permutes every choice list", () => {
    const exam = createExam(bank, config(), mulberry32(7));
    expect(exam.questionIds).toHaveLength(10);
    expect(new Set(exam.questionIds).size).toBe(10);
    exam.questionIds.forEach((id, i) => {
      const q = bank.find((x) => x.id === id)!;
      expect([...exam.choiceOrders[i]].sort()).toEqual(q.choices.map((_, j) => j));
    });
  });

  it("caps the count at the pool size", () => {
    const exam = createExam(bank, config({ lessonKeys: [allKeys[0]], count: 20 }), mulberry32(1));
    const pool = eligibleQuestions(bank, { lessonKeys: [allKeys[0]], difficulty: "all" });
    expect(exam.questionIds).toHaveLength(pool.length);
    expect(exam.config.count).toBe(pool.length);
  });

  it("rejects an empty pool or a non-positive count", () => {
    expect(() => createExam(bank, config({ lessonKeys: [] }), mulberry32(1))).toThrow();
    expect(() => createExam(bank, config({ count: 0 }), mulberry32(1))).toThrow();
  });
});

describe("gradeExam", () => {
  const exam = createExam(bank, config({ count: 5 }), mulberry32(99));
  const questions = exam.questionIds.map((id) => bank.find((q) => q.id === id)!);
  /** Displayed position of the correct answer for question i. */
  const correctShown = (i: number) => exam.choiceOrders[i].indexOf(questions[i].correctIndex);

  it("maps displayed positions back to original choices", () => {
    const answers = questions.map((_, i) => correctShown(i));
    const r = gradeExam(bank, exam, answers);
    expect(r.correct).toBe(5);
    expect(r.percent).toBe(100);
    expect(r.items.every((it) => it.chosenIndex === it.correctIndex)).toBe(true);
  });

  it("counts wrong and unanswered items", () => {
    const answers = questions.map((_, i) => (i === 0 ? null : i === 1 ? (correctShown(1) + 1) % 4 : correctShown(i)));
    const r = gradeExam(bank, exam, answers);
    expect(r.correct).toBe(3);
    expect(r.unanswered).toBe(1);
    expect(r.percent).toBe(60);
    expect(r.items[0].chosenIndex).toBeNull();
    expect(r.items[1].correct).toBe(false);
    expect(r.byTopic.reduce((n, t) => n + t.total, 0)).toBe(5);
    expect(r.byTopic.reduce((n, t) => n + t.correct, 0)).toBe(3);
  });
});

describe("timer helpers", () => {
  it("computes the remaining time and never goes negative", () => {
    const start = "2026-01-01T00:00:00.000Z";
    expect(secondsRemaining(start, 10, new Date("2026-01-01T00:00:00.000Z"))).toBe(600);
    expect(secondsRemaining(start, 10, new Date("2026-01-01T00:09:59.500Z"))).toBe(1);
    expect(secondsRemaining(start, 10, new Date("2026-01-01T00:12:00.000Z"))).toBe(0);
  });

  it("formats a clock", () => {
    expect(formatClock(600)).toBe("10:00");
    expect(formatClock(65)).toBe("1:05");
    expect(formatClock(0)).toBe("0:00");
  });
});
