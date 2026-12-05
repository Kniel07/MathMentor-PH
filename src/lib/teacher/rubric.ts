import type { Rubric, RubricLevel } from "@/types/teacher";

/** Analytic rubrics: criteria × performance levels, with weighted scoring. */

export const DEFAULT_LEVELS: RubricLevel[] = [
  { label: "Exemplary", points: 4 },
  { label: "Proficient", points: 3 },
  { label: "Developing", points: 2 },
  { label: "Beginning", points: 1 },
];

export const MAX_CRITERIA = 10;

type Preset = { id: string; title: string; criteria: { name: string; descriptors: [string, string, string, string] }[] };

export const RUBRIC_PRESETS: Preset[] = [
  {
    id: "problem-solving",
    title: "Mathematical problem solving",
    criteria: [
      {
        name: "Understanding the problem",
        descriptors: [
          "Identifies all given information and what is asked; restates the problem accurately.",
          "Identifies most of the given information and what is asked.",
          "Identifies some given information; partly misreads what is asked.",
          "Misunderstands the problem or copies it without interpretation.",
        ],
      },
      {
        name: "Strategy and reasoning",
        descriptors: [
          "Chooses an efficient, valid strategy and justifies every step.",
          "Chooses a valid strategy; most steps are justified.",
          "Strategy is partly appropriate; reasoning has gaps.",
          "No clear strategy, or the reasoning is invalid.",
        ],
      },
      {
        name: "Accuracy",
        descriptors: [
          "All computations and the final answer are correct, with correct units.",
          "Minor computational errors that do not affect the method.",
          "Several errors lead to an incorrect answer.",
          "Major errors throughout; the answer is missing or unreasonable.",
        ],
      },
      {
        name: "Communication and notation",
        descriptors: [
          "Clear, organized solution with correct notation and a concluding statement.",
          "Mostly clear and organized; minor notation slips.",
          "Hard to follow; notation is often incorrect.",
          "Unorganized, or no explanation is given.",
        ],
      },
    ],
  },
  {
    id: "teaching-demo",
    title: "Teaching demonstration",
    criteria: [
      {
        name: "Objectives and lesson plan",
        descriptors: [
          "Objectives are specific and measurable; every activity and the assessment align with them.",
          "Objectives are measurable; most activities align with them.",
          "Objectives are vague or only partly reflected in the activities.",
          "Objectives are missing or unrelated to the activities.",
        ],
      },
      {
        name: "Mastery of content",
        descriptors: [
          "Explains concepts accurately and deeply; answers questions with correct, clear reasoning.",
          "Explains concepts accurately; answers most questions correctly.",
          "Some inaccuracies or shallow explanations.",
          "Frequent mathematical errors.",
        ],
      },
      {
        name: "Teaching strategies",
        descriptors: [
          "Uses varied, learner-centered strategies and representations suited to the topic.",
          "Uses appropriate strategies with some learner involvement.",
          "Relies mostly on lecture; limited learner involvement.",
          "Strategies are inappropriate for the topic or learners.",
        ],
      },
      {
        name: "Questioning and assessment",
        descriptors: [
          "Asks higher-order questions, checks understanding throughout, and gives useful feedback.",
          "Asks clear questions and checks understanding at key points.",
          "Questions are mostly recall; checks understanding rarely.",
          "Little or no questioning or assessment.",
        ],
      },
      {
        name: "Classroom management and time",
        descriptors: [
          "Smooth transitions; learners stay engaged; finishes within the planned time.",
          "Generally orderly; minor time overruns.",
          "Frequent disruptions or noticeable time problems.",
          "Loses control of the class or the time.",
        ],
      },
      {
        name: "Communication",
        descriptors: [
          "Clear voice and language, correct mathematical terms, and organized board work.",
          "Clear in most parts; board work is readable.",
          "Sometimes unclear; board work is disorganized.",
          "Difficult to follow.",
        ],
      },
    ],
  },
];

export function rubricFromPreset(presetId: string, id: string, now: string, newId: () => string): Rubric {
  const p = RUBRIC_PRESETS.find((x) => x.id === presetId);
  return {
    id,
    title: p?.title ?? "Untitled rubric",
    levels: DEFAULT_LEVELS.map((l) => ({ ...l })),
    criteria: p
      ? p.criteria.map((c) => ({ id: newId(), name: c.name, weight: 1, descriptors: [...c.descriptors] }))
      : [{ id: newId(), name: "", weight: 1, descriptors: DEFAULT_LEVELS.map(() => "") }],
    createdAt: now,
    updatedAt: now,
  };
}

export interface RubricScore {
  earned: number;
  possible: number;
  percent: number;
  /** True when every criterion has a level chosen. */
  complete: boolean;
}

/**
 * Weighted score: Σ weight × points of the chosen level, out of
 * Σ weight × the top level's points. Unscored criteria earn 0.
 */
export function scoreRubric(rubric: Pick<Rubric, "levels" | "criteria">, chosen: (number | null)[]): RubricScore {
  const top = Math.max(0, ...rubric.levels.map((l) => l.points));
  let earned = 0;
  let possible = 0;
  rubric.criteria.forEach((c, i) => {
    const w = Number.isFinite(c.weight) && c.weight > 0 ? c.weight : 0;
    possible += w * top;
    const level = chosen[i];
    if (level !== null && level !== undefined && rubric.levels[level]) earned += w * rubric.levels[level].points;
  });
  return {
    earned,
    possible,
    percent: possible === 0 ? 0 : Math.round((earned / possible) * 1000) / 10,
    complete: rubric.criteria.length > 0 && rubric.criteria.every((_, i) => chosen[i] !== null && chosen[i] !== undefined),
  };
}
