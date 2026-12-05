import katex from "katex";
import { describe, expect, it } from "vitest";
import { splitMath } from "@/lib/math/segments";
import { compileExpression } from "@/lib/math/expression";
import { normalCdf, normalPdf, normalRange } from "@/lib/math/probability";
import { departments } from "./departments";
import { lessons } from "./lessons";
import { wordProblemCategories, wordProblems } from "./word-problems";

/** Recursively collects every string in a content object. */
function strings(value: unknown, out: string[] = []): string[] {
  if (typeof value === "string") out.push(value);
  else if (Array.isArray(value)) value.forEach((v) => strings(v, out));
  else if (value && typeof value === "object") Object.values(value).forEach((v) => strings(v, out));
  return out;
}

function renderStrict(tex: string) {
  katex.renderToString(tex, { throwOnError: true, strict: "error" });
}

describe("curriculum structure", () => {
  it("has departments A–J in order with unique slugs", () => {
    expect(departments.map((d) => d.code)).toEqual(["A", "B", "C", "D", "E", "F", "G", "H", "I", "J"]);
    expect(new Set(departments.map((d) => d.slug)).size).toBe(departments.length);
  });

  it("has unique subject slugs within each department and unique module slugs within each subject", () => {
    for (const d of departments) {
      expect(new Set(d.subjects.map((s) => s.slug)).size, d.slug).toBe(d.subjects.length);
      for (const s of d.subjects) {
        expect(s.modules.length, s.slug).toBeGreaterThan(0);
        expect(new Set(s.modules.map((m) => m.slug)).size, s.slug).toBe(s.modules.length);
      }
    }
  });

  it("every declared lesson exists and every lesson is declared in the map", () => {
    const declared = departments.flatMap((d) =>
      d.subjects.flatMap((s) =>
        s.modules.flatMap((m) => (m.lessonSlugs ?? []).map((l) => `${d.slug}/${s.slug}/${m.slug}/${l}`)),
      ),
    );
    const authored = lessons.map((l) => `${l.departmentSlug}/${l.subjectSlug}/${l.moduleSlug}/${l.slug}`);
    expect(new Set(authored)).toEqual(new Set(declared));
  });
});

describe("lessons", () => {
  it.each(lessons.map((l) => [l.slug, l] as const))("%s has all 12 sections with content", (_, l) => {
    expect(l.objectives.length).toBeGreaterThan(0);
    expect(l.introduction.length).toBeGreaterThan(50);
    expect(l.concept.length).toBeGreaterThan(50);
    expect(l.definitions.length).toBeGreaterThan(0);
    expect(l.formulas.length).toBeGreaterThan(0);
    expect(l.examples.length).toBeGreaterThan(0);
    expect(l.commonMistakes.length).toBeGreaterThan(0);
    expect(l.applications.length).toBeGreaterThan(0);
    expect(l.practice.length).toBeGreaterThan(0);
    expect(l.quiz.length).toBeGreaterThan(0);
    expect(l.summary.length).toBeGreaterThan(0);
  });

  it.each(lessons.map((l) => [l.slug, l] as const))("%s questions are well-formed", (_, l) => {
    const qs = [...l.practice, ...l.quiz];
    expect(new Set(qs.map((q) => q.id)).size).toBe(qs.length);
    for (const q of qs) {
      expect(q.correctIndex, q.id).toBeGreaterThanOrEqual(0);
      expect(q.correctIndex, q.id).toBeLessThan(q.choices.length);
      expect(new Set(q.choices).size, `${q.id} duplicate choices`).toBe(q.choices.length);
      expect(q.explanation.length, q.id).toBeGreaterThan(10);
    }
  });

  it("never asserts a verified standard without a code", () => {
    for (const l of lessons) for (const s of l.standards) if (s.verified) expect(s.code).toBeTruthy();
  });
});

describe("word problems", () => {
  it("use known categories and unique slugs", () => {
    const ids = new Set(wordProblemCategories.map((c) => c.id));
    for (const p of wordProblems) expect(ids.has(p.category), p.slug).toBe(true);
    expect(new Set(wordProblems.map((p) => p.slug)).size).toBe(wordProblems.length);
  });

  it.each(wordProblems.map((p) => [p.slug, p] as const))("%s has all 10 parts", (_, p) => {
    expect(p.statement).toBeTruthy();
    expect(p.given.length).toBeGreaterThan(0);
    expect(p.unknown).toBeTruthy();
    expect(p.variables.length).toBeGreaterThan(0);
    expect(p.translation).toBeTruthy();
    expect(p.equation).toBeTruthy();
    expect(p.steps.length).toBeGreaterThan(0);
    expect(p.finalAnswer).toBeTruthy();
    expect(p.verification).toBeTruthy();
    expect(p.realWorldMeaning).toBeTruthy();
  });
});

