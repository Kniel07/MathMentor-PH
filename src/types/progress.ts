import type { Difficulty } from "./curriculum";

export type LessonStatus = "not_started" | "in_progress" | "completed";

export interface LessonProgress {
  lessonKey: string; // `${departmentSlug}/${subjectSlug}/${lessonSlug}`
  title: string;
  status: LessonStatus;
  lastAccessedAt: string; // ISO
  completedAt?: string;
}

/** One answered question: the evidence mastery is computed from. */
export interface AnswerEvidence {
  questionId: string;
  topicKey: string; // `${departmentSlug}/${subjectSlug}/${moduleSlug}`
  subjectKey: string; // `${departmentSlug}/${subjectSlug}`
  difficulty: Difficulty;
  correct: boolean;
  answeredAt: string; // ISO
}

export interface StudySession {
  startedAt: string; // ISO
  durationSeconds: number;
  activity: "lesson" | "practice" | "word_problem" | "exam";
  label: string;
}

export type MasteryThresholds = {
  /** Lower bound (inclusive) of each level above "Needs Improvement". */
  developing: number;
  proficient: number;
  advanced: number;
};

export type Language = "en" | "fil";

export interface LearnerProfile {
  displayName: string;
  preferredLanguage: Language;
  masteryThresholds: MasteryThresholds;
}

export type NotebookKind = "note" | "formula" | "solved_problem" | "observation";

export interface NotebookEntry {
  id: string;
  kind: NotebookKind;
  title: string;
  body: string; // markdown + LaTeX
  subjectKey?: string; // `${departmentSlug}/${subjectSlug}`
  pinned: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Bookmark {
  key: string; // lesson key or `word-problem/${slug}`
  type: "lesson" | "word_problem";
  title: string;
  href: string;
  createdAt: string;
}

/** A finished practice exam (summary only; per-item evidence goes to `evidence`). */
export interface ExamAttempt {
  id: string;
  startedAt: string; // ISO
  finishedAt: string; // ISO
  durationSeconds: number;
  timeLimitMinutes: number | null;
  timedOut: boolean;
  scopeLabel: string;
  total: number;
  correct: number;
  questionIds: string[];
}
