import { CalendarClock, CheckCircle2 } from "lucide-react";
import type { ReactNode } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

/**
 * Honest placeholder for a section that is designed but not yet built.
 * It describes exactly what will ship and in which phase — it never
 * renders controls that do nothing.
 */
export function PlannedFeature({
  title,
  description,
  phase,
  requiresBackend,
  capabilities,
  safeguards,
  children,
}: {
  title: string;
  description: string;
  phase: string;
  requiresBackend: boolean;
  capabilities: { name: string; detail: string }[];
  safeguards?: string[];
  children?: ReactNode;
}) {
  return (
    <div>
      <PageHeader
        title={title}
        description={description}
        eyebrow={
          <span className="flex flex-wrap gap-2">
            <Badge variant="outline">
              <CalendarClock aria-hidden /> Planned · {phase}
            </Badge>
            {requiresBackend && <Badge variant="outline">Requires backend (Supabase + server API)</Badge>}
          </span>
        }
      />
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>What this section will do</CardTitle>
            <CardDescription>Specified in docs/ARCHITECTURE.md. Not yet functional in this build.</CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="grid gap-3 sm:grid-cols-2">
              {capabilities.map((c) => (
                <li key={c.name} className="rounded-lg border p-3">
                  <p className="font-medium">{c.name}</p>
                  <p className="text-sm text-muted-foreground">{c.detail}</p>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
        {safeguards && (
          <Card>
            <CardHeader>
              <CardTitle>Quality safeguards</CardTitle>
              <CardDescription>Design commitments for this feature.</CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm">
                {safeguards.map((s) => (
                  <li key={s} className="flex gap-2">
                    <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-success" aria-hidden />
                    <span>{s}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        )}
      </div>
      {children}
    </div>
  );
}
