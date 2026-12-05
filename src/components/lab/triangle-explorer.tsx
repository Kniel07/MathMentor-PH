"use client";

import { type KeyboardEvent, type PointerEvent, useId, useRef, useState } from "react";
import { CHART_COLORS, makeScales, PLOT_H, PLOT_W, PlotClip, PlotGrid } from "@/components/math/plot-frame";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { formatValue } from "@/lib/math/graphing";
import {
  angles,
  area,
  bisectorFoot,
  centroid,
  circumcenter,
  circumradius,
  classify,
  dist,
  foot,
  incenter,
  inradius,
  isDegenerate,
  midpoint,
  orthocenter,
  type Pt,
  sides,
  type Triangle,
} from "@/lib/math/geometry";
import { LegendItem } from "./derivative-explorer";

/** Equal scales: 12 units across 480 px and 8 units across 320 px. */
const X_RANGE: [number, number] = [-6, 6];
const Y_RANGE: [number, number] = [-4, 4];
const NAMES = ["A", "B", "C"] as const;

const PRESETS: { name: string; t: Triangle }[] = [
  { name: "Right (3-4-5)", t: [{ x: -2, y: -1.5 }, { x: 2, y: -1.5 }, { x: -2, y: 1.5 }] },
  { name: "Equilateral", t: [{ x: -2, y: -1.5 }, { x: 2, y: -1.5 }, { x: 0, y: -1.5 + 2 * Math.sqrt(3) }] },
  { name: "Isosceles", t: [{ x: -2, y: -2 }, { x: 2, y: -2 }, { x: 0, y: 3 }] },
  { name: "Obtuse", t: [{ x: -3, y: -1 }, { x: 4, y: -1 }, { x: -1, y: 1.5 }] },
];

type Feature = "medians" | "circum" | "in" | "altitudes" | "euler";
const FEATURES: { id: Feature; label: string; color: string; dash?: string }[] = [
  { id: "medians", label: "Medians and centroid G", color: CHART_COLORS[0] },
  { id: "circum", label: "Perpendicular bisectors, circumcircle, circumcenter O", color: CHART_COLORS[1] },
  { id: "in", label: "Angle bisectors, incircle, incenter I", color: CHART_COLORS[2] },
  { id: "altitudes", label: "Altitudes and orthocenter H", color: "var(--foreground)", dash: "6 4" },
  { id: "euler", label: "Euler line through O, G, H", color: "var(--muted-foreground)", dash: "2 5" },
];

const clampX = (v: number) => Math.min(X_RANGE[1], Math.max(X_RANGE[0], v));
const clampY = (v: number) => Math.min(Y_RANGE[1], Math.max(Y_RANGE[0], v));
const deg = (v: number) => `${v.toFixed(1)}°`;

