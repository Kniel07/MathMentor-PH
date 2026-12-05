"use client";

import { Minus, Plus } from "lucide-react";
import { useId, useMemo, useState } from "react";
import { CHART_COLORS, makeScales, PLOT_H, PLOT_W, PlotClip, PlotGrid, samplePath } from "@/components/math/plot-frame";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input, Label } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { fitYRange, MAX_SUBINTERVALS, riemannSum, simpson, SUM_METHODS, type SumMethod } from "@/lib/math/calculus";
import { formatValue } from "@/lib/math/graphing";
import { LegendItem, RangeControl } from "./derivative-explorer";
import { ExpressionField, parseLabExpression } from "./expression-field";

export const INTEGRAL_DEFAULTS = { expr: "x^2", a: 0, b: 2, n: 4, method: "left" as SumMethod };
const MAX_INTERVAL_WIDTH = 1000;
const CONVERGENCE_NS = [4, 8, 16, 32, 64, 128];

/** Validates integration limits; returns an error message or null. */
export function validateLimits(a: number, b: number): string | null {
  if (!Number.isFinite(a) || !Number.isFinite(b)) return "Enter numbers for both limits.";
  if (a === b) return "The limits must be different.";
  if (Math.abs(b - a) > MAX_INTERVAL_WIDTH) return `Keep the interval at most ${MAX_INTERVAL_WIDTH} wide.`;
  return null;
}

/**
 * Riemann sums explorer: left, right, midpoint, and trapezoid sums with
 * n subintervals, compared with a numerical reference value.
 */
