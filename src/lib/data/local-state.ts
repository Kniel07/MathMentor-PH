import { DEFAULT_THRESHOLDS } from "@/lib/mastery/mastery";
import type {
  AnswerEvidence,
  Bookmark,
  ExamAttempt,
  LearnerProfile,
  LessonProgress,
  NotebookEntry,
  StudySession,
} from "@/types/progress";
import type { LessonPlan, Rubric, SavedObjective, TeacherData } from "@/types/teacher";

/**
 * Shape of learner data persisted on this device. Mirrors the planned
 * Supabase tables (learning_progress, student_answers → topic_mastery,
 * study_sessions, notebook_entries, bookmarks) so it can be synced to the
 * backend on first sign-in.
 */
export interface LocalState {
  version: 1;
  profile: LearnerProfile;
  lessonProgress: Record<string, LessonProgress>;
  evidence: AnswerEvidence[];
  sessions: StudySession[];
  notebook: NotebookEntry[];
  bookmarks: Bookmark[];
  /** Added after v1 shipped; older saves parse with an empty list. */
  examAttempts: ExamAttempt[];
  /** Teacher Toolkit records; added after v1 shipped, older saves parse with empty lists. */
  teacher: TeacherData;
}

export const STORAGE_KEY = "mathmentor-ph:v1";

/** Keep local history bounded so localStorage never fills up. */
export const MAX_SESSIONS = 1000;
export const MAX_EVIDENCE = 5000;
export const MAX_EXAM_ATTEMPTS = 100;
export const MAX_OBJECTIVES = 200;
export const MAX_PLANS = 100;
export const MAX_RUBRICS = 50;
/** Longest text kept in one field of a teacher record. */
export const MAX_TEXT = 20000;

export function defaultState(): LocalState {
  return {
    version: 1,
    profile: { displayName: "", preferredLanguage: "en", masteryThresholds: { ...DEFAULT_THRESHOLDS } },
    lessonProgress: {},
    evidence: [],
    sessions: [],
    notebook: [],
    bookmarks: [],
    examAttempts: [],
    teacher: { objectives: [], plans: [], rubrics: [], demoChecklist: [] },
  };
}

