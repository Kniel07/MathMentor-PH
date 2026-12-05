import { describe, expect, it } from "vitest";
import {
  formatValue,
  MAX_SPAN,
  MIN_SPAN,
  snapTrace,
  tableXs,
  validateRange,
  VIEW_PRESETS,
  zoomRange,
} from "./graphing";

describe("zoomRange", () => {
  it("zooms about the centre", () => {
    expect(zoomRange([-10, 10], 0.5)).toEqual([-5, 5]);
    expect(zoomRange([0, 4], 2)).toEqual([-2, 6]);
  });

  it("clamps the span", () => {
    const [lo, hi] = zoomRange([0, MIN_SPAN], 0.1);
    expect(hi - lo).toBeCloseTo(MIN_SPAN, 12);
    const [a, b] = zoomRange([0, MAX_SPAN], 10);
    expect(b - a).toBe(MAX_SPAN);
  });
});

describe("validateRange", () => {
  it("accepts valid windows and rejects invalid ones", () => {
    expect(validateRange([-1, 1])).toBeNull();
    expect(validateRange([1, 1])).not.toBeNull();
    expect(validateRange([2, 1])).not.toBeNull();
    expect(validateRange([Number.NaN, 1])).not.toBeNull();
    expect(validateRange([0, 0.001])).not.toBeNull();
  });

  it("accepts every preset", () => {
    for (const p of VIEW_PRESETS) {
      expect(validateRange(p.view.x)).toBeNull();
      expect(validateRange(p.view.y)).toBeNull();
    }
  });
});

describe("formatValue", () => {
  it.each([
    [2, "2"],
    [1 / 3, "0.3333"],
    [-0.00001, "-1.000e-5"],
    [0, "0"],
    [-0.00000, "0"],
    [Number.POSITIVE_INFINITY, "undefined"],
    [Number.NaN, "undefined"],
    [123456789, "1.235e+8"],
    [-2.50000001, "-2.5"],
  ])("%f → %s", (v, out) => {
    expect(formatValue(v)).toBe(out);
  });
});

describe("tableXs", () => {
  it("uses unit steps for the standard window", () => {
    const xs = tableXs([-10, 10]);
    expect(xs).toHaveLength(21);
    expect(xs[0]).toBe(-10);
    expect(xs[20]).toBe(10);
  });

  it("uses finer steps for small windows and coarser for large ones", () => {
    expect(tableXs([-1, 1])).toEqual([-1, -0.9, -0.8, -0.7, -0.6, -0.5, -0.4, -0.3, -0.2, -0.1, 0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1]);
    expect(tableXs([0, 100])).toEqual([0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70, 75, 80, 85, 90, 95, 100]);
    expect(tableXs([-2 * Math.PI, 2 * Math.PI]).length).toBeLessThanOrEqual(21);
  });
});

describe("snapTrace", () => {
  it("rounds to a precision suited to the window", () => {
    expect(snapTrace(1.23456, [-10, 10])).toBe(1.2);
    expect(snapTrace(1.23456, [-1, 1])).toBe(1.23);
  });
});
