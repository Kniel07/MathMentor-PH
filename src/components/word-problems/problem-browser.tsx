"use client";

import { CheckCircle2 } from "lucide-react";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import { Select, Label } from "@/components/ui/input";
import { useLocalState } from "@/lib/data/local-store";
import { cn } from "@/lib/utils";
import type { Difficulty, WordProblemCategory } from "@/types/curriculum";

export interface ProblemListItem {
  slug: string;
  title: string;
  category: WordProblemCategory;
  categoryName: string;
  difficulty: Difficulty;
  difficultyBadge: ReactNode;
  statement: ReactNode;
}

const DIFFICULTIES: (Difficulty | "all")[] = ["all", "beginner", "intermediate", "advanced", "challenge"];

export function ProblemBrowser({
  problems,
  categories,
}: {
  problems: ProblemListItem[];
  categories: { id: WordProblemCategory; name: string; count: number }[];
}) {
  const [category, setCategory] = useState<WordProblemCategory | "all">("all");
  const [difficulty, setDifficulty] = useState<Difficulty | "all">("all");
  const state = useLocalState();
  const viewed = new Set(state.sessions.filter((s) => s.activity === "word_problem").map((s) => s.label));

  const visible = problems.filter(
    (p) => (category === "all" || p.category === category) && (difficulty === "all" || p.difficulty === difficulty),
  );

  return (
    <div className="grid gap-6 lg:grid-cols-[16rem_1fr]">
      <aside className="space-y-4">
        <div className="space-y-1.5 lg:hidden">
          <Label htmlFor="cat">Category</Label>
          <Select id="cat" value={category} onChange={(e) => setCategory(e.target.value as WordProblemCategory | "all")}>
            <option value="all">All categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name} ({c.count})
              </option>
            ))}
          </Select>
        </div>
        <nav aria-label="Categories" className="hidden space-y-0.5 lg:block">
          <p className="mb-2 text-sm font-medium">Categories</p>
          {[{ id: "all" as const, name: "All categories", count: problems.length }, ...categories].map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setCategory(c.id)}
              aria-pressed={category === c.id}
              className={cn(
                "flex w-full items-center justify-between rounded-lg px-3 py-1.5 text-left text-sm",
                category === c.id ? "bg-primary-soft font-medium text-primary" : "text-muted-foreground hover:bg-muted",
              )}
            >
              <span>{c.name}</span>
              <span className="text-xs">{c.count}</span>
            </button>
          ))}
        </nav>
      </aside>

      <div className="space-y-4">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Difficulty">
          {DIFFICULTIES.map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => setDifficulty(d)}
              aria-pressed={difficulty === d}
              className={cn(
                "rounded-full border px-3 py-1 text-sm capitalize",
                difficulty === d ? "border-primary bg-primary-soft text-primary" : "hover:bg-muted",
              )}
            >
              {d === "all" ? "All levels" : d}
            </button>
          ))}
        </div>

        {visible.length === 0 ? (
          <div className="rounded-xl border border-dashed p-8 text-center text-sm text-muted-foreground">
            No problems match these filters yet. Problems for this category and level are being authored and verified.
          </div>
        ) : (
          <ul className="grid gap-3 md:grid-cols-2">
            {visible.map((p) => (
              <li key={p.slug}>
                <Link
                  href={`/word-problems/${p.slug}`}
                  className="flex h-full flex-col gap-2 rounded-xl border bg-card p-4 transition-colors hover:border-primary/50"
                >
                  <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                    <span>{p.categoryName}</span>
                    {p.difficultyBadge}
                    {viewed.has(p.title) && (
                      <span className="flex items-center gap-1 text-success">
                        <CheckCircle2 className="size-3" aria-hidden /> Studied
                      </span>
                    )}
                  </div>
                  <p className="font-medium">{p.title}</p>
                  <div className="line-clamp-3 text-sm text-muted-foreground">{p.statement}</div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
