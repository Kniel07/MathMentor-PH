import { describe, expect, it } from "vitest";
import { labHref, parseLabLink } from "./lab-link";

const parse = (qs: string) => parseLabLink(new URLSearchParams(qs));

describe("lab links", () => {
  it("round-trips a full link", () => {
    const state = { tool: "integral" as const, f: "x^2 + 1", a: 0, b: 2, n: 8, method: "midpoint" as const };
    const href = labHref(state);
    expect(href.startsWith("/lab?")).toBe(true);
    expect(parse(href.split("?")[1])).toEqual(state);
  });

  it("falls back to defaults for missing or invalid values", () => {
    expect(parse("")).toEqual({ tool: "graph", f: undefined, a: undefined, b: undefined, n: undefined, method: undefined });
    const bad = parse(`tool=hack&a=abc&b=1e9&n=2.5&method=random&f=${"x".repeat(300)}`);
    expect(bad).toEqual({ tool: "graph", f: undefined, a: undefined, b: undefined, n: undefined, method: undefined });
    expect(parse("tool=integral&n=0").n).toBeUndefined();
    expect(parse("tool=derivative&a=-1.5").a).toBe(-1.5);
  });

  it("parses probability links defensively", () => {
    const state = { tool: "probability" as const, dist: "binomial" as const, n: 20, p: 0.3 };
    expect(parse(labHref(state).split("?")[1])).toEqual(state);
    expect(parse("tool=probability&dist=normal&mu=100&sigma=15")).toMatchObject({ dist: "normal", mu: 100, sigma: 15 });
    const bad = parse("tool=probability&dist=poisson&p=1.5&sigma=-2");
    expect(bad.dist).toBeUndefined();
    expect(bad.p).toBeUndefined();
    expect(bad.sigma).toBeUndefined();
  });
});
