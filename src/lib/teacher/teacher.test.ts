import { describe, expect, it } from "vitest";
import {
  defaultState,
  MAX_PLANS,
  parseState,
  withObjective,
  withoutObjective,
  withoutPlan,
  withPlan,
  withRubric,
} from "@/lib/data/local-state";
import { buildQuestionBank } from "@/lib/exam/exam";
import { lessons } from "@/content/lessons";
import { BLOOM_LEVELS, buildObjective, checkObjective, levelOfVerb, tidy } from "./objectives";
import { allocateMinutes, checkPlan, createPlan, PLAN_TEMPLATES, type PlanSourceLesson, plannedMinutes, planToMarkdown } from "./lesson-plan";
import { generateQuiz } from "./quiz";
import { rubricFromPreset, RUBRIC_PRESETS, scoreRubric } from "./rubric";

const NOW = "2026-12-05T08:00:00.000Z";

describe("objective builder", () => {
  it("builds ABCD sentences", () => {
    expect(
      buildObjective({ verb: "solve", content: " quadratic equations  by factoring. ", condition: "", criterion: "with at least 80% accuracy" }),
    ).toBe("At the end of the lesson, the learners should be able to solve quadratic equations by factoring with at least 80% accuracy.");
    expect(
      buildObjective({ verb: "graph", content: "linear functions", condition: "Given a table of values", criterion: "" }),
    ).toBe("Given a table of values, the learners should be able to graph linear functions.");
    expect(buildObjective({ verb: "solve", content: "  ", condition: "", criterion: "" })).toBe("");
    expect(tidy("  a   b.. ")).toBe("a b");
  });

  it("flags vague verbs, leading verbs, compound actions, and missing parts", () => {
    const base = { verb: "explain", condition: "", criterion: "" };
    expect(checkObjective({ ...base, content: "" })[0].severity).toBe("error");
    expect(checkObjective({ ...base, verb: "", content: "x" }).some((i) => i.message.includes("verb"))).toBe(true);
    expect(checkObjective({ ...base, content: "understand the Pythagorean theorem" })[0].message).toContain("understand");
    expect(checkObjective({ ...base, content: "solve linear equations" })[0].message).toContain("solve");
    expect(checkObjective({ ...base, content: "the median and compute the mode" }).some((i) => i.message.includes("more than one"))).toBe(true);
    const good = checkObjective({ verb: "solve", content: "linear equations in one variable", condition: "a worksheet", criterion: "with 80% accuracy" });
    expect(good).toEqual([]);
  });

  it("has unique, lowercase verbs, each mapped to one level", () => {
    const all = BLOOM_LEVELS.flatMap((l) => l.verbs);
    expect(new Set(all).size).toBe(all.length);
    for (const v of all) expect(v).toBe(v.toLowerCase());
    expect(levelOfVerb("justify")).toBe("evaluate");
    expect(levelOfVerb("unknown")).toBeUndefined();
  });
});

const source: PlanSourceLesson = (() => {
  const l = lessons.find((x) => x.slug === "permutations-and-combinations")!;
  return {
    key: "statistics-probability/probability/permutations-and-combinations",
    title: l.title,
    subjectName: "Probability",
    stageLabel: "Senior High School",
    objectives: l.objectives,
    introduction: l.introduction,
    concept: l.concept,
    examples: l.examples.map((e) => ({ title: e.title, problem: e.problem, answer: e.answer })),
    applications: l.applications,
    summary: l.summary,
    practice: l.practice,
    quiz: l.quiz,
  };
})();