export function TriangleExplorer() {
  const [tri, setTri] = useState<Triangle>(PRESETS[3].t);
  const [on, setOn] = useState<Record<Feature, boolean>>({ medians: true, circum: false, in: false, altitudes: false, euler: false });
  const [snap, setSnap] = useState(true);
  const [drag, setDrag] = useState<number | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const id = useId();
  const clipId = `${id.replace(/:/g, "")}-clip`;
  const { sx, sy } = makeScales(X_RANGE, Y_RANGE);
  const unit = PLOT_W / (X_RANGE[1] - X_RANGE[0]);

  const degenerate = isDegenerate(tri);
  const [A, B, C] = tri;
  const [a, b, c] = sides(tri);
  const ang = angles(tri);
  const G = centroid(tri);
  const O = circumcenter(tri);
  const I = incenter(tri);
  const H = orthocenter(tri);
  const R = circumradius(tri);
  const r = inradius(tri);
  const kind = classify(tri, 1e-3);

  function setVertex(i: number, p: Pt) {
    const q = snap ? { x: Math.round(p.x * 2) / 2, y: Math.round(p.y * 2) / 2 } : { x: Math.round(p.x * 100) / 100, y: Math.round(p.y * 100) / 100 };
    const next = [...tri] as Triangle;
    next[i] = { x: clampX(q.x), y: clampY(q.y) };
    setTri(next);
  }

  function toData(e: PointerEvent): Pt | null {
    const svg = svgRef.current;
    const m = svg?.getScreenCTM();
    if (!svg || !m) return null;
    const pt = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
    return { x: X_RANGE[0] + pt.x / unit, y: Y_RANGE[1] - pt.y / unit };
  }

  function onKey(e: KeyboardEvent, i: number) {
    const step = (snap ? 0.5 : 0.1) * (e.shiftKey ? 4 : 1);
    const d: Record<string, [number, number]> = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, step], ArrowDown: [0, -step] };
    if (!d[e.key]) return;
    e.preventDefault();
    setVertex(i, { x: tri[i].x + d[e.key][0], y: tri[i].y + d[e.key][1] });
  }

  /** A long segment through P in direction (dx, dy); the plot clip trims it. */
  const fullLine = (P: Pt, dx: number, dy: number) => {
    const k = 100 / (Math.hypot(dx, dy) || 1);
    return { x1: sx(P.x - dx * k), y1: sy(P.y - dy * k), x2: sx(P.x + dx * k), y2: sy(P.y + dy * k) };
  };
  const seg = (P: Pt, Q: Pt) => ({ x1: sx(P.x), y1: sy(P.y), x2: sx(Q.x), y2: sy(Q.y) });
  const sideList: [Pt, Pt][] = [
    [B, C],
    [C, A],
    [A, B],
  ];

  const centerPoint = (P: Pt, label: string, color: string) => (
    <g>
      <circle cx={sx(P.x)} cy={sy(P.y)} r={4.5} fill={color} stroke="var(--card)" strokeWidth={2} />
      <text x={sx(P.x) + 7} y={sy(P.y) - 7} fontSize={13} fontWeight={600} fill="var(--foreground)" stroke="var(--card)" strokeWidth={3} paintOrder="stroke">
        {label}
      </text>
    </g>
  );

  // Vertex labels sit outside the triangle, away from the centroid.
  const labelPos = (P: Pt) => {
    const dx = P.x - G.x;
    const dy = P.y - G.y;
    const k = 0.45 / (Math.hypot(dx, dy) || 1);
    return { x: sx(P.x + dx * k), y: sy(P.y + dy * k) + 5 };
  };

  return (
    <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_22rem]">
      <Card className="p-3 sm:p-4">
        <svg
          ref={svgRef}
          viewBox={`-30 -10 ${PLOT_W + 40} ${PLOT_H + 30}`}
          role="group"
          aria-label={`Triangle with A(${formatValue(A.x)}, ${formatValue(A.y)}), B(${formatValue(B.x)}, ${formatValue(B.y)}), C(${formatValue(C.x)}, ${formatValue(C.y)}). Drag a vertex or focus it and use the arrow keys.`}
          className="h-auto w-full touch-none select-none text-muted-foreground"
          onPointerMove={(e) => {
            if (drag === null) return;
            const p = toData(e);
            if (p) setVertex(drag, p);
          }}
          onPointerUp={() => setDrag(null)}
          onPointerCancel={() => setDrag(null)}
        >
          <PlotGrid x={X_RANGE} y={Y_RANGE} />
          <PlotClip id={clipId}>
            <polygon
              points={tri.map((p) => `${sx(p.x)},${sy(p.y)}`).join(" ")}
              fill={CHART_COLORS[0]}
              fillOpacity={0.08}
              stroke="var(--foreground)"
              strokeWidth={2.5}
              strokeLinejoin="round"
            />
            {!degenerate && (
              <>
                {on.circum && (
                  <>
                    {sideList.map(([P, Q], i) => {
                      const M = midpoint(P, Q);
                      return <line key={i} {...fullLine(M, -(Q.y - P.y), Q.x - P.x)} stroke={CHART_COLORS[1]} strokeWidth={1.25} strokeOpacity={0.8} />;
                    })}
                    <circle cx={sx(O.x)} cy={sy(O.y)} r={R * unit} fill="none" stroke={CHART_COLORS[1]} strokeWidth={2} />
                  </>
                )}
                {on.in && (
                  <>
                    {([0, 1, 2] as const).map((i) => (
                      <line key={i} {...seg(tri[i], bisectorFoot(tri, i))} stroke={CHART_COLORS[2]} strokeWidth={1.25} />
                    ))}
                    <circle cx={sx(I.x)} cy={sy(I.y)} r={r * unit} fill="none" stroke={CHART_COLORS[2]} strokeWidth={2} />
                  </>
                )}
                {on.altitudes &&
                  tri.map((P, i) => {
                    const Q = tri[(i + 1) % 3];
                    const S = tri[(i + 2) % 3];
                    const F = foot(P, Q, S);
                    return (
                      <g key={i}>
                        <line {...fullLine(P, F.x - P.x, F.y - P.y)} stroke="var(--foreground)" strokeOpacity={0.35} strokeDasharray="6 4" />
                        <line {...seg(P, F)} stroke="var(--foreground)" strokeWidth={1.25} strokeDasharray="6 4" />
                      </g>
                    );
                  })}
                {on.medians && sideList.map(([P, Q], i) => <line key={i} {...seg(tri[i], midpoint(P, Q))} stroke={CHART_COLORS[0]} strokeWidth={1.5} />)}
                {on.euler && dist(O, H) > 1e-9 && (
                  <line {...fullLine(O, H.x - O.x, H.y - O.y)} stroke="var(--muted-foreground)" strokeWidth={2.5} strokeDasharray="2 5" strokeLinecap="round" />
                )}
                {on.circum && centerPoint(O, "O", CHART_COLORS[1])}
                {on.in && centerPoint(I, "I", CHART_COLORS[2])}
                {on.altitudes && centerPoint(H, "H", "var(--foreground)")}
                {(on.medians || on.euler) && centerPoint(G, "G", CHART_COLORS[0])}
                {on.euler && !on.circum && centerPoint(O, "O", CHART_COLORS[1])}
                {on.euler && !on.altitudes && centerPoint(H, "H", "var(--foreground)")}
              </>
            )}
            {tri.map((P, i) => {
              const L = labelPos(P);
              return (
                <text key={`l${i}`} x={L.x} y={L.y} fontSize={15} fontWeight={700} textAnchor="middle" fill="var(--foreground)" pointerEvents="none">
                  {NAMES[i]}
                </text>
              );
            })}
          </PlotClip>
          {tri.map((P, i) => (
            <g key={`h${i}`}>
              {/* Large invisible hit target, then the visible handle. */}
              <circle
                cx={sx(P.x)}
                cy={sy(P.y)}
                r={20}
                fill="transparent"
                className="cursor-grab focus:outline-none [&:focus-visible+circle]:stroke-[var(--ring)]"
                tabIndex={0}
                role="button"
                aria-roledescription="draggable point"
                aria-label={`Vertex ${NAMES[i]} at (${formatValue(P.x)}, ${formatValue(P.y)})`}
                onPointerDown={(e) => {
                  (e.target as Element).setPointerCapture?.(e.pointerId);
                  setDrag(i);
                }}
                onKeyDown={(e) => onKey(e, i)}
              />
              <circle
                cx={sx(P.x)}
                cy={sy(P.y)}
                r={drag === i ? 9 : 7}
                fill="var(--primary)"
                stroke="var(--card)"
                strokeWidth={2.5}
                pointerEvents="none"
              />
            </g>
          ))}
        </svg>
        <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm">
          {FEATURES.filter((f) => on[f.id]).map((f) => (
            <LegendItem key={f.id} color={f.color} dashed={Boolean(f.dash)} label={f.label} />
          ))}
        </ul>

        {degenerate ? (
          <p role="status" className="mt-4 rounded-lg bg-warning-soft p-3 text-sm">
            The three points are on one line, so they do not form a triangle. Move a vertex.
          </p>
        ) : (
          <dl className="mt-4 grid grid-cols-2 gap-2 rounded-lg bg-muted p-3 font-mono text-sm sm:grid-cols-3" aria-live="polite">
            <Stat label="Sides a = BC, b = CA, c = AB" value={`${a.toFixed(2)}, ${b.toFixed(2)}, ${c.toFixed(2)}`} wide />
            <Stat label="Angles A, B, C" value={`${deg(ang[0])}, ${deg(ang[1])}, ${deg(ang[2])}`} wide />
            <Stat label="Angle sum" value={deg(ang[0] + ang[1] + ang[2])} />
            <Stat label="Area" value={area(tri).toFixed(2)} />
            <Stat label="Perimeter" value={(a + b + c).toFixed(2)} />
            <Stat label="Type" value={`${kind.bySides}, ${kind.byAngles}`} />
            {on.circum && <Stat label="Circumradius R" value={R.toFixed(2)} />}
            {on.in && <Stat label="Inradius r" value={r.toFixed(2)} />}
            {on.euler && dist(O, H) > 1e-9 && <Stat label="OG : GH" value={`1 : ${(dist(G, H) / dist(O, G)).toFixed(2)}`} />}
          </dl>
        )}
      </Card>

      <div className="space-y-4">
        <Card className="space-y-4 p-4">
          <fieldset>
            <legend className="mb-2 text-sm font-medium">Show</legend>
            <div className="space-y-2 text-sm">
              {FEATURES.map((f) => (
                <label key={f.id} className="flex items-start gap-2">
                  <input
                    type="checkbox"
                    className="mt-0.5 size-4 shrink-0 accent-[var(--primary)]"
                    checked={on[f.id]}
                    onChange={(e) => setOn((s) => ({ ...s, [f.id]: e.target.checked }))}
                  />
                  {f.label}
                </label>
              ))}
            </div>
          </fieldset>
          <div>
            <p className="mb-1 text-sm font-medium">Start from</p>
            <div className="flex flex-wrap gap-2">
              {PRESETS.map((p) => (
                <Button key={p.name} variant="outline" size="sm" onClick={() => setTri(p.t)}>
                  {p.name}
                </Button>
              ))}
            </div>
          </div>
          <fieldset>
            <legend className="mb-1 text-sm font-medium">Vertices</legend>
            <div className="space-y-2">
              {tri.map((P, i) => (
                <div key={i} className="flex items-center gap-2">
                  <span className="w-4 font-semibold">{NAMES[i]}</span>
                  <CoordInput label={`${NAMES[i]} x`} value={P.x} min={X_RANGE[0]} max={X_RANGE[1]} onValid={(x) => setTri((t) => replace(t, i, { ...t[i], x }))} />
                  <CoordInput label={`${NAMES[i]} y`} value={P.y} min={Y_RANGE[0]} max={Y_RANGE[1]} onValid={(y) => setTri((t) => replace(t, i, { ...t[i], y }))} />
                </div>
              ))}
            </div>
          </fieldset>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" className="size-4 accent-[var(--primary)]" checked={snap} onChange={(e) => setSnap(e.target.checked)} />
            Snap dragged points to the 0.5 grid
          </label>
        </Card>
        <Card className="space-y-2 p-4 text-sm text-muted-foreground">
          <h2 className="font-semibold text-foreground">What to notice</h2>
          <p>However you drag the vertices, the angles add up to 180°.</p>
          <p>In a right triangle, O is the midpoint of the hypotenuse and H is the right-angle vertex. In an obtuse triangle, O and H move outside.</p>
          <p>G, O, and H always lie on one line (the Euler line), with G one-third of the way from O to H. In an equilateral triangle all four centers coincide.</p>
        </Card>
      </div>
    </div>
  );
}