describe("all LaTeX renders under KaTeX strict mode", () => {
  const sources: [string, unknown][] = [
    ...lessons.map((l) => [`lesson:${l.slug}`, l] as [string, unknown]),
    ...wordProblems.map((p) => [`problem:${p.slug}`, p] as [string, unknown]),
  ];
  it.each(sources)("%s", (_, src) => {
    for (const s of strings(src)) {
      for (const seg of splitMath(s)) if (seg.type !== "text") renderStrict(seg.value);
    }
  });

  it("raw LaTeX fields render", () => {
    for (const l of lessons) {
      l.formulas.forEach((f) => renderStrict(f.latex));
      l.examples.forEach((e) => e.steps.forEach((st) => renderStrict(st.latex)));
    }
    for (const p of wordProblems) {
      renderStrict(p.equation);
      p.steps.forEach((st) => renderStrict(st.latex));
      p.variables.forEach((v) => renderStrict(v.symbol));
    }
  });
});

/**
 * Independent numerical verification of the mathematical claims made in
 * the authored content. If content changes, these must be updated too.
 */
describe("mathematical verification", () => {
  const near = (a: number, b: number, eps = 1e-9) => Math.abs(a - b) < eps;
  const quad = (a: number, b: number, c: number) => (x: number) => a * x * x + b * x + c;
  const roots = (a: number, b: number, c: number) => {
    const d = b * b - 4 * a * c;
    return d < 0 ? [] : [(-b + Math.sqrt(d)) / (2 * a), (-b - Math.sqrt(d)) / (2 * a)];
  };

  it("quadratic formula lesson", () => {
    expect(roots(2, -7, 3)).toEqual([3, 0.5]);
    const [r1, r2] = roots(1, 4, -1);
    expect(near(r1, -2 + Math.sqrt(5))).toBe(true);
    expect(near(r2, -2 - Math.sqrt(5))).toBe(true);
    expect(r1.toFixed(3)).toBe("0.236");
    expect(r2.toFixed(3)).toBe("-4.236");
    expect(near(quad(1, 4, -1)(r1), 0)).toBe(true);
    expect((-6) ** 2 - 4 * 9).toBe(0);
    expect(2 ** 2 - 4 * 5).toBe(-16);
    // complex root check for x^2 + 2x + 5 at -1 + 2i: (a+bi)^2 = a^2-b^2 + 2abi
    const [re, im] = [-1, 2];
    expect(re * re - im * im + 2 * re + 5).toBe(0);
    expect(2 * re * im + 2 * im).toBe(0);
    // practice
    expect(2 ** 2 - 4 * 3 * 5).toBe(-56);
    expect(roots(1, -5, 6)).toEqual([3, 2]);
    expect(roots(1, -4, -5)).toEqual([5, -1]);
    expect((-12) ** 2 - 4 * 4 * 9).toBe(0);
    // quiz
    const q1 = roots(3, -1, -2);
    expect(near(q1[0], 1) && near(q1[1], -2 / 3)).toBe(true);
    expect([6, -6].every((k) => k * k - 36 === 0)).toBe(true);
    const q3 = roots(1, 2, -2);
    expect(near(q3[0], -1 + Math.sqrt(3)) && near(q3[1], -1 - Math.sqrt(3))).toBe(true);
    expect(roots(1, 3, -40)).toEqual([5, -8]);
  });

  it("pythagorean theorem lesson", () => {
    const hyp = (a: number, b: number) => Math.hypot(a, b);
    expect(hyp(6, 8)).toBe(10);
    expect(Math.sqrt(13 ** 2 - 5 ** 2)).toBe(12);
    expect(7 ** 2 + 24 ** 2).toBe(25 ** 2);
    expect(near(Math.sqrt(25 - 1.4 ** 2), 4.8)).toBe(true);
    expect(hyp(9, 12)).toBe(15);
    expect(Math.sqrt(17 ** 2 - 8 ** 2)).toBe(15);
    expect(6 ** 2 + 8 ** 2).toBe(10 ** 2);
    for (const [a, b, c] of [[4, 5, 6], [5, 6, 7], [2, 3, 4]]) expect(a * a + b * b).not.toBe(c * c);
    expect(hyp(16, 12)).toBe(20);
    expect(hyp(4 - 1, 6 - 2)).toBe(5);
    expect(10 ** 2 + 24 ** 2).toBe(26 ** 2);
    expect(near(hyp(5, 5), 5 * Math.SQRT2)).toBe(true);
  });

  it("word problems", () => {
    // ages
    const b = 3;
    expect(4 * b + 6).toBe(2 * (b + 6));
    // consecutive odd
    expect(25 + 27 + 29).toBe(81);
    // work
    expect(near(2 / 6 + 2 / 3, 1)).toBe(true);
    // mixture
    expect(near((0.2 * 80 + 0.5 * 40) / 120, 0.3)).toBe(true);
    // buses
    expect(40 * 2.5 + 60 * 2.5).toBe(250);
    // interest
    expect(20000 * 0.05 * 3).toBe(3000);
    expect((20000 * 1.05 ** 3).toFixed(2)).toBe("23152.50");
    // flagpole
    const h = 30 * Math.tan((40 * Math.PI) / 180);
    expect(h.toFixed(2)).toBe("25.17");
    // dice
    let count = 0;
    for (let i = 1; i <= 6; i++) for (let j = 1; j <= 6; j++) if (i + j === 7) count++;
    expect(count / 36).toBe(1 / 6);
    // fencing: brute-force maximum over a fine grid
    let best = { x: 0, a: 0 };
    for (let x = 0; x <= 100; x += 0.01) {
      const a = x * (200 - 2 * x);
      if (a > best.a) best = { x, a };
    }
    expect(near(best.x, 50, 0.01)).toBe(true);
    expect(near(best.a, 5000, 0.01)).toBe(true);
    expect(49 * 102).toBe(4998);
    expect(51 * 98).toBe(4998);
  });
});

