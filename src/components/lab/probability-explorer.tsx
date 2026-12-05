"use client";

import { useId, useMemo, useState } from "react";
import { CHART_COLORS, makeScales, PLOT_H, PLOT_W, PlotClip, PlotGrid, samplePath } from "@/components/math/plot-frame";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input, Label } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { formatValue } from "@/lib/math/graphing";
import {
  binomialDistribution,
  binomialEventBounds,
  binomialMean,
  binomialNormalApprox,
  binomialRange,
  binomialSd,
  EVENT_KINDS,
  type EventKind,
  isValidBinomial,
  isValidNormal,
  MAX_TRIALS,
  normalApproxReasonable,
  normalCdf,
  normalPdf,
  normalRange,
} from "@/lib/math/probability";
import { LegendItem, RangeControl } from "./derivative-explorer";

export type Distribution = "binomial" | "normal";
export const PROBABILITY_DEFAULTS = { dist: "binomial" as Distribution, n: 10, p: 0.5, mu: 0, sigma: 1 };
const NUMBER_LIMIT = 1e4;

/** Probabilities: 4 decimals, or scientific notation when smaller than 0.0001. */
export function formatProbability(p: number): string {
  if (!Number.isFinite(p)) return "undefined";
  if (p === 0) return "0";
  if (p === 1) return "1";
  if (p > 0.99995) return "> 0.9999";
  if (p < 0.0001) {
    const [m, e] = p.toExponential(2).split("e");
    return `${m} × 10^${Number(e)}`;
  }
  return p.toFixed(4);
}

export function ProbabilityExplorer({
  initialDist,
  initialN,
  initialP,
  initialMu,
  initialSigma,
}: {
  initialDist?: Distribution;
  initialN?: number;
  initialP?: number;
  initialMu?: number;
  initialSigma?: number;
}) {
  const [dist, setDist] = useState<Distribution>(initialDist ?? PROBABILITY_DEFAULTS.dist);
  const id = useId();
  const binomialSeed = {
    n: initialN !== undefined && isValidBinomial(initialN, 0.5) ? initialN : PROBABILITY_DEFAULTS.n,
    p: initialP !== undefined && isValidBinomial(1, initialP) ? initialP : PROBABILITY_DEFAULTS.p,
  };
  const normalSeed = {
    mu: initialMu ?? PROBABILITY_DEFAULTS.mu,
    sigma: initialSigma !== undefined && isValidNormal(0, initialSigma) ? initialSigma : PROBABILITY_DEFAULTS.sigma,
  };

  return (
    <div className="space-y-4">
      <fieldset className="flex flex-wrap items-center gap-2">
        <legend className="sr-only">Distribution</legend>
        {(
          [
            { id: "binomial", label: "Binomial" },
            { id: "normal", label: "Normal" },
          ] as const
        ).map((d) => (
          <label
            key={d.id}
            className={cn(
              "cursor-pointer rounded-full border px-4 py-1.5 text-sm has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring",
              dist === d.id ? "border-primary bg-primary-soft font-medium text-primary" : "hover:bg-muted",
            )}
          >
            <input
              type="radio"
              name={`${id}-dist`}
              className="sr-only"
              checked={dist === d.id}
              onChange={() => setDist(d.id)}
            />
            {d.label} distribution
          </label>
        ))}
      </fieldset>
      {/* Both stay mounted so switching keeps each one's settings. */}
      <div hidden={dist !== "binomial"}>
        <BinomialExplorer initialN={binomialSeed.n} initialP={binomialSeed.p} />
      </div>
      <div hidden={dist !== "normal"}>
        <NormalExplorer initialMu={normalSeed.mu} initialSigma={normalSeed.sigma} />
      </div>
    </div>
  );
}

