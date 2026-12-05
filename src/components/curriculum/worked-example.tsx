import { CheckCircle2 } from "lucide-react";
import { MathText } from "@/components/math/math-text";
import { Tex } from "@/components/math/tex";
import type { SolutionStep } from "@/types/curriculum";

/** Step list showing the operation, the resulting math, and the rule that justifies it. */
export function SolutionSteps({ steps }: { steps: SolutionStep[] }) {
  return (
    <ol className="space-y-3">
      {steps.map((s, i) => (
        <li key={i} className="grid grid-cols-[auto_1fr] gap-x-3">
          <span className="mt-0.5 grid size-6 place-items-center rounded-full bg-primary-soft text-xs font-semibold text-primary">
            {i + 1}
          </span>
          <div className="min-w-0">
            <MathText inline text={s.action} className="font-medium" />
            <Tex display math={s.latex} />
            {s.justification && (
              <p className="text-sm text-muted-foreground">
                <span className="font-medium text-foreground/80">Why: </span>
                <MathText inline text={s.justification} />
              </p>
            )}
          </div>
        </li>
      ))}
    </ol>
  );
}

export function VerificationNote({ text }: { text: string }) {
  return (
    <div className="flex gap-2 rounded-lg bg-success-soft p-3 text-sm">
      <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-success" aria-hidden />
      <div>
        <span className="font-medium">Verification: </span>
        <MathText inline text={text} />
      </div>
    </div>
  );
}
