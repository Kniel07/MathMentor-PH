import { describe, expect, it } from "vitest";
import {
  binomialDistribution,
  binomialEventBounds,
  binomialMean,
  binomialNormalApprox,
  binomialPmf,
  binomialRange,
  binomialSd,
  erf,
  isValidBinomial,
  normalApproxReasonable,
  normalCdf,
  normalPdf,
  normalRange,
} from "./probability";

/** Exact P(X ≤ k) for Binomial(n, num/den) using integer arithmetic. */
function exactBinomialCdf(n: number, num: number, den: number, k: number): number {
  let c = BigInt(1);
  let total = BigInt(0);
  for (let i = 0; i <= k; i++) {
    if (i > 0) c = (c * BigInt(n - i + 1)) / BigInt(i);
    total += c * BigInt(num) ** BigInt(i) * BigInt(den - num) ** BigInt(n - i);
  }
  const denom = BigInt(den) ** BigInt(n);
  // Scale to 15 significant digits before converting to a double.
  const scale = BigInt(10) ** BigInt(15);
  return Number((total * scale) / denom) / 1e15;
}

describe("binomial distribution", () => {
  it("matches exact small cases", () => {
    expect(binomialPmf(10, 0.5, 5)).toBeCloseTo(252 / 1024, 14);
    expect(binomialPmf(4, 0.25, 0)).toBeCloseTo(81 / 256, 14);
    expect(binomialPmf(100, 0.01, 0)).toBeCloseTo(0.99 ** 100, 14);
  });

  it("matches exact rational CDFs", () => {
    expect(binomialRange(20, 0.3, 0, 6)).toBeCloseTo(exactBinomialCdf(20, 3, 10, 6), 12);
    expect(binomialRange(50, 0.5, 0, 20)).toBeCloseTo(exactBinomialCdf(50, 1, 2, 20), 12);
    expect(binomialRange(100, 0.25, 0, 30)).toBeCloseTo(exactBinomialCdf(100, 1, 4, 30), 12);
  });

  it("sums to 1 and handles p = 0 and p = 1", () => {
    for (const [n, p] of [
      [1, 0.5],
      [37, 0.13],
      [100, 0.999],
    ]) {
      const s = binomialDistribution(n, p).reduce((a, b) => a + b, 0);
      expect(s).toBeCloseTo(1, 12);
    }
    expect(binomialDistribution(5, 0)).toEqual([1, 0, 0, 0, 0, 0]);
    expect(binomialDistribution(3, 1)).toEqual([0, 0, 0, 1]);
  });

  it("rejects invalid parameters and out-of-range k", () => {
    expect(isValidBinomial(0, 0.5)).toBe(false);
    expect(isValidBinomial(101, 0.5)).toBe(false);
    expect(isValidBinomial(10, 1.2)).toBe(false);
    expect(isValidBinomial(2.5, 0.5)).toBe(false);
    expect(binomialPmf(10, 0.5, 11)).toBe(0);
    expect(binomialPmf(10, 0.5, 2.5)).toBe(0);
    expect(binomialPmf(10, -0.1, 2)).toBeNaN();
    expect(binomialRange(10, 0.5, 8, 3)).toBe(0);
  });

  it("has mean np and standard deviation √(np(1−p))", () => {
    const n = 40;
    const p = 0.35;
    const dist = binomialDistribution(n, p);
    const mean = dist.reduce((s, q, k) => s + k * q, 0);
    const variance = dist.reduce((s, q, k) => s + (k - mean) ** 2 * q, 0);
    expect(mean).toBeCloseTo(binomialMean(n, p), 10);
    expect(Math.sqrt(variance)).toBeCloseTo(binomialSd(n, p), 10);
  });

  it("maps event kinds to inclusive integer bounds", () => {
    expect(binomialEventBounds("eq", 10, 4, 0, 0)).toEqual([4, 4]);
    expect(binomialEventBounds("le", 10, 4, 0, 0)).toEqual([0, 4]);
    expect(binomialEventBounds("ge", 10, 4, 0, 0)).toEqual([4, 10]);
    expect(binomialEventBounds("between", 10, 0, 7, 2)).toEqual([2, 7]);
  });
});

describe("normal distribution", () => {
  it("erf matches reference values", () => {
    expect(erf(0)).toBe(0);
    expect(erf(0.5)).toBeCloseTo(0.5204998778130465, 14);
    expect(erf(-1)).toBeCloseTo(-0.8427007929497149, 14);
    expect(erf(2.9)).toBeCloseTo(0.9999589021219005, 12);
    expect(erf(3.5)).toBeCloseTo(0.9999992569016276, 14);
  });

  it("Φ matches standard table values", () => {
    expect(normalCdf(0)).toBe(0.5);
    expect(normalCdf(1)).toBeCloseTo(0.8413447460685429, 13);
    expect(normalCdf(1.96)).toBeCloseTo(0.9750021048517795, 13);
    expect(normalCdf(-2.33)).toBeCloseTo(0.009903075559164, 13);
    expect(normalCdf(-5) / 2.866515718791939e-7).toBeCloseTo(1, 10);
    expect(normalCdf(Infinity)).toBe(1);
    expect(normalCdf(-Infinity)).toBe(0);
  });

  it("standardizes non-standard normals", () => {
    // IQ-style example: N(100, 15²), P(X ≤ 130) = Φ(2).
    expect(normalCdf(130, 100, 15)).toBeCloseTo(normalCdf(2), 14);
    expect(normalPdf(100, 100, 15)).toBeCloseTo(1 / (15 * Math.sqrt(2 * Math.PI)), 14);
  });

  it("gives the 68–95–99.7 rule", () => {
    expect(normalRange(-1, 1)).toBeCloseTo(0.6826894921370859, 13);
    expect(normalRange(-2, 2)).toBeCloseTo(0.9544997361036416, 13);
    expect(normalRange(-3, 3)).toBeCloseTo(0.9973002039367398, 13);
    expect(normalRange(70, 130, 100, 15)).toBeCloseTo(0.9544997361036416, 13);
  });

  it("keeps upper-tail precision and handles empty ranges", () => {
    expect(normalRange(5, Infinity) / 2.866515718791939e-7).toBeCloseTo(1, 10);
    expect(normalRange(2, 1)).toBe(0);
    expect(normalCdf(0, 0, 0)).toBeNaN();
  });

  it("the pdf integrates to 1", () => {
    let s = 0;
    const dx = 0.001;
    for (let x = -8; x < 8; x += dx) s += normalPdf(x + dx / 2) * dx;
    expect(s).toBeCloseTo(1, 8);
  });
});

describe("normal approximation to the binomial", () => {
  it("is close for large np and n(1 − p), with continuity correction", () => {
    const exact = binomialRange(100, 0.5, 45, 55);
    expect(exact).toBeCloseTo(0.7287469759, 9);
    expect(Math.abs(binomialNormalApprox(100, 0.5, 45, 55) - exact)).toBeLessThan(2e-4);
    expect(normalApproxReasonable(100, 0.5)).toBe(true);
    expect(normalApproxReasonable(20, 0.1)).toBe(false);
  });
});
