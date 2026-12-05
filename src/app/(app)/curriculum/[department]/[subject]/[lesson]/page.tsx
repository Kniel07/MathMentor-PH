import { AlertTriangle, ArrowRight, Clock, FlaskConical, Lightbulb, Target } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { LessonQuiz } from "@/components/curriculum/lesson-quiz";
import { BookmarkButton, MarkCompleteButton } from "@/components/curriculum/lesson-actions";
import { LessonTracker } from "@/components/curriculum/lesson-tracker";
import { LessonVisualView } from "@/components/curriculum/lesson-visual";
import { QuestionCard } from "@/components/curriculum/question-card";
import { SolutionSteps, VerificationNote } from "@/components/curriculum/worked-example";
import { MathText } from "@/components/math/math-text";
import { Tex } from "@/components/math/tex";
import { DifficultyBadge, ReviewBadge, StageBadge } from "@/components/shared/badges";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  getDepartment,
  getFrameworks,
  getLesson,
  getLessons,
  getSubject,
  lessonHref,
  lessonKey,
  topicKey,
} from "@/lib/data/curriculum";
import type { Lesson, PracticeQuestion } from "@/types/curriculum";

type Params = PageProps<"/curriculum/[department]/[subject]/[lesson]">;

export function generateStaticParams() {
  return getLessons().map((l) => ({ department: l.departmentSlug, subject: l.subjectSlug, lesson: l.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { department, subject, lesson } = await params;
  const l = getLesson(department, subject, lesson);
  return l ? { title: l.title, description: l.summaryLine } : { title: "Lesson" };
}

const SECTIONS = [
  ["objectives", "Learning objectives"],
  ["introduction", "Introduction"],
  ["concept", "Concept explanation"],
  ["definitions", "Important definitions"],
  ["formulas", "Formulas"],
  ["examples", "Step-by-step examples"],
  ["visual", "Visual illustration"],
  ["mistakes", "Common mistakes"],
  ["applications", "Practical applications"],
  ["practice", "Practice exercises"],
  ["quiz", "Lesson quiz"],
  ["summary", "Summary"],
] as const;

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-h`} className="scroll-mt-20">
      <h2 id={`${id}-h`} className="mb-3 text-xl font-semibold tracking-tight">
        {title}
      </h2>
      {children}
    </section>
  );
}

function toQuestionProps(q: PracticeQuestion, l: Lesson) {
  return {
    id: q.id,
    prompt: <MathText inline text={q.prompt} />,
    choices: q.choices.map((c) => <MathText key={c} inline text={c} />),
    explanation: <MathText inline text={q.explanation} />,
    correctIndex: q.correctIndex,
    difficulty: q.difficulty,
    topicKey: topicKey(l),
    subjectKey: `${l.departmentSlug}/${l.subjectSlug}`,
  };
}

export default async function LessonPage({ params }: Params) {
  const { department: dSlug, subject: sSlug, lesson: lSlug } = await params;
  const department = getDepartment(dSlug);
  const subject = getSubject(dSlug, sSlug);
  const lesson = getLesson(dSlug, sSlug, lSlug);
  if (!department || !subject || !lesson) notFound();

  const key = lessonKey(lesson);
  const frameworks = getFrameworks();
  const sections = SECTIONS.filter(([id]) => id !== "visual" || lesson.visual);

  return (
    <div>
      <LessonTracker lessonKey={key} title={lesson.title} />
      <Breadcrumbs
        items={[
          { label: "Curriculum", href: "/curriculum" },
          { label: department.name, href: `/curriculum/${department.slug}` },
          { label: subject.name, href: `/curriculum/${department.slug}/${subject.slug}` },
          { label: lesson.title },
        ]}
      />

      <header className="mt-4 mb-8 space-y-3">
        <div className="flex flex-wrap gap-2">
          <StageBadge stage={lesson.stage} />
          <DifficultyBadge difficulty={lesson.difficulty} />
          <ReviewBadge status={lesson.reviewStatus} />
        </div>
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">{lesson.title}</h1>
        <p className="max-w-3xl text-muted-foreground">{lesson.summaryLine}</p>
        <div className="flex flex-wrap items-center gap-3">
          <span className="flex items-center gap-1 text-sm text-muted-foreground">
            <Clock className="size-4" aria-hidden /> About {lesson.estimatedMinutes} minutes
          </span>
          <BookmarkButton bookmarkKey={key} type="lesson" title={lesson.title} href={lessonHref(lesson)} />
        </div>
      </header>

      <div className="grid gap-10 xl:grid-cols-[1fr_14rem]">
        <article className="min-w-0 space-y-10">
          <Section id="objectives" title="Learning objectives">
            <Card className="p-4">
              <p className="mb-2 flex items-center gap-2 text-sm font-medium text-muted-foreground">
                <Target className="size-4" aria-hidden /> By the end of this lesson you should be able to:
              </p>
              <ul className="list-disc space-y-1.5 pl-5">
                {lesson.objectives.map((o) => (
                  <li key={o}>
                    <MathText inline text={o} />
                  </li>
                ))}
              </ul>
            </Card>
          </Section>

          <Section id="introduction" title="Introduction">
            <MathText text={lesson.introduction} />
          </Section>

          <Section id="concept" title="Concept explanation">
            <MathText text={lesson.concept} />
          </Section>

          <Section id="definitions" title="Important definitions">
            <dl className="grid gap-3 sm:grid-cols-2">
              {lesson.definitions.map((d) => (
                <Card key={d.term} className="p-4">
                  <dt className="font-semibold">{d.term}</dt>
                  <dd className="mt-1 text-sm text-muted-foreground">
                    <MathText inline text={d.meaning} />
                  </dd>
                </Card>
              ))}
            </dl>
          </Section>

          <Section id="formulas" title="Formulas">
            <div className="space-y-3">
              {lesson.formulas.map((f) => (
                <Card key={f.name} className="border-primary/30 bg-primary-soft/40 p-4">
                  <p className="text-sm font-semibold text-primary">{f.name}</p>
                  <Tex display math={f.latex} className="text-lg" />
                  <MathText inline text={f.description} className="text-sm text-muted-foreground" />
                </Card>
              ))}
            </div>
          </Section>

          <Section id="examples" title="Step-by-step examples">
            <div className="space-y-5">
              {lesson.examples.map((ex, i) => (
                <Card key={ex.title} className="p-5">
                  <p className="text-sm font-medium text-muted-foreground">
                    Example {i + 1} · {ex.title}
                  </p>
                  <MathText text={ex.problem} className="mt-1 font-medium" />
                  <div className="mt-4">
                    <SolutionSteps steps={ex.steps} />
                  </div>
                  <p className="mt-4 rounded-lg border border-primary/30 p-3">
                    <span className="font-semibold">Answer: </span>
                    <MathText inline text={ex.answer} />
                  </p>
                  <div className="mt-3">
                    <VerificationNote text={ex.verification} />
                  </div>
                </Card>
              ))}
            </div>
          </Section>

          {lesson.visual && (
            <Section id="visual" title="Visual illustration">
              <Card className="p-5">
                <LessonVisualView visual={lesson.visual} />
                <MathText inline text={lesson.visual.caption} className="mt-3 block text-sm text-muted-foreground" />
              </Card>
            </Section>
          )}

          {lesson.labLink && (
            <Card className="flex flex-col gap-3 border-primary/30 bg-primary-soft/40 p-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <FlaskConical className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden />
                <div>
                  <p className="font-semibold">Explore it in the Mathematics Lab</p>
                  <MathText inline text={lesson.labLink.description} className="text-sm text-muted-foreground" />
                </div>
              </div>
              <Button asChild variant="outline" className="shrink-0">
                <Link href={lesson.labLink.href}>
                  {lesson.labLink.label} <ArrowRight />
                </Link>
              </Button>
            </Card>
          )}

          <Section id="mistakes" title="Common mistakes">
            <ul className="space-y-3">
              {lesson.commonMistakes.map((m) => (
                <li key={m.mistake} className="rounded-xl border p-4">
                  <p className="flex gap-2 text-sm">
                    <AlertTriangle className="mt-0.5 size-4 shrink-0 text-warning" aria-hidden />
                    <MathText inline text={m.mistake} />
                  </p>
                  <p className="mt-2 flex gap-2 text-sm text-muted-foreground">
                    <Lightbulb className="mt-0.5 size-4 shrink-0 text-success" aria-hidden />
                    <MathText inline text={m.correction} />
                  </p>
                </li>
              ))}
            </ul>
          </Section>

          <Section id="applications" title="Practical applications">
            <ul className="list-disc space-y-2 pl-5">
              {lesson.applications.map((a) => (
                <li key={a}>
                  <MathText inline text={a} />
                </li>
              ))}
            </ul>
          </Section>

          <Section id="practice" title="Practice exercises">
            <p className="mb-3 text-sm text-muted-foreground">
              Work each problem on paper first, then check. Explanations appear after you check.
            </p>
            <div className="space-y-3">
              {lesson.practice.map((q, i) => (
                <QuestionCard key={q.id} number={i + 1} {...toQuestionProps(q, lesson)} />
              ))}
            </div>
          </Section>

          <Section id="quiz" title="Lesson quiz">
            <LessonQuiz items={lesson.quiz.map((q) => toQuestionProps(q, lesson))} />
          </Section>

          <Section id="summary" title="Summary">
            <Card className="p-5">
              <ul className="list-disc space-y-1.5 pl-5">
                {lesson.summary.map((s) => (
                  <li key={s}>
                    <MathText inline text={s} />
                  </li>
                ))}
              </ul>
            </Card>
            <div className="mt-5">
              <MarkCompleteButton lessonKey={key} title={lesson.title} />
            </div>
          </Section>

          <section aria-labelledby="refs-h" className="rounded-xl border border-dashed p-4 text-sm text-muted-foreground">
            <h2 id="refs-h" className="mb-2 font-medium text-foreground">
              Curriculum reference
            </h2>
            <ul className="space-y-1">
              {lesson.standards.map((s) => (
                <li key={s.description}>
                  <span className="font-medium">
                    {frameworks.find((f) => f.code === s.frameworkCode)?.name ?? s.frameworkCode}
                  </span>
                  {s.code ? ` (${s.code})` : ""}: {s.description}
                </li>
              ))}
            </ul>
          </section>
        </article>

        <aside className="hidden xl:block">
          <nav aria-label="On this page" className="sticky top-10 space-y-1 text-sm">
            <p className="mb-2 font-medium">On this page</p>
            {sections.map(([id, title]) => (
              <a key={id} href={`#${id}`} className="block rounded px-2 py-1 text-muted-foreground hover:bg-muted hover:text-foreground">
                {title}
              </a>
            ))}
          </nav>
        </aside>
      </div>
    </div>
  );
}
