import { describe, expect, it } from "vitest";
import { computeStreak, dayKey, totalMinutes } from "./streak";

describe("dayKey", () => {
  it("uses Asia/Manila (UTC+8) by default", () => {
    // 2026-12-04T17:00Z is 2026-12-05 01:00 in Manila
    expect(dayKey(new Date("2026-12-04T17:00:00Z"))).toBe("2026-12-05");
  });
});

describe("computeStreak", () => {
  const now = new Date("2026-12-05T04:00:00Z"); // Dec 5, 12:00 Manila

  it("is 0 with no activity", () => {
    expect(computeStreak([], now)).toBe(0);
  });

  it("counts consecutive days ending today", () => {
    expect(
      computeStreak(["2026-12-05T01:00:00Z", "2026-12-04T01:00:00Z", "2026-12-03T01:00:00Z"], now),
    ).toBe(3);
  });

  it("keeps the streak alive if today has no activity yet", () => {
    expect(computeStreak(["2026-12-04T01:00:00Z", "2026-12-03T01:00:00Z"], now)).toBe(2);
  });

  it("breaks on a missed day", () => {
    expect(computeStreak(["2026-12-05T01:00:00Z", "2026-12-03T01:00:00Z"], now)).toBe(1);
  });

  it("is 0 when the last activity was two days ago", () => {
    expect(computeStreak(["2026-12-03T01:00:00Z"], now)).toBe(0);
  });

  it("handles month boundaries", () => {
    const dec1 = new Date("2026-12-01T04:00:00Z");
    expect(computeStreak(["2026-12-01T01:00:00Z", "2026-11-30T01:00:00Z"], dec1)).toBe(2);
  });
});

describe("totalMinutes", () => {
  it("sums and rounds, ignoring negatives", () => {
    expect(totalMinutes([{ durationSeconds: 90 }, { durationSeconds: 60 }, { durationSeconds: -30 }])).toBe(3);
  });
});
