import { ClipboardList, FileText, ListChecks, Presentation, ShieldCheck, Shapes, Table2 } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata: Metadata = { title: "Teacher Toolkit" };

const TOOLS = [
  {
    href: "/teacher-toolkit/objectives",
    icon: ListChecks,
    name: "Learning objective builder",
    detail: "Build measurable objectives with the ABCD model and revised Bloom's verbs, with instant quality checks.",
  },
  {
    href: "/teacher-toolkit/lesson-plans",
    icon: FileText,
    name: "Lesson-plan builder",
    detail: "4A's, 5E, or Daily Lesson Log formats with a time budget. Start from a MathMentor lesson to pre-fill it.",
  },
  {
    href: "/teacher-toolkit/quiz",
    icon: ClipboardList,
    name: "Quiz generator",
    detail: "Printable quizzes from the lesson question bank, in up to three shuffled versions with answer keys.",
  },
  {
    href: "/teacher-toolkit/rubrics",
    icon: Table2,
    name: "Rubric builder",
    detail: "Analytic rubrics for problem solving or teaching demonstrations, with weighted scoring and a print view.",
  },
  {
    href: "/teacher-toolkit/activities",
    icon: Shapes,
    name: "Classroom activity planner",
    detail: "Think-Pair-Share, error analysis, gallery walks, and more — each with steps and a math example — added straight into a plan.",
  },
  {
    href: "/teacher-toolkit/demo-prep",
    icon: Presentation,
    name: "Demonstration preparation",
    detail: "A before/during/after checklist and a rehearsal timer that compares each part of your plan with its planned minutes.",
  },
];


export default function TeacherToolkitPage() {
  return (
    <div>
      <PageHeader
        title="Teacher Toolkit"
        description="Plan and assess mathematics lessons for practice teaching. The tools work offline and keep your work on this device."
      />
      <div className="grid gap-4 sm:grid-cols-2">
        {TOOLS.map((t) => (
          <Link key={t.href} href={t.href} className="group rounded-xl focus-visible:outline-2 focus-visible:outline-ring">
            <Card className="h-full transition-colors group-hover:border-primary">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <span className="grid size-9 place-items-center rounded-lg bg-primary-soft text-primary">
                    <t.icon className="size-5" aria-hidden />
                  </span>
                  {t.name}
                </CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-muted-foreground">{t.detail}</CardContent>
            </Card>
          </Link>
        ))}
      </div>

      <Card className="mt-6">
        <CardContent className="flex gap-3 pt-6 text-sm">
          <ShieldCheck className="mt-0.5 size-5 shrink-0 text-success" aria-hidden />
          <div className="space-y-1">
            <p className="font-medium">How these tools handle content</p>
            <p className="text-muted-foreground">
              Nothing here is AI-generated. Templates, preset rubrics, checklists, and activity examples are written by MathMentor, and quiz items come from lessons whose
              mathematics is checked by automated tests but which are still pending expert review. Lesson plans stay drafts until you mark
              them reviewed, and any later edit returns them to draft.
            </p>
            <p className="text-muted-foreground">
              Your objectives, plans, and rubrics are stored only in this browser. Use Settings → Export to keep a backup.
            </p>
          </div>
        </CardContent>
      </Card>

      <p className="mt-6 text-sm text-muted-foreground">
        The professional content behind these tools is mapped in{" "}
        <Link href="/curriculum/teaching-laboratory" className="text-primary hover:underline">
          Department J: Mathematics Teaching Laboratory
        </Link>
        .
      </p>
    </div>
  );
}
