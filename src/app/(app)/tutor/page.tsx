import type { Metadata } from "next";
import { PlannedFeature } from "@/components/shared/planned-feature";

export const metadata: Metadata = { title: "AI Tutor" };

export default function TutorPage() {
  return (
    <PlannedFeature
      title="AI Mathematics Tutor"
      description="A tutor that teaches rather than tells: it asks guiding questions, spots misconceptions, and adapts to your level, in English or Filipino."
      phase="Phase 6"
      requiresBackend
      capabilities={[
        { name: "Explain a concept", detail: "Plain-language explanations with examples matched to your level." },
        { name: "Solve with me", detail: "Works through a problem one step at a time, asking you for the next move." },
        { name: "Check my solution", detail: "Reviews your working line by line and points to the first error." },
        { name: "Give me practice questions", detail: "Generates follow-up exercises on the topic you are studying." },
        { name: "Explain my mistake", detail: "Names the misconception behind a wrong answer and how to fix it." },
        { name: "Prepare me for an examination", detail: "Targets your weakest topics using your mastery data." },
      ]}
      safeguards={[
        "API key stays on the server; never sent to the browser.",
        "Per-user rate limits and usage logging to control cost.",
        "AI answers are labelled as AI-generated and never shown as verified unless checked by the symbolic engine.",
        "Subject-specific system instructions for each department.",
      ]}
    />
  );
}