describe("mathematical verification — Phase 2 lessons", () => {
  const near = (a: number, b: number, eps = 1e-9) => Math.abs(a - b) < eps;
  const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
  const lcm = (...ns: number[]) => ns.reduce((a, b) => (a * b) / gcd(a, b));
  const fact = (n: number): number => (n <= 1 ? 1 : n * fact(n - 1));
  const P = (n: number, r: number) => fact(n) / fact(n - r);
  const C = (n: number, r: number) => {
    let out = 1;
    for (let i = 1; i <= r; i++) out = (out * (n - r + i)) / i;
    return Math.round(out);
  };
  const deg = (d: number) => (d * Math.PI) / 180;
  const toDeg = (r: number) => (r * 180) / Math.PI;
  const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;
  const median = (xs: number[]) => {
    const s = [...xs].sort((a, b) => a - b);
    const m = s.length / 2;
    return s.length % 2 ? s[Math.floor(m)] : (s[m - 1] + s[m]) / 2;
  };
  const modes = (xs: number[]) => {
    const counts = new Map<number, number>();
    for (const x of xs) counts.set(x, (counts.get(x) ?? 0) + 1);
    const top = Math.max(...counts.values());
    return [...counts].filter(([, c]) => c === top && top > 1).map(([v]) => v).sort((a, b) => a - b);
  };
  /** Symmetric difference quotient, used as an independent derivative check. */
  const dq = (f: (x: number) => number, x: number, h = 1e-4) => (f(x + h) - f(x - h)) / (2 * h);

  it("GCF and LCM lesson", () => {
    expect(gcd(84, 90)).toBe(6);
    expect(lcm(84, 90)).toBe(1260);
    expect(gcd(252, 198)).toBe(18);
    expect(lcm(252, 198)).toBe(2772);
    expect(lcm(12, 18)).toBe(36);
    expect(gcd(48, 72)).toBe(24);
    expect((48 + 72) / 24).toBe(5);
    // practice
    expect(gcd(36, 60)).toBe(12);
    expect(lcm(8, 12)).toBe(24);
    expect(gcd(105, 45)).toBe(15);
    expect(432 / 6).toBe(72);
    // quiz
    expect(lcm(4, 6, 10)).toBe(60);
    expect(gcd(2 ** 3 * 3 ** 2 * 5, 2 ** 2 * 3 ** 4 * 7)).toBe(36);
    expect(gcd(240, 360)).toBe(120);
    expect(lcm(15, 20, 25)).toBe(300); // 300 min after noon = 5:00 PM
  });

  it("linear equations lesson", () => {
    const check = (lhs: (x: number) => number, rhs: (x: number) => number, x: number) =>
      expect(near(lhs(x), rhs(x))).toBe(true);
    check((x) => 3 * x - 7, () => 11, 6);
    check((x) => 5 * x + 3, (x) => 2 * x - 9, -4);
    check((x) => x / 3 + (x - 1) / 2, () => 4, 27 / 5);
    check((x) => 4 * x + 5, () => 21, 4);
    check((x) => 7 - 2 * x, () => 15, -4);
    check((x) => 3 * (x - 2), (x) => 2 * (x + 1), 8);
    check((x) => x / 4 - 2, () => 1, 12);
    check((x) => 0.5 * x + 1.2, () => 3.7, 5);
    check((x) => 2 * (3 * x - 1) - 4, (x) => 5 * x + 3, 9);
    // 3x + 1 = 3x - 4 has no solution: the difference is constant 5
    for (const x of [-3, 0, 2, 10]) expect(3 * x + 1 - (3 * x - 4)).toBe(5);
    // h = 2A/b solves A = bh/2
    expect(near(0.5 * 6 * ((2 * 21) / 6), 21)).toBe(true);
  });

  it("right-triangle trigonometry lesson", () => {
    expect(5 ** 2 + 12 ** 2).toBe(13 ** 2);
    expect((20 * Math.sin(deg(35))).toFixed(2)).toBe("11.47");
    expect((20 * Math.cos(deg(35))).toFixed(2)).toBe("16.38");
    expect(toDeg(Math.atan(0.7)).toFixed(1)).toBe("35.0");
    expect(near(Math.sin(deg(30)), 0.5)).toBe(true);
    expect(near(Math.tan(deg(45)), 1)).toBe(true);
    // practice
    expect(Math.sqrt(17 ** 2 - 8 ** 2)).toBe(15);
    expect(near(Math.tan(deg(60)), Math.sqrt(3))).toBe(true);
    expect(near(10 * Math.cos(deg(60)), 5)).toBe(true);
    expect(near(toDeg(Math.asin(9 / 18)), 30)).toBe(true);
    // quiz
    expect(toDeg(Math.atan(1 / 12)).toFixed(2)).toBe("4.76");
    expect(toDeg(Math.asin(1 / 12)).toFixed(2)).toBe("4.78"); // the distractor
    expect((6 * Math.sin(deg(70))).toFixed(2)).toBe("5.64");
    expect(near(Math.cos(deg(45)), Math.SQRT2 / 2)).toBe(true);
    const adj = Math.sqrt(5 ** 2 - 3 ** 2);
    expect(3 / adj).toBe(0.75);
  });

  it("composition of functions lesson", () => {
    const f = (x: number) => 2 * x + 3;
    const g = (x: number) => x * x;
    for (const x of [-2, 0, 1, 3.5]) {
      expect(near(f(g(x)), 2 * x * x + 3)).toBe(true);
      expect(near(g(f(x)), 4 * x * x + 12 * x + 9)).toBe(true);
    }
    expect(f(g(1))).toBe(5);
    expect(g(f(1))).toBe(25);
    // practice
    expect(3 * 2 + 1).toBe(7);
    expect(3 * (2 + 1)).toBe(9);
    for (const x of [-1, 0, 4]) expect((x - 3) ** 2).toBe(x * x - 6 * x + 9);
    // quiz
    const F = (x: number) => 2 * x - 1;
    const G = (x: number) => x * x + 1;
    for (const x of [-2, 0, 1.5, 3]) {
      expect(near(F(G(x)), 2 * x * x + 1)).toBe(true);
      expect(near(G(F(x)), 4 * x * x - 4 * x + 2)).toBe(true);
      const h = (t: number) => 3 * t + 2;
      expect(h(h(x))).toBeCloseTo(9 * x + 8, 12);
    }
  });

  it("measures of central tendency lesson", () => {
    const quiz = [12, 15, 15, 18, 20, 9, 16];
    expect(mean(quiz)).toBe(15);
    expect(median(quiz)).toBe(15);
    expect(modes(quiz)).toEqual([15]);
    const even = [4, 8, 6, 10, 2, 8];
    expect(mean(even).toFixed(2)).toBe("6.33");
    expect(median(even)).toBe(7);
    expect(modes(even)).toEqual([8]);
    const salaries = [15000, 16000, 17000, 18000, 120000];
    expect(mean(salaries)).toBe(37200);
    expect(median(salaries)).toBe(17000);
    expect(mean(salaries.slice(0, 4))).toBe(16500);
    expect(median(salaries.slice(0, 4))).toBe(16500);
    expect(near((3 * 1.5 + 2 * 2.0) / 5, 1.7)).toBe(true);
    // practice
    expect(mean([3, 7, 8, 10, 12])).toBe(8);
    expect(median([11, 3, 7, 5])).toBe(6);
    expect(modes([2, 3, 3, 5, 5, 7])).toEqual([3, 5]);
    expect(4 * 15 - (10 + 12 + 20)).toBe(18);
    // quiz
    const base = [5, 5, 6, 8, 11];
    expect(mean(base)).toBe(7);
    const withOutlier = [...base, 30];
    expect(mean(withOutlier).toFixed(2)).toBe("10.83");
    expect(median(withOutlier)).toBe(7);
    expect(modes(withOutlier)).toEqual([5]);
    expect(Math.abs(mean(withOutlier) - mean(base))).toBeGreaterThan(Math.abs(median(withOutlier) - median(base)));
    expect((3 * 2.0 + 1 * 1.0) / 4).toBe(1.75);
    expect(median([1, 2, 3, 4, 5, 6, 7, 8, 9, 10])).toBe(5.5);
  });

  it("the composition lesson's coupon example is computed both ways", () => {
    // p = 20% discount, d = ₱100 coupon
    const d = (x: number) => x - 100;
    const p = (x: number) => 0.8 * x;
    expect(p(d(1000))).toBe(720);
    expect(d(p(1000))).toBe(700);
  });

  it("permutations and combinations lesson", () => {
    expect(P(10, 3)).toBe(720);
    expect(C(10, 3)).toBe(120);
    expect(C(10, 3) * fact(3)).toBe(P(10, 3));
    expect(C(4, 2) * C(5, 2)).toBe(60);
    const byGirls = [0, 1, 2, 3, 4].map((k) => C(4, k) * C(5, 4 - k));
    expect(byGirls).toEqual([5, 40, 60, 20, 1]);
    expect(byGirls.reduce((a, b) => a + b)).toBe(C(9, 4));
    expect(42 * 41 * 40 * 39 * 38 * 37).toBe(3_776_965_920);
    expect(C(42, 6)).toBe(5_245_786);
    expect((1 / C(42, 6)).toExponential(1)).toBe("1.9e-7");
    expect(C(8, 2)).toBe(28);
    // practice
    expect(C(6, 2)).toBe(15);
    expect(P(5, 2)).toBe(20);
    expect(C(10, 8)).toBe(45);
    expect(C(7, 2)).toBe(21);
    // quiz
    expect(C(10, 2) - 10).toBe(35);
    expect(C(8, 3)).toBe(56);
    expect(fact(4)).toBe(24);
    expect(C(5, 2)).toBe(10);
  });

  it("derivative rules lesson", () => {
    const f1 = (x: number) => 3 * x ** 4 - 5 * x ** 2 + 7 * x - 2;
    const f1p = (x: number) => 12 * x ** 3 - 10 * x + 7;
    for (const x of [-1.5, 0, 1, 2]) expect(dq(f1, x)).toBeCloseTo(f1p(x), 5);
    expect(((f1(1.001) - f1(0.999)) / 0.002).toFixed(3)).toBe("9.000");
    expect(f1p(1)).toBe(9);
    const g = (x: number) => Math.sqrt(x) + 1 / x ** 2;
    const gp = (x: number) => 1 / (2 * Math.sqrt(x)) - 2 / x ** 3;
    for (const x of [0.5, 1, 4]) expect(dq(g, x, 1e-5)).toBeCloseTo(gp(x), 5);
    expect(gp(1)).toBe(-1.5);
    expect(((g(1.001) - g(0.999)) / 0.002).toFixed(3)).toBe("-1.500");
    // tangent to y = x^3 - 2x at x = 1 is y = x - 2
    const y = (x: number) => x ** 3 - 2 * x;
    expect(y(1)).toBe(-1);
    expect(dq(y, 1)).toBeCloseTo(1, 6);
    for (const x of [-3, -2, 0, 1, 2.5]) expect(near(y(x) - (x - 2), (x - 1) ** 2 * (x + 2))).toBe(true);
    // projectile
    const s = (t: number) => -4.9 * t * t + 19.6 * t + 1;
    expect(near(-9.8 * 2 + 19.6, 0)).toBe(true);
    expect(s(2)).toBeCloseTo(20.6, 10);
    expect(s(1.9).toFixed(3)).toBe("20.551");
    expect(s(2.1).toFixed(3)).toBe("20.551");
    // practice
    expect(dq((x) => x ** 7, 1.3)).toBeCloseTo(7 * 1.3 ** 6, 5);
    expect(dq((x) => 5 * x ** 3 - 4 * x, 2)).toBeCloseTo(15 * 4 - 4, 5);
    expect(dq((x) => 1 / x, 2)).toBeCloseTo(-1 / 4, 6);
    expect(dq((x) => x * x, 3)).toBeCloseTo(6, 6);
    // quiz
    expect(dq((x) => 2 * Math.sqrt(x), 4)).toBeCloseTo(1 / Math.sqrt(4), 6);
    expect(4 * 2 ** 3 - 6 * 2).toBe(20);
    expect(dq((x) => x * x, 2)).toBeCloseTo(4, 6);
    expect(4 * 2 - 4).toBe(4);
    expect(dq((x) => x ** 3 * x ** 2, 1.2)).toBeCloseTo(5 * 1.2 ** 4, 5);
  });
});

