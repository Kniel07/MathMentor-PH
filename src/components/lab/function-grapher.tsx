"use client";

import { Minus, Plus, RotateCcw, Table2, Trash2, ZoomIn, ZoomOut } from "lucide-react";
import { type PointerEvent, useId, useMemo, useRef, useState } from "react";
import { CHART_COLORS, makeScales, PLOT_H, PLOT_W, PlotClip, PlotGrid, samplePath } from "@/components/math/plot-frame";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input, Label } from "@/components/ui/input";
import { type Compiled, compileExpressionDetailed, MAX_EXPRESSION_LENGTH } from "@/lib/math/expression";
import {
  DEFAULT_PARAMETER_VALUES,
  formatValue,
  LAB_PARAMETERS,
  type LabParameter,
  PARAMETER_MAX,
  PARAMETER_MIN,
  PARAMETER_STEP,
  snapTrace,
  tableXs,
  validateRange,
  VIEW_PRESETS,
  type ViewWindow,
  zoomView,
} from "@/lib/math/graphing";
import { cn } from "@/lib/utils";

const MAX_FUNCTIONS = CHART_COLORS.length;
const DEFAULT_VIEW = VIEW_PRESETS[0].view;

interface FunctionRow {
  id: number;
  expr: string;
}

type Parsed = { ok: true; fn: Compiled; used: string[] } | { ok: false; error: string };

const EXAMPLES: { label: string; exprs: string[]; view?: ViewWindow }[] = [
  { label: "Vertex form", exprs: ["a(x - h)^2 + k"] },
  { label: "Slope-intercept", exprs: ["mx + b"] },
  { label: "Sine wave", exprs: ["a sin(b(x - h)) + k"], view: VIEW_PRESETS[2].view },
  { label: "Exponential", exprs: ["a*2^x + k"], view: { x: [-5, 5], y: [-2, 10] } },
  { label: "Asymptotes", exprs: ["1/(x - h) + k"], view: VIEW_PRESETS[1].view },
  { label: "Compare: x, x², x³", exprs: ["x", "x^2", "x^3"], view: { x: [-2, 2], y: [-2, 2] } },
];

function parse(expr: string): Parsed {
  try {
    const { evaluate, usedParameters } = compileExpressionDetailed(expr, { parameters: LAB_PARAMETERS });
    return { ok: true, fn: evaluate, used: usedParameters };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Invalid expression" };
  }
}

/**
 * Interactive function grapher: up to three functions of x, sliders for
 * any parameters they use, zoom and window presets, a trace readout
 * (pointer or keyboard), and a table of values as the accessible view.
 */
