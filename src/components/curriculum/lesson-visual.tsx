import { compileExpression } from "@/lib/math/expression";
import type { LessonVisual } from "@/types/curriculum";

const CURVE_COLORS = ["var(--primary)", "var(--accent)", "var(--secondary)"];

/** Renders a data-declared lesson visual as an accessible SVG (server-side, no JS shipped). */
export function LessonVisualView({ visual }: { visual: LessonVisual }) {
  return visual.kind === "plot" ? <FunctionPlot v={visual} /> : <RightTriangle v={visual} />;
}

/** Picks a tick step giving roughly 5–10 ticks across a range. */
export function tickStep(range: number): number {
  const raw = range / 8;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const norm = raw / mag;
  return (norm < 1.5 ? 1 : norm < 3.5 ? 2 : norm < 7.5 ? 5 : 10) * mag;
}

function ticks(min: number, max: number): number[] {
  const step = tickStep(max - min);
  const out: number[] = [];
  for (let t = Math.ceil(min / step) * step; t <= max + 1e-9; t += step) out.push(Number(t.toFixed(10)));
  return out;
}

/**
 * Samples a curve into SVG path segments, breaking the path where the
 * function is undefined or jumps off-screen (e.g. asymptotes).
 */
export function samplePath(
  f: (x: number) => number,
  [x0, x1]: [number, number],
  [y0, y1]: [number, number],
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

function FunctionPlot({ v }: { v: Extract<LessonVisual, { kind: "plot" }> }) {
  const W = 480;
  const H = 320;
  const [x0, x1] = v.x;
  const [y0, y1] = v.y;
  const sx = (x: number) => ((x - x0) / (x1 - x0)) * W;
  const sy = (y: number) => H - ((y - y0) / (y1 - y0)) * H;
  const axisY = Math.min(Math.max(sy(0), 0), H);
  const axisX = Math.min(Math.max(sx(0), 0), W);
  const id = `clip-${Math.abs(hash(v.alt))}`;

  return (
    <figure>
      <svg viewBox={`-30 -10 ${W + 40} ${H + 30}`} role="img" aria-label={v.alt} className="h-auto w-full max-w-xl text-muted-foreground">
        <defs>
          <clipPath id={id}>
            <rect x={0} y={0} width={W} height={H} />
          </clipPath>
        </defs>
        {ticks(x0, x1).map((t) => (
          <line key={`gx${t}`} x1={sx(t)} x2={sx(t)} y1={0} y2={H} stroke="currentColor" strokeOpacity={0.12} />
        ))}
        {ticks(y0, y1).map((t) => (
          <line key={`gy${t}`} y1={sy(t)} y2={sy(t)} x1={0} x2={W} stroke="currentColor" strokeOpacity={0.12} />
        ))}
        <line x1={0} x2={W} y1={axisY} y2={axisY} stroke="currentColor" strokeWidth={1.5} />
        <line y1={0} y2={H} x1={axisX} x2={axisX} stroke="currentColor" strokeWidth={1.5} />
        {ticks(x0, x1)
          .filter((t) => t !== 0)
          .map((t) => (
            <text key={`tx${t}`} x={sx(t)} y={axisY + 15} fontSize={11} textAnchor="middle" fill="currentColor">
              {t}
            </text>
          ))}
        {ticks(y0, y1)
          .filter((t) => t !== 0)
          .map((t) => (
            <text key={`ty${t}`} x={axisX - 6} y={sy(t) + 4} fontSize={11} textAnchor="end" fill="currentColor">
              {t}
            </text>
          ))}
        <g clipPath={`url(#${id})`}>
          {v.curves.map((c, i) => (
            <path
              key={c.expr}
              d={samplePath(compileExpression(c.expr), v.x, v.y, sx, sy)}
              fill="none"
              stroke={CURVE_COLORS[i % CURVE_COLORS.length]}
              strokeWidth={2.5}
              strokeDasharray={c.dashed ? "6 5" : undefined}
            />
          ))}
        </g>
        {v.points?.map((p) => (
          <g key={`${p.x},${p.y}`}>
            <circle cx={sx(p.x)} cy={sy(p.y)} r={5} fill="var(--accent)" stroke="var(--card)" strokeWidth={2} />
            {p.label && (
              <text
                x={sx(p.x) + (sx(p.x) > W * 0.7 ? -8 : 8)}
                y={p.labelPlacement === "below" ? sy(p.y) + 20 : sy(p.y) - 9}
                fontSize={12}
                fontWeight={600}
                stroke="var(--card)"
                strokeWidth={4}
                strokeLinejoin="round"
                paintOrder="stroke"
                textAnchor={sx(p.x) > W * 0.7 ? "end" : "start"}
                fill="var(--foreground)"
              >
                {p.label}
              </text>
            )}
          </g>
        ))}
      </svg>
      {v.curves.some((c) => c.label) && (
        <ul className="mt-2 flex flex-wrap gap-4 text-sm">
          {v.curves.map((c, i) =>
            c.label ? (
              <li key={c.expr} className="flex items-center gap-2">
                <span
                  aria-hidden
                  className="inline-block h-0.5 w-5"
                  style={{
                    background: c.dashed ? "transparent" : CURVE_COLORS[i % CURVE_COLORS.length],
                    borderTop: c.dashed ? `2px dashed ${CURVE_COLORS[i % CURVE_COLORS.length]}` : undefined,
                  }}
                />
                {c.label}
              </li>
            ) : null,
          )}
        </ul>
      )}
    </figure>
  );
}

function RightTriangle({ v }: { v: Extract<LessonVisual, { kind: "right-triangle" }> }) {
  // Vertices: A (angle θ) at bottom-left, C (right angle) at bottom-right, B at top-right.
  const A = { x: 40, y: 200 };
  const C = { x: 340, y: 200 };
  const B = { x: 340, y: 40 };
  return (
    <svg viewBox="0 0 420 240" role="img" aria-label={v.alt} className="h-auto w-full max-w-md">
      <polygon points={`${A.x},${A.y} ${C.x},${C.y} ${B.x},${B.y}`} fill="var(--primary-soft)" stroke="var(--primary)" strokeWidth={2.5} />
      <polyline points={`${C.x - 18},${C.y} ${C.x - 18},${C.y - 18} ${C.x},${C.y - 18}`} fill="none" stroke="var(--primary)" strokeWidth={1.5} />
      <path d={`M ${A.x + 46} ${A.y} A 46 46 0 0 0 ${A.x + 46 * Math.cos(0.49)} ${A.y - 46 * Math.sin(0.49)}`} fill="none" stroke="var(--accent)" strokeWidth={2} />
      <text x={A.x + 54} y={A.y - 10} fontSize={16} fontWeight={600} fill="var(--accent)">
        {v.angle}
      </text>
      <text x={(A.x + C.x) / 2} y={A.y + 26} fontSize={14} textAnchor="middle" fill="var(--foreground)">
        {v.adjacent}
      </text>
      <text x={C.x + 10} y={(C.y + B.y) / 2} fontSize={14} fill="var(--foreground)">
        {v.opposite}
      </text>
      <text x={(A.x + B.x) / 2 - 14} y={(A.y + B.y) / 2 - 12} fontSize={14} textAnchor="end" fill="var(--foreground)">
        {v.hypotenuse}
      </text>
    </svg>
  );
}

function hash(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return h;
}
