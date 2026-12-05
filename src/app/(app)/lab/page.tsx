import type { Metadata } from "next";
import { Suspense } from "react";
import { LabTools } from "@/components/lab/lab-tools";
import { PageHeader } from "@/components/layout/page-header";

export const metadata: Metadata = { title: "Mathematics Lab" };

export default function LabPage() {
  return (
    <div>
      <PageHeader
        title="Mathematics Lab"
        description="Change a value and immediately see the effect: graph functions with sliders, watch secant lines become tangents, see Riemann sums converge to an integral, explore binomial and normal probabilities, and drag a triangle to see its centers. Everything runs on your device, so it also works offline."
      />

      {/* The tools read the URL (?tool=…), so they render on the client inside a Suspense boundary. */}
      <Suspense fallback={<p className="rounded-xl border p-6 text-sm text-muted-foreground">Loading the Lab…</p>}>
        <LabTools />
      </Suspense>
    </div>
  );
}
