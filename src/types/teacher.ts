/**
 * Teacher Toolkit records. Stored on the device for now (LocalState.teacher);
 * shaped so they can move to Supabase tables (objectives, lesson_plans,
 * rubrics) owned by the signed-in user in the backend phase.
 */

export type BloomLevel = "remember" | "understand" | "apply" | "analyze" | "evaluate" | "create";

export interface SavedObjective {
  id: string;
  level: BloomLevel;
  verb: string;
  content: string;
  condition: string;
  criterion: string;
  /** The full sentence, as built when saved. */
  text: string;
  createdAt: string;
}

export type PlanTemplateId = "4as" | "5es" | "dll";
export type PlanStatus = "draft" | "reviewed";

export interface PlanSection {
  id: string;
  heading: string;
  minutes: number;
  text: string;
}

export interface LessonPlan {
  id: string;
  title: string;
  subjectArea: string;
  gradeLevel: string;
  durationMinutes: number;
  template: PlanTemplateId;
  /** One objective per entry. */
  objectives: string[];
  topic: string;
  references: string;
  materials: string;
  sections: PlanSection[];
  /** A plan is a draft until its author marks it reviewed; any edit makes it a draft again. */
  status: PlanStatus;
  /** Lesson the plan was started from, if any. */
  sourceLessonKey?: string;
  createdAt: string;
  updatedAt: string;
}

export interface RubricLevel {
  label: string;
  points: number;
}

export interface RubricCriterion {
  id: string;
  name: string;
  weight: number;
  /** One descriptor per level, in the same order as `Rubric.levels`. */
  descriptors: string[];
}

export interface Rubric {
  id: string;
  title: string;
  /** Highest level first. */
  levels: RubricLevel[];
  criteria: RubricCriterion[];
  createdAt: string;
  updatedAt: string;
}

export interface TeacherData {
  objectives: SavedObjective[];
  plans: LessonPlan[];
  rubrics: Rubric[];
  /** Ids of checked items in the demonstration-preparation checklist. */
  demoChecklist: string[];
}