describe("mathematical verification — modular arithmetic", () => {
  const mod = (a: number, n: number) => ((a % n) + n) % n;
  const powMod = (b: bigint, e: bigint, m: bigint) => {
    let r = BigInt(1);
    let x = b % m;
    for (let k = e; k > BigInt(0); k >>= BigInt(1)) {
      if (k & BigInt(1)) r = (r * x) % m;
      x = (x * x) % m;
    }
    return r;
  };
  const solve = (a: number, b: number, n: number) => [...Array(n).keys()].filter((x) => mod(a * x - b, n) === 0);
  const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

  it("examples", () => {
    expect(mod(17 - 2, 5)).toBe(0);
    expect(mod(-7, 5)).toBe(3);
    expect(days[(6 + 100) % 7]).toBe("Monday"); // Saturday = 6
    expect(BigInt(2) ** BigInt(50)).toBe(BigInt(1125899906842624));
    expect(powMod(BigInt(2), BigInt(50), BigInt(7))).toBe(BigInt(4));
    expect((BigInt(2) ** BigInt(50) - BigInt(4)) % BigInt(7)).toBe(BigInt(0));
    expect([1, 2, 3, 4].map((k) => 3 ** k % 10)).toEqual([3, 9, 7, 1]);
    expect(powMod(BigInt(3), BigInt(2026), BigInt(10))).toBe(BigInt(9));
    expect(2026 % 4).toBe(2);
    expect(solve(3, 4, 7)).toEqual([6]);
    expect((3 * 5) % 7).toBe(1);
  });

  it("common mistakes", () => {
    expect(mod(-7 - -2, 5)).toBe(0);
    expect(2 ** 10 % 7).toBe(2);
    expect(2 ** 3 % 7).toBe(1);
    expect(solve(6, 4, 8)).toEqual([2, 6]);
    expect(solve(3, 2, 8)).toEqual([6]); // the wrong cancellation loses x = 2
    expect(solve(3, 2, 4)).toEqual([2]);
  });

  it("practice and quiz", () => {
    expect(mod(47, 6)).toBe(5);
    expect(mod(-13, 5)).toBe(2);
    expect([mod(25 - 4, 6), mod(17 - 2, 4), mod(38 - 3, 7), mod(40 - 2, 3)].map((r) => r === 0)).toEqual([false, false, true, false]);
    expect(solve(2, 1, 9)).toEqual([5]);
    expect(days[(1 + 30) % 7]).toBe("Wednesday");
    expect([1, 2, 3, 4].map((k) => 7 ** k % 10)).toEqual([7, 9, 3, 1]);
    expect(powMod(BigInt(7), BigInt(2026), BigInt(10))).toBe(BigInt(9));
    expect(solve(4, 3, 5)).toEqual([2]);
    expect(solve(2, 1, 4)).toEqual([]);
    expect(solve(3, 1, 4)).toEqual([3]);
    expect(solve(2, 2, 4)).toEqual([1, 3]);
  });
});

