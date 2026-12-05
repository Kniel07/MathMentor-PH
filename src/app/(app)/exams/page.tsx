import type { Metadata } from "next";
import { ExamCenter, type LessonGroup, type RenderedQuestion } from "@/components/exams/exam-center";
import { PageHeader } from "@/components/layout/page-header";
import { MathText } from "@/components/math/math-text";
import { getDepartments, getLessons, lessonKey } from "@/lib/data/curriculum";
import { buildQuestionBank } from "@/lib/exam/exam";

export const metadata: Metadata = { title: "Examinations" };

export default function ExamsPage() {
  const lessons = getLessons();
  const bank = buildQuestionBank(lessons);

  // Math is rendered with KaTeX here on the server; the client receives markup only.
  const rendered: Record<string, RenderedQuestion> = Object.fromEntries(
    bank.map((q) => [
      q.id,
      {
        prompt: <MathText inline text={q.prompt} />,
        choices: q.choices.map((c, i) => <MathText key={i} inline text={c} />),
        explanation: <MathText inline text={q.explanation} />,
      },
    ]),
  );

  const groups: LessonGroup[] = getDepartments()
    .map((d) => ({
      departmentName: d.name,
      lessons: lessons
        .filter((l) => l.departmentSlug === d.slug)
        .map((l) => ({
          key: lessonKey(l),
          title: l.title,
          questionCount: bank.filter((q) => q.lessonKey === lessonKey(l)).length,
        })),
    }))
    .filter((g) => g.lessons.length > 0);

  return (
    <div>
      <PageHeader
        title="Practice Examinations"
        description="Timed or untimed exams drawn from the lesson question bank, with shuffled questions and choices, a full answer review, and results that feed your mastery."
      />
      <ExamCenter bank={bank} rendered={rendered} groups={groups} />
    </div>
  );
}
