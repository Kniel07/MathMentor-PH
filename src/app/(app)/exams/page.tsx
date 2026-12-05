import type { Metadata } from "next";
import { PlannedFeature } from "@/components/shared/planned-feature";

export const metadata: Metadata = { title: "Examinations" };

export default function ExamsPage() {
  return (
    <PlannedFeature
      title="Examination Center"
      description="Timed, randomized examinations with detailed explanations and performance analytics."
      phase="Phase 3"
      requiresBackend
      capabilities={[
        { name: "Question types", detail: "Multiple choice, true or false, identification, fill in the blanks, computation, word problems, and essay-type reasoning." },
        { name: "Timed & randomized", detail: "Time limits, randomized question order, and difficulty selection." },
        { name: "Instant grading", detail: "Automatic grading where answers are objective; rubrics for essay items." },
        { name: "History & analytics", detail: "Every attempt saved, with scores feeding topic mastery." },
      ]}
      safeguards={[
        "Answer keys are graded on the server and never sent to the browser.",
        "Every question has a verified answer, explanation, difficulty, and topic classification.",
        "AI-generated questions are labelled and validated before use.",
      ]}
    >
      <p className="mt-6 text-sm text-muted-foreground">
        Until then, each lesson includes practice exercises and a short quiz whose results already count toward your
        mastery.
      </p>
    </PlannedFeature>
  );
}