function replace(t: Triangle, i: number, p: Pt): Triangle {
  const next = [...t] as Triangle;
  next[i] = p;
  return next;
}

function Stat({ label, value, wide }: { label: string; value: string; wide?: boolean }) {
  return (
    <div className={wide ? "col-span-2 sm:col-span-3" : undefined}>
      <dt className="font-sans text-xs text-muted-foreground">{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}

function CoordInput({ label, value, min, max, onValid }: { label: string; value: number; min: number; max: number; onValid: (v: number) => void }) {
  const [draft, setDraft] = useState(formatValue(value));
  const [synced, setSynced] = useState(value);
  const [bad, setBad] = useState(false);
  if (value !== synced) {
    setSynced(value);
    setDraft(formatValue(value));
    setBad(false);
  }
  return (
    <Input
      aria-label={label}
      inputMode="decimal"
      className="h-9 font-mono"
      value={draft}
      aria-invalid={bad || undefined}
      title={bad ? `Enter a number from ${min} to ${max}` : undefined}
      onChange={(e) => {
        setDraft(e.target.value);
        const v = Number(e.target.value);
        const ok = e.target.value.trim() !== "" && Number.isFinite(v) && v >= min && v <= max;
        setBad(!ok);
        if (ok) {
          setSynced(v);
          onValid(v);
        }
      }}
    />
  );
}