describe("mathematical verification — calculus pack", () => {
  const near = (a: number, b: number, eps = 1e-9) => Math.abs(a - b) < eps;
  const sideValues = (f: (x: number) => number, c: number) => [1e-3, 1e-5].flatMap((h) => [f(c - h), f(c + h)]);

  it("limits lesson", () => {
    expect(1 + 3).toBe(4);
    expect((0.999 ** 2 + 3 * 0.999).toFixed(6)).toBe("3.995001");
    expect((1.001 ** 2 + 3 * 1.001).toFixed(6)).toBe("4.005001");
    const q = (x: number) => (x * x - 4) / (x - 2);
    expect([1.9, 1.99, 2.01, 2.1].map((x) => q(x).toFixed(2))).toEqual(["3.90", "3.99", "4.01", "4.10"]);
    expect(Number.isNaN(q(2))).toBe(true);
    const r = (x: number) => (Math.sqrt(x + 1) - 2) / (x - 3);
    expect(r(3.001).toFixed(5)).toBe("0.24998");
    for (const v of sideValues(r, 3)) expect(v).toBeCloseTo(0.25, 3);
    expect((Math.sin(0.1) / 0.1).toFixed(6)).toBe("0.998334");
    expect((Math.sin(0.01) / 0.01).toFixed(6)).toBe("0.999983");
    const sgn = (x: number) => Math.abs(x) / x;
    expect([sgn(0.001), sgn(-0.001)]).toEqual([1, -1]);
    // degrees version of the special limit is pi/180
    expect(Math.sin((0.001 * Math.PI) / 180) / 0.001).toBeCloseTo(Math.PI / 180, 9);
    // practice and quiz
    expect(2 * 5 + 1).toBe(11);
    for (const v of sideValues((x) => (x * x - 16) / (x - 4), 4)) expect(v).toBeCloseTo(8, 2);
    for (const v of sideValues((x) => (x ** 3 - 1) / (x - 1), 1)) expect(v).toBeCloseTo(3, 2);
    for (const v of sideValues((x) => (Math.sqrt(x) - 3) / (x - 9), 9)) expect(v).toBeCloseTo(1 / 6, 4);
    for (const v of sideValues((x) => (3 * x * x + x) / x, 0)) expect(v).toBeCloseTo(1, 2);
    for (const v of sideValues((x) => x + 1, 2)) expect(v).toBeCloseTo(3, 2);
  });

  it("riemann sums lesson", () => {
    const sq = (x: number) => x * x;
    const sum = (xs: number[], dx: number) => xs.reduce((t, x) => t + sq(x) * dx, 0);
    expect(sum([0, 0.5, 1, 1.5], 0.5)).toBe(1.75);
    expect(sum([0.5, 1, 1.5, 2], 0.5)).toBe(3.75);
    expect(sum([0.25, 0.75, 1.25, 1.75], 0.5)).toBe(2.625);
    expect(1.75 < 8 / 3 && 8 / 3 < 3.75).toBe(true);
    expect(Math.abs(2.625 - 8 / 3)).toBeLessThan(Math.abs(1.75 - 8 / 3));
    const R = (n: number) => ((n + 1) * (2 * n + 1)) / (6 * n * n);
    for (const n of [1, 7, 30]) {
      let direct = 0;
      for (let i = 1; i <= n; i++) direct += (i / n) ** 2 / n;
      expect(direct).toBeCloseTo(R(n), 12);
      let squares = 0;
      for (let i = 1; i <= n; i++) squares += i * i;
      expect(squares).toBe((n * (n + 1) * (2 * n + 1)) / 6);
    }
    expect(R(10)).toBeCloseTo(0.385, 12);
    expect(R(100)).toBeCloseTo(0.33835, 12);
    expect(R(1e6)).toBeCloseTo(1 / 3, 5);
    expect(-0.5 + 2).toBe(1.5);
    expect(near(((2 * 2) / 2 - (1 * 1) / 2), 1.5)).toBe(true); // ∫ x dx = x²/2 from -1 to 2
    // practice and quiz
    expect((5 - 1) / 8).toBe(0.5);
    expect(0 + 1 + 2 + 3).toBe(6);
    expect(2 * 3).toBe(6);
    expect(0.5 * 4 * 4).toBe(8);
    expect(sum([0.5, 1.5], 1)).toBe(2.5);
    expect(2 ** 4 / 4 - (-2) ** 4 / 4).toBe(0); // ∫ x³ = x⁴/4
    expect(3 * 2 - 2 ** 2 / 2).toBe(4); // ∫ (3 - x) = 3x - x²/2
  });

  it("every lesson lab link parses and its expression compiles", async () => {
    const { parseLabLink } = await import("@/lib/math/lab-link");
    const { compileExpression } = await import("@/lib/math/expression");
    const linked = lessons.filter((l) => l.labLink);
    expect(linked.length).toBeGreaterThanOrEqual(3);
    for (const l of linked) {
      const url = new URL(l.labLink!.href, "https://example.test");
      expect(url.pathname).toBe("/lab");
      const state = parseLabLink(url.searchParams);
      expect(state.tool).not.toBe("graph");
      if (state.tool === "probability") {
        expect(state.dist).toBeDefined();
        if (state.dist === "binomial") expect([state.n, state.p].every((v) => v !== undefined)).toBe(true);
        else expect([state.mu, state.sigma].every((v) => v !== undefined)).toBe(true);
      } else {
        expect(state.f).toBeDefined();
        expect(() => compileExpression(state.f!)).not.toThrow();
      }
    }
  });
});

