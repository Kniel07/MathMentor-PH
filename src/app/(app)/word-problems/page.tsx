import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { MathText } from "@/components/math/math-text";
import { DifficultyBadge } from "@/components/shared/badges";
import { ProblemBrowser } from "@/components/word-problems/problem-browser";
import { categoryName, getWordProblemCategories, getWordProblems } from "@/lib/data/word-problems";

export const metadata: Metadata = { title: "Word Problems" };

const PARTS = [
  "Problem",
  "Given",
  "Unknown",
  "Variables",
  "Translation",
  "Equation",
  "Solution",
  "Answer",
  "Verification",
  "Meaning",
];

export default function WordProblemsPage() {
  const problems = getWordProblems().map((p) => ({
    slug: p.slug,
    title: p.title,
    category: p.category,
    categoryName: categoryName(p.category),
    difficulty: p.difficulty,
    difficultyBadge: <DifficultyBadge difficulty={p.difficulty} />,
    statement: <MathText inline text={p.statement} />,
  }));

  return (
    <div>
      <PageHeader
        eyebrow="Department I"
        title="Word Problem Mastery"
        description="Learn one reliable method for every word problem: read, define, translate, solve, verify, and interpret."
      />
      <ol className="mb-8 flex flex-wrap gap-2" aria-label="The 10-part solution structure">
        {PARTS.map((p, i) => (
          <li key={p} className="rounded-full border bg-card px-3 py-1 text-xs">
            <span className="font-semibold text-primary">{i + 1}</span> {p}
          </li>
        ))}
      </ol>
      <ProblemBrowser problems={problems} categories={getWordProblemCategories()} />
    </div>
  );
}
