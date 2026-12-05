/**
 * Static SVG of y = 2x² − 7x + 3 with its roots marked. Generated from the
 * function itself (not hand-drawn), so the picture matches the algebra.
 * Interactive graphing arrives with the Mathematics Lab (Phase 5).
 */
export function ParabolaRootsVisual() {
  const f = (x: number) => 2 * x * x - 7 * x + 3;
  const [xMin, xMax, yMin, yMax] = [-1, 4.5, -4, 8];
  const W = 440;
  const H = 300;
  const sx = (x: number) => ((x - xMin) / (xMax - xMin)) * W;
  const sy = (y: number) => H - ((y - yMin) / (yMax - yMin)) * H;

  const pts: string[] = [];
  for (let x = xMin; x <= xMax + 1e-9; x += 0.05) {
    const y = f(x);
    if (y <= yMax + 2) pts.push(`${sx(x).toFixed(1)},${sy(y).toFixed(1)}`);
  }
  const ticksX = [-1, 0, 1, 2, 3, 4];
  const ticksY = [-4, -2, 2, 4, 6, 8];

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      role="img"
      aria-label="Graph of y equals 2 x squared minus 7 x plus 3, crossing the x-axis at x equals one half and x equals 3, with vertex at x equals 1.75"
      className="h-auto w-full max-w-lg text-muted-foreground"
    >
      {ticksX.map((t) => (
        <line key={`gx${t}`} x1={sx(t)} x2={sx(t)} y1={0} y2={H} stroke="currentColor" strokeOpacity={0.15} />
      ))}
      {ticksY.map((t) => (
        <line key={`gy${t}`} y1={sy(t)} y2={sy(t)} x1={0} x2={W} stroke="currentColor" strokeOpacity={0.15} />
      ))}
      <line x1={0} x2={W} y1={sy(0)} y2={sy(0)} stroke="currentColor" strokeWidth={1.5} />
      <line y1={0} y2={H} x1={sx(0)} x2={sx(0)} stroke="currentColor" strokeWidth={1.5} />
      {ticksX.filter((t) => t !== 0).map((t) => (
        <text key={`tx${t}`} x={sx(t)} y={sy(0) + 16} fontSize={11} textAnchor="middle" fill="currentColor">
          {t}
        </text>
      ))}
      {ticksY.map((t) => (
        <text key={`ty${t}`} x={sx(0) - 6} y={sy(t) + 4} fontSize={11} textAnchor="end" fill="currentColor">
          {t}
        </text>
      ))}
      <polyline points={pts.join(" ")} fill="none" stroke="var(--primary)" strokeWidth={2.5} />
      {[0.5, 3].map((r) => (
        <g key={r}>
          <circle cx={sx(r)} cy={sy(0)} r={5} fill="var(--accent)" />
          <text x={sx(r)} y={sy(0) - 10} fontSize={12} fontWeight={600} textAnchor="middle" fill="var(--accent)">
            {r === 0.5 ? "x = ½" : "x = 3"}
          </text>
        </g>
      ))}
      <circle cx={sx(1.75)} cy={sy(f(1.75))} r={4} fill="var(--secondary)" />
      <text x={sx(1.75) + 8} y={sy(f(1.75)) + 4} fontSize={11} fill="var(--secondary)">
        vertex (1.75, −3.125)
      </text>
    </svg>
  );
}