describe("lesson visuals", () => {
  it("every plot expression compiles and every labelled point lies on a curve", async () => {
    const { compileExpression } = await import("@/lib/math/expression");
    for (const lesson of lessons) {
      const v = lesson.visual;
      if (v?.kind !== "plot") continue;
      const fns = v.curves.map((c) => compileExpression(c.expr));
      expect(v.x[0]).toBeLessThan(v.x[1]);
      expect(v.y[0]).toBeLessThan(v.y[1]);
      for (const pt of v.points ?? []) {
        if (pt.hollow) {
          // A hole: the curve approaches the point from both sides but does not pass through it.
          const approaches = fns.some(
            (fn) => Math.abs(fn(pt.x - 1e-6) - pt.y) < 1e-6 && Math.abs(fn(pt.x + 1e-6) - pt.y) < 1e-6,
          );
          const absent = fns.every((fn) => !(Math.abs(fn(pt.x) - pt.y) < 1e-12));
          expect(approaches && absent, `${lesson.slug}: hollow point (${pt.x}, ${pt.y})`).toBe(true);
        } else {
          const onCurve = fns.some((fn) => Math.abs(fn(pt.x) - pt.y) < 1e-9);
          expect(onCurve, `${lesson.slug}: point (${pt.x}, ${pt.y})`).toBe(true);
        }
        expect(pt.x >= v.x[0] && pt.x <= v.x[1] && pt.y >= v.y[0] && pt.y <= v.y[1]).toBe(true);
      }
    }
  });
});

