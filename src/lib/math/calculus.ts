/**
 * Numerical calculus for the Mathematics Lab. Everything here is an
 * approximation and is labelled as such in the UI; lessons state exact
 * values, which tests check against these routines.
 */

export type RealFn = (x: number) => number;

/** Slope of the secant line through (a, f(a)) and (a + h, f(a + h)). */
export function secantSlope(f: RealFn, a: number, h: number): number {
  return (f(a + h) - f(a)) / h;
}

/**
 * Central-difference derivative, f'(x) ≈ (f(x + h) − f(x − h)) / 2h.
 * Error is O(h²); h scales with |x| to limit round-off.
 */
export function numericDerivative(f: RealFn, x: number, h = 1e-5 * Math.max(1, Math.abs(x))): number {
  return (f(x + h) - f(x - h)) / (2 * h);
}

export type SumMethod = "left" | "right" | "midpoint" | "trapezoid";

export const SUM_METHODS: { id: SumMethod; label: string }[] = [
  { id: "left", label: "Left" },
  { id: "right", label: "Right" },
  { id: "midpoint", label: "Midpoint" },
  { id: "trapezoid", label: "Trapezoid" },
];

export interface SumPiece {
  x0: number;
  x1: number;
  /** Rectangle height; for the trapezoid rule, the heights at x0 and x1. */
  y0: number;
  y1: number;
}

export interface RiemannResult {
  value: number;
  dx: number;
  pieces: SumPiece[];
}

export const MAX_SUBINTERVALS = 200;

/**
 * Riemann (or trapezoid) sum of f over [a, b] with n equal subintervals.
 * b < a is allowed and gives the negative of the sum over [b, a].
 * Non-finite function values make the result NaN (not integrable as typed).
 */
export function riemannSum(f: RealFn, a: number, b: number, n: number, method: SumMethod): RiemannResult {
  if (!Number.isInteger(n) || n < 1 || n > MAX_SUBINTERVALS) {
    throw new Error(`n must be a whole number from 1 to ${MAX_SUBINTERVALS}`);
  }
  const dx = (b - a) / n;
  const pieces: SumPiece[] = [];
  let value = 0;
  for (let i = 0; i < n; i++) {
    const x0 = a + i * dx;
    const x1 = a + (i + 1) * dx;
    let y0: number;
    let y1: number;
    if (method === "trapezoid") {
      y0 = f(x0);
      y1 = f(x1);
      value += ((y0 + y1) / 2) * dx;
    } else {
      const sample = method === "left" ? x0 : method === "right" ? x1 : (x0 + x1) / 2;
      y0 = y1 = f(sample);
      value += y0 * dx;
    }
    pieces.push({ x0, x1, y0, y1 });
  }
  const finite = pieces.every((p) => Number.isFinite(p.y0) && Number.isFinite(p.y1));
  return { value: finite ? value : Number.NaN, dx, pieces };
}

/** Composite Simpson's rule (n even); used as the Lab's reference value. */
export function simpson(f: RealFn, a: number, b: number, n = 1000): number {
  const m = n % 2 === 0 ? n : n + 1;
  const h = (b - a) / m;
  let s = f(a) + f(b);
  for (let i = 1; i < m; i++) s += (i % 2 === 0 ? 2 : 4) * f(a + i * h);
  return (s * h) / 3;
}

/**
 * A y-window that shows f on [x0, x1] with some headroom, always including
 * y = 0 so areas and the x-axis are visible. Ignores non-finite samples and
 * clips extreme spikes (asymptotes) using the 5th–95th percentile.
 */
export function fitYRange(f: RealFn, x0: number, x1: number, samples = 200): [number, number] {
  const ys: number[] = [];
  for (let i = 0; i <= samples; i++) {
    const y = f(x0 + ((x1 - x0) * i) / samples);
    if (Number.isFinite(y)) ys.push(y);
  }
  if (ys.length === 0) return [-5, 5];
  ys.sort((p, q) => p - q);
  const lo = Math.min(0, ys[Math.floor(ys.length * 0.05)]);
  const hi = Math.max(0, ys[Math.ceil(ys.length * 0.95) - 1]);
  if (hi - lo < 1e-9) return [lo - 1, hi + 1];
  const span = hi - lo;
  return [lo - span * 0.12, hi + span * 0.12];
}
