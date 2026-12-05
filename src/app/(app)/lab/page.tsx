import { CalendarClock } from "lucide-react";
import type { Metadata } from "next";
import { Suspense } from "react";
import { LabTools } from "@/components/lab/lab-tools";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata: Metadata = { title: "Mathematics Lab" };

const COMING_NEXT = [
  { name: "Geometric constructions", detail: "Draggable points, lines, circles, and triangle centers." },
  { name: "Probability distributions", detail: "Binomial and normal distributions with adjustable parameters." },
];

export default function LabPage() {
  return (
    <div>
      <PageHeader
        title="Mathematics Lab"
        description="Change a value and immediately see the effect: graph functions with sliders, watch secant lines become tangents, and see Riemann sums converge to an integral. Everything runs on your device, so it also works offline."
      />

      {/* The tools read the URL (?tool=…), so they render on the client inside a Suspense boundary. */}
      <Suspense fallback={<p className="rounded-xl border p-6 text-sm text-muted-foreground">Loading the Lab…</p>}>
        <LabTools />
      </Suspense>

      <section className="mt-10">
        <h2 className="mb-1 flex items-center gap-2 text-lg font-semibold">
          Coming next in the Lab
          <Badge variant="outline">
            <CalendarClock aria-hidden /> Planned
          </Badge>
        </h2>
        <p className="mb-4 text-sm text-muted-foreground">These tools are designed but not built yet.</p>
        <div className="grid gap-4 sm:grid-cols-2">
          {COMING_NEXT.map((c) => (
            <Card key={c.name}>
              <CardHeader>
                <CardTitle className="text-sm">{c.name}</CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-muted-foreground">{c.detail}</CardContent>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
