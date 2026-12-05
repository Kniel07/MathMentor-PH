import { describe, expect, it } from "vitest";
import { compileExpression, compileExpressionDetailed } from "./expression";

const ev = (s: string, x = 0) => compileExpression(s)(x);

describe("compileExpression", () => {
  it.each([
    ["2*x^2 - 7*x + 3", 3, 0],
    ["2*x^2 - 7*x + 3", 0.5, 0],
    ["1 + 2 * 3", 0, 7],
    ["(1 + 2) * 3", 0, 9],
    ["2^3^2", 0, 512], // right-associative
    ["-x^2", 3, -9], // unary minus looser than ^
    ["2^-1", 0, 0.5],
    ["x/2/2", 8, 2],
    ["sqrt(16) + abs(-3)", 0, 7],
    ["sin(pi/2)", 0, 1],
    ["ln(e)", 0, 1],
    ["log(1000)", 0, 3],
    ["1.5e2", 0, 150],
    ["x^3 - 2*x", 1, -1],
  ])("%s at x=%f → %f", (s, x, out) => {
    expect(ev(s, x)).toBeCloseTo(out, 12);
  });

  it.each(["2 +", "foo(x)", "(x", "x)", "2 $ 3", "y + 1", "", "   ", "x ** 2", "sinx", "a + x"])("rejects %j", (s) => {
    expect(() => compileExpression(s)).toThrow();
  });

  it("does not allow access to globals", () => {
    for (const name of ["constructor", "toString", "valueOf", "__proto__"]) {
      expect(() => compileExpression(name), name).toThrow();
      expect(() => compileExpression(`${name}(x)`), name).toThrow();
    }
  });
});

describe("implicit multiplication", () => {
  it.each([
    ["2x", 3, 6],
    ["2x^2", 3, 18],
    ["-2x^2", 3, -18],
    ["x(x + 1)", 2, 6],
    ["(x + 1)(x - 1)", 3, 8],
    ["3sin(x)", Math.PI / 2, 3],
    ["2pi", 0, 2 * Math.PI],
    ["pix", 2, 2 * Math.PI],
    ["1/2x", 4, 2],
    ["2x - 3", 1, -1],
    ["exp(x)", 1, Math.E],
    ["xe", 2, 2 * Math.E],
  ])("%s at x=%f → %f", (s, x, out) => {
    expect(ev(s, x)).toBeCloseTo(out, 12);
  });

  it("keeps subtraction distinct from a negative factor", () => {
    expect(ev("x -2", 5)).toBe(3);
  });
});

describe("parameters", () => {
  const opts = { parameters: ["a", "b", "c"] };

  it("evaluates parameters supplied at call time", () => {
    const f = compileExpression("a(x - b)^2 + c", opts);
    expect(f(3, { a: 2, b: 1, c: -4 })).toBe(4);
    expect(compileExpression("ax^2 + bx + c", opts)(2, { a: 1, b: -3, c: 2 })).toBe(0);
  });

  it("reports which parameters are used", () => {
    expect(compileExpressionDetailed("c + a sin(x)", opts).usedParameters).toEqual(["a", "c"]);
    expect(compileExpressionDetailed("x^2", opts).usedParameters).toEqual([]);
  });

  it("returns NaN for a parameter with no value", () => {
    expect(compileExpression("a x", opts)(1)).toBeNaN();
  });

  it("prefers built-in names by longest match", () => {
    // "acos" is arccos even when a is a parameter
    expect(compileExpression("acos(x)", opts)(1, { a: 5 })).toBe(0);
    expect(compileExpression("a*cos(x)", opts)(0, { a: 5 })).toBe(5);
  });

  it("rejects reserved or invalid parameter names", () => {
    for (const bad of ["x", "e", "ab", "1", "__proto__", "constructor"]) {
      expect(() => compileExpression("x", { parameters: [bad] }), bad).toThrow();
    }
  });
});
