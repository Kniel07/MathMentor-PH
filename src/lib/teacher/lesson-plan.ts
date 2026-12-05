import type { LessonPlan, PlanSection, PlanTemplateId } from "@/types/teacher";

/**
 * Lesson-plan templates and helpers. Templates name the procedure
 * sections of formats commonly used in Philippine teacher education; the
 * required format differs by school and by DepEd policy, so the UI asks
 * teachers to confirm it with their cooperating teacher.
 */

/** What a section is for; used to pre-fill it from a MathMentor lesson. */
type Role = "review" | "motivation" | "concept" | "examples" | "practice" | "apply" | "generalize" | "assess" | "extend" | "open";

interface TemplateSection {
  id: string;
  heading: string;
  guidance: string;
  /** Share of a 60-minute period. */
  minutes: number;
  roles: Role[];
}

export const PLAN_TEMPLATES: { id: PlanTemplateId; name: string; description: string; sections: TemplateSection[] }[] = [
  {
    id: "4as",
    name: "4A's (semi-detailed)",
    description: "Activity, Analysis, Abstraction, Application — common in BSEd practice teaching.",
    sections: [
      { id: "preliminary", heading: "Preliminary activities", guidance: "Review of the previous lesson and a short motivation.", minutes: 5, roles: ["review"] },
      { id: "activity", heading: "Activity", guidance: "A task or problem learners explore before formal instruction.", minutes: 10, roles: ["motivation"] },
      { id: "analysis", heading: "Analysis", guidance: "Guide questions that help learners make sense of the activity.", minutes: 10, roles: ["open"] },
      { id: "abstraction", heading: "Abstraction", guidance: "The concept, definitions, and procedures, with worked examples.", minutes: 15, roles: ["concept", "examples"] },
      { id: "application", heading: "Application", guidance: "Learners use the concept on new problems.", minutes: 10, roles: ["practice", "apply"] },
      { id: "evaluation", heading: "Evaluation", guidance: "Assessment aligned with each objective.", minutes: 10, roles: ["assess"] },
      { id: "assignment", heading: "Assignment", guidance: "Follow-up work or preparation for the next lesson.", minutes: 0, roles: ["extend"] },
    ],
  },
  {
    id: "5es",
    name: "5E model",
    description: "Engage, Explore, Explain, Elaborate, Evaluate — an inquiry-based sequence.",
    sections: [
      { id: "engage", heading: "Engage", guidance: "Capture interest and surface prior knowledge.", minutes: 5, roles: ["motivation"] },
      { id: "explore", heading: "Explore", guidance: "Learners investigate a problem in pairs or groups.", minutes: 15, roles: ["open"] },
      { id: "explain", heading: "Explain", guidance: "Learners share findings; the teacher formalizes the concept.", minutes: 15, roles: ["concept", "examples"] },
      { id: "elaborate", heading: "Elaborate", guidance: "Apply the concept to new and real-life situations.", minutes: 15, roles: ["practice", "apply"] },
      { id: "evaluate", heading: "Evaluate", guidance: "Check attainment of the objectives.", minutes: 10, roles: ["assess", "generalize"] },
    ],
  },
  {
    id: "dll",
    name: "Daily Lesson Log procedures (A–J)",
    description: "The ten procedure parts of the DepEd Daily Lesson Log format.",
    sections: [
      { id: "a", heading: "A. Reviewing the previous lesson or presenting the new lesson", guidance: "", minutes: 5, roles: ["review"] },
      { id: "b", heading: "B. Establishing a purpose for the lesson", guidance: "", minutes: 5, roles: ["motivation"] },
      { id: "c", heading: "C. Presenting examples/instances of the new lesson", guidance: "", minutes: 8, roles: ["examples"] },
      { id: "d", heading: "D. Discussing new concepts and practicing new skills #1", guidance: "", minutes: 10, roles: ["concept"] },
      { id: "e", heading: "E. Discussing new concepts and practicing new skills #2", guidance: "", minutes: 5, roles: ["open"] },
      { id: "f", heading: "F. Developing mastery (leads to formative assessment)", guidance: "", minutes: 8, roles: ["practice"] },
      { id: "g", heading: "G. Finding practical applications of concepts and skills in daily living", guidance: "", minutes: 5, roles: ["apply"] },
      { id: "h", heading: "H. Making generalizations and abstractions about the lesson", guidance: "", minutes: 4, roles: ["generalize"] },
      { id: "i", heading: "I. Evaluating learning", guidance: "", minutes: 10, roles: ["assess"] },
      { id: "j", heading: "J. Additional activities for application or remediation", guidance: "", minutes: 0, roles: ["extend"] },
    ],
  },
];

export const DURATION_OPTIONS = [30, 40, 45, 50, 60, 90, 120] as const;

/** The parts of a MathMentor lesson a plan can be started from. */
export interface PlanSourceLesson {
  key: string;
  title: string;
  subjectName: string;
  stageLabel: string;
  objectives: string[];
  introduction: string;
  concept: string;
  examples: { title: string; problem: string; answer: string }[];
  applications: string[];
  summary: string[];
  practice: { prompt: string; choices: string[]; correctIndex: number }[];
  quiz: { prompt: string; choices: string[]; correctIndex: number }[];
}

export const LETTERS = ["A", "B", "C", "D", "E", "F"];

function questionList(items: PlanSourceLesson["quiz"], intro: string): string {
  if (items.length === 0) return "";
  const qs = items.map((q, i) => `${i + 1}. ${q.prompt}\n${q.choices.map((c, j) => `   ${LETTERS[j]}. ${c}`).join("\n")}`);
  const key = items.map((q, i) => `${i + 1}. ${LETTERS[q.correctIndex]}`).join("  ");
  return `${intro}\n\n${qs.join("\n\n")}\n\nAnswer key: ${key}`;
}

