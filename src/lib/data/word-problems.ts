import { wordProblemCategories, wordProblems } from "@/content/word-problems";
import type { WordProblem } from "@/types/curriculum";

export function getWordProblems(): WordProblem[] {
  return wordProblems;
}

export function getWordProblem(slug: string): WordProblem | undefined {
  return wordProblems.find((p) => p.slug === slug);
}

export function getWordProblemCategories() {
  return wordProblemCategories.map((c) => ({
    ...c,
    count: wordProblems.filter((p) => p.category === c.id).length,
  }));
}

export function categoryName(id: WordProblem["category"]): string {
  return wordProblemCategories.find((c) => c.id === id)?.name ?? id;
}
