/**
 * Curriculum domain model. Mirrors the planned Supabase tables
 * (departments → subjects → modules → lessons → lesson_content) so that
 * static content can migrate 1:1 to the database in the backend phase.
 */

export type EducationStage =
  | "foundational"
  | "junior_high"
  | "senior_high"
  | "college"
  | "supplementary";

export type Difficulty = "beginner" | "intermediate" | "advanced" | "challenge";

/** Editorial state. Anything other than "approved" is shown with a review label. */
export type ReviewStatus = "draft" | "ai_unreviewed" | "in_review" | "approved";

export interface Department {
  code: string; // "A".."J"
  slug: string;
  name: string;
  description: string;
  icon: DepartmentIcon;
  subjects: Subject[];
}

export type DepartmentIcon =
  | "hash"
  | "variable"
  | "triangle"
  | "radian"
  | "chart-spline"
  | "chart-bar"
  | "sigma"
  | "graduation-cap"
  | "book-open-text"
  | "presentation";

export interface Subject {
  slug: string;
  name: string;
  description: string;
  stage: EducationStage;
  /** Topics (= modules). A module is the unit of mastery tracking. */
  modules: CurriculumModule[];
}

export interface CurriculumModule {
  slug: string;
  title: string;
  /** Slugs of lessons available in this module (content may not exist yet). */
  lessonSlugs?: string[];
}

export interface CurriculumFramework {
  code: string;
  name: string;
  issuer: string;
  appliesTo: EducationStage[];
  note: string;
}

/** A curriculum standard reference. `code` is null unless verified. */
export interface StandardReference {
  frameworkCode: string;
  code: string | null;
  description: string;
  verified: boolean;
}

export interface SolutionStep {
  /** What operation is performed. */
  action: string;
  /** The resulting math, in LaTeX. */
  latex: string;
  /** Why it is valid / which rule is applied. */
  justification: string;
}

export interface WorkedExample {
  title: string;
  problem: string; // markdown + LaTeX
  steps: SolutionStep[];
  answer: string;
  verification: string;
}

export interface Formula {
  name: string;
  latex: string;
  description: string;
}

export interface Definition {
  term: string;
  meaning: string;
}

export interface CommonMistake {
  mistake: string;
  correction: string;
}

export interface PracticeQuestion {
  id: string;
  prompt: string;
  difficulty: Difficulty;
  choices: string[];
  correctIndex: number;
  explanation: string;
}

/** The 12-section lesson model required by the product specification. */
export interface Lesson {
  slug: string;
  departmentSlug: string;
  subjectSlug: string;
  moduleSlug: string;
  title: string;
  summaryLine: string;
  stage: EducationStage;
  difficulty: Difficulty;
  estimatedMinutes: number;
  reviewStatus: ReviewStatus;
  standards: StandardReference[];
  objectives: string[];
  introduction: string;
  concept: string;
  definitions: Definition[];
  formulas: Formula[];
  examples: WorkedExample[];
  visual?: { caption: string; kind: "parabola-roots" };
  commonMistakes: CommonMistake[];
  applications: string[];
  practice: PracticeQuestion[];
  quiz: PracticeQuestion[];
  summary: string[];
}

export type WordProblemCategory =
  | "age"
  | "number"
  | "consecutive-integer"
  | "work"
  | "distance-speed-time"
  | "mixture"
  | "percentage"
  | "profit-loss"
  | "business"
  | "interest"
  | "geometry"
  | "motion"
  | "probability"
  | "statistics"
  | "trigonometry"
  | "calculus"
  | "optimization"
  | "modeling";

/** The 10-part structure every word problem must have. */
export interface WordProblem {
  slug: string;
  title: string;
  category: WordProblemCategory;
  difficulty: Difficulty;
  reviewStatus: ReviewStatus;
  statement: string;
  given: string[];
  unknown: string;
  variables: { symbol: string; meaning: string }[];
  translation: string;
  equation: string; // LaTeX
  steps: SolutionStep[];
  finalAnswer: string;
  verification: string;
  realWorldMeaning: string;
}
