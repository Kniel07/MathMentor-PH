import type { BloomLevel } from "@/types/teacher";

/**
 * Learning-objective builder logic. Levels follow the revised Bloom's
 * taxonomy (Anderson & Krathwohl, 2001); verbs are observable actions
 * suited to mathematics. Objectives use the ABCD model: Audience,
 * Behavior (verb + content), Condition, Degree (criterion).
 */

export const BLOOM_LEVELS: { id: BloomLevel; label: string; description: string; verbs: string[] }[] = [
  {
    id: "remember",
    label: "Remember",
    description: "Recall facts, terms, and formulas.",
    verbs: ["define", "identify", "list", "name", "recall", "recognize", "state"],
  },
  {
    id: "understand",
    label: "Understand",
    description: "Explain ideas and represent them in different ways.",
    verbs: ["classify", "compare", "describe", "explain", "give examples of", "illustrate", "interpret", "summarize"],
  },
  {
    id: "apply",
    label: "Apply",
    description: "Use a procedure in a given situation.",
    verbs: ["apply", "calculate", "compute", "demonstrate", "graph", "simplify", "solve", "use"],
  },
  {
    id: "analyze",
    label: "Analyze",
    description: "Break a problem into parts and see how they relate.",
    verbs: ["analyze", "differentiate", "distinguish", "examine", "organize", "relate"],
  },
  {
    id: "evaluate",
    label: "Evaluate",
    description: "Judge or justify using criteria.",
    verbs: ["assess", "critique", "defend", "judge", "justify", "verify"],
  },
  {
    id: "create",
    label: "Create",
    description: "Put ideas together into something new.",
    verbs: ["compose", "construct", "design", "devise", "formulate", "pose"],
  },
];

/** Verbs that describe states of mind and cannot be observed directly. */
export const VAGUE_VERBS = [
  "understand",
  "know",
  "learn",
  "appreciate",
  "realize",
  "grasp",
  "be familiar with",
  "be aware of",
  "master",
];

const ALL_VERBS = new Set(BLOOM_LEVELS.flatMap((l) => l.verbs.map((v) => v.split(" ")[0])));

export interface ObjectiveInput {
  verb: string;
  content: string;
  condition: string;
  criterion: string;
}

export type ObjectiveIssue = { severity: "error" | "warning" | "tip"; message: string };

/** Trims, collapses spaces, and drops a trailing period. */
export function tidy(text: string): string {
  return text.replace(/\s+/g, " ").trim().replace(/[.\s]+$/, "");
}

export function buildObjective({ verb, content, condition, criterion }: ObjectiveInput): string {
  const c = tidy(content);
  if (!c || !verb) return "";
  const cond = tidy(condition).replace(/^given\s+/i, "");
  const crit = tidy(criterion);
  const lead = cond ? `Given ${cond}, the learners should be able to` : "At the end of the lesson, the learners should be able to";
  return `${lead} ${verb} ${c}${crit ? ` ${crit}` : ""}.`;
}

export function checkObjective(input: ObjectiveInput): ObjectiveIssue[] {
  const issues: ObjectiveIssue[] = [];
  const content = tidy(input.content);
  if (!input.verb) issues.push({ severity: "error", message: "Choose an action verb." });
  if (!content) {
    issues.push({ severity: "error", message: "Describe what learners will act on, e.g. “quadratic equations by factoring”." });
    return issues;
  }
  const lower = content.toLowerCase();
  const first = lower.split(" ")[0];
  const vague = VAGUE_VERBS.find((v) => new RegExp(`\\b${v}\\b`).test(lower));
  if (vague) {
    issues.push({
      severity: "warning",
      message: `“${vague}” cannot be observed. Keep only observable actions: say what learners will do to show it.`,
    });
  } else if (ALL_VERBS.has(first)) {
    issues.push({
      severity: "warning",
      message: `The content starts with the verb “${first}”. Choose one verb above and write only what learners act on.`,
    });
  }
  if (/\b(and|then)\b/.test(lower) && [...ALL_VERBS].some((v) => new RegExp(`\\b(and|then) ${v}\\b`).test(lower))) {
    issues.push({ severity: "warning", message: "This objective has more than one action. Split it into separate objectives." });
  }
  if (!tidy(input.criterion)) {
    issues.push({ severity: "tip", message: "Add a criterion (degree) so you can tell when it is met, e.g. “with at least 80% accuracy”." });
  }
  if (!tidy(input.condition)) {
    issues.push({ severity: "tip", message: "Optional: add a condition, e.g. “a set of quadratic equations with integer roots”." });
  }
  return issues;
}

export function levelOfVerb(verb: string): BloomLevel | undefined {
  return BLOOM_LEVELS.find((l) => l.verbs.includes(verb))?.id;
}