describe("word problems — coverage and Phase 2 verification", () => {
  const near = (a: number, b: number, eps = 1e-9) => Math.abs(a - b) < eps;

  it("every category has at least one problem", () => {
    const used = new Set(wordProblems.map((p) => p.category));
    for (const c of wordProblemCategories) expect(used.has(c.id), c.id).toBe(true);
  });

  it("number problems", () => {
    expect(12 + (2 * 12 + 5)).toBe(41);
    const twoDigit = [];
    for (let t = 1; t <= 9; t++)
      for (let u = 0; u <= 9; u++) if (t + u === 11 && 10 * u + t - (10 * t + u) === 27) twoDigit.push(10 * t + u);
    expect(twoDigit).toEqual([47]);
  });

  it("percentage, profit-loss, and business problems", () => {
    expect(near(1275 / 0.85, 1500)).toBe(true);
    expect(1500 - 0.15 * 1500).toBe(1275);
    expect(1275 * 1.15).toBe(1466.25); // the stated wrong approach
    expect(24 * 20 - 360).toBe(120);
    expect(((120 / 360) * 100).toFixed(1)).toBe("33.3");
    expect(360 / 20).toBe(18);
    expect(12000 / (35 - 15)).toBe(600);
    expect(35 * 800 - (12000 + 15 * 800)).toBe(4000);
  });

  it("geometry and motion problems", () => {
    const w = (-3 + Math.sqrt(9 + 280)) / 2;
    expect(w).toBe(7);
    expect(w * (w + 3)).toBe(70);
    expect(2 * (w + w + 3)).toBe(34);
    const [b, c] = [(12 + 8) / 2, (12 - 8) / 2];
    expect([b, c]).toEqual([10, 2]);
    expect((b + c) * 2).toBe(24);
    expect((b - c) * 3).toBe(24);
  });

  it("statistics, calculus, and modeling problems", () => {
    expect(82 + 88 + 79 + 91).toBe(340);
    expect((340 + 90) / 5).toBe(86);
    // related rates: dA/dt = 2πr dr/dt, checked against a finite difference
    expect((40 * Math.PI).toFixed(2)).toBe("125.66");
    const area = (r: number) => Math.PI * r * r;
    expect((area(10.02) - area(10)) / 0.01 / Math.PI).toBeCloseTo(40.04, 10);
    // exponential growth
    const pop = (t: number) => 50000 * 1.03 ** t;
    expect(Math.round(pop(10))).toBe(67196);
    expect((1.03 ** 10).toFixed(4)).toBe("1.3439");
    expect((Math.log(1.5) / Math.log(1.03)).toFixed(2)).toBe("13.72");
    expect(Math.round(pop(13))).toBe(73427);
    expect(Math.round(pop(14))).toBe(75629);
    expect(pop(13) < 75000 && pop(14) > 75000).toBe(true);
  });

  it("work-with-drain and probability challenge", () => {
    expect(near(1 / (1 / 4 - 1 / 6), 12)).toBe(true);
    expect(12 / 4 - 12 / 6).toBe(1);
    let atLeastOne = 0;
    for (let a = 1; a <= 6; a++)
      for (let b = 1; b <= 6; b++)
        for (let c = 1; c <= 6; c++) for (let d = 1; d <= 6; d++) if ([a, b, c, d].includes(6)) atLeastOne++;
    expect(atLeastOne).toBe(671);
    expect(6 ** 4 - 5 ** 4).toBe(671);
    expect(4 * 125 + 6 * 25 + 4 * 5 + 1).toBe(671);
    expect((671 / 1296).toFixed(3)).toBe("0.518");
  });
});

