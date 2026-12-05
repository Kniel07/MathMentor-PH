import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { LessonPlanBuilder, type SourceGroup } from "@/components/teacher/lesson-plan-builder";
import { BackToToolkit } from "@/components/teacher/toolkit-shared";
import { getDepartments, getLessons, getSubject, lessonKey, STAGE_LABEL } from "@/lib/data/curriculum";
import type { PlanSourceLesson } from "@/lib/teacher/lesson-plan";

export const metadata: Metadata = { title: "Lesson-Plan Builder" };

export default function LessonPlansPage() {
  const lessons = getLessons();
  const sources: SourceGroup[] = getDepartments()
    .map((d) => ({
      departmentName: d.name,
      lessons: lessons
        .filter((l) => l.departmentSlug === d.slug)
        .map(
          (l): PlanSourceLesson => ({
            key: lessonKey(l),
            title: l.title,
            subjectName: getSubject(l.departmentSlug, l.subjectSlug)?.name ?? d.name,
            stageLabel: STAGE_LABEL[l.stage],
            objectives: l.objectives,
            introduction: l.introduction,
            concept: l.concept,
            examples: l.examples.map((e) => ({ title: e.title, problem: e.problem, answer: e.answer })),
            applications: l.applications,
            summary: l.summary,
            practice: l.practice.map(({ prompt, choices, correctIndex }) => ({ prompt, choices, correctIndex })),
            quiz: l.quiz.map(({ prompt, choices, correctIndex }) => ({ prompt, choices, correctIndex })),
          }),
        ),
    }))
    .filter((g) => g.lessons.length > 0);

  return (
    <div>
      <BackToToolkit />
      <div className="print:hidden">
        <PageHeader
          title="Lesson-Plan Builder"
          description="Write a lesson plan in a familiar format, keep the timing within the period, and print or copy it when it is ready."
        />
      </div>
      <LessonPlanBuilder sources={sources} />
    </div>
  );
}