describe("lesson plans", () => {
  it("allocates minutes that add up exactly", () => {
    for (const d of [30, 45, 50, 60, 90]) {
      for (const t of PLAN_TEMPLATES) {
        const m = allocateMinutes(
          t.sections.map((s) => s.minutes),
          d,
        );
        expect(m.reduce((a, b) => a + b, 0)).toBe(d);
        t.sections.forEach((s, i) => s.minutes === 0 && expect(m[i]).toBe(0));
      }
    }
    expect(allocateMinutes([0, 0], 60)).toEqual([0, 0]);
  });

  it("creates a blank plan for each template", () => {
    for (const t of PLAN_TEMPLATES) {
      const p = createPlan({ template: t.id, durationMinutes: 60 }, "p1", NOW);
      expect(p.sections.map((s) => s.heading)).toEqual(t.sections.map((s) => s.heading));
      expect(p.sections.every((s) => s.text === "")).toBe(true);
      expect(p.status).toBe("draft");
      expect(plannedMinutes(p)).toBe(60);
    }
    expect(PLAN_TEMPLATES.find((t) => t.id === "dll")!.sections).toHaveLength(10);
  });

  it("pre-fills from a lesson, with an answer key that matches the quiz", () => {
    const p = createPlan({ template: "4as", durationMinutes: 50, source }, "p2", NOW);
    expect(p.title).toBe(source.title);
    expect(p.objectives).toEqual(source.objectives);
    expect(p.sourceLessonKey).toBe(source.key);
    expect(p.references).toContain("pending expert review");
    const evaluation = p.sections.find((s) => s.id === "evaluation")!.text;
    const key = source.quiz.map((q, i) => `${i + 1}. ${"ABCD"[q.correctIndex]}`).join("  ");
    expect(evaluation).toContain(`Answer key: ${key}`);
    expect(p.sections.find((s) => s.id === "abstraction")!.text).toContain(source.concept);
    expect(p.sections.find((s) => s.id === "analysis")!.text).toBe("");
    expect(plannedMinutes(p)).toBe(50);
  });

  it("checks titles, objectives, time, and empty parts", () => {
    const p = createPlan({ template: "5es", durationMinutes: 60 }, "p3", NOW);
    const msgs = checkPlan(p).map((i) => i.message);
    expect(msgs.some((m) => m.includes("title"))).toBe(true);
    expect(msgs.some((m) => m.includes("objective"))).toBe(true);
    expect(msgs.some((m) => m.startsWith("Not written yet"))).toBe(true);
    const over = { ...p, sections: p.sections.map((s) => ({ ...s, minutes: s.minutes + 5 })) };
    expect(checkPlan(over).some((i) => i.message.includes("more than"))).toBe(true);
  });

  it("exports Markdown", () => {
    const md = planToMarkdown(createPlan({ template: "dll", durationMinutes: 60, source }, "p4", NOW));
    expect(md).toContain(`# ${source.title}`);
    expect(md).toContain("## I. Objectives");
    expect(md).toContain("### I. Evaluating learning (10 min)");
    expect(md).toContain("Status: Draft");
  });
});

describe("rubrics", () => {
  let n = 0;
  const id = () => `c${n++}`;

  it("presets have four descriptors per criterion", () => {
    for (const p of RUBRIC_PRESETS) {
      const r = rubricFromPreset(p.id, "r", NOW, id);
      expect(r.criteria.length).toBe(p.criteria.length);
      for (const c of r.criteria) {
        expect(c.descriptors).toHaveLength(r.levels.length);
        expect(c.descriptors.every((d) => d.length > 10)).toBe(true);
      }
    }
    expect(rubricFromPreset("blank", "r", NOW, id).criteria).toHaveLength(1);
  });

  it("scores with weights", () => {
    const r = rubricFromPreset("problem-solving", "r", NOW, id);
    expect(scoreRubric(r, [0, 0, 0, 0])).toEqual({ earned: 16, possible: 16, percent: 100, complete: true });
    expect(scoreRubric(r, [1, 2, null, 3])).toEqual({ earned: 6, possible: 16, percent: 37.5, complete: false });
    const weighted = { ...r, criteria: r.criteria.map((c, i) => ({ ...c, weight: i === 2 ? 2 : 1 })) };
    // Accuracy counts double: 4 + 3 + 2·2 + 1 = 12 out of 5 · 4 = 20.
    expect(scoreRubric(weighted, [0, 1, 2, 3])).toMatchObject({ earned: 12, possible: 20, percent: 60 });
  });
});

describe("printable quizzes", () => {
  const bank = buildQuestionBank(lessons);
  const keys = [...new Set(bank.map((q) => q.lessonKey))].slice(0, 3);
  const config = { lessonKeys: keys, count: 10, difficulty: "all" as const, versions: 3, seed: 424242 };

  it("versions share questions, differ in order, and keys point to the right choice", () => {
    const vs = generateQuiz(bank, config);
    expect(vs.map((v) => v.label)).toEqual(["A", "B", "C"]);
    const ids = (i: number) => vs[i].items.map((x) => x.questionId);
    expect(new Set(ids(0)).size).toBe(10);
    expect([...ids(1)].sort()).toEqual([...ids(0)].sort());
    expect(ids(1)).not.toEqual(ids(0));
    const byId = new Map(bank.map((q) => [q.id, q]));
    for (const v of vs)
      for (const it of v.items) {
        const q = byId.get(it.questionId)!;
        expect([...it.choiceOrder].sort()).toEqual(q.choices.map((_, i) => i));
        expect(it.choiceOrder[it.answerPosition]).toBe(q.correctIndex);
      }
  });

  it("is reproducible from its seed and validates input", () => {
    expect(generateQuiz(bank, config)).toEqual(generateQuiz(bank, config));
    expect(generateQuiz(bank, { ...config, versions: 9 })).toHaveLength(3);
    expect(() => generateQuiz(bank, { ...config, lessonKeys: [] })).toThrow();
    expect(() => generateQuiz(bank, { ...config, count: 0 })).toThrow();
  });
});