function EventPicker({
  kinds,
  value,
  onChange,
}: {
  kinds: { id: EventKind; label: string }[];
  value: EventKind;
  onChange: (k: EventKind) => void;
}) {
  const id = useId();
  return (
    <fieldset>
      <legend className="mb-1 text-sm font-medium">Probability of</legend>
      <div className="grid grid-cols-2 gap-2">
        {kinds.map((k) => (
          <label
            key={k.id}
            className={cn(
              "flex cursor-pointer items-center justify-center rounded-lg border px-3 py-2 font-mono text-sm has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring",
              value === k.id ? "border-primary bg-primary-soft font-medium text-primary" : "hover:bg-muted",
            )}
          >
            <input type="radio" name={`${id}-event`} className="sr-only" checked={value === k.id} onChange={() => onChange(k.id)} />
            {k.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function eventText(kind: EventKind, lo: number, hi: number, x: string = "X"): string {
  switch (kind) {
    case "eq":
      return `P(${x} = ${formatValue(lo)})`;
    case "le":
      return `P(${x} ≤ ${formatValue(hi)})`;
    case "ge":
      return `P(${x} ≥ ${formatValue(lo)})`;
    case "between":
      return `P(${formatValue(lo)} ≤ ${x} ≤ ${formatValue(hi)})`;
  }
}

/* ------------------------------- Binomial -------------------------------- */

function BinomialExplorer({ initialN, initialP }: { initialN: number; initialP: number }) {
  const [n, setN] = useState(initialN);
  const [p, setP] = useState(initialP);
  const [kind, setKind] = useState<EventKind>("le");
  const [k, setK] = useState(Math.round(initialN / 2));
  const [range, setRange] = useState({ a: Math.round(initialN * 0.3), b: Math.round(initialN * 0.7) });
  const [showNormal, setShowNormal] = useState(false);
  const [showTable, setShowTable] = useState(false);
  const [hover, setHover] = useState<number | null>(null);
  const id = useId();
  const clipId = `${id.replace(/:/g, "")}-clip`;

  const clampK = (v: number) => Math.min(n, Math.max(0, Math.round(v)));
  const kk = clampK(k);
  const a = clampK(range.a);
  const b = clampK(range.b);
  const [lo, hi] = binomialEventBounds(kind, n, kk, a, b);

  const dist = useMemo(() => binomialDistribution(n, p), [n, p]);
  const cumulative = useMemo(() => {
    const out: number[] = [];
    for (let i = 0; i < dist.length; i++) out.push(Math.min(1, (out[i - 1] ?? 0) + dist[i]));
    return out;
  }, [dist]);
  const prob = binomialRange(n, p, lo, hi);
  const mean = binomialMean(n, p);
  const sd = binomialSd(n, p);
  const approx = binomialNormalApprox(n, p, lo, hi);
  const reasonable = normalApproxReasonable(n, p);

  const maxP = Math.max(...dist, sd > 0 ? normalPdf(mean, mean, sd) : 0);
  const xRange: [number, number] = [-0.5 - n * 0.02, n + 0.5 + n * 0.02];
  const yRange: [number, number] = [-maxP * 0.08, maxP * 1.12];
  const { sx, sy } = makeScales(xRange, yRange);
  const barW = Math.max(1, sx(0.5) - sx(-0.5) - 2); // 2px surface gap between bars
  const shown = hover !== null && hover <= n ? hover : null;

  return (
    <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_22rem]">
      <Card className="p-3 sm:p-4">
        <p className="mb-2 min-h-5 font-mono text-sm" aria-live="polite">
          {shown !== null ? (
            <>
              P(X = {shown}) = {formatProbability(dist[shown])}
              <span className="text-muted-foreground"> · P(X ≤ {shown}) = {formatProbability(cumulative[shown])}</span>
            </>
          ) : (
            <span className="font-sans text-muted-foreground">Hover over or tap a bar to see its probability.</span>
          )}
        </p>
        <svg
          viewBox={`-34 -10 ${PLOT_W + 44} ${PLOT_H + 30}`}
          role="img"
          aria-label={`Bar chart of the binomial distribution with n = ${n} and p = ${formatValue(p)}. Bars for ${eventText(kind, lo, hi).slice(2, -1)} are highlighted; ${eventText(kind, lo, hi)} = ${formatProbability(prob)}.`}
          className="h-auto w-full touch-manipulation text-muted-foreground"
          onPointerLeave={() => setHover(null)}
        >
          <PlotGrid x={xRange} y={yRange} yAxisAtLeft />
          <PlotClip id={clipId}>
            {dist.map((q, i) => {
              const inEvent = i >= lo && i <= hi;
              const top = sy(q);
              const base = sy(0);
              return (
                <rect
                  key={i}
                  x={sx(i) - barW / 2}
                  y={Math.min(top, base)}
                  width={barW}
                  height={Math.abs(base - top)}
                  fill={inEvent ? CHART_COLORS[0] : "currentColor"}
                  fillOpacity={inEvent ? 0.9 : 0.25}
                  stroke={hover === i ? "var(--foreground)" : "none"}
                  strokeWidth={1.5}
                />
              );
            })}
            {showNormal && sd > 0 && (
              <path
                d={samplePath((x) => normalPdf(x, mean, sd), xRange, yRange, sx, sy, 400)}
                fill="none"
                stroke={CHART_COLORS[1]}
                strokeWidth={2}
              />
            )}
            {/* Hit targets: full column width and height, larger than the bars. */}
            {dist.map((_, i) => (
              <rect
                key={`hit${i}`}
                x={sx(i - 0.5)}
                y={0}
                width={sx(0.5) - sx(-0.5)}
                height={PLOT_H}
                fill="transparent"
                onPointerEnter={() => setHover(i)}
                onPointerDown={() => setHover(i)}
              />
            ))}
          </PlotClip>
        </svg>
        <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm">
          <LegendItem color={CHART_COLORS[0]} label={`in the event ${eventText(kind, lo, hi).slice(2, -1)}`} />
          <LegendItem color="color-mix(in oklab, currentColor 25%, transparent)" label="other values" />
          {showNormal && <LegendItem color={CHART_COLORS[1]} label="normal curve, same mean and SD" />}
        </ul>

        <dl className="mt-4 grid gap-2 rounded-lg bg-muted p-3 font-mono text-sm sm:grid-cols-3" aria-live="polite">
          <div>
            <dt className="font-sans text-xs text-muted-foreground">Exact {eventText(kind, lo, hi)}</dt>
            <dd className="text-base font-semibold">{formatProbability(prob)}</dd>
          </div>
          <div>
            <dt className="font-sans text-xs text-muted-foreground">Mean μ = np</dt>
            <dd>{formatValue(mean)}</dd>
          </div>
          <div>
            <dt className="font-sans text-xs text-muted-foreground">SD σ = √(np(1 − p))</dt>
            <dd>{formatValue(sd)}</dd>
          </div>
          {showNormal && (
            <div className="sm:col-span-3">
              <dt className="font-sans text-xs text-muted-foreground">
                Normal approximation (with continuity correction: {formatValue(lo - 0.5)} to {formatValue(hi + 0.5)})
              </dt>
              <dd>
                {formatProbability(approx)}
                <span className="ml-2 font-sans text-xs text-muted-foreground">
                  {reasonable
                    ? "np ≥ 5 and n(1 − p) ≥ 5, so the approximation is reasonable."
                    : "np or n(1 − p) is below 5, so the approximation may be poor."}
                </span>
              </dd>
            </div>
          )}
        </dl>

        <Button variant="ghost" size="sm" className="mt-3" onClick={() => setShowTable((v) => !v)} aria-expanded={showTable}>
          {showTable ? "Hide" : "Show"} table of probabilities
        </Button>
        {showTable && (
          <div className="mt-2 max-h-80 overflow-auto">
            <table className="w-full text-right font-mono text-sm">
              <caption className="sr-only">Binomial probabilities for n = {n}, p = {formatValue(p)}</caption>
              <thead className="sticky top-0 bg-card">
                <tr className="border-b">
                  <th scope="col" className="px-2 py-1">k</th>
                  <th scope="col" className="px-2 py-1">P(X = k)</th>
                  <th scope="col" className="px-2 py-1">P(X ≤ k)</th>
                </tr>
              </thead>
              <tbody>
                {dist.map((q, i) => (
                  <tr key={i} className={cn("border-b last:border-0", i >= lo && i <= hi && "bg-primary-soft")}>
                    <th scope="row" className="px-2 py-1 font-normal text-muted-foreground">{i}</th>
                    <td className="px-2 py-1">{formatProbability(q)}</td>
                    <td className="px-2 py-1">{formatProbability(cumulative[i])}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <div className="space-y-4">
        <Card className="space-y-4 p-4">
          <RangeControl label="Trials n" value={n} min={1} max={MAX_TRIALS} step={1} onChange={(v) => setN(Math.round(v))} display={String(n)} />
          <RangeControl
            label="Success probability p"
            value={p}
            min={0}
            max={1}
            step={0.01}
            onChange={(v) => setP(Number(v.toFixed(2)))}
            display={p.toFixed(2)}
          />
          <EventPicker kinds={EVENT_KINDS} value={kind} onChange={setKind} />
          {kind === "between" ? (
            <>
              <RangeControl label="a" value={a} min={0} max={n} step={1} onChange={(v) => setRange((r) => ({ ...r, a: v }))} display={String(a)} />
              <RangeControl label="b" value={b} min={0} max={n} step={1} onChange={(v) => setRange((r) => ({ ...r, b: v }))} display={String(b)} />
            </>
          ) : (
            <RangeControl label="k" value={kk} min={0} max={n} step={1} onChange={setK} display={String(kk)} />
          )}
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              className="size-4 accent-[var(--primary)]"
              checked={showNormal}
              onChange={(e) => setShowNormal(e.target.checked)}
            />
            Compare with the normal approximation
          </label>
        </Card>
        <Card className="space-y-2 p-4 text-sm text-muted-foreground">
          <h2 className="font-semibold text-foreground">What to notice</h2>
          <p>
            X counts successes in n independent trials, each with the same success probability p. Each bar is
            P(X = k) = C(n, k) p<sup>k</sup>(1 − p)<sup>n − k</sup>.
          </p>
          <p>With p = 0.5 the bars are symmetric; moving p toward 0 or 1 skews them. As n grows, the shape approaches a normal curve.</p>
        </Card>
      </div>
    </div>
  );
}

/* -------------------------------- Normal --------------------------------- */

const NORMAL_KINDS = EVENT_KINDS.filter((k) => k.id !== "eq").map((k) =>
  k.id === "between" ? k : { ...k, label: k.label.replace("k", "x") },
);

function NumberField({
  label,
  value,
  onValid,
  validate,
}: {
  label: string;
  value: number;
  onValid: (v: number) => void;
  validate?: (v: number) => string | null;
}) {
  const id = useId();
  const [draft, setDraft] = useState(String(value));
  const [synced, setSynced] = useState(value);
  const [error, setError] = useState<string | null>(null);
  // Follow external changes (presets) without clobbering what is being typed.
  if (value !== synced) {
    setSynced(value);
    setDraft(String(value));
    setError(null);
  }
  function change(text: string) {
    setDraft(text);
    const v = Number(text);
    const err =
      text.trim() === "" || !Number.isFinite(v)
        ? "Enter a number."
        : Math.abs(v) > NUMBER_LIMIT
          ? `Keep it between −${NUMBER_LIMIT} and ${NUMBER_LIMIT}.`
          : (validate?.(v) ?? null);
    setError(err);
    if (!err) {
      setSynced(v);
      onValid(v);
    }
  }
  return (
    <div>
      <Label htmlFor={id}>{label}</Label>
      <Input
        id={id}
        inputMode="decimal"
        className="mt-1 font-mono"
        value={draft}
        onChange={(e) => change(e.target.value)}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-err` : undefined}
      />
      {error && (
        <p id={`${id}-err`} className="mt-1 text-xs text-danger">
          {error}
        </p>
      )}
    </div>
  );
}

function NormalExplorer({ initialMu, initialSigma }: { initialMu: number; initialSigma: number }) {
  const [mu, setMu] = useState(initialMu);
  const [sigma, setSigma] = useState(initialSigma);
  const [kind, setKind] = useState<EventKind>("le");
  const [x, setX] = useState(initialMu + initialSigma);
  const [bounds, setBounds] = useState({ a: initialMu - initialSigma, b: initialMu + initialSigma });
  const id = useId();
  const clipId = `${id.replace(/:/g, "")}-clip`;

  const lo = kind === "le" ? -Infinity : kind === "ge" ? x : Math.min(bounds.a, bounds.b);
  const hi = kind === "le" ? x : kind === "ge" ? Infinity : Math.max(bounds.a, bounds.b);
  const prob = kind === "le" ? normalCdf(x, mu, sigma) : normalRange(lo, hi, mu, sigma);
  const z = (v: number) => (v - mu) / sigma;

  const xRange: [number, number] = [mu - 4 * sigma, mu + 4 * sigma];
  const peak = normalPdf(mu, mu, sigma);
  const yRange: [number, number] = [-peak * 0.08, peak * 1.12];
  const { sx, sy } = makeScales(xRange, yRange);
  const pdf = (t: number) => normalPdf(t, mu, sigma);

  // Shaded region, clipped to the visible window.
  const s0 = Math.max(lo, xRange[0]);
  const s1 = Math.min(hi, xRange[1]);
  let area = "";
  if (s1 > s0) {
    const steps = 120;
    const pts = [`${sx(s0)},${sy(0)}`];
    for (let i = 0; i <= steps; i++) {
      const t = s0 + ((s1 - s0) * i) / steps;
      pts.push(`${sx(t)},${sy(pdf(t))}`);
    }
    pts.push(`${sx(s1)},${sy(0)}`);
    area = pts.join(" ");
  }

  function preset(m: number, s: number, k: EventKind, b?: { a: number; b: number }, xv?: number) {
    setMu(m);
    setSigma(s);
    setKind(k);
    if (b) setBounds(b);
    if (xv !== undefined) setX(xv);
  }

  const zText =
    kind === "between"
      ? `z from ${formatValue(z(lo))} to ${formatValue(z(hi))}`
      : `z = ${formatValue(z(kind === "le" ? hi : lo))}`;
  const label = eventText(kind, lo, hi);

  return (
    <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_22rem]">
      <Card className="p-3 sm:p-4">
        <svg
          viewBox={`-34 -10 ${PLOT_W + 44} ${PLOT_H + 30}`}
          role="img"
          aria-label={`Normal curve with mean ${formatValue(mu)} and standard deviation ${formatValue(sigma)}. The shaded area is ${label} = ${formatProbability(prob)}.`}
          className="h-auto w-full text-muted-foreground"
        >
          <PlotGrid x={xRange} y={yRange} yAxisAtLeft />
          <PlotClip id={clipId}>
            {area && <polygon points={area} fill={CHART_COLORS[0]} fillOpacity={0.3} />}
            <path d={samplePath(pdf, xRange, yRange, sx, sy, 400)} fill="none" stroke={CHART_COLORS[0]} strokeWidth={2.5} />
            <line x1={sx(mu)} x2={sx(mu)} y1={sy(0)} y2={sy(peak)} stroke="currentColor" strokeOpacity={0.5} strokeDasharray="3 4" />
            {[lo, hi]
              .filter((v) => Number.isFinite(v))
              .map((v, i) => (
                <line key={i} x1={sx(v)} x2={sx(v)} y1={0} y2={PLOT_H} stroke="var(--foreground)" strokeOpacity={0.7} strokeWidth={1.5} />
              ))}
          </PlotClip>
        </svg>
        <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm">
          <LegendItem color={CHART_COLORS[0]} label="normal density curve; shaded area = probability" />
          <LegendItem color="currentColor" dashed label="mean μ" />
        </ul>

        <dl className="mt-4 grid gap-2 rounded-lg bg-muted p-3 font-mono text-sm sm:grid-cols-3" aria-live="polite">
          <div>
            <dt className="font-sans text-xs text-muted-foreground">{label}</dt>
            <dd className="text-base font-semibold">{formatProbability(prob)}</dd>
          </div>
          <div>
            <dt className="font-sans text-xs text-muted-foreground">Standardized</dt>
            <dd>{zText}</dd>
          </div>
          <div>
            <dt className="font-sans text-xs text-muted-foreground">As a percentage</dt>
            <dd>{Number.isFinite(prob) ? `${(prob * 100).toFixed(2)}%` : "undefined"}</dd>
          </div>
        </dl>
        <p className="mt-2 text-xs text-muted-foreground">
          Probabilities use z = (x − μ)/σ and the standard normal CDF Φ, computed to far more precision than a printed z-table.
        </p>
      </Card>

      <div className="space-y-4">
        <Card className="space-y-4 p-4">
          <div className="grid grid-cols-2 gap-2">
            <NumberField label="Mean μ" value={mu} onValid={setMu} />
            <NumberField
              label="SD σ"
              value={sigma}
              onValid={setSigma}
              validate={(v) => (v > 0 ? null : "σ must be greater than 0.")}
            />
          </div>
          <EventPicker kinds={NORMAL_KINDS} value={kind} onChange={setKind} />
          {kind === "between" ? (
            <div className="grid grid-cols-2 gap-2">
              <NumberField label="a =" value={bounds.a} onValid={(v) => setBounds((s) => ({ ...s, a: v }))} />
              <NumberField label="b =" value={bounds.b} onValid={(v) => setBounds((s) => ({ ...s, b: v }))} />
            </div>
          ) : (
            <NumberField label="x =" value={x} onValid={setX} />
          )}
          <p className="text-xs text-muted-foreground">
            For a continuous variable P(X = x) = 0, so ≤ and &lt; give the same probability.
          </p>
          <div>
            <p className="mb-1 text-sm font-medium">Examples</p>
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" size="sm" onClick={() => preset(0, 1, "le", undefined, 1.96)}>
                Φ(1.96)
              </Button>
              {[1, 2, 3].map((k) => (
                <Button
                  key={k}
                  variant="outline"
                  size="sm"
                  onClick={() => preset(mu, sigma, "between", { a: mu - k * sigma, b: mu + k * sigma })}
                >
                  μ ± {k}σ
                </Button>
              ))}
            </div>
          </div>
        </Card>
        <Card className="space-y-2 p-4 text-sm text-muted-foreground">
          <h2 className="font-semibold text-foreground">What to notice</h2>
          <p>The total area under the curve is 1, and the curve is symmetric about μ.</p>
          <p>Try μ ± 1σ, 2σ, and 3σ: about 68%, 95%, and 99.7% of the area — the empirical rule.</p>
          <p>Changing σ stretches the curve but leaves the probability for the same z-scores unchanged.</p>
        </Card>
      </div>
    </div>
  );
}
