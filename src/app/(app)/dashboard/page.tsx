import type { Metadata } from "next";
import { DashboardView, type DailyChallenge } from "@/components/dashboard/dashboard-view";
import { MathText } from "@/components/math/math-text";
import { DifficultyBadge } from "@/components/shared/badges";
import { categoryName, getWordProblems } from "@/lib/data/word-problems";

export const metadata: Metadata = { title: "Dashboard" };

/**
 * All word problems are pre-rendered on the server (KaTeX stays off the
 * client); the client picks today's challenge by Manila date so the page
 * can stay statically generated.
 */
export default function DashboardPage() {
  const challenges: DailyChallenge[] = getWordProblems().map((p) => ({
    href: `/word-problems/${p.slug}`,
    title: p.title,
    category: categoryName(p.category),
    difficulty: <DifficultyBadge difficulty={p.difficulty} />,
    statement: <MathText inline text={p.statement} />,
  }));
  return <DashboardView challenges={challenges} />;
}
