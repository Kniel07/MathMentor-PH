import { describe, expect, it } from "vitest";
import { compileExpression } from "./expression";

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

  it.each(["2 +", "foo(x)", "x x", "(x", "x)", "2 $ 3", "y + 1", ""])("rejects %j", (s) => {
    expect(() => compileExpression(s)).toThrow();
  });

  it("does not allow access to globals", () => {
    for (const name of ["constructor", "toString", "valueOf", "__proto__"]) {
      expect(() => compileExpression(name), name).toThrow();
      expect(() => compileExpression(`${name}(x)`), name).toThrow();
    }
  });
});
