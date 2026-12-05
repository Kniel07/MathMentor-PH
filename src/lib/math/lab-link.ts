import { MAX_EXPRESSION_LENGTH } from "@/lib/math/expression";
import { MAX_SUBINTERVALS, SUM_METHODS, type SumMethod } from "@/lib/math/calculus";

/**
 * Deep links into the Mathematics Lab, e.g. from a lesson:
 *   /lab?tool=integral&f=x^2&a=0&b=2&n=4&method=left
 * Parsing is defensive: unknown or invalid values fall back to defaults,
 * and expressions are still validated by the evaluator when used.
 */

export type LabTool = "graph" | "derivative" | "integral" | "probability" | "geometry";
export const LAB_TOOLS: { id: LabTool; label: string }[] = [
  { id: "graph", label: "Graph functions" },
  { id: "derivative", label: "Derivatives" },
  { id: "integral", label: "Integrals" },
  { id: "probability", label: "Probability" },
  { id: "geometry", label: "Geometry" },
];

export interface LabLinkState {
  tool: LabTool;
  f?: string;
  a?: number;
  b?: number;
  n?: number;
  method?: SumMethod;
  /** Probability tool. */
  dist?: "binomial" | "normal";
  p?: number;
  mu?: number;
  sigma?: number;
}

interface ParamsLike {
  get(name: string): string | null;
}

const LIMIT = 1e4;

function num(v: string | null): number | undefined {
  if (v === null || v.trim() === "") return undefined;
  const x = Number(v);
  return Number.isFinite(x) && Math.abs(x) <= LIMIT ? x : undefined;
}

export function parseLabLink(params: ParamsLike): LabLinkState {
  const toolParam = params.get("tool");
  const tool = LAB_TOOLS.some((t) => t.id === toolParam) ? (toolParam as LabTool) : "graph";
  const f = params.get("f");
  const n = num(params.get("n"));
  const method = params.get("method");
  const dist = params.get("dist");
  const p = num(params.get("p"));
  const sigma = num(params.get("sigma"));
  return {
    tool,
    f: f && f.length <= MAX_EXPRESSION_LENGTH ? f : undefined,
    a: num(params.get("a")),
    b: num(params.get("b")),
    n: n !== undefined && Number.isInteger(n) && n >= 1 && n <= MAX_SUBINTERVALS ? n : undefined,
    method: SUM_METHODS.some((m) => m.id === method) ? (method as SumMethod) : undefined,
    dist: dist === "binomial" || dist === "normal" ? dist : undefined,
    p: p !== undefined && p >= 0 && p <= 1 ? p : undefined,
    mu: num(params.get("mu")),
    sigma: sigma !== undefined && sigma > 0 ? sigma : undefined,
  };
}

export function labHref(state: LabLinkState): string {
  const q = new URLSearchParams({ tool: state.tool });
  if (state.f !== undefined) q.set("f", state.f);
  if (state.a !== undefined) q.set("a", String(state.a));
  if (state.b !== undefined) q.set("b", String(state.b));
  if (state.n !== undefined) q.set("n", String(state.n));
  if (state.method !== undefined) q.set("method", state.method);
  if (state.dist !== undefined) q.set("dist", state.dist);
  if (state.p !== undefined) q.set("p", String(state.p));
  if (state.mu !== undefined) q.set("mu", String(state.mu));
  if (state.sigma !== undefined) q.set("sigma", String(state.sigma));
  return `/lab?${q.toString()}`;
}