export function FunctionGrapher({ initialExpr }: { initialExpr?: string }) {
  const [rows, setRows] = useState<FunctionRow[]>([{ id: 1, expr: initialExpr ?? "a(x - h)^2 + k" }]);
  const nextId = useRef(2);
  const [params, setParams] = useState<Record<LabParameter, number>>({ ...DEFAULT_PARAMETER_VALUES });
  const [view, setView] = useState<ViewWindow>(DEFAULT_VIEW);
  const [traceX, setTraceX] = useState<number>(1);
  const [showTable, setShowTable] = useState(false);
  const svgRef = useRef<SVGSVGElement>(null);
  const baseId = useId();
  const clipId = `${baseId.replace(/:/g, "")}-clip`;

  const parsed = useMemo(() => rows.map((r) => parse(r.expr)), [rows]);
  const usedParams = useMemo(() => {
    const used = new Set<string>();
    for (const p of parsed) if (p.ok) p.used.forEach((u) => used.add(u));
    return LAB_PARAMETERS.filter((p) => used.has(p));
  }, [parsed]);

  const { sx, sy, ix } = makeScales(view.x, view.y);
  const evaluate = (i: number, x: number) => {
    const p = parsed[i];
    return p.ok ? p.fn(x, params) : Number.NaN;
  };

  function updateRow(id: number, expr: string) {
    setRows((rs) => rs.map((r) => (r.id === id ? { ...r, expr } : r)));
  }

  function addRow() {
    if (rows.length >= MAX_FUNCTIONS) return;
    setRows((rs) => [...rs, { id: nextId.current++, expr: "" }]);
  }

  function loadExample(ex: (typeof EXAMPLES)[number]) {
    setRows(ex.exprs.map((expr) => ({ id: nextId.current++, expr })));
    setParams({ ...DEFAULT_PARAMETER_VALUES });
    setView(ex.view ?? DEFAULT_VIEW);
  }

  function traceFromPointer(e: PointerEvent<SVGSVGElement>) {
    const svg = svgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    // viewBox is (-30, -10, W + 40, H + 30); map the pointer into plot coordinates.
    const px = ((e.clientX - rect.left) / rect.width) * (PLOT_W + 40) - 30;
    if (px < 0 || px > PLOT_W) return;
    setTraceX(snapTrace(ix(px), view.x));
  }

  const traceVisible = traceX >= view.x[0] && traceX <= view.x[1];
  const description = rows
    .map((r, i) => (parsed[i].ok ? `y = ${r.expr}` : null))
    .filter(Boolean)
    .join("; ");

  return (
    <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_22rem]">
      <Card className="p-3 sm:p-4">
        <svg
          ref={svgRef}
          viewBox={`-30 -10 ${PLOT_W + 40} ${PLOT_H + 30}`}
          role="img"
          aria-label={
            description
              ? `Graph of ${description}, for x from ${formatValue(view.x[0])} to ${formatValue(view.x[1])}. Use the table of values for exact numbers.`
              : "Empty graph. Enter a function to plot it."
          }
          className="h-auto w-full touch-none text-muted-foreground select-none"
          onPointerDown={traceFromPointer}
          onPointerMove={(e) => {
            if (e.pointerType === "mouse" || e.buttons > 0) traceFromPointer(e);
          }}
        >
          <PlotGrid x={view.x} y={view.y} />
          <PlotClip id={clipId}>
            {parsed.map((p, i) =>
              p.ok ? (
                <path
                  key={rows[i].id}
                  d={samplePath((x) => p.fn(x, params), view.x, view.y, sx, sy, 600)}
                  fill="none"
                  stroke={CHART_COLORS[i]}
                  strokeWidth={2.5}
                  strokeLinejoin="round"
                />
              ) : null,
            )}
            {traceVisible && (
              <line
                x1={sx(traceX)}
                x2={sx(traceX)}
                y1={0}
                y2={PLOT_H}
                stroke="currentColor"
                strokeOpacity={0.5}
                strokeDasharray="4 4"
              />
            )}
            {traceVisible &&
              parsed.map((p, i) => {
                const y = evaluate(i, traceX);
                if (!p.ok || !Number.isFinite(y) || y < view.y[0] || y > view.y[1]) return null;
                return (
                  <circle
                    key={rows[i].id}
                    cx={sx(traceX)}
                    cy={sy(y)}
                    r={5}
                    fill={CHART_COLORS[i]}
                    stroke="var(--card)"
                    strokeWidth={2}
                  />
                );
              })}
          </PlotClip>
        </svg>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => setView((v) => zoomView(v, 0.5))}>
            <ZoomIn /> Zoom in
          </Button>
          <Button variant="outline" size="sm" onClick={() => setView((v) => zoomView(v, 2))}>
            <ZoomOut /> Zoom out
          </Button>
          <Button variant="ghost" size="sm" onClick={() => setView(DEFAULT_VIEW)}>
            <RotateCcw /> Reset view
          </Button>
          <Button variant="ghost" size="sm" onClick={() => setShowTable((s) => !s)} aria-expanded={showTable}>
            <Table2 /> {showTable ? "Hide" : "Show"} table of values
          </Button>
        </div>

        <TraceReadout
          traceX={traceX}
          setTraceX={setTraceX}
          rows={rows}
          parsed={parsed}
          evaluate={evaluate}
        />

        {showTable && <ValuesTable view={view} rows={rows} parsed={parsed} evaluate={evaluate} />}
      </Card>

      <div className="space-y-4">
        <Card className="space-y-3 p-4">
          <h2 className="font-semibold">Functions</h2>
          {rows.map((r, i) => {
            const p = parsed[i];
            const inputId = `${baseId}-f${r.id}`;
            const errId = `${inputId}-err`;
            const showError = !p.ok && r.expr.trim() !== "";
            return (
              <div key={r.id}>
                <Label htmlFor={inputId} className="mb-1 flex items-center gap-2">
                  <span aria-hidden className="inline-block h-1 w-5 rounded-full" style={{ background: CHART_COLORS[i] }} />
                  y{sub(i + 1)} =
                </Label>
                <div className="flex gap-2">
                  <Input
                    id={inputId}
                    value={r.expr}
                    maxLength={MAX_EXPRESSION_LENGTH}
                    onChange={(e) => updateRow(r.id, e.target.value)}
                    placeholder="e.g. 2x^2 - 3x + 1"
                    autoCapitalize="off"
                    autoCorrect="off"
                    spellCheck={false}
                    inputMode="text"
                    aria-invalid={showError || undefined}
                    aria-describedby={showError ? errId : undefined}
                    className="font-mono"
                  />
                  {rows.length > 1 && (
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => setRows((rs) => rs.filter((x) => x.id !== r.id))}
                      aria-label={`Remove y${i + 1}`}
                    >
                      <Trash2 />
                    </Button>
                  )}
                </div>
                {showError && (
                  <p id={errId} className="mt-1 text-xs text-danger">
                    {p.error}
                  </p>
                )}
              </div>
            );
          })}
          <Button variant="outline" size="sm" onClick={addRow} disabled={rows.length >= MAX_FUNCTIONS}>
            <Plus /> Add function {rows.length >= MAX_FUNCTIONS && `(max ${MAX_FUNCTIONS})`}
          </Button>
          <details className="text-xs text-muted-foreground">
            <summary className="cursor-pointer font-medium">How to type functions</summary>
            <ul className="mt-2 list-disc space-y-1 pl-4">
              <li>
                Powers with <code>^</code>: <code>x^2</code>. Multiplication can be implied: <code>2x</code>,{" "}
                <code>3(x + 1)</code>.
              </li>
              <li>
                Functions need brackets: <code>sin(x)</code>, <code>sqrt(x)</code>, <code>abs(x)</code>,{" "}
                <code>ln(x)</code>, <code>log(x)</code> (base 10), <code>exp(x)</code>. Angles are in radians.
              </li>
              <li>
                Constants: <code>pi</code>, <code>e</code>. Parameters with sliders: <code>a b c d h k m</code>.
              </li>
              <li>
                <code>acos</code> means arccos; write <code>a*cos(x)</code> for <em>a</em> times cosine.
              </li>
            </ul>
          </details>
        </Card>

        {usedParams.length > 0 && (
          <Card className="space-y-4 p-4">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold">Parameters</h2>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setParams({ ...DEFAULT_PARAMETER_VALUES })}
              >
                <RotateCcw /> Reset
              </Button>
            </div>
            {usedParams.map((name) => (
              <ParameterSlider
                key={name}
                name={name}
                value={params[name]}
                onChange={(v) => setParams((ps) => ({ ...ps, [name]: v }))}
              />
            ))}
          </Card>
        )}

        <Card className="space-y-3 p-4">
          <h2 className="font-semibold">Window</h2>
          <div className="flex flex-wrap gap-2">
            {VIEW_PRESETS.map((p) => (
              <Button key={p.id} variant="outline" size="sm" onClick={() => setView(p.view)}>
                {p.label}
              </Button>
            ))}
          </div>
          <WindowInputs view={view} onApply={setView} />
        </Card>

        <Card className="space-y-3 p-4">
          <h2 className="font-semibold">Try an example</h2>
          <div className="flex flex-wrap gap-2">
            {EXAMPLES.map((ex) => (
              <Button key={ex.label} variant="secondary" size="sm" onClick={() => loadExample(ex)}>
                {ex.label}
              </Button>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}

function sub(n: number): string {
  return String(n)
    .split("")
    .map((d) => "₀₁₂₃₄₅₆₇₈₉"[Number(d)])
    .join("");
}

function ParameterSlider({ name, value, onChange }: { name: string; value: number; onChange: (v: number) => void }) {
  const id = useId();
  const clamp = (v: number) => Math.min(PARAMETER_MAX, Math.max(PARAMETER_MIN, v));
  const step = (dir: 1 | -1) => onChange(Number(clamp(value + dir * PARAMETER_STEP).toFixed(4)));
  return (
    <div>
      <div className="mb-1 flex items-center justify-between gap-2">
        <Label htmlFor={id} className="font-mono">
          {name} = {formatValue(value)}
        </Label>
        <div className="flex gap-1">
          <Button variant="ghost" size="icon" className="size-8" onClick={() => step(-1)} aria-label={`Decrease ${name}`}>
            <Minus />
          </Button>
          <Button variant="ghost" size="icon" className="size-8" onClick={() => step(1)} aria-label={`Increase ${name}`}>
            <Plus />
          </Button>
        </div>
      </div>
      <input
        id={id}
        type="range"
        min={PARAMETER_MIN}
        max={PARAMETER_MAX}
        step={PARAMETER_STEP}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="h-8 w-full accent-[var(--primary)]"
      />
    </div>
  );
}

function TraceReadout({
  traceX,
  setTraceX,
  rows,
  parsed,
  evaluate,
}: {
  traceX: number;
  setTraceX: (x: number) => void;
  rows: FunctionRow[];
  parsed: Parsed[];
  evaluate: (i: number, x: number) => number;
}) {
  const id = useId();
  const [draft, setDraft] = useState<string | null>(null);
  return (
    <div className="mt-4 rounded-lg bg-muted p-3">
      <div className="flex flex-wrap items-center gap-2">
        <Label htmlFor={id}>Evaluate at x =</Label>
        <Input
          id={id}
          inputMode="decimal"
          className="h-9 w-28 font-mono"
          value={draft ?? String(traceX)}
          onChange={(e) => {
            setDraft(e.target.value);
            const v = Number(e.target.value);
            if (e.target.value.trim() !== "" && Number.isFinite(v)) setTraceX(v);
          }}
          onBlur={() => setDraft(null)}
        />
        <span className="text-xs text-muted-foreground">or tap the graph</span>
      </div>
      <ul className="mt-2 space-y-1 font-mono text-sm" aria-live="polite">
        {rows.map((r, i) =>
          parsed[i].ok ? (
            <li key={r.id} className="flex items-center gap-2">
              <span aria-hidden className="inline-block size-2.5 rounded-full" style={{ background: CHART_COLORS[i] }} />
              y{sub(i + 1)}({formatValue(traceX)}) = {formatValue(evaluate(i, traceX))}
            </li>
          ) : null,
        )}
      </ul>
    </div>
  );
}

function ValuesTable({
  view,
  rows,
  parsed,
  evaluate,
}: {
  view: ViewWindow;
  rows: FunctionRow[];
  parsed: Parsed[];
  evaluate: (i: number, x: number) => number;
}) {
  const xs = tableXs(view.x);
  const cols = rows.map((r, i) => ({ r, i })).filter(({ i }) => parsed[i].ok);
  return (
    <div className="mt-4 max-h-96 overflow-auto rounded-lg border">
      <table className="w-full text-right font-mono text-sm">
        <caption className="sr-only">Table of values</caption>
        <thead className="sticky top-0 bg-card">
          <tr className="border-b">
            <th scope="col" className="px-3 py-2">
              x
            </th>
            {cols.map(({ r, i }) => (
              <th key={r.id} scope="col" className="px-3 py-2">
                y{sub(i + 1)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {xs.map((x) => (
            <tr key={x} className="border-b last:border-0">
              <th scope="row" className="px-3 py-1.5 font-normal text-muted-foreground">
                {formatValue(x)}
              </th>
              {cols.map(({ r, i }) => {
                const v = evaluate(i, x);
                return (
                  <td key={r.id} className={cn("px-3 py-1.5", !Number.isFinite(v) && "text-muted-foreground")}>
                    {formatValue(v)}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function WindowInputs({ view, onApply }: { view: ViewWindow; onApply: (v: ViewWindow) => void }) {
  const id = useId();
  const [draft, setDraft] = useState({
    x0: formatValue(view.x[0]),
    x1: formatValue(view.x[1]),
    y0: formatValue(view.y[0]),
    y1: formatValue(view.y[1]),
  });
  const [error, setError] = useState<string | null>(null);
  const [synced, setSynced] = useState(view);
  // Keep the inputs in step when the view changes elsewhere (zoom, presets).
  if (synced !== view) {
    setSynced(view);
    setDraft({
      x0: formatValue(view.x[0]),
      x1: formatValue(view.x[1]),
      y0: formatValue(view.y[0]),
      y1: formatValue(view.y[1]),
    });
    setError(null);
  }

  function apply() {
    const x: [number, number] = [Number(draft.x0), Number(draft.x1)];
    const y: [number, number] = [Number(draft.y0), Number(draft.y1)];
    const err = validateRange(x) ?? validateRange(y);
    if (err) return setError(err);
    setError(null);
    onApply({ x, y });
  }

  const field = (key: keyof typeof draft, label: string) => (
    <div>
      <Label htmlFor={`${id}-${key}`} className="text-xs">
        {label}
      </Label>
      <Input
        id={`${id}-${key}`}
        inputMode="decimal"
        className="h-9 font-mono"
        value={draft[key]}
        onChange={(e) => setDraft((d) => ({ ...d, [key]: e.target.value }))}
        onKeyDown={(e) => {
          if (e.key === "Enter") apply();
        }}
        aria-invalid={error ? true : undefined}
      />
    </div>
  );

  return (
    <div>
      <div className="grid grid-cols-2 gap-2">
        {field("x0", "x min")}
        {field("x1", "x max")}
        {field("y0", "y min")}
        {field("y1", "y max")}
      </div>
      {error && (
        <p role="alert" className="mt-1 text-xs text-danger">
          {error}
        </p>
      )}
      <Button variant="outline" size="sm" className="mt-2" onClick={apply}>
        Apply window
      </Button>
    </div>
  );
}
