import type { Department, EducationStage, Lesson } from "@/types/curriculum";

/**
 * Client-side curriculum search. The index is built on the server from the
 * static curriculum (a few hundred entries, a few tens of KB) and filtered in
 * the browser, so search also works offline. In the backend phase this can be
 * replaced by Postgres full-text search behind the same `SearchEntry` shape.
 */

export type SearchEntryKind = "lesson" | "topic" | "subject";

export interface SearchEntry {
  id: string;
  kind: SearchEntryKind;
  title: string;
  /** Where the entry sits, e.g. "Algebra › Intermediate Algebra". */
  context: string;
  href: string;
  stage: EducationStage;
  /** True when the entry has at least one authored lesson behind it. */
  hasLesson: boolean;
  /** Extra searchable text that is not displayed (normalized). */
  keywords: string;
  /** For lessons: the topic title, ranked like the entry's own title. */
  topicTitle?: string;
}

/** Lower-cases and strips diacritics so "función" matches "funcion". */
export function normalize(text: string): string {
  return text
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

export function buildSearchIndex(departments: Department[], lessons: Lesson[]): SearchEntry[] {
  const entries: SearchEntry[] = [];
  for (const d of departments) {
    for (const s of d.subjects) {
      const subjectHref = `/curriculum/${d.slug}/${s.slug}`;
      const subjectLessons = lessons.filter((l) => l.departmentSlug === d.slug && l.subjectSlug === s.slug);
      entries.push({
        id: `subject:${d.slug}/${s.slug}`,
        kind: "subject",
        title: s.name,
        context: d.name,
        href: subjectHref,
        stage: s.stage,
        hasLesson: subjectLessons.length > 0,
        keywords: normalize(`${d.name} ${s.description}`),
      });
      for (const m of s.modules) {
        const moduleLessons = subjectLessons.filter((l) => l.moduleSlug === m.slug);
        entries.push({
          id: `topic:${d.slug}/${s.slug}/${m.slug}`,
          kind: "topic",
          title: m.title,
          context: `${d.name} › ${s.name}`,
          href: `${subjectHref}#${m.slug}`,
          stage: s.stage,
          hasLesson: moduleLessons.length > 0,
          keywords: normalize(`${d.name} ${s.name}`),
        });
        for (const l of moduleLessons) {
          entries.push({
            id: `lesson:${d.slug}/${s.slug}/${l.slug}`,
            kind: "lesson",
            title: l.title,
            context: `${d.name} › ${s.name}`,
            href: `${subjectHref}/${l.slug}`,
            stage: l.stage,
            hasLesson: true,
            topicTitle: m.title,
            keywords: normalize(
              [m.title, s.name, d.name, l.summaryLine, ...l.definitions.map((x) => x.term), ...l.formulas.map((f) => f.name)].join(" "),
            ),
          });
        }
      }
    }
  }
  return entries;
}

function titleScore(title: string, words: string[], phrase: string): number {
  if (title.startsWith(phrase)) return 100;
  if (title.includes(phrase)) return 60;
  return 20 * words.filter((w) => title.includes(w)).length;
}

const KIND_RANK: Record<SearchEntryKind, number> = { lesson: 0, topic: 1, subject: 2 };

/**
 * Returns entries in which every query word appears in the title, context, or
 * keywords. Ranking: title matches before keyword-only matches, title prefixes
 * first, then lessons before topics before subjects, then entries with lessons.
 */
export function searchCurriculum(index: SearchEntry[], query: string, limit = 30): SearchEntry[] {
  const words = normalize(query).split(" ").filter(Boolean);
  if (words.length === 0) return [];
  const phrase = words.join(" ");

  const scored: { entry: SearchEntry; score: number; order: number }[] = [];
  index.forEach((entry, order) => {
    const titles = [entry.title, entry.topicTitle].filter((t) => t !== undefined).map(normalize);
    const haystack = `${titles.join(" ")} ${normalize(entry.context)} ${entry.keywords}`;
    if (!words.every((w) => haystack.includes(w))) return;
    let score = Math.max(...titles.map((title) => titleScore(title, words, phrase)));
    score += (2 - KIND_RANK[entry.kind]) * 5;
    if (entry.hasLesson) score += 3;
    scored.push({ entry, score, order });
  });

  return scored
    .sort((a, b) => b.score - a.score || a.order - b.order)
    .slice(0, limit)
    .map((s) => s.entry);
}