describe("mathematical verification — probability pack", () => {
  const C = (n: number, k: number) => {
    let c = 1;
    for (let i = 1; i <= k; i++) c = (c * (n - k + i)) / i;
    return c;
  };
  const pmf = (n: number, p: number, k: number) => C(n, k) * p ** k * (1 - p) ** (n - k);
  const r4 = (v: number) => v.toFixed(4);

  it("binomial lesson", () => {
    expect(C(5, 3) / 32).toBe(0.3125);
    expect([0, 1, 2, 3, 4, 5].map((k) => C(5, k))).toEqual([1, 5, 10, 10, 5, 1]);
    expect([7, 8, 9, 10].map((k) => C(10, k))).toEqual([120, 45, 10, 1]);
    expect(120 * 27 + 45 * 9 + 10 * 3 + 1).toBe(3676);
    expect(4 ** 10).toBe(1048576);
    const guess = [7, 8, 9, 10].reduce((s, k) => s + pmf(10, 0.25, k), 0);
    expect(guess).toBeCloseTo(3676 / 1048576, 15);
    expect((3676 / 1048576).toFixed(6)).toBe("0.003506");
    expect(Math.round(1048576 / 3676)).toBe(285);
    expect(r4(0.75 ** 10)).toBe("0.0563");
    expect(Math.sqrt(1.8).toFixed(2)).toBe("1.34");
    expect(0.9 ** 19).toBeCloseTo(0.13509, 5);
    expect((0.9 ** 20).toFixed(5)).toBe("0.12158");
    expect((20 * 0.1 * 0.9 ** 19).toFixed(5)).toBe("0.27017");
    expect(r4(pmf(20, 0.1, 0) + pmf(20, 0.1, 1))).toBe("0.3917");
    expect(r4(2.9 * 0.9 ** 19)).toBe("0.3917");
    // practice and quiz
    expect(pmf(6, 0.5, 2)).toBeCloseTo(15 / 64, 15);
    expect(50 * 0.2).toBe(10);
    expect(Math.sqrt(100 * 0.25)).toBe(5);
    expect(r4(pmf(6, 0.7, 4))).toBe("0.3241");
    expect((0.9 ** 8).toFixed(5)).toBe("0.43047");
    expect(pmf(8, 0.9, 7).toFixed(5)).toBe("0.38264");
    expect(r4(pmf(8, 0.9, 7) + pmf(8, 0.9, 8))).toBe("0.8131");
    expect(r4(pmf(8, 0.9, 6) + pmf(8, 0.9, 7) + pmf(8, 0.9, 8))).toBe("0.9619");
    expect(r4(1 - 0.9 ** 20)).toBe("0.8784");
    expect(r4(pmf(20, 0.1, 1))).toBe("0.2702");
  });

  it("normal lesson", () => {
    const z = (x: number, mu: number, s: number) => (x - mu) / s;
    expect(r4(normalCdf(1.25))).toBe("0.8944");
    expect(r4(1 - 0.8944)).toBe("0.1056");
    expect(z(87, 75, 8)).toBe(1.5);
    expect(r4(normalCdf(1.5))).toBe("0.9332");
    expect(r4(1 - normalCdf(87, 75, 8))).toBe("0.0668");
    expect([z(154, 160, 6), z(172, 160, 6)]).toEqual([-1, 2]);
    expect(normalCdf(2).toFixed(5)).toBe("0.97725");
    expect(normalCdf(-1).toFixed(5)).toBe("0.15866");
    expect(normalCdf(1).toFixed(5)).toBe("0.84134");
    expect(r4(normalRange(154, 172, 160, 6))).toBe("0.8186");
    expect(0.34 + 0.475).toBeCloseTo(0.815, 12);
    expect(r4(normalCdf(1.28))).toBe("0.8997");
    expect(75 + 1.28 * 8).toBeCloseTo(85.24, 12);
    expect(normalCdf(1.2816)).toBeCloseTo(0.9, 4);
    expect((75 + 1.2816 * 8).toFixed(2)).toBe("85.25");
    expect(r4(normalRange(-2, 2))).toBe("0.9545");
    // visual: standard normal density matches the formula and peaks near 0.4
    const density = compileExpression("exp(-x^2/2)/sqrt(2pi)");
    for (const x of [-2, 0, 0.7]) expect(density(x)).toBeCloseTo(normalPdf(x), 14);
    expect(density(0)).toBeCloseTo(0.4, 2);
    // practice and quiz
    expect(z(90, 75, 10)).toBe(1.5);
    expect(normalCdf(0)).toBe(0.5);
    expect(r4(1 - 0.9332)).toBe("0.0668");
    expect(r4(normalCdf(83, 75, 8))).toBe("0.8413");
    expect(z(70, 75, 8)).toBe(-0.625);
    expect(r4(normalCdf(0.625))).toBe("0.7340");
    expect(r4(normalRange(70, 80, 75, 8))).toBe("0.4680");
    expect(r4(1 - normalCdf(40, 30, 5))).toBe("0.0228");
    expect(normalCdf(1.645)).toBeCloseTo(0.95, 4);
    expect(normalCdf(1.96)).toBeCloseTo(0.975, 4);
  });
});
