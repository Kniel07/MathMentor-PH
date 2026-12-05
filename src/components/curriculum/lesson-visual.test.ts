import { describe, expect, it } from "vitest";
import { samplePath, tickStep } from "./lesson-visual";

describe("tickStep", () => {
  it.each([
    [10, 1],
    [5.5, 0.5],
    [12, 2],
    [100, 10],
    [40, 5],
  ])("range %f → %f", (r, s) => expect(tickStep(r)).toBe(s));
});

describe("samplePath", () => {
  const id = (v: number) => v;
  it("draws one continuous segment for a polynomial", () => {
    const d = samplePath((x) => x * x, [-2, 2], [-1, 5], id, id, 10);
    expect(d.match(/M/g)).toHaveLength(1);
  });
  it("breaks the path at an asymptote", () => {
    const d = samplePath((x) => 1 / x, [-2, 2], [-5, 5], id, id, 40);
    expect(d.match(/M/g)!.length).toBeGreaterThanOrEqual(2);
  });
  it("skips undefined values", () => {
    const d = samplePath((x) => Math.sqrt(x), [-2, 2], [-1, 2], id, id, 8);
    expect(d.startsWith("M0")).toBe(true);
  });
});
