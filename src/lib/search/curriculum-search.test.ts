import { describe, expect, it } from "vitest";
import { departments } from "@/content/departments";
import { lessons } from "@/content/lessons";
import { buildSearchIndex, normalize, searchCurriculum } from "./curriculum-search";

const index = buildSearchIndex(departments, lessons);

describe("normalize", () => {
  it("lower-cases, strips accents, and collapses spaces", () => {
    expect(normalize("  Función   CUADRÁTICA ")).toBe("funcion cuadratica");
  });
});

describe("buildSearchIndex", () => {
  it("has one entry per subject, topic, and authored lesson", () => {
    const subjects = departments.flatMap((d) => d.subjects);
    const topics = subjects.reduce((n, s) => n + s.modules.length, 0);
    expect(index.filter((e) => e.kind === "subject")).toHaveLength(subjects.length);
    expect(index.filter((e) => e.kind === "topic")).toHaveLength(topics);
    expect(index.filter((e) => e.kind === "lesson")).toHaveLength(lessons.length);
    expect(new Set(index.map((e) => e.id)).size).toBe(index.length);
  });

  it("links topics to their anchor on the subject page", () => {
    const topic = index.find((e) => e.id === "topic:algebra/intermediate-algebra/quadratic-formula");
    expect(topic?.href).toBe("/curriculum/algebra/intermediate-algebra#quadratic-formula");
    expect(topic?.hasLesson).toBe(true);
  });
});

describe("searchCurriculum", () => {
  it("returns nothing for a blank query", () => {
    expect(searchCurriculum(index, "   ")).toEqual([]);
  });

  it("ranks the authored lesson first for its topic name", () => {
    const [first] = searchCurriculum(index, "quadratic formula");
    expect(first.kind).toBe("lesson");
    expect(first.href).toBe("/curriculum/algebra/intermediate-algebra/solving-quadratics-with-the-quadratic-formula");
  });

  it("requires every word to match", () => {
    const results = searchCurriculum(index, "pythagorean zzzz");
    expect(results).toEqual([]);
  });

  it("matches lesson keywords such as definitions", () => {
    const results = searchCurriculum(index, "discriminant");
    expect(results.some((r) => r.kind === "lesson" && r.title.includes("Quadratic"))).toBe(true);
  });

  it("is case- and accent-insensitive", () => {
    expect(searchCurriculum(index, "TRIGONOMETRÍA").length).toBe(searchCurriculum(index, "trigonometria").length);
    expect(searchCurriculum(index, "PYTHAGOREAN")[0].title).toBe(searchCurriculum(index, "pythagorean")[0].title);
  });

  it("respects the limit", () => {
    expect(searchCurriculum(index, "a", 5)).toHaveLength(5);
  });
});