function isObject(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

/**
 * Parses persisted JSON defensively: unknown or malformed fields fall back
 * to defaults instead of crashing the app.
 */
export function parseState(raw: string | null): LocalState {
  const base = defaultState();
  if (!raw) return base;
  try {
    const data: unknown = JSON.parse(raw);
    if (!isObject(data) || data.version !== 1) return base;
    const profile = isObject(data.profile) ? data.profile : {};
    const thresholds = isObject(profile.masteryThresholds) ? profile.masteryThresholds : {};
    return {
      version: 1,
      profile: {
        displayName: typeof profile.displayName === "string" ? profile.displayName.slice(0, 60) : "",
        preferredLanguage: profile.preferredLanguage === "fil" ? "fil" : "en",
        masteryThresholds: {
          developing: num(thresholds.developing, DEFAULT_THRESHOLDS.developing),
          proficient: num(thresholds.proficient, DEFAULT_THRESHOLDS.proficient),
          advanced: num(thresholds.advanced, DEFAULT_THRESHOLDS.advanced),
        },
      },
      lessonProgress: isObject(data.lessonProgress) ? (data.lessonProgress as LocalState["lessonProgress"]) : {},
      evidence: Array.isArray(data.evidence) ? (data.evidence as AnswerEvidence[]) : [],
      sessions: Array.isArray(data.sessions) ? (data.sessions as StudySession[]) : [],
      notebook: Array.isArray(data.notebook) ? (data.notebook as NotebookEntry[]) : [],
      bookmarks: Array.isArray(data.bookmarks) ? (data.bookmarks as Bookmark[]) : [],
      examAttempts: Array.isArray(data.examAttempts)
        ? data.examAttempts.filter(isExamAttempt).slice(-MAX_EXAM_ATTEMPTS)
        : [],
      teacher: parseTeacher(data.teacher),
    };
  } catch {
    return base;
  }
}

function num(v: unknown, fallback: number): number {
  return typeof v === "number" && Number.isFinite(v) ? v : fallback;
}

/* ---------- Pure state transitions (unit-tested) ---------- */

export function withLessonVisit(s: LocalState, key: string, title: string, now: string): LocalState {
  const prev = s.lessonProgress[key];
  return {
    ...s,
    lessonProgress: {
      ...s.lessonProgress,
      [key]: {
        lessonKey: key,
        title,
        status: prev?.status === "completed" ? "completed" : "in_progress",
        lastAccessedAt: now,
        completedAt: prev?.completedAt,
      },
    },
  };
}

export function withLessonCompleted(s: LocalState, key: string, title: string, now: string): LocalState {
  return {
    ...s,
    lessonProgress: {
      ...s.lessonProgress,
      [key]: { lessonKey: key, title, status: "completed", lastAccessedAt: now, completedAt: now },
    },
  };
}

/**
 * Records an answer as mastery evidence. Only the FIRST attempt at a
 * question counts: retrying a multiple-choice item until it is right
 * would otherwise inflate mastery. Returns the state unchanged if the
 * question was already answered.
 */
export function withAnswer(s: LocalState, e: AnswerEvidence): LocalState {
  if (s.evidence.some((x) => x.questionId === e.questionId)) return s;
  return { ...s, evidence: [...s.evidence, e].slice(-MAX_EVIDENCE) };
}

function isExamAttempt(v: unknown): v is ExamAttempt {
  if (!isObject(v)) return false;
  const nonNegInt = (n: unknown) => typeof n === "number" && Number.isInteger(n) && n >= 0;
  return (
    typeof v.id === "string" &&
    typeof v.startedAt === "string" &&
    typeof v.finishedAt === "string" &&
    typeof v.scopeLabel === "string" &&
    nonNegInt(v.total) &&
    nonNegInt(v.correct) &&
    (v.correct as number) <= (v.total as number) &&
    nonNegInt(v.durationSeconds) &&
    (v.timeLimitMinutes === null || nonNegInt(v.timeLimitMinutes)) &&
    typeof v.timedOut === "boolean" &&
    Array.isArray(v.questionIds) &&
    v.questionIds.every((q) => typeof q === "string")
  );
}

/**
 * Records a finished exam: the attempt summary, each answer as mastery
 * evidence (first attempt per question only, like lessons), and the time
 * spent as a study session.
 */
export function withExamAttempt(s: LocalState, attempt: ExamAttempt, answers: AnswerEvidence[]): LocalState {
  let next = { ...s, examAttempts: [...s.examAttempts, attempt].slice(-MAX_EXAM_ATTEMPTS) };
  for (const a of answers) next = withAnswer(next, a);
  return withSession(next, {
    startedAt: attempt.startedAt,
    durationSeconds: attempt.durationSeconds,
    activity: "exam",
    label: `Practice exam: ${attempt.scopeLabel}`,
  });
}

export function withSession(s: LocalState, session: StudySession): LocalState {
  if (session.durationSeconds <= 0) return s;
  return { ...s, sessions: [...s.sessions, session].slice(-MAX_SESSIONS) };
}

export function withBookmarkToggled(s: LocalState, b: Bookmark): LocalState {
  const exists = s.bookmarks.some((x) => x.key === b.key);
  return {
    ...s,
    bookmarks: exists ? s.bookmarks.filter((x) => x.key !== b.key) : [b, ...s.bookmarks],
  };
}

export function withNotebookEntry(s: LocalState, entry: NotebookEntry): LocalState {
  const exists = s.notebook.some((x) => x.id === entry.id);
  return {
    ...s,
    notebook: exists ? s.notebook.map((x) => (x.id === entry.id ? entry : x)) : [entry, ...s.notebook],
  };
}

export function withoutNotebookEntry(s: LocalState, id: string): LocalState {
  return { ...s, notebook: s.notebook.filter((x) => x.id !== id) };
}

/* ---------- Teacher Toolkit ---------- */

const isStr = (v: unknown, max = MAX_TEXT): v is string => typeof v === "string" && v.length <= max;
const isFiniteNum = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);

function isObjective(v: unknown): v is SavedObjective {
  return (
    isObject(v) &&
    isStr(v.id, 100) &&
    ["remember", "understand", "apply", "analyze", "evaluate", "create"].includes(v.level as string) &&
    isStr(v.verb, 100) &&
    isStr(v.content) &&
    isStr(v.condition) &&
    isStr(v.criterion) &&
    isStr(v.text) &&
    isStr(v.createdAt, 100)
  );
}

