/**
 * Probability distributions for the Lab. All functions are pure and
 * accurate well beyond the 4 decimal places the UI shows:
 *  - binomial probabilities are computed in log space, so n = 100 with
 *    extreme p does not underflow to garbage;
 *  - the normal CDF uses erf via its Maclaurin series (|x| < 3) and the
 *    continued fraction for erfc (|x| ≥ 3), accurate to about 1e-13.
 */

export const MAX_TRIALS = 100;

/** ln(k!) for k = 0..MAX_TRIALS, built by summation (exact enough for doubles). */
const LN_FACTORIAL: number[] = (() => {
  const t = [0];
  for (let k = 1; k <= MAX_TRIALS; k++) t.push(t[k - 1] + Math.log(k));
  return t;
})();

export function isValidBinomial(n: number, p: number): boolean {
  return Number.isInteger(n) && n >= 1 && n <= MAX_TRIALS && Number.isFinite(p) && p >= 0 && p <= 1;
}

/** P(X = k) for X ~ Binomial(n, p). */
export function binomialPmf(n: number, p: number, k: number): number {
  if (!isValidBinomial(n, p)) return Number.NaN;
  if (!Number.isInteger(k) || k < 0 || k > n) return 0;
  if (p === 0) return k === 0 ? 1 : 0;
  if (p === 1) return k === n ? 1 : 0;
  const lnC = LN_FACTORIAL[n] - LN_FACTORIAL[k] - LN_FACTORIAL[n - k];
  return Math.exp(lnC + k * Math.log(p) + (n - k) * Math.log1p(-p));
}

/** The whole distribution: index k holds P(X = k). */
export function binomialDistribution(n: number, p: number): number[] {
  if (!isValidBinomial(n, p)) return [];
  return Array.from({ length: n + 1 }, (_, k) => binomialPmf(n, p, k));
}

/** P(lo ≤ X ≤ hi) for integers lo, hi (clamped to 0..n). */
export function binomialRange(n: number, p: number, lo: number, hi: number): number {
  if (!isValidBinomial(n, p)) return Number.NaN;
  const a = Math.max(0, Math.ceil(lo));
  const b = Math.min(n, Math.floor(hi));
  let s = 0;
  for (let k = a; k <= b; k++) s += binomialPmf(n, p, k);
  return Math.min(1, s);
}

export function binomialMean(n: number, p: number): number {
  return n * p;
}

export function binomialSd(n: number, p: number): number {
  return Math.sqrt(n * p * (1 - p));
}

/** Error function. */
export function erf(x: number): number {
  if (Number.isNaN(x)) return Number.NaN;
  if (x < 0) return -erf(-x);
  if (x >= 3) return 1 - erfcLarge(x);
  // Maclaurin series: erf(x) = 2/√π · Σ (−1)^k x^(2k+1) / (k! (2k+1))
  let term = x;
  let sum = x;
  for (let k = 1; k < 200; k++) {
    term *= (-x * x) / k;
    const add = term / (2 * k + 1);
    sum += add;
    if (Math.abs(add) < 1e-17 * Math.abs(sum)) break;
  }
  return (2 / Math.sqrt(Math.PI)) * sum;
}

/** erfc(x) for x ≥ 3 by Lentz's continued fraction; no cancellation in the tail. */
function erfcLarge(x: number): number {
  // erfc(x) = exp(−x²)/√π · 1/(x + (1/2)/(x + 1/(x + (3/2)/(x + 2/(x + …)))))
  const tiny = 1e-300;
  let f = x;
  let c = x;
  let d = 0;
  for (let i = 1; i < 300; i++) {
    const a = i / 2;
    d = x + a * d;
    d = Math.abs(d) < tiny ? tiny : d;
    c = x + a / c;
    c = Math.abs(c) < tiny ? tiny : c;
    d = 1 / d;
    const delta = c * d;
    f *= delta;
    if (Math.abs(delta - 1) < 1e-16) break;
  }
  return Math.exp(-x * x) / (Math.sqrt(Math.PI) * f);
}

export function isValidNormal(mu: number, sigma: number): boolean {
  return Number.isFinite(mu) && Number.isFinite(sigma) && sigma > 0;
}

export function normalPdf(x: number, mu = 0, sigma = 1): number {
  if (!isValidNormal(mu, sigma)) return Number.NaN;
  const z = (x - mu) / sigma;
  return Math.exp(-0.5 * z * z) / (sigma * Math.sqrt(2 * Math.PI));
}

/** P(X ≤ x) for X ~ N(μ, σ²). Accepts ±Infinity. */
export function normalCdf(x: number, mu = 0, sigma = 1): number {
  if (!isValidNormal(mu, sigma) || Number.isNaN(x)) return Number.NaN;
  if (x === Infinity) return 1;
  if (x === -Infinity) return 0;
  const z = (x - mu) / (sigma * Math.SQRT2);
  // Use erfc for the lower tail so tiny probabilities keep their precision.
  return z < -3 ? 0.5 * erfcLarge(-z) : 0.5 * (1 + erf(z));
}

/** P(lo ≤ X ≤ hi) for X ~ N(μ, σ²). */
export function normalRange(lo: number, hi: number, mu = 0, sigma = 1): number {
  if (lo > hi) return 0;
  // Subtract on the side with more precision.
  if (lo > mu) return Math.max(0, normalCdf(2 * mu - lo, mu, sigma) - normalCdf(2 * mu - hi, mu, sigma));
  return Math.max(0, normalCdf(hi, mu, sigma) - normalCdf(lo, mu, sigma));
}

/** Normal approximation to P(lo ≤ X ≤ hi) for a binomial, with continuity correction. */
export function binomialNormalApprox(n: number, p: number, lo: number, hi: number): number {
  const sd = binomialSd(n, p);
  if (!(sd > 0)) return Number.NaN;
  return normalRange(lo - 0.5, hi + 0.5, binomialMean(n, p), sd);
}

/** Rule of thumb used in Philippine and most textbooks: np ≥ 5 and n(1 − p) ≥ 5. */
export function normalApproxReasonable(n: number, p: number): boolean {
  return n * p >= 5 && n * (1 - p) >= 5;
}

export type EventKind = "eq" | "le" | "ge" | "between";
export const EVENT_KINDS: { id: EventKind; label: string }[] = [
  { id: "le", label: "X ≤ k" },
  { id: "ge", label: "X ≥ k" },
  { id: "eq", label: "X = k" },
  { id: "between", label: "a ≤ X ≤ b" },
];

/** Integer interval [lo, hi] for a binomial event (inclusive). */
export function binomialEventBounds(kind: EventKind, n: number, k: number, a: number, b: number): [number, number] {
  switch (kind) {
    case "eq":
      return [k, k];
    case "le":
      return [0, k];
    case "ge":
      return [k, n];
    case "between":
      return [Math.min(a, b), Math.max(a, b)];
  }
}
