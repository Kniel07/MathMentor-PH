import { describe, expect, it } from "vitest";
import type { AnswerEvidence } from "@/types/progress";
import {
  computeMastery,
  levelForPercent,
  masteryByKey,
  validateThresholds,
  weakestKeys,
} from "./mastery";

function ev(correct: boolean, difficulty: AnswerEvidence["difficulty"] = "beginner", topic = "t1"): AnswerEvidence {
  return {
    questionId: Math.random().toString(36),
    topicKey: topic,
    subjectKey: "s1",
    difficulty,
    correct,
    answeredAt: "2026-12-01T00:00:00Z",
  };
}

describe("computeMastery", () => {
  it("returns insufficient with no evidence", () => {
    const r = computeMastery([]);
    expect(r).toMatchObject({ evidenceCount: 0, percent: 0, level: "insufficient" });
  });

  it("requires minimum evidence before assigning a level", () => {
    expect(computeMastery([ev(true), ev(true)]).level).toBe("insufficient");
  });

  it("discounts the score while confidence is low", () => {
    // 5 of 5 correct → accuracy 1, confidence 0.5 → 50%
    const r = computeMastery(Array.from({ length: 5 }, () => ev(true)));
    expect(r.accuracy).toBe(1);
    expect(r.percent).toBe(50);
    expect(r.level).toBe("developing");
  });

  it("weights harder questions more heavily", () => {
    // 10 answers: 5 correct challenge (12.5), 5 wrong beginner (5) → 12.5/17.5 = 71.4%
    const list = [
      ...Array.from({ length: 5 }, () => ev(true, "challenge")),
      ...Array.from({ length: 5 }, () => ev(false, "beginner")),
    ];
    const r = computeMastery(list);
    expect(r.percent).toBe(71);
    expect(r.level).toBe("proficient");
    expect(r.correctCount).toBe(5);
  });

  it("respects custom thresholds", () => {
    const list = Array.from({ length: 10 }, (_, i) => ev(i < 8)); // 80%
    expect(computeMastery(list).level).toBe("proficient");
    expect(computeMastery(list, { developing: 40, proficient: 60, advanced: 75 }).level).toBe("advanced");
  });
});

describe("levelForPercent boundaries", () => {
  it.each([
    [0, "needs_improvement"],
    [49, "needs_improvement"],
    [50, "developing"],
    [69, "developing"],
    [70, "proficient"],
    [84, "proficient"],
    [85, "advanced"],
    [100, "advanced"],
  ] as const)("%i%% → %s", (p, level) => {
    expect(levelForPercent(p)).toBe(level);
  });
});

describe("validateThresholds", () => {
  it("accepts defaults", () => {
    expect(validateThresholds({ developing: 50, proficient: 70, advanced: 85 })).toBeNull();
  });
  it("rejects non-increasing values", () => {
    expect(validateThresholds({ developing: 70, proficient: 70, advanced: 85 })).toMatch(/increase/);
  });
  it("rejects out-of-range values", () => {
    expect(validateThresholds({ developing: 0, proficient: 70, advanced: 101 })).toMatch(/1 to 100/);
  });
});

describe("masteryByKey / weakestKeys", () => {
  it("groups by topic and lists weakest topics first", () => {
    const list = [
      ...Array.from({ length: 10 }, (_, i) => ev(i < 3, "beginner", "weak")), // 30%
      ...Array.from({ length: 10 }, (_, i) => ev(i < 6, "beginner", "mid")), // 60%
      ...Array.from({ length: 10 }, () => ev(true, "beginner", "strong")), // 100%
      ev(false, "beginner", "new"), // insufficient
    ];
    const results = masteryByKey(list, (e) => e.topicKey);
    expect(results.get("weak")?.percent).toBe(30);
    expect(weakestKeys(results)).toEqual(["weak", "mid"]);
  });
});