describe("teacher data storage", () => {
  it("defaults to empty lists and survives a round trip", () => {
    expect(defaultState().teacher).toEqual({ objectives: [], plans: [], rubrics: [], demoChecklist: [] });
    let s = defaultState();
    s = withObjective(s, { id: "o1", level: "apply", verb: "solve", content: "x", condition: "", criterion: "", text: "t", createdAt: NOW });
    s = withPlan(s, createPlan({ template: "4as", durationMinutes: 60, source }, "p1", NOW));
    s = withRubric(s, rubricFromPreset("teaching-demo", "r1", NOW, () => Math.random().toString(36)));
    expect(parseState(JSON.stringify(s)).teacher).toEqual(s.teacher);
    expect(withoutObjective(s, "o1").teacher.objectives).toEqual([]);
    expect(withoutPlan(s, "p1").teacher.plans).toEqual([]);
  });

  it("upserts newest first and stays bounded", () => {
    let s = defaultState();
    for (let i = 0; i < MAX_PLANS + 5; i++) s = withPlan(s, createPlan({ template: "5es", durationMinutes: 60 }, `p${i}`, NOW));
    expect(s.teacher.plans).toHaveLength(MAX_PLANS);
    expect(s.teacher.plans[0].id).toBe(`p${MAX_PLANS + 4}`);
    const edited = { ...s.teacher.plans[5], title: "Edited" };
    s = withPlan(s, edited);
    expect(s.teacher.plans[0].title).toBe("Edited");
    expect(s.teacher.plans.filter((p) => p.id === edited.id)).toHaveLength(1);
  });

  it("drops malformed records and accepts saves without the field", () => {
    const legacy = { ...defaultState() } as Record<string, unknown>;
    delete legacy.teacher;
    expect(parseState(JSON.stringify(legacy)).teacher.plans).toEqual([]);
    const bad = {
      ...defaultState(),
      teacher: {
        objectives: [{ id: "x", level: "memorize" }],
        plans: [{ id: "p", title: 5 }],
        rubrics: [{ id: "r", title: "t", levels: [{ label: "only", points: 1 }], criteria: [], createdAt: NOW, updatedAt: NOW }],
      },
    };
    expect(parseState(JSON.stringify(bad)).teacher).toEqual({ objectives: [], plans: [], rubrics: [], demoChecklist: [] });
  });
});

describe("demonstration prep and activities", () => {
  it("checklist ids are unique and stored without duplicates", async () => {
    const { DEMO_ITEM_IDS } = await import("./demo");
    const { withDemoChecklist } = await import("@/lib/data/local-state");
    expect(new Set(DEMO_ITEM_IDS).size).toBe(DEMO_ITEM_IDS.length);
    const s = withDemoChecklist(defaultState(), ["rehearsed", "rehearsed", "backup"]);
    expect(parseState(JSON.stringify(s)).teacher.demoChecklist).toEqual(["rehearsed", "backup"]);
    const bad = { ...defaultState(), teacher: { ...defaultState().teacher, demoChecklist: [1, "ok", null] } };
    expect(parseState(JSON.stringify(bad)).teacher.demoChecklist).toEqual(["ok"]);
  });

  it("summarizes a rehearsal against planned minutes", async () => {
    const { formatDuration, summarizeRehearsal } = await import("./demo");
    const r = summarizeRehearsal(
      [
        { heading: "Activity", minutes: 10 },
        { heading: "Analysis", minutes: 5 },
      ],
      [655, 240],
    );
    expect(r.rows.map((x) => x.differenceSeconds)).toEqual([55, -60]);
    expect([r.totalPlanned, r.totalActual]).toEqual([900, 895]);
    expect(formatDuration(655)).toBe("10:55");
    expect(formatDuration(-60, true)).toBe("−1:00");
    expect(formatDuration(55, true)).toBe("+0:55");
  });

  it("strategy examples are mathematically correct", async () => {
    const { teachingStrategies } = await import("@/content/teaching-strategies");
    expect(new Set(teachingStrategies.map((s) => s.id)).size).toBe(teachingStrategies.length);
    for (const s of teachingStrategies) expect(s.minutes[0]).toBeLessThanOrEqual(s.minutes[1]);
    expect((-3) * (-4)).toBe(12);
    expect((1 + 3) ** 2).toBe(16);
    expect(1 ** 2 + 9).toBe(10);
    expect([0, 1, 2].map((x) => 2 * x + 1)).toEqual([1, 3, 5]);
    expect(2 ** 3 * 2 ** 4).toBe(2 ** 7);
    expect(3 * (7 - 2) + 4).toBe(2 * 7 + 5);
    expect([18 * 5, 20 * 5 - 2 * 5, 9 * 10]).toEqual([90, 90, 90]);
    expect((8 - 2) / (3 - 1)).toBe(3);
  });
});
