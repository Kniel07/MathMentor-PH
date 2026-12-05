import { getDepartments, getLessons, lessonHref } from "./curriculum";
import { getWordProblems } from "./word-problems";

/**
 * Every page of the app. The service worker downloads these on install so
 * the whole curriculum works without a connection once the app is installed.
 */
export function getOfflineRoutes(): string[] {
  const core = [
    "/",
    "/dashboard",
    "/curriculum",
    "/word-problems",
    "/notebook",
    "/progress",
    "/settings",
    "/tutor",
    "/lab",
    "/exams",
    "/teacher-toolkit",
    "/teacher-toolkit/objectives",
    "/teacher-toolkit/lesson-plans",
    "/teacher-toolkit/quiz",
    "/teacher-toolkit/rubrics",
    "/teacher-toolkit/activities",
    "/teacher-toolkit/demo-prep",
    "/offline",
  ];
  const departments = getDepartments().flatMap((d) => [
    `/curriculum/${d.slug}`,
    ...d.subjects.map((s) => `/curriculum/${d.slug}/${s.slug}`),
  ]);
  const lessons = getLessons().map(lessonHref);
  const problems = getWordProblems().map((p) => `/word-problems/${p.slug}`);
  return [...core, ...departments, ...lessons, ...problems];
}
