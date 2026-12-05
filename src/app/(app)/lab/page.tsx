import type { Metadata } from "next";
import { PlannedFeature } from "@/components/shared/planned-feature";

export const metadata: Metadata = { title: "Mathematics Lab" };

export default function LabPage() {
  return (
    <PlannedFeature
      title="Interactive Mathematics Lab"
      description="Change a value and immediately see the effect — graphs, constructions, and distributions you can manipulate."
      phase="Phase 5"
      requiresBackend={false}
      capabilities={[
        { name: "Function plotter", detail: "Linear, quadratic, polynomial, and trigonometric functions with sliders for each parameter." },
        { name: "Limits & derivatives", detail: "Secant lines approaching a tangent; derivative graphs drawn alongside the function." },
        { name: "Integrals", detail: "Riemann sums converging to the area under a curve." },
        { name: "Geometric constructions", detail: "Draggable points, lines, circles, and triangle centers (JSXGraph)." },
        { name: "Coordinate geometry", detail: "Distance, midpoint, slopes, and conic sections on the Cartesian plane." },
        { name: "Probability distributions", detail: "Binomial and normal distributions with adjustable parameters." },
      ]}
      safeguards={[
        "JSXGraph (open source, no API key) is the default engine; Desmos only if licensing allows.",
        "Every plotted object is computed from its equation — no hand-drawn approximations.",
        "Keyboard-operable controls and text descriptions of each graph.",
      ]}
    />
  );
}
