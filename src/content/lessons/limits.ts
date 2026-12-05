import { labHref } from "@/lib/math/lab-link";
import type { Lesson } from "@/types/curriculum";

export const limitsLesson: Lesson = {
  slug: "introduction-to-limits",
  departmentSlug: "calculus",
  subjectSlug: "calculus-i-differential-calculus",
  moduleSlug: "limits",
  title: "Introduction to Limits",
  summaryLine:
    "Understand limits numerically and graphically, evaluate them by substitution, factoring, and rationalizing, and decide when a limit does not exist.",
  stage: "college",
  difficulty: "intermediate",
  estimatedMinutes: 40,
  reviewStatus: "in_review",
  standards: [
    {
      frameworkCode: "DEPED_K12",
      code: null,
      description:
        "Limits of functions — Senior High School Basic Calculus (STEM strand); also Calculus I in BSEd Mathematics. Competency codes to be verified.",
      verified: false,
    },
  ],
  objectives: [
    "Describe what $\\lim_{x \\to c} f(x) = L$ means, using tables and graphs.",
    "Evaluate limits by direct substitution when the function is defined and well-behaved at $c$.",
    "Resolve the indeterminate form $\\frac{0}{0}$ by factoring or rationalizing.",
    "Use one-sided limits to decide whether a limit exists.",
  ],
  introduction:
    "A speedometer shows your speed *at an instant*, yet speed is distance divided by time — and in an instant no time passes. Calculus resolves this puzzle with **limits**: we look at what happens as the time interval gets closer and closer to zero, without ever reaching it. Limits are the foundation of both derivatives and integrals.",
  concept:
    "We write $$\\lim_{x \\to c} f(x) = L$$ if $f(x)$ gets arbitrarily close to $L$ whenever $x$ is close enough to $c$ (but not equal to $c$). The value $f(c)$ itself does not matter — $f$ need not even be defined at $c$.\n\n**One-sided limits.** $\\lim_{x \\to c^-} f(x)$ uses only $x < c$, and $\\lim_{x \\to c^+} f(x)$ uses only $x > c$. The (two-sided) limit exists exactly when both one-sided limits exist and are equal.\n\n**Direct substitution.** For polynomials, and for rational functions where the denominator is not zero, the limit equals the function value: just substitute $x = c$.\n\n**Indeterminate form $\\frac{0}{0}$.** If substitution gives $\\frac{0}{0}$, the limit is not yet determined — it could be any number, or fail to exist. Simplify first: **factor** and cancel the common factor, or **rationalize** expressions with square roots, then substitute.\n\n**Limit laws.** Limits of sums, differences, products, and constant multiples are the sums, differences, products, and multiples of the limits; the limit of a quotient is the quotient of the limits provided the denominator's limit is not zero.\n\nA famous limit that cannot be found by algebra alone is $\\lim_{x \\to 0} \\frac{\\sin x}{x} = 1$ (with $x$ in radians), which a table of values makes convincing.",
  definitions: [
    { term: "Limit", meaning: "$\\lim_{x \\to c} f(x) = L$: the values $f(x)$ approach $L$ as $x$ approaches $c$ (with $x \\neq c$)." },
    { term: "One-sided limit", meaning: "A limit taken only from the left ($x \\to c^-$) or only from the right ($x \\to c^+$)." },
    { term: "Indeterminate form", meaning: "An expression such as $\\frac{0}{0}$ obtained by substitution that does not by itself determine the limit." },
    { term: "Removable discontinuity (hole)", meaning: "A point where the limit exists but the function is undefined or has a different value." },
  ],
  formulas: [
    {
      name: "Existence of a limit",
      latex: "\\lim_{x \\to c} f(x) = L \\iff \\lim_{x \\to c^-} f(x) = L = \\lim_{x \\to c^+} f(x)",
      description: "Both one-sided limits must exist and agree.",
    },
    {
      name: "Quotient law",
      latex: "\\lim_{x \\to c} \\frac{f(x)}{g(x)} = \\frac{\\lim_{x \\to c} f(x)}{\\lim_{x \\to c} g(x)}",
      description: "Valid only when $\\lim_{x \\to c} g(x) \\neq 0$.",
    },
    { name: "A special limit", latex: "\\lim_{x \\to 0} \\frac{\\sin x}{x} = 1", description: "With $x$ measured in radians." },
  ],
  examples: [
    {
      title: "Direct substitution",
      problem: "Evaluate $\\displaystyle\\lim_{x \\to 1} (x^2 + 3x)$.",
      steps: [
        { action: "The function is a polynomial, so substitute $x = 1$.", latex: "1^2 + 3(1) = 4", justification: "Polynomials are continuous everywhere." },
      ],
      answer: "$4$",
      verification: "At $x = 0.999$: $0.998001 + 2.997 = 3.995001$; at $x = 1.001$: $1.002001 + 3.003 = 4.005001$ — both close to 4 ✓.",
    },
    {
      title: "Factoring a 0/0 form",
      problem: "Evaluate $\\displaystyle\\lim_{x \\to 2} \\frac{x^2 - 4}{x - 2}$.",
      steps: [
        { action: "Try substitution.", latex: "\\frac{4 - 4}{2 - 2} = \\frac{0}{0}", justification: "Indeterminate: simplify first." },
        { action: "Factor the numerator and cancel.", latex: "\\frac{(x - 2)(x + 2)}{x - 2} = x + 2 \\quad (x \\neq 2)", justification: "Cancelling is allowed because the limit ignores $x = 2$ itself." },
        { action: "Substitute into the simplified form.", latex: "\\lim_{x \\to 2} (x + 2) = 4", justification: "" },
      ],
      answer: "$4$",
      verification: "Table: $x = 1.9 \\to 3.9$, $1.99 \\to 3.99$, $2.01 \\to 4.01$, $2.1 \\to 4.1$ — approaching 4 from both sides ✓. The graph is the line $y = x + 2$ with a hole at $(2, 4)$.",
    },
    {
      title: "Rationalizing",
      problem: "Evaluate $\\displaystyle\\lim_{x \\to 3} \\frac{\\sqrt{x + 1} - 2}{x - 3}$.",
      steps: [
        { action: "Substitution gives $\\frac{0}{0}$; multiply by the conjugate.", latex: "\\frac{\\sqrt{x + 1} - 2}{x - 3} \\cdot \\frac{\\sqrt{x + 1} + 2}{\\sqrt{x + 1} + 2} = \\frac{(x + 1) - 4}{(x - 3)(\\sqrt{x + 1} + 2)}", justification: "$(p - q)(p + q) = p^2 - q^2$." },
        { action: "Cancel $x - 3$.", latex: "= \\frac{1}{\\sqrt{x + 1} + 2} \\quad (x \\neq 3)", justification: "$(x + 1) - 4 = x - 3$." },
        { action: "Substitute.", latex: "\\frac{1}{\\sqrt{4} + 2} = \\frac{1}{4}", justification: "" },
      ],
      answer: "$\\tfrac{1}{4}$",
      verification: "At $x = 3.001$: $\\frac{\\sqrt{4.001} - 2}{0.001} \\approx 0.24998$ ✓.",
    },
    {
      title: "A limit found from a table",
      problem: "Estimate $\\displaystyle\\lim_{x \\to 0} \\frac{\\sin x}{x}$ ($x$ in radians).",
      steps: [
        { action: "Substitution gives $\\frac{0}{0}$, and algebra does not simplify it. Build a table.", latex: "x = \\pm 0.1:\\ 0.998334, \\qquad x = \\pm 0.01:\\ 0.999983", justification: "$\\frac{\\sin x}{x}$ is even, so both sides give the same values." },
        { action: "Read the trend.", latex: "\\frac{\\sin x}{x} \\to 1", justification: "The values approach 1 from below on both sides." },
      ],
      answer: "$1$",
      verification: "This is a standard result, proved with the squeeze theorem ✓. The graph shows a hole at $(0, 1)$: the function is undefined at 0 but the limit is 1.",
    },
    {
      title: "A limit that does not exist",
      problem: "Evaluate $\\displaystyle\\lim_{x \\to 0} \\frac{|x|}{x}$.",
      steps: [
        { action: "From the right, $|x| = x$.", latex: "\\lim_{x \\to 0^+} \\frac{x}{x} = 1", justification: "" },
        { action: "From the left, $|x| = -x$.", latex: "\\lim_{x \\to 0^-} \\frac{-x}{x} = -1", justification: "" },
        { action: "Compare.", latex: "1 \\neq -1", justification: "The one-sided limits disagree." },
      ],
      answer: "The limit does not exist.",
      verification: "At $x = 0.001$ the value is 1 and at $x = -0.001$ it is $-1$, however close to 0 we go ✓.",
    },
  ],
  visual: {
    kind: "plot",
    alt: "Graph of y equals sine x over x, a wave that peaks near height 1 at x equals 0, with an open circle at the point (0, 1) showing the function is undefined there.",
    x: [-10, 10],
    y: [-0.5, 1.3],
    curves: [{ expr: "sin(x)/x", label: "y = sin(x) / x" }],
    points: [{ x: 0, y: 1, label: "(0, 1) not on the graph", hollow: true }],
    caption:
      "$y = \\frac{\\sin x}{x}$ is undefined at $x = 0$ (open circle), yet $\\lim_{x \\to 0} \\frac{\\sin x}{x} = 1$: the limit depends on nearby values, not on $f(0)$.",
  },
  labLink: {
    href: labHref({ tool: "derivative", f: "x^2", a: 1 }),
    label: "Open the secant explorer",
    description: "Watch secant slopes of $y = x^2$ approach a limit as h shrinks to 0 — the limit that defines the derivative.",
  },
  commonMistakes: [
    { mistake: "Concluding that a limit is 0 or does not exist because substitution gives $\\frac{0}{0}$.", correction: "$\\frac{0}{0}$ is indeterminate: factor, rationalize, or use a table before deciding." },
    { mistake: "Thinking $\\lim_{x \\to c} f(x)$ must equal $f(c)$.", correction: "The limit depends only on values near $c$. They are equal only when $f$ is continuous at $c$." },
    { mistake: "Using degrees in $\\lim_{x \\to 0} \\frac{\\sin x}{x} = 1$.", correction: "The result holds for radians. In degrees the limit is $\\frac{\\pi}{180}$." },
    { mistake: "Checking only one side.", correction: "A two-sided limit needs the left and right limits to agree." },
  ],
  applications: [
    "**Instantaneous velocity:** average velocity over shorter and shorter intervals approaches the velocity at an instant.",
    "**Derivatives:** $f'(x)$ is defined as the limit of difference quotients.",
    "**Integrals:** the definite integral is the limit of Riemann sums.",
  ],
  practice: [
    { id: "lim-p1", prompt: "Evaluate $\\displaystyle\\lim_{x \\to 5} (2x + 1)$.", difficulty: "beginner", choices: ["$11$", "$10$", "$6$", "Does not exist"], correctIndex: 0, explanation: "Direct substitution: $2(5) + 1 = 11$." },
    { id: "lim-p2", prompt: "Evaluate $\\displaystyle\\lim_{x \\to 4} \\frac{x^2 - 16}{x - 4}$.", difficulty: "intermediate", choices: ["$0$", "$8$", "$4$", "Does not exist"], correctIndex: 1, explanation: "$\\frac{(x - 4)(x + 4)}{x - 4} = x + 4 \\to 8$." },
    { id: "lim-p3", prompt: "Evaluate $\\displaystyle\\lim_{x \\to 1} \\frac{x^3 - 1}{x - 1}$.", difficulty: "intermediate", choices: ["$0$", "$1$", "$3$", "Does not exist"], correctIndex: 2, explanation: "$x^3 - 1 = (x - 1)(x^2 + x + 1)$, so the limit is $1 + 1 + 1 = 3$." },
    { id: "lim-p4", prompt: "Evaluate $\\displaystyle\\lim_{x \\to 0^+} \\frac{|x|}{x}$.", difficulty: "beginner", choices: ["$-1$", "$0$", "Does not exist", "$1$"], correctIndex: 3, explanation: "For $x > 0$, $|x| = x$, so the quotient is 1." },
  ],
  quiz: [
    { id: "lim-q1", prompt: "Evaluate $\\displaystyle\\lim_{x \\to 9} \\frac{\\sqrt{x} - 3}{x - 9}$.", difficulty: "advanced", choices: ["$\\tfrac{1}{6}$", "$0$", "$\\tfrac{1}{3}$", "Does not exist"], correctIndex: 0, explanation: "$x - 9 = (\\sqrt{x} - 3)(\\sqrt{x} + 3)$, so the quotient is $\\frac{1}{\\sqrt{x} + 3} \\to \\frac{1}{6}$." },
    { id: "lim-q2", prompt: "If $\\lim_{x \\to c^-} f(x) = 3$ and $\\lim_{x \\to c^+} f(x) = 5$, then $\\lim_{x \\to c} f(x)$ is", difficulty: "beginner", choices: ["$4$", "Does not exist", "$3$", "$5$"], correctIndex: 1, explanation: "The one-sided limits differ, so the two-sided limit does not exist." },
    { id: "lim-q3", prompt: "Evaluate $\\displaystyle\\lim_{x \\to 0} \\frac{3x^2 + x}{x}$.", difficulty: "intermediate", choices: ["$0$", "$3$", "$1$", "Does not exist"], correctIndex: 2, explanation: "$\\frac{x(3x + 1)}{x} = 3x + 1 \\to 1$." },
    { id: "lim-q4", prompt: "Let $f(x) = x + 1$ for $x \\neq 2$ and $f(2) = 7$. Find $\\lim_{x \\to 2} f(x)$.", difficulty: "intermediate", choices: ["$7$", "$5$", "Does not exist", "$3$"], correctIndex: 3, explanation: "Near $x = 2$ (but not at it), $f(x) = x + 1 \\to 3$. The value $f(2) = 7$ does not affect the limit." },
  ],
  summary: [
    "$\\lim_{x \\to c} f(x)$ describes values near $c$, not the value at $c$.",
    "Substitute first; if you get $\\frac{0}{0}$, factor or rationalize and try again.",
    "A limit exists only if the left and right limits agree.",
    "$\\lim_{x \\to 0} \\frac{\\sin x}{x} = 1$ in radians.",
  ],
};
