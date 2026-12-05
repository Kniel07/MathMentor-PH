import type { Difficulty } from "@/types/curriculum";
import { eligibleQuestions, type ExamQuestion, mulberry32, shuffle } from "@/lib/exam/exam";

/**
 * Printable quizzes from the lesson question bank. Several versions share
 * the same questions in a different order, with choices shuffled, so they
 * are equally difficult; each version has its own answer key.
 */

export const MAX_VERSIONS = 3;
export const QUIZ_COUNT_OPTIONS = [5, 10, 15, 20, 30] as const;

export interface QuizConfig {
  lessonKeys: string[];
  count: number;
  difficulty: Difficulty | "all";
  versions: number;
  seed: number;
}

export interface QuizItem {
  questionId: string;
  /** Original choice index shown at each position. */
  choiceOrder: number[];
  /** Display position (0-based) of the correct choice. */
  answerPosition: number;
}

export interface QuizVersion {
  label: string; // "A", "B", …
  items: QuizItem[];
}

export function generateQuiz(bank: ExamQuestion[], config: QuizConfig): QuizVersion[] {
  const pool = eligibleQuestions(bank, config);
  if (pool.length === 0) throw new Error("No questions match the selected lessons and difficulty.");
  if (!Number.isInteger(config.count) || config.count < 1) throw new Error("Choose at least one question.");
  const versions = Math.min(MAX_VERSIONS, Math.max(1, Math.floor(config.versions)));
  const rng = mulberry32(config.seed);
  const picked = shuffle(pool, rng).slice(0, config.count);
  return Array.from({ length: versions }, (_, v) => {
    const order = v === 0 ? picked : shuffle(picked, rng);
    return {
      label: String.fromCharCode(65 + v),
      items: order.map((q) => {
        const choiceOrder = shuffle(
          q.choices.map((_, i) => i),
          rng,
        );
        return { questionId: q.id, choiceOrder, answerPosition: choiceOrder.indexOf(q.correctIndex) };
      }),
    };
  });
}

/** A seed teachers can read back to regenerate the same quiz. */
export function randomSeed(): number {
  return Math.floor(Math.random() * 900000) + 100000;
}
