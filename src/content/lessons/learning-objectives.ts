import type { Lesson } from "@/types/curriculum";

export const learningObjectivesLesson: Lesson = {
  slug: "writing-measurable-learning-objectives",
  departmentSlug: "teaching-laboratory",
  subjectSlug: "lesson-planning-and-instructional-design",
  moduleSlug: "learning-objectives",
  title: "Writing Measurable Learning Objectives for Mathematics Lessons",
  summaryLine:
    "Write objectives with the ABCD model, classify them by the Revised Bloom's Taxonomy, and align them with activities and assessment.",
  stage: "college",
  difficulty: "intermediate",
  estimatedMinutes: 35,
  reviewStatus: "in_review",
  standards: [
    {
      frameworkCode: "CHED_CMO_75_2017",
      code: null,
      description: "Supports BSEd program outcomes on planning and designing instruction. Mapping to specific outcome statements to be verified.",
      verified: false,
    },
  ],
  objectives: [
    "Identify the four parts of an objective in the ABCD model.",
    "Rewrite vague objectives (\"understand\", \"know\", \"learn\") as observable, measurable ones.",
    "Classify mathematics objectives by the cognitive levels of the Revised Bloom's Taxonomy.",
    "Align an objective with a matching learning activity and assessment item.",
  ],
  introduction:
    "A lesson plan begins with what learners should be able to *do* by the end of the lesson. Clear objectives guide every later choice — the examples you select, the activity you design, and the questions you ask on the quiz. In demonstration teaching, evaluators often look first at whether the objectives are measurable and whether the assessment actually checks them.",
  concept:
    "**The ABCD model.** A well-written objective names the **A**udience (who), the **B**ehavior (an observable action verb), the **C**ondition (given what, or under what circumstances), and the **D**egree (how well — the criterion for success).\n\n*Example:* \"Given the lengths of two sides of a right triangle (C), Grade 8 learners (A) will compute the length of the third side (B) correctly in at least 4 of 5 items (D).\"\n\n**Observable verbs.** \"Understand\", \"know\", \"learn\", and \"appreciate\" describe things we cannot see directly. Replace them with verbs whose performance can be checked: *state, compute, solve, explain, compare, justify, construct, design*.\n\n**Revised Bloom's Taxonomy** (Anderson & Krathwohl, 2001) orders cognitive processes from lower to higher: **Remember**, **Understand**, **Apply**, **Analyze**, **Evaluate**, **Create**. A balanced lesson includes higher-order thinking (Analyze, Evaluate, Create), not only recall and routine computation.\n\n**Constructive alignment.** The objective, the learning activity, and the assessment must target the *same* behavior at the *same* cognitive level. An objective to *justify* a method is not assessed by a multiple-choice item that only asks for the final answer.",
  definitions: [
    { term: "Learning objective", meaning: "A statement of what learners will be able to do as a result of instruction." },
    { term: "ABCD model", meaning: "Audience, Behavior, Condition, Degree — the four parts of a complete objective." },
    { term: "Observable verb", meaning: "An action whose performance can be seen or checked, such as *solve* or *explain in writing*." },
    { term: "Revised Bloom's Taxonomy", meaning: "Six cognitive levels: Remember, Understand, Apply, Analyze, Evaluate, Create." },
    { term: "Constructive alignment", meaning: "Objectives, activities, and assessments that all target the same learning." },
  ],
  formulas: [
    { name: "Objective template (ABCD)", latex: "\\text{Objective} = \\text{Audience} + \\text{Behavior} + \\text{Condition} + \\text{Degree}", description: "All four parts make the objective measurable." },
    { name: "Alignment check", latex: "\\text{Objective level} = \\text{Activity level} = \\text{Assessment level}", description: "If the levels differ, revise the activity or the assessment." },
  ],
  examples: [
    {
      title: "Rewriting a vague objective",
      problem: "Improve the objective: \"Students will understand the Pythagorean theorem.\"",
      steps: [
        { action: "Name the audience.", latex: "\\text{A: Grade 8 learners}", justification: "Specify who the objective is for." },
        { action: "Replace \"understand\" with an observable behavior.", latex: "\\text{B: compute the length of the missing side}", justification: "Computing can be checked; \"understanding\" cannot be observed directly." },
        { action: "State the condition.", latex: "\\text{C: given two side lengths of a right triangle}", justification: "Tells what information learners receive." },
        { action: "Set the degree of success.", latex: "\\text{D: correctly in at least 4 of 5 items}", justification: "Defines what counts as mastery." },
      ],
      answer: "\"Given two side lengths of a right triangle, Grade 8 learners will compute the length of the missing side correctly in at least 4 of 5 items.\"",
      verification: "All four ABCD parts are present, and a 5-item quiz can measure the objective directly ✓.",
    },
    {
      title: "Classifying objectives by Bloom's level",
      problem: "Classify each objective about exponents: (1) list the laws of exponents; (2) explain why $a^0 = 1$ for $a \\neq 0$; (3) simplify $\\frac{x^5}{x^2}$; (4) compare two solution methods and identify the more efficient one; (5) judge whether a classmate's simplification is valid; (6) design a word problem modeled by exponential growth.",
      steps: [
        { action: "Recall and comprehension.", latex: "(1)\\ \\text{Remember}, \\quad (2)\\ \\text{Understand}", justification: "Listing is recall; explaining *why* shows understanding." },
        { action: "Using a procedure.", latex: "(3)\\ \\text{Apply}", justification: "A known rule is used in a familiar task." },
        { action: "Higher-order thinking.", latex: "(4)\\ \\text{Analyze}, \\quad (5)\\ \\text{Evaluate}, \\quad (6)\\ \\text{Create}", justification: "Comparing structures, judging with criteria, and producing something new." },
      ],
      answer: "Remember, Understand, Apply, Analyze, Evaluate, Create — one objective at each level.",
      verification: "Each verb (list, explain, simplify, compare, judge, design) matches the defining process of its level ✓.",
    },
    {
      title: "Checking alignment",
      problem: "Objective: \"Learners will justify each step in solving a linear equation using the properties of equality.\" Assessment: \"Solve $3x - 7 = 11$. Choose the answer: (a) 6 (b) 4 (c) −6 (d) 18.\" Is this aligned?",
      steps: [
        { action: "Identify the objective's behavior and level.", latex: "\\text{justify steps} \\;\\rightarrow\\; \\text{Evaluate/Understand}", justification: "Justifying requires stating reasons, not just results." },
        { action: "Identify what the assessment measures.", latex: "\\text{select final answer} \\;\\rightarrow\\; \\text{Apply (answer only)}", justification: "A correct choice could come from guessing or substitution, without any justification." },
        { action: "Revise the assessment.", latex: "\\text{Solve } 3x - 7 = 11 \\text{ and write the property that justifies each step.}", justification: "Now the item collects evidence of the stated behavior." },
      ],
      answer: "Not aligned. Revise the item so learners write a reason for each step.",
      verification: "The revised item's response (steps + properties) is exactly the behavior named in the objective ✓.",
    },
  ],
  commonMistakes: [
    { mistake: "Using unobservable verbs: \"understand\", \"know\", \"learn\", \"be familiar with\".", correction: "Use verbs whose performance can be checked: compute, explain in writing, construct, justify." },
    { mistake: "Writing teacher activities as objectives: \"To discuss the quadratic formula.\"", correction: "Objectives describe what **learners** will do, not what the teacher will do." },
    { mistake: "Packing several behaviors into one objective.", correction: "Write separate objectives so each can be assessed separately." },
    { mistake: "Writing only Remember- and Apply-level objectives.", correction: "Include at least one higher-order objective (Analyze, Evaluate, or Create)." },
    { mistake: "Assessing at a lower level than the objective.", correction: "Check alignment: the assessment must require the same behavior as the objective." },
  ],
  applications: [
    "**Daily lesson plans:** objectives at the top of each plan determine the activities and the evaluation at the end.",
    "**Demonstration teaching:** stating clear, measurable objectives at the start of a demo shows evaluators how you will judge success.",
    "**Test construction:** a table of specifications lists objectives against cognitive levels to plan a balanced examination.",
  ],
  practice: [
    { id: "lo-p1", prompt: "Which verb makes an objective measurable?", difficulty: "beginner", choices: ["Understand", "Appreciate", "Compute", "Know"], correctIndex: 2, explanation: "Computing produces work that can be checked; the others describe internal states." },
    { id: "lo-p2", prompt: "In \"Given a table of values, Grade 10 learners will identify the function as linear or quadratic with 90% accuracy,\" which part is the **condition**?", difficulty: "beginner", choices: ["Given a table of values", "Grade 10 learners", "identify the function as linear or quadratic", "with 90% accuracy"], correctIndex: 0, explanation: "The condition states what learners are given. The other parts are the audience, behavior, and degree." },
    { id: "lo-p3", prompt: "\"Design a word problem that can be solved with a system of two linear equations\" is at which Bloom's level?", difficulty: "intermediate", choices: ["Apply", "Analyze", "Evaluate", "Create"], correctIndex: 3, explanation: "Designing a new product is the defining process of Create." },
    { id: "lo-p4", prompt: "Which statement is written as a learner objective rather than a teacher activity?", difficulty: "beginner", choices: ["To discuss the laws of exponents", "To present examples of factoring", "Learners will factor trinomials of the form $x^2 + bx + c$ correctly in 8 of 10 items", "To motivate learners about statistics"], correctIndex: 2, explanation: "It names what learners will do, how, and how well; the others describe the teacher's actions." },
  ],
  quiz: [
    { id: "lo-q1", prompt: "\"Judge whether a given proof that the sum of two odd numbers is even is valid, and explain why\" is at which level?", difficulty: "intermediate", choices: ["Understand", "Apply", "Evaluate", "Remember"], correctIndex: 2, explanation: "Making a judgment against criteria (validity of a proof) is Evaluate." },
    { id: "lo-q2", prompt: "Which part of the ABCD model is missing in \"Learners will solve quadratic equations by factoring\"?", difficulty: "intermediate", choices: ["Behavior", "Degree", "Audience", "Nothing is missing"], correctIndex: 1, explanation: "No criterion for success is stated (e.g. \"in at least 4 of 5 items\"); the condition is also implicit." },
    { id: "lo-q3", prompt: "An objective asks learners to *explain* why the quadratic formula works. Which assessment is best aligned?", difficulty: "intermediate", choices: ["Ten multiple-choice items asking for roots", "A written explanation of the derivation by completing the square", "A timed drill on the discriminant", "Matching formulas to their names"], correctIndex: 1, explanation: "Only the written explanation collects evidence of the behavior *explain why*." },
    { id: "lo-q4", prompt: "Which list is ordered from lower to higher cognitive level?", difficulty: "beginner", choices: ["Apply, Remember, Create", "Analyze, Apply, Evaluate", "Remember, Apply, Evaluate", "Create, Analyze, Understand"], correctIndex: 2, explanation: "The order is Remember → Understand → Apply → Analyze → Evaluate → Create." },
  ],
  summary: [
    "A complete objective states Audience, Behavior, Condition, and Degree.",
    "Use observable verbs; avoid \"understand\", \"know\", and \"learn\" as behaviors.",
    "Revised Bloom's levels: Remember, Understand, Apply, Analyze, Evaluate, Create.",
    "Align objective, activity, and assessment to the same behavior and level.",
  ],
};
