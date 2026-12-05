import type { Difficulty, Lesson, PracticeQuestion } from "@/types/curriculum";

/**
 * Practice examinations assembled from the lesson question bank.
 *
 * Initial phase: questions, keys, and grading live on the device, so these
 * are clearly labelled *practice* exams. In the backend phase the same
 * shapes are served by an exam API that sends questions without keys and
 * grades on the server (docs/ARCHITECTURE.md §4.3).
 */

export interface ExamQuestion extends PracticeQuestion {
  lessonKey: string; // `${department}/${subject}/${lesson}`
  lessonTitle: string;
  departmentSlug: string;
  topicKey: string; // `${department}/${subject}/${module}`
  subjectKey: string; // `${department}/${subject}`
}

export interface ExamConfig {
  lessonKeys: string[];
  count: number;
  /** null means no time limit. */
  timeLimitMinutes: number | null;
  difficulty: Difficulty | "all";
}

export interface Exam {
  config: ExamConfig;
  questionIds: string[];
  /** For each question, the original choice index shown in each display position. */
  choiceOrders: number[][];
  startedAt: string; // ISO
}

/** The learner's answer per question, as a *displayed* choice position (null = unanswered). */
export type ExamAnswers = (number | null)[];

export interface GradedItem {
  questionId: string;
  /** Original index of the chosen answer, or null if unanswered. */
  chosenIndex: number | null;
  correctIndex: number;
  correct: boolean;
}

export interface ExamResult {
  total: number;
  correct: number;
  unanswered: number;
  percent: number;
  items: GradedItem[];
  byTopic: { topicKey: string; correct: number; total: number }[];
}

export const EXAM_COUNT_OPTIONS = [5, 10, 15, 20] as const;
export const EXAM_TIME_OPTIONS = [null, 5, 10, 15, 30] as const;

export function buildQuestionBank(lessons: Lesson[]): ExamQuestion[] {
  return lessons.flatMap((l) =>
    [...l.practice, ...l.quiz].map((q) => ({
      ...q,
      lessonKey: `${l.departmentSlug}/${l.subjectSlug}/${l.slug}`,
      lessonTitle: l.title,
      departmentSlug: l.departmentSlug,
      topicKey: `${l.departmentSlug}/${l.subjectSlug}/${l.moduleSlug}`,
      subjectKey: `${l.departmentSlug}/${l.subjectSlug}`,
    })),
  );
}

/** Questions matching the scope and difficulty of a configuration. */
export function eligibleQuestions(bank: ExamQuestion[], config: Pick<ExamConfig, "lessonKeys" | "difficulty">): ExamQuestion[] {
  const keys = new Set(config.lessonKeys);
  return bank.filter((q) => keys.has(q.lessonKey) && (config.difficulty === "all" || q.difficulty === config.difficulty));
}

/** Deterministic PRNG (mulberry32) so exams are reproducible in tests. */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffle<T>(items: readonly T[], rng: () => number): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/**
 * Draws up to `config.count` questions at random from the eligible pool and
 * shuffles each question's choices. Throws if no question is eligible.
 */
export function createExam(bank: ExamQuestion[], config: ExamConfig, rng: () => number, now = new Date()): Exam {
  const pool = eligibleQuestions(bank, config);
  if (pool.length === 0) throw new Error("No questions match the selected lessons and difficulty.");
  if (!Number.isInteger(config.count) || config.count < 1) throw new Error("Choose at least one question.");
  const picked = shuffle(pool, rng).slice(0, config.count);
  return {
    config: { ...config, count: picked.length },
    questionIds: picked.map((q) => q.id),
    choiceOrders: picked.map((q) => shuffle(q.choices.map((_, i) => i), rng)),
    startedAt: now.toISOString(),
  };
}

export function gradeExam(bank: ExamQuestion[], exam: Exam, answers: ExamAnswers): ExamResult {
  const byId = new Map(bank.map((q) => [q.id, q]));
  const items: GradedItem[] = exam.questionIds.map((id, i) => {
    const q = byId.get(id);
    if (!q) throw new Error(`Unknown question "${id}"`);
    const shown = answers[i];
    const chosenIndex = shown === null || shown === undefined ? null : (exam.choiceOrders[i][shown] ?? null);
    return { questionId: id, chosenIndex, correctIndex: q.correctIndex, correct: chosenIndex === q.correctIndex };
  });

  const topics = new Map<string, { correct: number; total: number }>();
  items.forEach((item) => {
    const key = byId.get(item.questionId)!.topicKey;
    const t = topics.get(key) ?? { correct: 0, total: 0 };
    t.total++;
    if (item.correct) t.correct++;
    topics.set(key, t);
  });

  const correct = items.filter((i) => i.correct).length;
  return {
    total: items.length,
    correct,
    unanswered: items.filter((i) => i.chosenIndex === null).length,
    percent: items.length === 0 ? 0 : Math.round((correct / items.length) * 100),
    items,
    byTopic: [...topics].map(([topicKey, t]) => ({ topicKey, ...t })),
  };
}

/** Remaining whole seconds before the deadline (never negative). */
export function secondsRemaining(startedAt: string, timeLimitMinutes: number, now: Date): number {
  const deadline = new Date(startedAt).getTime() + timeLimitMinutes * 60_000;
  return Math.max(0, Math.ceil((deadline - now.getTime()) / 1000));
}

export function formatClock(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}
