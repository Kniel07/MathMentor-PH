import { CHART_COLORS, makeScales, PLOT_H, PLOT_W, PlotClip, PlotGrid, samplePath } from "@/components/math/plot-frame";
import { compileExpression } from "@/lib/math/expression";
import type { LessonVisual } from "@/types/curriculum";

const CURVE_COLORS = CHART_COLORS;

/** Renders a data-declared lesson visual as an accessible SVG (server-side, no JS shipped). */
export function LessonVisualView({ visual }: { visual: LessonVisual }) {
  return visual.kind === "plot" ? <FunctionPlot v={visual} /> : <RightTriangle v={visual} />;
}

function FunctionPlot({ v }: { v: Extract<LessonVisual, { kind: "plot" }> }) {
  const W = PLOT_W;
  const H = PLOT_H;
  const { sx, sy } = makeScales(v.x, v.y);
  const id = `clip-${Math.abs(hash(v.alt))}`;

  return (
    <figure>
      <svg viewBox={`-30 -10 ${W + 40} ${H + 30}`} role="img" aria-label={v.alt} className="h-auto w-full max-w-xl text-muted-foreground">
        <PlotGrid x={v.x} y={v.y} />
        <PlotClip id={id}>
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
        </PlotClip>
        {v.points?.map((p) => (
          <g key={`${p.x},${p.y}`}>
            {p.hollow ? (
              <circle cx={sx(p.x)} cy={sy(p.y)} r={5} fill="var(--card)" stroke={CURVE_COLORS[0]} strokeWidth={2.5} />
            ) : (
              <circle cx={sx(p.x)} cy={sy(p.y)} r={5} fill="var(--accent)" stroke="var(--card)" strokeWidth={2} />
            )}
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
