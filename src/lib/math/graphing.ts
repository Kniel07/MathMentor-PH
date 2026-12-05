import type { Range } from "@/components/math/plot-frame";

/** Parameters the Mathematics Lab offers as sliders, with their starting values. */
export const LAB_PARAMETERS = ["a", "b", "c", "d", "h", "k", "m"] as const;
export type LabParameter = (typeof LAB_PARAMETERS)[number];

export const DEFAULT_PARAMETER_VALUES: Record<LabParameter, number> = {
  a: 1,
  b: 1,
  c: 0,
  d: 0,
  h: 0,
  k: 0,
  m: 1,
};

export const PARAMETER_MIN = -10;
export const PARAMETER_MAX = 10;
export const PARAMETER_STEP = 0.1;

export interface ViewWindow {
  x: Range;
  y: Range;
}

export const VIEW_PRESETS: { id: string; label: string; view: ViewWindow }[] = [
  { id: "standard", label: "Standard (−10 to 10)", view: { x: [-10, 10], y: [-10, 10] } },
  { id: "small", label: "Close-up (−5 to 5)", view: { x: [-5, 5], y: [-5, 5] } },
  { id: "trig", label: "Trigonometric (−2π to 2π)", view: { x: [-2 * Math.PI, 2 * Math.PI], y: [-4, 4] } },
  { id: "quadrant", label: "First quadrant (0 to 20)", view: { x: [0, 20], y: [0, 20] } },
];

/** Smallest and largest window spans allowed, to keep ticks and sampling meaningful. */
export const MIN_SPAN = 0.01;
export const MAX_SPAN = 1e6;

/**
 * Scales a range about its centre. factor < 1 zooms in, > 1 zooms out.
 * The span is clamped to [MIN_SPAN, MAX_SPAN].
 */
export function zoomRange([lo, hi]: Range, factor: number): Range {
  const mid = (lo + hi) / 2;
  const span = Math.min(MAX_SPAN, Math.max(MIN_SPAN, (hi - lo) * factor));
  return [mid - span / 2, mid + span / 2];
}

export function zoomView(view: ViewWindow, factor: number): ViewWindow {
  return { x: zoomRange(view.x, factor), y: zoomRange(view.y, factor) };
}

/** Validates a user-entered window; returns an error message or null. */
export function validateRange([lo, hi]: Range): string | null {
  if (!Number.isFinite(lo) || !Number.isFinite(hi)) return "Enter numbers for both ends.";
  if (lo >= hi) return "The minimum must be less than the maximum.";
  if (hi - lo < MIN_SPAN) return `The window must be at least ${MIN_SPAN} wide.`;
  if (hi - lo > MAX_SPAN) return "The window is too wide.";
  return null;
}

/**
 * Formats a computed value for display: up to 4 decimals, no trailing
 * zeros, "undefined" for non-finite results (division by zero, √ of a
 * negative, log of a non-positive number).
 */
export function formatValue(v: number): string {
  if (!Number.isFinite(v)) return "undefined";
  if (v !== 0 && (Math.abs(v) >= 1e7 || Math.abs(v) < 1e-4)) return v.toExponential(3);
  const rounded = Number(v.toFixed(4));
  return Object.is(rounded, -0) ? "0" : String(rounded);
}

/**
 * x values for the table view: evenly spaced "nice" steps across the
 * window, at most `maxRows` rows.
 */
export function tableXs([lo, hi]: Range, maxRows = 21): number[] {
  const candidates = [0.1, 0.25, 0.5, 1, 2, 5, 10, 20, 50, 100, 250, 500, 1000, 1e4, 1e5];
  const step = candidates.find((s) => (hi - lo) / s + 1 <= maxRows) ?? (hi - lo) / (maxRows - 1);
  const out: number[] = [];
  // Multiply an integer index instead of accumulating steps, so values do not drift (and 0 is never -0).
  for (let i = Math.ceil(lo / step - 1e-9); i * step <= hi + 1e-9 && out.length < maxRows; i++) {
    out.push(Number((i * step).toFixed(6)) + 0);
  }
  return out;
}

/** Snaps a traced x value to a readable precision for the current window. */
export function snapTrace(x: number, [lo, hi]: Range): number {
  const step = 10 ** Math.floor(Math.log10((hi - lo) / 200));
  return Number((Math.round(x / step) * step).toFixed(10));
}
