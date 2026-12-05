/**
 * Plane geometry for the triangle explorer. Points are {x, y}; angles are
 * in degrees. Triangle centers use standard closed forms:
 *  - centroid G = (A + B + C)/3
 *  - circumcenter O from the perpendicular-bisector determinant formula
 *  - incenter I = (aA + bB + cC)/(a + b + c), a = |BC| etc.
 *  - orthocenter H = A + B + C − 2O (Euler: O, G, H collinear, OG : GH = 1 : 2)
 */

export interface Pt {
  x: number;
  y: number;
}

export type Triangle = [Pt, Pt, Pt];

export const dist = (p: Pt, q: Pt) => Math.hypot(q.x - p.x, q.y - p.y);
export const midpoint = (p: Pt, q: Pt): Pt => ({ x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 });

/** Signed area (positive when A, B, C are counterclockwise). */
export function signedArea([a, b, c]: Triangle): number {
  return ((b.x - a.x) * (c.y - a.y) - (c.x - a.x) * (b.y - a.y)) / 2;
}

export const area = (t: Triangle) => Math.abs(signedArea(t));

/** Side lengths opposite A, B, C: a = |BC|, b = |CA|, c = |AB|. */
export function sides([A, B, C]: Triangle): [number, number, number] {
  return [dist(B, C), dist(C, A), dist(A, B)];
}

/** True when the points are (nearly) collinear, relative to the triangle's size. */
export function isDegenerate(t: Triangle): boolean {
  const [a, b, c] = sides(t);
  const longest = Math.max(a, b, c);
  return longest === 0 || area(t) < 1e-9 * longest * longest;
}

/** Interior angles at A, B, C in degrees (law of cosines, clamped for rounding). */
export function angles(t: Triangle): [number, number, number] {
  const [a, b, c] = sides(t);
  const ang = (opp: number, s1: number, s2: number) =>
    (Math.acos(Math.min(1, Math.max(-1, (s1 * s1 + s2 * s2 - opp * opp) / (2 * s1 * s2)))) * 180) / Math.PI;
  return [ang(a, b, c), ang(b, c, a), ang(c, a, b)];
}

export function centroid([A, B, C]: Triangle): Pt {
  return { x: (A.x + B.x + C.x) / 3, y: (A.y + B.y + C.y) / 3 };
}

export function circumcenter([A, B, C]: Triangle): Pt {
  const d = 2 * (A.x * (B.y - C.y) + B.x * (C.y - A.y) + C.x * (A.y - B.y));
  const a2 = A.x * A.x + A.y * A.y;
  const b2 = B.x * B.x + B.y * B.y;
  const c2 = C.x * C.x + C.y * C.y;
  return {
    x: (a2 * (B.y - C.y) + b2 * (C.y - A.y) + c2 * (A.y - B.y)) / d,
    y: (a2 * (C.x - B.x) + b2 * (A.x - C.x) + c2 * (B.x - A.x)) / d,
  };
}

export function incenter(t: Triangle): Pt {
  const [A, B, C] = t;
  const [a, b, c] = sides(t);
  const p = a + b + c;
  return { x: (a * A.x + b * B.x + c * C.x) / p, y: (a * A.y + b * B.y + c * C.y) / p };
}

export function orthocenter(t: Triangle): Pt {
  const [A, B, C] = t;
  const O = circumcenter(t);
  return { x: A.x + B.x + C.x - 2 * O.x, y: A.y + B.y + C.y - 2 * O.y };
}

export const circumradius = (t: Triangle) => dist(circumcenter(t), t[0]);

/** r = Area / s, where s is the semiperimeter. */
export function inradius(t: Triangle): number {
  const [a, b, c] = sides(t);
  return area(t) / ((a + b + c) / 2);
}

/** Foot of the perpendicular from P to the line through Q and R. */
export function foot(P: Pt, Q: Pt, R: Pt): Pt {
  const dx = R.x - Q.x;
  const dy = R.y - Q.y;
  const k = ((P.x - Q.x) * dx + (P.y - Q.y) * dy) / (dx * dx + dy * dy);
  return { x: Q.x + k * dx, y: Q.y + k * dy };
}

/** Point where the bisector of the angle at vertex i meets the opposite side (angle bisector theorem). */
export function bisectorFoot(t: Triangle, i: 0 | 1 | 2): Pt {
  const P = t[i];
  const Q = t[(i + 1) % 3];
  const R = t[(i + 2) % 3];
  const q = dist(P, Q);
  const r = dist(P, R);
  // The foot divides QR in the ratio PQ : PR.
  return { x: Q.x + ((R.x - Q.x) * q) / (q + r), y: Q.y + ((R.y - Q.y) * q) / (q + r) };
}

export type SideClass = "equilateral" | "isosceles" | "scalene";
export type AngleClass = "acute" | "right" | "obtuse";

/** Classifies with a tolerance, since dragged coordinates are rounded. */
export function classify(t: Triangle, tol = 1e-6): { bySides: SideClass; byAngles: AngleClass } {
  const [a, b, c] = sides(t);
  const eq = (x: number, y: number) => Math.abs(x - y) <= tol * Math.max(x, y);
  const bySides = eq(a, b) && eq(b, c) ? "equilateral" : eq(a, b) || eq(b, c) || eq(a, c) ? "isosceles" : "scalene";
  const [p, q, r] = [a, b, c].sort((x, y) => x - y);
  const diff = r * r - (p * p + q * q);
  const byAngles = Math.abs(diff) <= tol * r * r ? "right" : diff > 0 ? "obtuse" : "acute";
  return { bySides, byAngles };
}
