/**
 * Classroom strategies for the activity planner. These are widely used,
 * well-documented strategies; the mathematics examples are written by
 * MathMentor and checked in tests where they contain a claim.
 */

export type StrategyPurpose = "motivation" | "concept" | "practice" | "assessment" | "review";
export type Grouping = "individual" | "pairs" | "small groups" | "whole class";

export interface TeachingStrategy {
  id: string;
  name: string;
  grouping: Grouping;
  minutes: [number, number];
  purposes: StrategyPurpose[];
  summary: string;
  steps: string[];
  mathExample: string;
  tips: string[];
}

export const PURPOSE_LABEL: Record<StrategyPurpose, string> = {
  motivation: "Motivation",
  concept: "Developing concepts",
  practice: "Practice",
  assessment: "Formative assessment",
  review: "Review",
};

export const teachingStrategies: TeachingStrategy[] = [
  {
    id: "think-pair-share",
    name: "Think-Pair-Share",
    grouping: "pairs",
    minutes: [5, 10],
    purposes: ["motivation", "concept", "review"],
    summary: "Every learner thinks alone, talks it through with a partner, then pairs share with the class.",
    steps: [
      "Pose one open question and give 1–2 minutes of silent thinking time.",
      "Learners discuss their ideas with a seatmate.",
      "Call on several pairs to share; record different answers on the board.",
    ],
    mathExample: "“Is the product of two negative numbers positive or negative? Give an example and a reason.” (Example: $(-3)(-4) = 12$.)",
    tips: ["Insist on the silent thinking time — it lets slower thinkers form an idea.", "Ask pairs to share their partner's idea, not their own."],
  },
  {
    id: "error-analysis",
    name: "Error analysis",
    grouping: "pairs",
    minutes: [10, 15],
    purposes: ["concept", "practice", "assessment"],
    summary: "Learners find, explain, and fix a mistake in a worked solution.",
    steps: [
      "Show a worked solution that contains one common error.",
      "Learners locate the error and explain why it is wrong.",
      "They write the corrected solution and check it.",
    ],
    mathExample: "“A student wrote $(x + 3)^2 = x^2 + 9$. Find and fix the error.” (Correct: $x^2 + 6x + 9$; check with $x = 1$: $16 \\ne 10$.)",
    tips: ["Use errors you actually see in learners' work.", "Ask for a numerical check that exposes the error."],
  },
  {
    id: "card-sort",
    name: "Card sort (matching)",
    grouping: "small groups",
    minutes: [10, 20],
    purposes: ["concept", "practice"],
    summary: "Groups match cards showing the same idea in different representations.",
    steps: [
      "Prepare cards: equations, graphs, tables, and verbal descriptions.",
      "Groups sort the cards into matching sets.",
      "Each group justifies one set to the class.",
    ],
    mathExample: "Match $y = 2x + 1$ with the table $(0, 1), (1, 3), (2, 5)$, a line with slope 2 and $y$-intercept 1, and “start at 1 and add 2 each step.”",
    tips: ["Include one card with no match to promote checking.", "Collect one justification per group in writing."],
  },
  {
    id: "gallery-walk",
    name: "Gallery walk",
    grouping: "small groups",
    minutes: [15, 25],
    purposes: ["practice", "review"],
    summary: "Groups post solutions around the room, then rotate to check and comment on other groups' work.",
    steps: [
      "Each group solves a different problem on manila paper.",
      "Post the solutions on the walls.",
      "Groups rotate every few minutes, checking each solution and writing a comment or question.",
      "Discuss common strengths and errors as a class.",
    ],
    mathExample: "Each group solves the same system of equations by a different method (graphing, substitution, elimination); the gallery compares methods.",
    tips: ["Give a comment format, e.g. “I agree because… / I wonder why…”.", "Set a visible timer for each rotation."],
  },
  {
    id: "jigsaw",
    name: "Jigsaw",
    grouping: "small groups",
    minutes: [25, 40],
    purposes: ["concept"],
    summary: "Members of home groups become experts on one part, then teach it to their home group.",
    steps: [
      "Form home groups; give each member a different subtopic.",
      "Members with the same subtopic meet as an expert group and master it.",
      "Experts return home and teach their part.",
      "Check every learner on every part with a short quiz.",
    ],
    mathExample: "Methods of solving quadratic equations: factoring, completing the square, the quadratic formula, and graphing.",
    tips: ["Give expert groups a short guide sheet with a worked example.", "Assess individually so each member is accountable."],
  },
  {
    id: "four-corners",
    name: "Four corners",
    grouping: "whole class",
    minutes: [5, 10],
    purposes: ["assessment", "review"],
    summary: "Learners move to the corner labeled with their answer to a multiple-choice question and defend it.",
    steps: [
      "Label the corners A, B, C, and D.",
      "Show a question with four choices; learners walk to their answer.",
      "Each corner explains its reasoning; learners may switch corners.",
      "Reveal and discuss the answer.",
    ],
    mathExample: "“Which is equal to $2^3 \\cdot 2^4$? A. $2^7$  B. $2^{12}$  C. $4^7$  D. $4^{12}$” (Answer: A.)",
    tips: ["Write distractors from real misconceptions.", "Ask someone who switched corners what changed their mind."],
  },
  {
    id: "relay",
    name: "Solution relay",
    grouping: "small groups",
    minutes: [10, 15],
    purposes: ["practice"],
    summary: "Group members take turns doing one step of a multi-step problem, checking the previous step first.",
    steps: [
      "Give each group one multi-step problem on a sheet.",
      "The first member writes one step and passes the sheet.",
      "Each next member checks the previous step, fixes it if needed, and adds one step.",
      "Groups verify the final answer.",
    ],
    mathExample: "Solve $3(x - 2) + 4 = 2x + 5$: distribute, combine like terms, isolate $x$, and check ($x = 7$: $3(5) + 4 = 19 = 2(7) + 5$).",
    tips: ["Reward accuracy over speed.", "Ask for a final check by substitution."],
  },
  {
    id: "number-talk",
    name: "Number talk",
    grouping: "whole class",
    minutes: [10, 15],
    purposes: ["motivation", "concept"],
    summary: "Learners compute mentally, then share and compare strategies while the teacher records them.",
    steps: [
      "Show one computation; learners solve it mentally and signal when ready.",
      "Collect answers without judging them.",
      "Learners explain strategies; record each one on the board.",
      "Compare which strategies are efficient and why they work.",
    ],
    mathExample: "$18 \\times 5$: $(20 \\times 5) - (2 \\times 5) = 90$, or $9 \\times 10 = 90$.",
    tips: ["Keep pencils down — the point is mental reasoning.", "Name strategies after the learners who shared them."],
  },
  {
    id: "exit-ticket",
    name: "Exit ticket",
    grouping: "individual",
    minutes: [3, 5],
    purposes: ["assessment"],
    summary: "One to three short items at the end of the lesson show who met the objective.",
    steps: [
      "Write 1–3 items aligned with the lesson objective.",
      "Learners answer on a slip before leaving.",
      "Sort the slips into “got it”, “almost”, and “not yet” to plan the next lesson.",
    ],
    mathExample: "“Find the slope of the line through $(1, 2)$ and $(3, 8)$.” (Answer: $\\frac{8 - 2}{3 - 1} = 3$.)",
    tips: ["Keep it short enough to finish in five minutes.", "Use the results the next day — learners notice."],
  },
];