export function IntegralExplorer({
  initialExpr,
  initialA,
  initialB,
  initialN,
  initialMethod,
}: {
  initialExpr?: string;
  initialA?: number;
  initialB?: number;
  initialN?: number;
  initialMethod?: SumMethod;
}) {
  const [expr, setExpr] = useState(initialExpr ?? INTEGRAL_DEFAULTS.expr);
  const [limits, setLimits] = useState({ a: initialA ?? INTEGRAL_DEFAULTS.a, b: initialB ?? INTEGRAL_DEFAULTS.b });
  const [draft, setDraft] = useState({ a: String(limits.a), b: String(limits.b) });
  const [limitError, setLimitError] = useState<string | null>(null);
  const [n, setN] = useState(initialN ?? INTEGRAL_DEFAULTS.n);
  const [method, setMethod] = useState<SumMethod>(initialMethod ?? INTEGRAL_DEFAULTS.method);
  const id = useId();
  const clipId = `${id.replace(/:/g, "")}-clip`;

  const parsed = useMemo(() => parseLabExpression(expr, false), [expr]);
  const f = useMemo(() => (parsed.ok ? (x: number) => parsed.fn(x) : () => Number.NaN), [parsed]);
  const { a, b } = limits;
  const lo = Math.min(a, b);
  const hi = Math.max(a, b);
  const pad = (hi - lo) * 0.15;
  const xRange: [number, number] = [lo - pad, hi + pad];
  const yRange = useMemo(() => fitYRange(f, lo - (hi - lo) * 0.15, hi + (hi - lo) * 0.15), [f, lo, hi]);
  const { sx, sy } = makeScales(xRange, yRange);

  const sum = useMemo(() => riemannSum(f, a, b, n, method), [f, a, b, n, method]);
  const reference = useMemo(() => simpson(f, a, b, 1000), [f, a, b]);
  const defined = Number.isFinite(sum.value) && Number.isFinite(reference);

  function applyLimits(next: { a: string; b: string }) {
    setDraft(next);
    const na = Number(next.a);
    const nb = Number(next.b);
    if (next.a.trim() === "" || next.b.trim() === "") return setLimitError("Enter numbers for both limits.");
    const err = validateLimits(na, nb);
    setLimitError(err);
    if (!err) setLimits({ a: na, b: nb });
  }

  const zeroY = Math.min(Math.max(sy(0), 0), PLOT_H);

  return (
    <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_22rem]">
      <Card className="p-3 sm:p-4">
        <svg
          viewBox={`-30 -10 ${PLOT_W + 40} ${PLOT_H + 30}`}
          role="img"
          aria-label={
            parsed.ok
              ? `Graph of y = ${expr} from x = ${formatValue(a)} to ${formatValue(b)} with ${n} ${method} ${method === "trapezoid" ? "trapezoids" : "rectangles"}; the sum is ${formatValue(sum.value)}.`
              : "Enter a valid function to see the graph."
          }
          className="h-auto w-full text-muted-foreground"
        >
          <PlotGrid x={xRange} y={yRange} />
          <PlotClip id={clipId}>
            {parsed.ok &&
              sum.pieces.map((p, i) => {
                if (!Number.isFinite(p.y0) || !Number.isFinite(p.y1)) return null;
                const negative = (p.y0 + p.y1) / 2 < 0;
                const color = negative ? CHART_COLORS[1] : CHART_COLORS[0];
                return (
                  <polygon
                    key={i}
                    points={`${sx(p.x0)},${zeroY} ${sx(p.x0)},${sy(p.y0)} ${sx(p.x1)},${sy(p.y1)} ${sx(p.x1)},${zeroY}`}
                    fill={color}
                    fillOpacity={0.28}
                    stroke={color}
                    strokeWidth={n > 60 ? 0.5 : 1}
                  />
                );
              })}
            {parsed.ok && (
              <path d={samplePath(f, xRange, yRange, sx, sy, 600)} fill="none" stroke="var(--foreground)" strokeWidth={2.5} />
            )}
            {[a, b].map((x, i) => (
              <line key={i} x1={sx(x)} x2={sx(x)} y1={0} y2={PLOT_H} stroke="currentColor" strokeOpacity={0.6} strokeDasharray="3 4" />
            ))}
          </PlotClip>
        </svg>
        <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm">
          <LegendItem color="var(--foreground)" label="y = f(x)" />
          <LegendItem color={CHART_COLORS[0]} label="counts as positive (above the x-axis)" />
          <LegendItem color={CHART_COLORS[1]} label="counts as negative (below)" />
        </ul>

        {defined ? (
          <dl className="mt-4 grid gap-2 rounded-lg bg-muted p-3 font-mono text-sm sm:grid-cols-3" aria-live="polite">
            <div>
              <dt className="font-sans text-xs text-muted-foreground">
                {SUM_METHODS.find((m) => m.id === method)!.label} sum, n = {n}
              </dt>
              <dd>{formatValue(sum.value)}</dd>
            </div>
            <div>
              <dt className="font-sans text-xs text-muted-foreground">Integral (numerical, Simpson n = 1000)</dt>
              <dd>≈ {formatValue(reference)}</dd>
            </div>
            <div>
              <dt className="font-sans text-xs text-muted-foreground">Difference</dt>
              <dd>{formatValue(Math.abs(sum.value - reference))}</dd>
            </div>
          </dl>
        ) : (
          parsed.ok && (
            <p role="status" className="mt-4 rounded-lg bg-warning-soft p-3 text-sm">
              f is undefined somewhere on this interval (for example, division by zero), so the sum cannot be computed.
              Try different limits.
            </p>
          )
        )}

        {defined && (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-right font-mono text-sm">
              <caption className="mb-1 text-left font-sans text-xs text-muted-foreground">
                How the {method} sum approaches the integral as n grows
              </caption>
              <thead>
                <tr className="border-b">
                  <th scope="col" className="px-2 py-1">
                    n
                  </th>
                  <th scope="col" className="px-2 py-1">
                    Sum
                  </th>
                  <th scope="col" className="px-2 py-1">
                    Difference
                  </th>
                </tr>
              </thead>
              <tbody>
                {CONVERGENCE_NS.map((k) => {
                  const v = riemannSum(f, a, b, k, method).value;
                  return (
                    <tr key={k} className="border-b last:border-0">
                      <th scope="row" className="px-2 py-1 font-normal text-muted-foreground">
                        {k}
                      </th>
                      <td className="px-2 py-1">{formatValue(v)}</td>
                      <td className="px-2 py-1">{formatValue(Math.abs(v - reference))}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <div className="space-y-4">
        <Card className="space-y-4 p-4">
          <ExpressionField label="f(x) =" value={expr} onChange={setExpr} parsed={parsed} placeholder="e.g. x^2" />
          <div className="grid grid-cols-2 gap-2">
            {(["a", "b"] as const).map((k) => (
              <div key={k}>
                <Label htmlFor={`${id}-${k}`}>{k === "a" ? "From a =" : "To b ="}</Label>
                <Input
                  id={`${id}-${k}`}
                  inputMode="decimal"
                  className="mt-1 font-mono"
                  value={draft[k]}
                  onChange={(e) => applyLimits({ ...draft, [k]: e.target.value })}
                  aria-invalid={limitError ? true : undefined}
                  aria-describedby={limitError ? `${id}-lim-err` : undefined}
                />
              </div>
            ))}
          </div>
          {limitError && (
            <p id={`${id}-lim-err`} className="text-xs text-danger">
              {limitError}
            </p>
          )}

          <div>
            <RangeControl
              label="Subintervals n"
              value={n}
              min={1}
              max={MAX_SUBINTERVALS}
              step={1}
              onChange={setN}
              display={String(n)}
            />
            <div className="mt-1 flex gap-2">
              <Button variant="outline" size="sm" onClick={() => setN((v) => Math.max(1, v - 1))} aria-label="Fewer subintervals">
                <Minus />
              </Button>
              <Button variant="outline" size="sm" onClick={() => setN((v) => Math.min(MAX_SUBINTERVALS, v + 1))} aria-label="More subintervals">
                <Plus />
              </Button>
              <Button variant="ghost" size="sm" onClick={() => setN((v) => Math.min(MAX_SUBINTERVALS, v * 2))}>
                Double n
              </Button>
            </div>
          </div>

          <fieldset>
            <legend className="mb-1 text-sm font-medium">Method</legend>
            <div className="grid grid-cols-2 gap-2">
              {SUM_METHODS.map((m) => (
                <label
                  key={m.id}
                  className={cn(
                    "flex cursor-pointer items-center justify-center gap-2 rounded-lg border px-3 py-2 text-sm",
                    method === m.id ? "border-primary bg-primary-soft font-medium text-primary" : "hover:bg-muted",
                  )}
                >
                  <input
                    type="radio"
                    name={`${id}-method`}
                    className="sr-only"
                    checked={method === m.id}
                    onChange={() => setMethod(m.id)}
                  />
                  {m.label}
                </label>
              ))}
            </div>
          </fieldset>
        </Card>
        <Card className="space-y-2 p-4 text-sm text-muted-foreground">
          <h2 className="font-semibold text-foreground">What to notice</h2>
          <p>
            Each rectangle has width Δx = (b − a)/n = {formatValue((b - a) / n)}. Doubling n makes the sum closer to the
            exact area — the definite integral is the limit of these sums.
          </p>
          <p>For an increasing function, left sums underestimate and right sums overestimate.</p>
          <p>Area below the x-axis counts as negative.</p>
        </Card>
      </div>
    </div>
  );
}
