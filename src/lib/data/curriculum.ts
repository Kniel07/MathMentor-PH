import { departments } from "@/content/departments";
import { frameworks } from "@/content/frameworks";
import { lessons } from "@/content/lessons";
import { buildSearchIndex, type SearchEntry } from "@/lib/search/curriculum-search";
import type { Department, EducationStage, Lesson, Subject } from "@/types/curriculum";

/**
 * Curriculum repository. In the initial phase it reads typed static
 * content; in the backend phase this module is re-implemented against
 * Supabase with the same function signatures.
 */

export const STAGE_LABEL: Record<EducationStage, string> = {
  foundational: "Foundations",
  junior_high: "Junior High School",
  senior_high: "Senior High School",
  college: "College (BSEd Math)",
  supplementary: "Supplementary",
};

export function getDepartments(): Department[] {
  return departments;
}

export function getDepartment(slug: string): Department | undefined {
  return departments.find((d) => d.slug === slug);
}

export function getSubject(departmentSlug: string, subjectSlug: string): Subject | undefined {
  return getDepartment(departmentSlug)?.subjects.find((s) => s.slug === subjectSlug);
}

export function getLesson(departmentSlug: string, subjectSlug: string, lessonSlug: string): Lesson | undefined {
  return lessons.find(
    (l) => l.departmentSlug === departmentSlug && l.subjectSlug === subjectSlug && l.slug === lessonSlug,
  );
}

export function getLessons(): Lesson[] {
  return lessons;
}

export function lessonKey(l: Pick<Lesson, "departmentSlug" | "subjectSlug" | "slug">): string {
  return `${l.departmentSlug}/${l.subjectSlug}/${l.slug}`;
}

export function topicKey(l: Pick<Lesson, "departmentSlug" | "subjectSlug" | "moduleSlug">): string {
  return `${l.departmentSlug}/${l.subjectSlug}/${l.moduleSlug}`;
}

export function lessonHref(l: Pick<Lesson, "departmentSlug" | "subjectSlug" | "slug">): string {
  return `/curriculum/${l.departmentSlug}/${l.subjectSlug}/${l.slug}`;
}

/** Human-readable name for a topic key, e.g. "Intermediate Algebra · Quadratic formula". */
export function describeTopic(key: string): string {
  const [d, s, m] = key.split("/");
  const subject = getSubject(d, s);
  const mod = subject?.modules.find((x) => x.slug === m);
  return subject && mod ? `${subject.name} · ${mod.title}` : key;
}

export function getFrameworks() {
  return frameworks;
}

export function curriculumStats() {
  const subjects = departments.flatMap((d) => d.subjects);
  return {
    departments: departments.length,
    subjects: subjects.length,
    topics: subjects.reduce((n, s) => n + s.modules.length, 0),
    lessons: lessons.length,
  };
}

export function countLessonsInSubject(departmentSlug: string, subjectSlug: string): number {
  return lessons.filter((l) => l.departmentSlug === departmentSlug && l.subjectSlug === subjectSlug).length;
}

export function countLessonsInDepartment(departmentSlug: string): number {
  return lessons.filter((l) => l.departmentSlug === departmentSlug).length;
}

/** Search index over subjects, topics, and authored lessons (filtered client-side). */
export function getSearchIndex(): SearchEntry[] {
  return buildSearchIndex(departments, lessons);
}
