import type { Metadata } from "next";
import Link from "next/link";
import { PlannedFeature } from "@/components/shared/planned-feature";

export const metadata: Metadata = { title: "Teacher Toolkit" };

export default function TeacherToolkitPage() {
  return (
    <PlannedFeature
      title="Future Teacher Toolkit"
      description="Tools for planning and assessing mathematics instruction, built for BSEd Mathematics students preparing for practice teaching."
      phase="Phase 7"
      requiresBackend
      capabilities={[
        { name: "Lesson-plan generator", detail: "Structured lesson plans with objectives, procedures, and assessment." },
        { name: "Learning objective builder", detail: "Measurable objectives aligned to cognitive levels." },
        { name: "Quiz & examination generator", detail: "Assessments drawn from the verified question bank." },
        { name: "Rubric builder", detail: "Analytic and holistic rubrics for problem solving and reasoning." },
        { name: "Classroom activity planner", detail: "Group tasks, games, and manipulatives by topic." },
        { name: "Demonstration preparation", detail: "Checklists and rehearsal guides for teaching demonstrations." },
      ]}
      safeguards={[
        "Generated materials are saved as drafts and must be reviewed by you before they are marked ready for class.",
        "AI-generated content is clearly labelled.",
      ]}
    >
      <p className="mt-6 text-sm text-muted-foreground">
        The professional content behind these tools is mapped now in{" "}
        <Link href="/curriculum/teaching-laboratory" className="text-primary hover:underline">
          Department J: Mathematics Teaching Laboratory
        </Link>
        .
      </p>
    </PlannedFeature>
  );
}
