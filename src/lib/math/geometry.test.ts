import { describe, expect, it } from "vitest";
import {
  angles,
  area,
  bisectorFoot,
  centroid,
  circumcenter,
  circumradius,
  classify,
  dist,
  foot,
  incenter,
  inradius,
  isDegenerate,
  orthocenter,
  type Pt,
  sides,
  type Triangle,
} from "./geometry";

const T = (...p: [number, number][]) => p.map(([x, y]) => ({ x, y })) as Triangle;
const close = (p: Pt, q: Pt, d = 10) => {
  expect(p.x).toBeCloseTo(q.x, d);
  expect(p.y).toBeCloseTo(q.y, d);
};

describe("triangle measurements", () => {
  const right = T([0, 0], [4, 0], [0, 3]);

  it("3-4-5 right triangle", () => {
    expect(sides(right)).toEqual([5, 3, 4]);
    expect(area(right)).toBe(6);
    const [A, B, C] = angles(right);
    expect(A).toBeCloseTo(90, 10);
    expect(A + B + C).toBeCloseTo(180, 10);
    expect(B).toBeCloseTo((Math.atan(3 / 4) * 180) / Math.PI, 10);
    expect(classify(right)).toEqual({ bySides: "scalene", byAngles: "right" });
  });

  it("right triangle centers: O at hypotenuse midpoint, H at the right angle, r = 1", () => {
    close(circumcenter(right), { x: 2, y: 1.5 });
    expect(circumradius(right)).toBeCloseTo(2.5, 12);
    close(orthocenter(right), { x: 0, y: 0 });
    expect(inradius(right)).toBeCloseTo(1, 12);
    close(incenter(right), { x: 1, y: 1 });
    close(centroid(right), { x: 4 / 3, y: 1 });
  });

  it("equilateral triangle: all four centers coincide", () => {
    const eq = T([0, 0], [4, 0], [2, 2 * Math.sqrt(3)]);
    const G = centroid(eq);
    for (const P of [circumcenter(eq), incenter(eq), orthocenter(eq)]) close(P, G);
    expect(classify(eq)).toEqual({ bySides: "equilateral", byAngles: "acute" });
    // R = 2r for an equilateral triangle
    expect(circumradius(eq)).toBeCloseTo(2 * inradius(eq), 12);
  });

  it("Euler line: O, G, H collinear with OG : GH = 1 : 2 (scalene obtuse)", () => {
    const t = T([-3, -1], [4, -1], [-1, 1.5]);
    expect(classify(t).byAngles).toBe("obtuse");
    const O = circumcenter(t);
    const G = centroid(t);
    const H = orthocenter(t);
    expect(dist(G, H)).toBeCloseTo(2 * dist(O, G), 10);
    close(G, { x: (2 * O.x + H.x) / 3, y: (2 * O.y + H.y) / 3 });
    // O is equidistant from the vertices; H lies on each altitude.
    for (const v of t) expect(dist(O, v)).toBeCloseTo(circumradius(t), 10);
    const [A, B, C] = t;
    expect((H.x - A.x) * (C.x - B.x) + (H.y - A.y) * (C.y - B.y)).toBeCloseTo(0, 10);
  });

  it("incenter is equidistant from the sides; bisector feet follow the angle bisector theorem", () => {
    const t = T([0, 0], [6, 0], [1, 4]);
    const I = incenter(t);
    const r = inradius(t);
    const [A, B, C] = t;
    for (const [P, Q] of [
      [A, B],
      [B, C],
      [C, A],
    ])
      expect(dist(I, foot(I, P, Q))).toBeCloseTo(r, 10);
    const D = bisectorFoot(t, 0); // on BC
    expect(dist(B, D) / dist(D, C)).toBeCloseTo(dist(A, B) / dist(A, C), 10);
  });

  it("detects collinear points and isosceles triangles", () => {
    expect(isDegenerate(T([0, 0], [1, 1], [2, 2]))).toBe(true);
    expect(isDegenerate(T([1, 1], [1, 1], [1, 1]))).toBe(true);
    expect(isDegenerate(T([0, 0], [1, 0], [0, 1]))).toBe(false);
    expect(classify(T([-2, 0], [2, 0], [0, 5])).bySides).toBe("isosceles");
  });
});
