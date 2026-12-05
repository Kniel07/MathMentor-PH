import { Eye } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { BookmarkButton } from "@/components/curriculum/lesson-actions";
import { SolutionSteps, VerificationNote } from "@/components/curriculum/worked-example";
import { MathText } from "@/components/math/math-text";
import { Tex } from "@/components/math/tex";
import { DifficultyBadge, ReviewBadge } from "@/components/shared/badges";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { Card } from "@/components/ui/card";
import { ProblemTracker } from "@/components/word-problems/problem-tracker";
import { categoryName, getWordProblem, getWordProblems } from "@/lib/data/word-problems";

type Params = PageProps<"/word-problems/[problem]">;

export function generateStaticParams() {
  return getWordProblems().map((p) => ({ problem: p.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { problem } = await params;
  return { title: getWordProblem(problem)?.title ?? "Word problem" };
}

function Part({ n, title, children }: { n: number; title: string; children: ReactNode }) {
  return (
    <div className="grid grid-cols-[auto_1fr] gap-x-3">
      <span className="mt-0.5 grid size-7 place-items-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
        {n}
      </span>
      <div className="min-w-0">
        <h2 className="font-semibold">{title}</h2>
        <div className="mt-1">{children}</div>
      </div>
    </div>
  );
}

export default async function WordProblemPage({ params }: Params) {
  const { problem: slug } = await params;
  const p = getWordProblem(slug);
  if (!p) notFound();

  return (
    <div className="mx-auto max-w-3xl">
      <ProblemTracker title={p.title} />
      <Breadcrumbs items={[{ label: "Word Problems", href: "/word-problems" }, { label: p.title }]} />
      <header className="mt-4 mb-6 space-y-3">
        <div className="flex flex-wrap gap-2">
          <span className="text-sm text-muted-foreground">{categoryName(p.category)}</span>
          <DifficultyBadge difficulty={p.difficulty} />
          <ReviewBadge status={p.reviewStatus} />
        </div>
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">{p.title}</h1>
        <BookmarkButton bookmarkKey={`word-problem/${p.slug}`} type="word_problem" title={p.title} href={`/word-problems/${p.slug}`} />
      </header>

      <Card className="space-y-6 p-5 sm:p-6">
        <Part n={1} title="Problem statement">
          <MathText text={p.statement} className="text-lg" />
        </Part>

        <details className="group rounded-xl border border-dashed p-4 open:border-solid open:p-0 open:border-transparent">
          <summary className="flex cursor-pointer list-none items-center gap-2 font-medium text-primary group-open:mb-6 group-open:px-0 [&::-webkit-details-marker]:hidden">
            <Eye className="size-4" aria-hidden />
            <span className="group-open:hidden">Try it on paper first, then reveal the full solution</span>
            <span className="hidden group-open:inline">Solution</span>
          </summary>
          <div className="space-y-6">
            <Part n={2} title="Given information">
              <ul className="list-disc space-y-1 pl-5">
                {p.given.map((g) => (
                  <li key={g}>
                    <MathText inline text={g} />
                  </li>
                ))}
              </ul>
            </Part>
            <Part n={3} title="Required unknown">
              <MathText inline text={p.unknown} />
            </Part>
            <Part n={4} title="Variable definition">
              <ul className="space-y-1">
                {p.variables.map((v) => (
                  <li key={v.symbol}>
                    <Tex math={v.symbol} /> = {v.meaning}
                  </li>
                ))}
              </ul>
            </Part>
            <Part n={5} title="Mathematical translation">
              <MathText inline text={p.translation} />
            </Part>
            <Part n={6} title="Equation or formula">
              <Tex display math={p.equation} className="text-lg" />
            </Part>
            <Part n={7} title="Step-by-step solution">
              <SolutionSteps steps={p.steps} />
            </Part>
            <Part n={8} title="Final answer">
              <p className="rounded-lg border border-primary/30 bg-primary-soft/40 p-3 font-medium">
                <MathText inline text={p.finalAnswer} />
              </p>
            </Part>
            <Part n={9} title="Verification">
              <VerificationNote text={p.verification} />
            </Part>
            <Part n={10} title="Real-world meaning">
              <MathText inline text={p.realWorldMeaning} />
            </Part>
          </div>
        </details>
      </Card>
    </div>
  );
}
