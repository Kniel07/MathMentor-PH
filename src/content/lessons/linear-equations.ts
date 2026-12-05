import type { Lesson } from "@/types/curriculum";

export const linearEquationsLesson: Lesson = {
  slug: "solving-linear-equations-in-one-variable",
  departmentSlug: "algebra",
  subjectSlug: "elementary-algebra",
  moduleSlug: "linear-equations",
  title: "Solving Linear Equations in One Variable",
  summaryLine:
    "Use the properties of equality to isolate the variable, clear fractions, and recognize equations with no solution or infinitely many.",
  stage: "junior_high",
  difficulty: "beginner",
  estimatedMinutes: 30,
  reviewStatus: "in_review",
  standards: [
    {
      frameworkCode: "DEPED_K12",
      code: null,
      description:
        "Linear equations in one variable — Junior High School algebra. Grade placement and competency code to be verified against the current MATATAG / K to 12 issuance.",
      verified: false,
    },
  ],
  objectives: [
    "State and apply the addition and multiplication properties of equality.",
    "Solve linear equations with variables on both sides, grouping symbols, and fractions.",
    "Identify equations that are identities (all real numbers) or contradictions (no solution).",
    "Solve a literal equation (formula) for a specified variable.",
    "Check every solution by substitution.",
  ],
  introduction:
    "An equation is a balance: whatever you do to one side you must do to the other. Linear equations — those whose variable appears only to the first power — are the first equations learners solve systematically, and the same balancing logic carries into every later topic, from systems of equations to calculus. For a future teacher, explaining *why* each step is allowed matters as much as getting the answer.",
  concept:
    "A **linear equation in one variable** can be written as $ax + b = c$ with $a \\neq 0$. Its solution is the value of $x$ that makes the statement true.\n\nTwo properties justify every step:\n\n**Addition property of equality:** if $p = q$, then $p + r = q + r$ for any real $r$ (this includes subtracting).\n\n**Multiplication property of equality:** if $p = q$, then $pr = qr$ for any real $r$; dividing by a *nonzero* number is allowed for the same reason.\n\nA reliable order of work is: (1) clear fractions by multiplying both sides by the LCD, (2) remove grouping symbols with the distributive property, (3) collect variable terms on one side and constants on the other, (4) divide by the coefficient of the variable, (5) check.\n\nIf the variable terms cancel, look at what remains. A true statement such as $6 = 6$ means **every** real number is a solution (an *identity*). A false statement such as $6 = 5$ means there is **no** solution (a *contradiction*).",
  definitions: [
    { term: "Linear equation", meaning: "An equation that can be written as $ax + b = c$ with $a \\neq 0$." },
    { term: "Solution", meaning: "A value of the variable that makes the equation a true statement." },
    { term: "Equivalent equations", meaning: "Equations with exactly the same solution set." },
    { term: "Identity", meaning: "An equation true for every real number, e.g. $2(x + 3) = 2x + 6$." },
    { term: "Contradiction", meaning: "An equation with no solution, e.g. $2(x + 3) = 2x + 5$." },
    { term: "Literal equation", meaning: "An equation with several letters, such as a formula, solved for one of them." },
  ],
  formulas: [
    { name: "Addition property of equality", latex: "p = q \\;\\Rightarrow\\; p + r = q + r", description: "Add or subtract the same quantity on both sides." },
    { name: "Multiplication property of equality", latex: "p = q \\;\\Rightarrow\\; pr = qr", description: "Multiply both sides by the same quantity; divide only by a nonzero number." },
    { name: "Solution of $ax + b = c$", latex: "x = \\dfrac{c - b}{a}, \\quad a \\neq 0", description: "The general solution of a linear equation in one variable." },
  ],
  examples: [
    {
      title: "A two-step equation",
      problem: "Solve $3x - 7 = 11$.",
      steps: [
        { action: "Add 7 to both sides.", latex: "3x = 18", justification: "Addition property of equality." },
        { action: "Divide both sides by 3.", latex: "x = 6", justification: "Multiplication property of equality (dividing by the nonzero number 3)." },
      ],
      answer: "$x = 6$",
      verification: "$3(6) - 7 = 18 - 7 = 11$ ✓",
    },
    {
      title: "Variables on both sides",
      problem: "Solve $5x + 3 = 2x - 9$.",
      steps: [
        { action: "Subtract $2x$ from both sides.", latex: "3x + 3 = -9", justification: "Collect the variable terms on one side." },
        { action: "Subtract 3 from both sides.", latex: "3x = -12", justification: "Collect the constants on the other side." },
        { action: "Divide by 3.", latex: "x = -4", justification: "Multiplication property of equality." },
      ],
      answer: "$x = -4$",
      verification: "Left: $5(-4) + 3 = -17$. Right: $2(-4) - 9 = -17$ ✓",
    },
    {
      title: "Clearing fractions",
      problem: "Solve $\\dfrac{x}{3} + \\dfrac{x - 1}{2} = 4$.",
      steps: [
        { action: "Multiply every term by the LCD, 6.", latex: "6 \\cdot \\frac{x}{3} + 6 \\cdot \\frac{x - 1}{2} = 6 \\cdot 4", justification: "Multiplication property of equality; the LCD of 3 and 2 is 6." },
        { action: "Simplify each product.", latex: "2x + 3(x - 1) = 24", justification: "Each denominator divides 6 exactly." },
        { action: "Distribute and combine like terms.", latex: "5x - 3 = 24", justification: "Distributive property." },
        { action: "Add 3, then divide by 5.", latex: "x = \\frac{27}{5}", justification: "Properties of equality." },
      ],
      answer: "$x = \\tfrac{27}{5} = 5.4$",
      verification: "$\\tfrac{5.4}{3} + \\tfrac{4.4}{2} = 1.8 + 2.2 = 4$ ✓",
    },
    {
      title: "An identity and a contradiction",
      problem: "Solve (a) $2(x + 3) = 2x + 6$ and (b) $2(x + 3) = 2x + 5$.",
      steps: [
        { action: "Distribute in (a).", latex: "2x + 6 = 2x + 6 \\;\\Rightarrow\\; 6 = 6", justification: "Subtracting $2x$ leaves a statement that is always true." },
        { action: "Distribute in (b).", latex: "2x + 6 = 2x + 5 \\;\\Rightarrow\\; 6 = 5", justification: "Subtracting $2x$ leaves a statement that is never true." },
      ],
      answer: "(a) every real number is a solution. (b) there is no solution.",
      verification: "In (a), try $x = 0$ and $x = 10$: both sides equal 6 and 26 respectively ✓. In (b) the left side is always 1 more than the right side ✓.",
    },
  ],
  commonMistakes: [
    { mistake: "Distributing a negative incorrectly: $-(x - 4) = -x - 4$.", correction: "The negative multiplies every term: $-(x - 4) = -x + 4$." },
    { mistake: "Multiplying only some terms by the LCD.", correction: "Every term on both sides — including whole numbers — is multiplied by the LCD." },
    { mistake: "\"Moving\" a term across the equals sign without changing its sign.", correction: "Think \"subtract from both sides\" rather than \"move\"; the sign change then follows automatically." },
    { mistake: "Writing $x = 0$ as the answer to a contradiction such as $6 = 5$.", correction: "If the variable disappears and a false statement remains, the equation has **no** solution." },
  ],
  applications: [
    "**Budgeting:** a ₱500 load allowance with a fixed ₱99 plan and ₱8 per extra text leads to $99 + 8t = 500$.",
    "**Formulas:** solving $A = \\tfrac{1}{2}bh$ for $h$ gives $h = \\tfrac{2A}{b}$, used to find the height of a triangle from its area.",
    "**Conversions:** $F = \\tfrac{9}{5}C + 32$ solved for $C$ converts Fahrenheit readings to Celsius.",
  ],
  practice: [
    { id: "le-p1", prompt: "Solve $4x + 5 = 21$.", difficulty: "beginner", choices: ["$x = 4$", "$x = 6.5$", "$x = 16$", "$x = -4$"], correctIndex: 0, explanation: "Subtract 5: $4x = 16$. Divide by 4: $x = 4$." },
    { id: "le-p2", prompt: "Solve $7 - 2x = 15$.", difficulty: "beginner", choices: ["$x = 4$", "$x = -4$", "$x = 11$", "$x = -11$"], correctIndex: 1, explanation: "Subtract 7: $-2x = 8$. Divide by $-2$: $x = -4$. Check: $7 - 2(-4) = 15$ ✓." },
    { id: "le-p3", prompt: "Solve $3(x - 2) = 2(x + 1)$.", difficulty: "intermediate", choices: ["$x = 4$", "$x = -8$", "$x = 8$", "$x = 1$"], correctIndex: 2, explanation: "$3x - 6 = 2x + 2$, so $x = 8$. Check: $3(6) = 18 = 2(9)$ ✓." },
    { id: "le-p4", prompt: "Which equation has no solution?", difficulty: "intermediate", choices: ["$3x + 1 = 3x - 4$", "$3x + 1 = 2x - 4$", "$3(x + 1) = 3x + 3$", "$3x = 0$"], correctIndex: 0, explanation: "Subtracting $3x$ from $3x + 1 = 3x - 4$ leaves $1 = -4$, which is false." },
  ],
  quiz: [
    { id: "le-q1", prompt: "Solve $\\dfrac{x}{4} - 2 = 1$.", difficulty: "beginner", choices: ["$x = 4$", "$x = 12$", "$x = -4$", "$x = \\tfrac{3}{4}$"], correctIndex: 1, explanation: "Add 2: $\\frac{x}{4} = 3$. Multiply by 4: $x = 12$." },
    { id: "le-q2", prompt: "Solve $0.5x + 1.2 = 3.7$.", difficulty: "beginner", choices: ["$x = 1.25$", "$x = 9.8$", "$x = 5$", "$x = 2.5$"], correctIndex: 2, explanation: "Subtract 1.2: $0.5x = 2.5$. Divide by 0.5: $x = 5$." },
    { id: "le-q3", prompt: "Solve $2(3x - 1) - 4 = 5x + 3$.", difficulty: "intermediate", choices: ["$x = 9$", "$x = 3$", "$x = -9$", "$x = 1$"], correctIndex: 0, explanation: "$6x - 2 - 4 = 5x + 3 \\Rightarrow 6x - 6 = 5x + 3 \\Rightarrow x = 9$. Check: $2(26) - 4 = 48 = 5(9) + 3$ ✓." },
    { id: "le-q4", prompt: "Solve $A = \\tfrac{1}{2}bh$ for $h$.", difficulty: "intermediate", choices: ["$h = \\tfrac{A}{2b}$", "$h = 2Ab$", "$h = \\tfrac{2A}{b}$", "$h = \\tfrac{b}{2A}$"], correctIndex: 2, explanation: "Multiply both sides by 2: $2A = bh$. Divide by $b$ (with $b \\neq 0$): $h = \\frac{2A}{b}$." },
  ],
  summary: [
    "Every step is justified by the addition or multiplication property of equality.",
    "Clear fractions with the LCD, distribute, collect like terms, then divide.",
    "If the variable cancels: a true statement means all real numbers; a false statement means no solution.",
    "Always check by substituting into the original equation.",
  ],
};
