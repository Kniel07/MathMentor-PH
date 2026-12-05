import { describe, expect, it } from "vitest";
import { fitYRange, numericDerivative, riemannSum, secantSlope, simpson } from "./calculus";

const sq = (x: number) => x * x;

describe("secantSlope and numericDerivative", () => {
  it("secant slopes of x² at 1 equal 2 + h", () => {
    for (const h of [1, 0.5, 0.1, 0.01]) expect(secantSlope(sq, 1, h)).toBeCloseTo(2 + h, 10);
  });

  it("central difference is accurate", () => {
    expect(numericDerivative(Math.sin, 0)).toBeCloseTo(1, 9);
    expect(numericDerivative(Math.sin, 2)).toBeCloseTo(Math.cos(2), 9);
    expect(numericDerivative((x) => x ** 3 - 3 * x, 1000)).toBeCloseTo(3 * 1000 ** 2 - 3, 2);
  });
});

describe("riemannSum", () => {
  it("matches hand computations for x² on [0, 1] with n = 4", () => {
    expect(riemannSum(sq, 0, 1, 4, "left").value).toBeCloseTo(14 / 64, 12);
    expect(riemannSum(sq, 0, 1, 4, "right").value).toBeCloseTo(30 / 64, 12);
    expect(riemannSum(sq, 0, 1, 4, "midpoint").value).toBeCloseTo(84 / 256, 12);
    expect(riemannSum(sq, 0, 1, 4, "trapezoid").value).toBeCloseTo(22 / 64, 12);
  });

  it("right sums of x² on [0, 1] follow (n + 1)(2n + 1) / 6n²", () => {
    for (const n of [1, 5, 10, 100]) {
      expect(riemannSum(sq, 0, 1, n, "right").value).toBeCloseTo(((n + 1) * (2 * n + 1)) / (6 * n * n), 12);
    }
  });

  it("converges to the integral as n grows", () => {
    const errors = [4, 16, 64].map((n) => Math.abs(riemannSum(Math.sin, 0, Math.PI, n, "midpoint").value - 2));
    expect(errors[1]).toBeLessThan(errors[0]);
    expect(errors[2]).toBeLessThan(errors[1]);
    expect(errors[2]).toBeLessThan(1e-3);
  });

  it("returns one piece per subinterval and handles reversed limits", () => {
    const r = riemannSum(sq, 0, 2, 8, "left");
    expect(r.pieces).toHaveLength(8);
    expect(r.dx).toBe(0.25);
    expect(riemannSum(sq, 2, 0, 8, "midpoint").value).toBeCloseTo(-riemannSum(sq, 0, 2, 8, "midpoint").value, 12);
  });

  it("rejects invalid n", () => {
    for (const n of [0, -1, 2.5, 201]) expect(() => riemannSum(sq, 0, 1, n, "left")).toThrow();
  });

  it("yields NaN for non-finite values", () => {
    expect(riemannSum((x) => 1 / x, 0, 1, 4, "left").value).toBeNaN();
  });
});

describe("simpson", () => {
  it("is exact for cubics and accurate for smooth functions", () => {
    expect(simpson((x) => x ** 3, 0, 2, 2)).toBeCloseTo(4, 12);
    expect(simpson(sq, 0, 2)).toBeCloseTo(8 / 3, 12);
    expect(simpson(Math.sin, 0, Math.PI)).toBeCloseTo(2, 10);
    expect(simpson(Math.exp, 0, 1)).toBeCloseTo(Math.E - 1, 10);
  });
});

describe("fitYRange", () => {
  it("includes zero and the function's values", () => {
    const [lo, hi] = fitYRange(sq, 0, 2);
    expect(lo).toBeLessThan(0);
    expect(hi).toBeGreaterThan(4 * 0.9);
  });

  it("ignores asymptote spikes and handles constant or undefined functions", () => {
    const [lo, hi] = fitYRange((x) => 1 / x, -1, 1);
    expect(Number.isFinite(lo) && Number.isFinite(hi)).toBe(true);
    expect(hi).toBeLessThan(1000);
    expect(fitYRange(() => 0, 0, 1)).toEqual([-1, 1]);
    expect(fitYRange(() => Number.NaN, 0, 1)).toEqual([-5, 5]);
  });
});
