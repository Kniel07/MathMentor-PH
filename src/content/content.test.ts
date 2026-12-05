import katex from "katex";
import { describe, expect, it } from "vitest";
import { splitMath } from "@/lib/math/segments";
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