function prefill(role: Role, l: PlanSourceLesson): string {
  switch (role) {
    case "motivation":
      return l.introduction;
    case "concept":
      return l.concept;
    case "examples":
      return l.examples
        .map((e, i) => `Example ${i + 1}: ${e.title}\n${e.problem}\nAnswer: ${e.answer}`)
        .join("\n\n");
    case "practice":
      return questionList(l.practice, "Practice items:");
    case "apply":
      return l.applications.map((a) => `- ${a}`).join("\n");
    case "generalize":
      return l.summary.map((s) => `- ${s}`).join("\n");
    case "assess":
      return questionList(l.quiz, "Quiz:");
    default:
      return "";
  }
}

/** Scales template minutes to a period length; the parts always add up exactly. */
export function allocateMinutes(shares: number[], duration: number): number[] {
  const total = shares.reduce((a, b) => a + b, 0);
  if (total === 0) return shares.map(() => 0);
  const raw = shares.map((m) => (m * duration) / total);
  const out = raw.map(Math.floor);
  let rest = duration - out.reduce((a, b) => a + b, 0);
  // Give leftover minutes to the parts with the largest remainders.
  const order = raw.map((r, i) => ({ i, frac: r - Math.floor(r) })).sort((a, b) => b.frac - a.frac);
  for (const { i } of order) {
    if (rest <= 0) break;
    if (shares[i] > 0) {
      out[i]++;
      rest--;
    }
  }
  return out;
}

export function createPlan(
  opts: { template: PlanTemplateId; durationMinutes: number; source?: PlanSourceLesson },
  id: string,
  now: string,
): LessonPlan {
  const t = PLAN_TEMPLATES.find((x) => x.id === opts.template) ?? PLAN_TEMPLATES[0];
  const minutes = allocateMinutes(
    t.sections.map((s) => s.minutes),
    opts.durationMinutes,
  );
  const l = opts.source;
  const sections: PlanSection[] = t.sections.map((s, i) => ({
    id: s.id,
    heading: s.heading,
    minutes: minutes[i],
    text: l
      ? s.roles
          .map((r) => prefill(r, l))
          .filter(Boolean)
          .join("\n\n")
      : "",
  }));
  return {
    id,
    title: l ? l.title : "",
    subjectArea: l ? l.subjectName : "Mathematics",
    gradeLevel: l ? l.stageLabel : "",
    durationMinutes: opts.durationMinutes,
    template: t.id,
    objectives: l ? [...l.objectives] : [""],
    topic: l ? l.title : "",
    references: l ? `MathMentor PH lesson “${l.title}” (content pending expert review)` : "",
    materials: "",
    sections,
    status: "draft",
    sourceLessonKey: l?.key,
    createdAt: now,
    updatedAt: now,
  };
}

export function templateGuidance(template: PlanTemplateId, sectionId: string): string {
  return PLAN_TEMPLATES.find((t) => t.id === template)?.sections.find((s) => s.id === sectionId)?.guidance ?? "";
}

export function plannedMinutes(plan: Pick<LessonPlan, "sections">): number {
  return plan.sections.reduce((a, s) => a + (Number.isFinite(s.minutes) ? s.minutes : 0), 0);
}

export type PlanIssue = { severity: "error" | "warning"; message: string };

export function checkPlan(plan: LessonPlan): PlanIssue[] {
  const issues: PlanIssue[] = [];
  if (!plan.title.trim()) issues.push({ severity: "error", message: "Give the plan a title." });
  if (!plan.objectives.some((o) => o.trim())) issues.push({ severity: "error", message: "Write at least one objective." });
  const used = plannedMinutes(plan);
  if (used > plan.durationMinutes)
    issues.push({ severity: "warning", message: `The parts add up to ${used} minutes, more than the ${plan.durationMinutes}-minute period.` });
  else if (used < plan.durationMinutes)
    issues.push({ severity: "warning", message: `The parts add up to ${used} of ${plan.durationMinutes} minutes.` });
  const empty = plan.sections.filter((s) => !s.text.trim()).map((s) => s.heading);
  if (empty.length > 0) issues.push({ severity: "warning", message: `Not written yet: ${empty.join("; ")}.` });
  return issues;
}

/** Plain-text (Markdown) export for copying into a word processor. */
export function planToMarkdown(plan: LessonPlan): string {
  const t = PLAN_TEMPLATES.find((x) => x.id === plan.template);
  const lines = [
    `# ${plan.title || "Untitled lesson plan"}`,
    "",
    `Subject: ${plan.subjectArea}  `,
    `Grade level: ${plan.gradeLevel}  `,
    `Duration: ${plan.durationMinutes} minutes  `,
    `Format: ${t?.name ?? plan.template}  `,
    `Status: ${plan.status === "reviewed" ? "Reviewed by the author" : "Draft"}`,
    "",
    "## I. Objectives",
    "",
    ...plan.objectives.filter((o) => o.trim()).map((o, i) => `${i + 1}. ${o.trim()}`),
    "",
    "## II. Subject matter",
    "",
    `Topic: ${plan.topic}  `,
    `References: ${plan.references}  `,
    `Materials: ${plan.materials}`,
    "",
    "## III. Procedure",
    "",
  ];
  for (const s of plan.sections) {
    lines.push(`### ${s.heading}${s.minutes ? ` (${s.minutes} min)` : ""}`, "", s.text.trim() || "—", "");
  }
  return lines.join("\n");
}
