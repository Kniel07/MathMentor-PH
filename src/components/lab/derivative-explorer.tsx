"use client";

import { Pause, Play, RotateCcw, ZoomIn, ZoomOut } from "lucide-react";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { CHART_COLORS, makeScales, PLOT_H, PLOT_W, PlotClip, PlotGrid, samplePath } from "@/components/math/plot-frame";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/input";
import { numericDerivative, secantSlope } from "@/lib/math/calculus";
import { formatValue, type ViewWindow, zoomView } from "@/lib/math/graphing";
import { ExpressionField, parseLabExpression } from "./expression-field";

export const DERIVATIVE_DEFAULTS = { expr: "x^3 - 3x", a: 1 } as const;
const DEFAULT_VIEW: ViewWindow = { x: [-4, 4], y: [-6, 6] };
/** h is chosen on a log scale: h = 10^t. */
const T_MIN = -3;
const T_MAX = 0.5;
const CONVERGENCE_HS = [1, 0.1, 0.01, 0.001];

/**
 * Secant → tangent explorer. The secant through (a, f(a)) and
 * (a + h, f(a + h)) visibly turns into the tangent as h shrinks.
 * The tangent slope and f′ graph are numerical (central difference).
 */
export function DerivativeExplorer({ initialExpr, initialA }: { initialExpr?: string; initialA?: number }) {
  const [expr, setExpr] = useState(initialExpr ?? DERIVATIVE_DEFAULTS.expr);
  const [a, setA] = useState(initialA ?? DERIVATIVE_DEFAULTS.a);
  const [t, setT] = useState(0);
  const [showTangent, setShowTangent] = useState(true);
  const [showDerivative, setShowDerivative] = useState(false);
  const [view, setView] = useState<ViewWindow>(DEFAULT_VIEW);
  const [animating, setAnimating] = useState(false);
  const frame = useRef<number | null>(null);
  const id = useId();
  const clipId = `${id.replace(/:/g, "")}-clip`;

  const parsed = useMemo(() => parseLabExpression(expr, false), [expr]);
  const f = useMemo(() => (parsed.ok ? (x: number) => parsed.fn(x) : () => Number.NaN), [parsed]);
  const h = 10 ** t;
  const fa = f(a);
  const fah = f(a + h);
  const mSec = secantSlope(f, a, h);
  const mTan = numericDerivative(f, a);
  const { sx, sy } = makeScales(view.x, view.y);
  const line = (m: number) => {
    const [x0, x1] = view.x;
    return { x1: sx(x0), y1: sy(fa + m * (x0 - a)), x2: sx(x1), y2: sy(fa + m * (x1 - a)) };
  };

  // Animate h → 0.001 over about three seconds (instantly if reduced motion is preferred).
  function toggleAnimation() {
    if (animating) return stop();
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return setT(T_MIN);
    const start = performance.now();
    const from = t > T_MIN + 0.01 ? t : T_MAX;
    setAnimating(true);
    const step = (now: number) => {
      const k = Math.min(1, (now - start) / 3000);
      setT(from + (T_MIN - from) * k);
      if (k < 1) frame.current = requestAnimationFrame(step);
      else setAnimating(false);
    };
    frame.current = requestAnimationFrame(step);
  }
  function stop() {
    if (frame.current !== null) cancelAnimationFrame(frame.current);
    frame.current = null;
    setAnimating(false);
  }
  useEffect(
    () => () => {
      if (frame.current !== null) cancelAnimationFrame(frame.current);
    },
    [],
  );

  const finite = Number.isFinite(fa) && Number.isFinite(fah);

  return (
    <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_22rem]">
      <Card className="p-3 sm:p-4">
        <svg
          viewBox={`-30 -10 ${PLOT_W + 40} ${PLOT_H + 30}`}
          role="img"
          aria-label={
            parsed.ok
              ? `Graph of y = ${expr} with the secant line through x = ${formatValue(a)} and x = ${formatValue(a + h)}, slope ${formatValue(mSec)}${showTangent ? `, and the tangent line at x = ${formatValue(a)}, slope about ${formatValue(mTan)}` : ""}.`
              : "Enter a valid function to see the graph."
          }
          className="h-auto w-full text-muted-foreground"
        >
          <PlotGrid x={view.x} y={view.y} />
          <PlotClip id={clipId}>
            {parsed.ok && (
              <path d={samplePath(f, view.x, view.y, sx, sy, 600)} fill="none" stroke={CHART_COLORS[0]} strokeWidth={2.5} />
            )}
            {parsed.ok && showDerivative && (
              <path
                d={samplePath((x) => numericDerivative(f, x), view.x, view.y, sx, sy, 400)}
                fill="none"
                stroke={CHART_COLORS[2]}
                strokeWidth={2}
              />
            )}
            {parsed.ok && finite && showTangent && Number.isFinite(mTan) && (
              <line {...line(mTan)} stroke="var(--foreground)" strokeOpacity={0.7} strokeWidth={1.5} strokeDasharray="6 5" />
            )}
            {parsed.ok && finite && <line {...line(mSec)} stroke={CHART_COLORS[1]} strokeWidth={2} />}
            {parsed.ok && finite && (
              <>
                <circle cx={sx(a)} cy={sy(fa)} r={5} fill={CHART_COLORS[0]} stroke="var(--card)" strokeWidth={2} />
                <circle cx={sx(a + h)} cy={sy(fah)} r={5} fill={CHART_COLORS[1]} stroke="var(--card)" strokeWidth={2} />
              </>
            )}
          </PlotClip>
        </svg>
        <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm">
          <LegendItem color={CHART_COLORS[0]} label="y = f(x)" />
          <LegendItem color={CHART_COLORS[1]} label="secant line" />
          {showTangent && <LegendItem color="var(--foreground)" dashed label="tangent line" />}
          {showDerivative && <LegendItem color={CHART_COLORS[2]} label="f′(x) (numerical)" />}
        </ul>
        <div className="mt-3 flex flex-wrap gap-2">
          <Button variant="outline" size="sm" onClick={() => setView((v) => zoomView(v, 0.5))}>
            <ZoomIn /> Zoom in
          </Button>
          <Button variant="outline" size="sm" onClick={() => setView((v) => zoomView(v, 2))}>
            <ZoomOut /> Zoom out
          </Button>
          <Button variant="ghost" size="sm" onClick={() => setView(DEFAULT_VIEW)}>
            <RotateCcw /> Reset view
          </Button>
        </div>

        <dl className="mt-4 grid gap-2 rounded-lg bg-muted p-3 font-mono text-sm sm:grid-cols-3" aria-live="polite">
          <div>
            <dt className="font-sans text-xs text-muted-foreground">f(a)</dt>
            <dd>{formatValue(fa)}</dd>
          </div>
          <div>
            <dt className="font-sans text-xs text-muted-foreground">Secant slope, h = {formatValue(h)}</dt>
            <dd>{formatValue(mSec)}</dd>
          </div>
          <div>
            <dt className="font-sans text-xs text-muted-foreground">Tangent slope f′(a) (numerical)</dt>
            <dd>{formatValue(mTan)}</dd>
          </div>
        </dl>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-right font-mono text-sm">
            <caption className="mb-1 text-left font-sans text-xs text-muted-foreground">
              Secant slopes at a = {formatValue(a)} as h shrinks
            </caption>
            <thead>
              <tr className="border-b">
                <th scope="col" className="px-2 py-1">
                  h
                </th>
                <th scope="col" className="px-2 py-1">
                  [f(a + h) − f(a)] / h
                </th>
              </tr>
            </thead>
            <tbody>
              {CONVERGENCE_HS.map((hh) => (
                <tr key={hh} className="border-b last:border-0">
                  <th scope="row" className="px-2 py-1 font-normal text-muted-foreground">
                    {hh}
                  </th>
                  <td className="px-2 py-1">{formatValue(secantSlope(f, a, hh))}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <div className="space-y-4">
        <Card className="space-y-4 p-4">
          <ExpressionField label="f(x) =" value={expr} onChange={setExpr} parsed={parsed} swatch={CHART_COLORS[0]} />
          <RangeControl
            label="Point a"
            value={a}
            min={view.x[0]}
            max={view.x[1]}
            step={0.05}
            onChange={(v) => setA(Number(v.toFixed(2)))}
            display={formatValue(a)}
          />
          <RangeControl
            label="Step h"
            value={t}
            min={T_MIN}
            max={T_MAX}
            step={0.01}
            onChange={(v) => {
              stop();
              setT(v);
            }}
            display={formatValue(h)}
            valueText={`h = ${formatValue(h)}`}
          />
          <Button onClick={toggleAnimation} variant={animating ? "outline" : "default"}>
            {animating ? <Pause /> : <Play />} {animating ? "Pause" : "Shrink h toward 0"}
          </Button>
          <div className="space-y-2 text-sm">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                className="size-4 accent-[var(--primary)]"
                checked={showTangent}
                onChange={(e) => setShowTangent(e.target.checked)}
              />
              Show tangent line
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                className="size-4 accent-[var(--primary)]"
                checked={showDerivative}
                onChange={(e) => setShowDerivative(e.target.checked)}
              />
              Show derivative graph f′(x)
            </label>
          </div>
        </Card>
        <Card className="space-y-2 p-4 text-sm text-muted-foreground">
          <h2 className="font-semibold text-foreground">What to notice</h2>
          <p>
            The secant slope is the average rate of change over [a, a + h]. As h shrinks, it approaches the slope of the
            tangent line — the derivative f′(a).
          </p>
          <p>Turn on the derivative graph: where f has a peak or valley, f′(x) crosses zero.</p>
          <p className="text-xs">Tangent slopes and f′ are computed numerically (central difference), to about 6 digits.</p>
        </Card>
      </div>
    </div>
  );
}

export function LegendItem({ color, label, dashed }: { color: string; label: string; dashed?: boolean }) {
  return (
    <li className="flex items-center gap-2">
      <span
        aria-hidden
        className="inline-block w-5"
        style={dashed ? { borderTop: `2px dashed ${color}` } : { height: 3, borderRadius: 2, background: color }}
      />
      {label}
    </li>
  );
}

export function RangeControl({
  label,
  value,
  min,
  max,
  step,
  onChange,
  display,
  valueText,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (v: number) => void;
  display: string;
  valueText?: string;
}) {
  const id = useId();
  return (
    <div>
      <Label htmlFor={id} className="mb-1 flex justify-between font-mono">
        <span className="font-sans">{label}</span> {display}
      </Label>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={Math.min(max, Math.max(min, value))}
        aria-valuetext={valueText ?? display}
        onChange={(e) => onChange(Number(e.target.value))}
        className="h-8 w-full accent-[var(--primary)]"
      />
    </div>
  );
}
