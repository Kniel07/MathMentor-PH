import type { Metadata } from "next";
import type { LessonGroup } from "@/components/exams/exam-center";
import { PageHeader } from "@/components/layout/page-header";
import { MathText } from "@/components/math/math-text";
import { QuizBuilder, type QuizMarkup } from "@/components/teacher/quiz-builder";
import { BackToToolkit } from "@/components/teacher/toolkit-shared";
import { getDepartments, getLessons, lessonKey } from "@/lib/data/curriculum";
import { buildQuestionBank } from "@/lib/exam/exam";

export const metadata: Metadata = { title: "Quiz Generator" };

export default function QuizPage() {
  const lessons = getLessons();
  const bank = buildQuestionBank(lessons);
  // Math is typeset with KaTeX on the server; the client receives markup only.
  const markup: Record<string, QuizMarkup> = Object.fromEntries(
    bank.map((q) => [q.id, { prompt: <MathText inline text={q.prompt} />, choices: q.choices.map((c, i) => <MathText key={i} inline text={c} />) }]),
  );
  const groups: LessonGroup[] = getDepartments()
    .map((d) => ({
      departmentName: d.name,
      lessons: lessons
        .filter((l) => l.departmentSlug === d.slug)
        .map((l) => ({ key: lessonKey(l), title: l.title, questionCount: bank.filter((q) => q.lessonKey === lessonKey(l)).length })),
    }))
    .filter((g) => g.lessons.length > 0);

  return (
    <div>
      <BackToToolkit />
      <div className="print:hidden">
        <PageHeader
          title="Quiz Generator"
          description="Pick lessons and a number of items, then print a quiz — in up to three versions — with a separate answer key."
        />
      </div>
      <QuizBuilder bank={bank} markup={markup} groups={groups} />
    </div>
  );
}