function isPlan(v: unknown): v is LessonPlan {
  return (
    isObject(v) &&
    isStr(v.id, 100) &&
    isStr(v.title, 500) &&
    isStr(v.subjectArea, 500) &&
    isStr(v.gradeLevel, 500) &&
    isFiniteNum(v.durationMinutes) &&
    ["4as", "5es", "dll"].includes(v.template as string) &&
    Array.isArray(v.objectives) &&
    v.objectives.every((o) => isStr(o)) &&
    isStr(v.topic) &&
    isStr(v.references) &&
    isStr(v.materials) &&
    Array.isArray(v.sections) &&
    v.sections.every((s) => isObject(s) && isStr(s.id, 100) && isStr(s.heading, 500) && isFiniteNum(s.minutes) && isStr(s.text)) &&
    (v.status === "draft" || v.status === "reviewed") &&
    (v.sourceLessonKey === undefined || isStr(v.sourceLessonKey, 300)) &&
    isStr(v.createdAt, 100) &&
    isStr(v.updatedAt, 100)
  );
}

function isRubric(v: unknown): v is Rubric {
  if (!isObject(v) || !Array.isArray(v.levels) || !Array.isArray(v.criteria)) return false;
  const nLevels = v.levels.length;
  return (
    isStr(v.id, 100) &&
    isStr(v.title, 500) &&
    nLevels >= 2 &&
    nLevels <= 6 &&
    v.levels.every((l) => isObject(l) && isStr(l.label, 100) && isFiniteNum(l.points)) &&
    v.criteria.every(
      (c) =>
        isObject(c) &&
        isStr(c.id, 100) &&
        isStr(c.name, 500) &&
        isFiniteNum(c.weight) &&
        Array.isArray(c.descriptors) &&
        c.descriptors.length === nLevels &&
        c.descriptors.every((d) => isStr(d)),
    ) &&
    isStr(v.createdAt, 100) &&
    isStr(v.updatedAt, 100)
  );
}

function parseTeacher(v: unknown): TeacherData {
  const t = isObject(v) ? v : {};
  const list = <T>(x: unknown, ok: (y: unknown) => y is T, max: number): T[] =>
    Array.isArray(x) ? x.filter(ok).slice(0, max) : [];
  return {
    objectives: list(t.objectives, isObjective, MAX_OBJECTIVES),
    plans: list(t.plans, isPlan, MAX_PLANS),
    rubrics: list(t.rubrics, isRubric, MAX_RUBRICS),
    demoChecklist: Array.isArray(t.demoChecklist)
      ? [...new Set(t.demoChecklist.filter((x): x is string => isStr(x, 100)))].slice(0, 100)
      : [],
  };
}

/** Inserts or replaces a record by id, newest first, keeping the list bounded. */
function upsert<T extends { id: string }>(items: T[], item: T, max: number): T[] {
  return [item, ...items.filter((x) => x.id !== item.id)].slice(0, max);
}

export function withObjective(s: LocalState, o: SavedObjective): LocalState {
  return { ...s, teacher: { ...s.teacher, objectives: upsert(s.teacher.objectives, o, MAX_OBJECTIVES) } };
}

export function withoutObjective(s: LocalState, id: string): LocalState {
  return { ...s, teacher: { ...s.teacher, objectives: s.teacher.objectives.filter((x) => x.id !== id) } };
}

export function withPlan(s: LocalState, p: LessonPlan): LocalState {
  return { ...s, teacher: { ...s.teacher, plans: upsert(s.teacher.plans, p, MAX_PLANS) } };
}

export function withoutPlan(s: LocalState, id: string): LocalState {
  return { ...s, teacher: { ...s.teacher, plans: s.teacher.plans.filter((x) => x.id !== id) } };
}

export function withRubric(s: LocalState, r: Rubric): LocalState {
  return { ...s, teacher: { ...s.teacher, rubrics: upsert(s.teacher.rubrics, r, MAX_RUBRICS) } };
}

export function withoutRubric(s: LocalState, id: string): LocalState {
  return { ...s, teacher: { ...s.teacher, rubrics: s.teacher.rubrics.filter((x) => x.id !== id) } };
}

export function withDemoChecklist(s: LocalState, ids: string[]): LocalState {
  return { ...s, teacher: { ...s.teacher, demoChecklist: [...new Set(ids)].slice(0, 100) } };
}
