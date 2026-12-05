import type { ReactNode } from "react";

/**
 * Shared Cartesian plot geometry for lesson graphs and the Mathematics Lab:
 * tick selection, curve sampling, and the grid/axes frame. Pure and
 * hook-free, so it renders on the server (lessons) and the client (Lab).
 */

/** Series colours in fixed categorical order (see --chart-* in globals.css). */
export const CHART_COLORS = ["var(--chart-1)", "var(--chart-2)", "var(--chart-3)"] as const;

export const PLOT_W = 480;
export const PLOT_H = 320;

export type Range = [number, number];

/** Picks a tick step giving roughly 5–10 ticks across a range. */
export function tickStep(range: number): number {
  const raw = range / 8;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const norm = raw / mag;
  return (norm < 1.5 ? 1 : norm < 3.5 ? 2 : norm < 7.5 ? 5 : 10) * mag;
}

export function ticks(min: number, max: number): number[] {
  const step = tickStep(max - min);
  const out: number[] = [];
  for (let t = Math.ceil(min / step) * step; t <= max + 1e-9; t += step) out.push(Number(t.toFixed(10)));
  return out;
}

export interface Scales {
  sx: (x: number) => number;
  sy: (y: number) => number;
  /** Inverse of sx: SVG x coordinate → data x. */
  ix: (px: number) => number;
}

export function makeScales([x0, x1]: Range, [y0, y1]: Range, W = PLOT_W, H = PLOT_H): Scales {
  return {
    sx: (x) => ((x - x0) / (x1 - x0)) * W,
    sy: (y) => H - ((y - y0) / (y1 - y0)) * H,
    ix: (px) => x0 + (px / W) * (x1 - x0),
  };
}

/**
 * Samples a curve into SVG path segments, breaking the path where the
 * function is undefined or jumps off-screen (e.g. asymptotes).
 */
export function samplePath(
  f: (x: number) => number,
  [x0, x1]: Range,
  [y0, y1]: Range,
  sx: (x: number) => number,
  sy: (y: number) => number,
  samples = 400,
): string {
  let d = "";
  let pen = false;
  const span = y1 - y0;
  for (let i = 0; i <= samples; i++) {
    const x = x0 + ((x1 - x0) * i) / samples;
    const y = f(x);
    if (!Number.isFinite(y) || y < y0 - span || y > y1 + span) {
      pen = false;
      continue;
    }
    d += `${pen ? "L" : "M"}${sx(x).toFixed(1)},${sy(y).toFixed(1)}`;
    pen = true;
  }
  return d;
}

/** Formats a tick label without floating-point noise (0.30000000000000004 → 0.3). */
export function formatTick(t: number): string {
  return String(Number(t.toPrecision(10)));
}

/** Grid, axes, and tick labels. Render inside an <svg> using the same scales. */
export function PlotGrid({
  x,
  y,
  W = PLOT_W,
  H = PLOT_H,
  yAxisAtLeft = false,
}: {
  x: Range;
  y: Range;
  W?: number;
  H?: number;
  /** Draw the y-axis at the left edge instead of at x = 0 (e.g. for distributions centered away from 0). */
  yAxisAtLeft?: boolean;
}) {
  const { sx, sy } = makeScales(x, y, W, H);
  const axisY = Math.min(Math.max(sy(0), 0), H);
  const axisX = yAxisAtLeft ? 0 : Math.min(Math.max(sx(0), 0), W);
  const xt = ticks(x[0], x[1]);
  const yt = ticks(y[0], y[1]);
  return (
    <g aria-hidden>
      {xt.map((t) => (
        <line key={`gx${t}`} x1={sx(t)} x2={sx(t)} y1={0} y2={H} stroke="currentColor" strokeOpacity={0.12} />
      ))}
      {yt.map((t) => (
        <line key={`gy${t}`} y1={sy(t)} y2={sy(t)} x1={0} x2={W} stroke="currentColor" strokeOpacity={0.12} />
      ))}
      <line x1={0} x2={W} y1={axisY} y2={axisY} stroke="currentColor" strokeWidth={1.5} />
      <line y1={0} y2={H} x1={axisX} x2={axisX} stroke="currentColor" strokeWidth={1.5} />
      {xt
        .filter((t) => t !== 0 || yAxisAtLeft)
        .map((t) => (
          <text key={`tx${t}`} x={sx(t)} y={axisY + 15} fontSize={11} textAnchor="middle" fill="currentColor">
            {formatTick(t)}
          </text>
        ))}
      {yt
        .filter((t) => t !== 0)
        .map((t) => (
          <text key={`ty${t}`} x={axisX - 6} y={sy(t) + 4} fontSize={11} textAnchor="end" fill="currentColor">
            {formatTick(t)}
          </text>
        ))}
    </g>
  );
}

/** Clipped region for curves so they never draw over the margins. */
export function PlotClip({ id, children, W = PLOT_W, H = PLOT_H }: { id: string; children: ReactNode; W?: number; H?: number }) {
  return (
    <>
      <defs>
        <clipPath id={id}>
          <rect x={0} y={0} width={W} height={H} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${id})`}>{children}</g>
    </>
  );
}
