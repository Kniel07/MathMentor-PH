import { labHref } from "@/lib/math/lab-link";
import type { Lesson } from "@/types/curriculum";

export const riemannSumsLesson: Lesson = {
  slug: "riemann-sums-and-the-definite-integral",
  departmentSlug: "calculus",
  subjectSlug: "calculus-ii-integral-calculus",
  moduleSlug: "definite-integrals",
  title: "Riemann Sums and the Definite Integral",
  summaryLine:
    "Approximate areas with left, right, and midpoint sums, define the definite integral as their limit, and use signed area and basic properties.",
  stage: "college",
  difficulty: "intermediate",
  estimatedMinutes: 45,
  reviewStatus: "in_review",
  standards: [
    {
      frameworkCode: "DEPED_K12",
      code: null,
      description:
        "Riemann sums and the definite integral — Senior High School Basic Calculus (STEM strand); also integral calculus in BSEd Mathematics. Competency codes to be verified.",
      verified: false,
    },
  ],
  objectives: [
    "Compute left, right, and midpoint Riemann sums for a function on an interval.",
    "Explain the definite integral as the limit of Riemann sums.",
    "Interpret a definite integral as signed area and evaluate simple integrals with geometry.",
    "Apply basic properties of definite integrals.",
  ],
  introduction:
    "How much water flowed through a pipe in an hour if the flow rate kept changing? If the rate were constant, you would just multiply rate × time. When it changes, chop the hour into short pieces, treat the rate as constant on each piece, and add up. Making the pieces thinner and thinner gives the exact total — the **definite integral**.",
  concept:
    "Divide $[a, b]$ into $n$ subintervals of equal width $$\\Delta x = \\frac{b - a}{n}, \\qquad x_i = a + i\\,\\Delta x \\quad (i = 0, 1, \\ldots, n).$$ On each subinterval, choose a sample point $x_i^*$ and form a rectangle of height $f(x_i^*)$ and width $\\Delta x$. The **Riemann sum** is $$\\sum_{i=1}^{n} f(x_i^*)\\,\\Delta x.$$ Common choices are the **left** endpoint ($x_{i-1}$), the **right** endpoint ($x_i$), and the **midpoint** ($\\frac{x_{i-1} + x_i}{2}$). For an increasing function, left sums underestimate and right sums overestimate the area.\n\nAs $n \\to \\infty$ the sums approach a single number when $f$ is continuous, called the **definite integral**: $$\\int_a^b f(x)\\,dx = \\lim_{n \\to \\infty} \\sum_{i=1}^{n} f(x_i^*)\\,\\Delta x.$$\n\nThe integral measures **signed area**: area above the $x$-axis counts as positive and area below counts as negative.",
  definitions: [
    { term: "Partition", meaning: "The points $a = x_0 < x_1 < \\cdots < x_n = b$ dividing $[a, b]$ into subintervals." },
    { term: "Riemann sum", meaning: "$\\sum f(x_i^*)\\,\\Delta x$: the total area of rectangles built on the subintervals." },
    { term: "Definite integral", meaning: "$\\int_a^b f(x)\\,dx$, the limit of Riemann sums as $n \\to \\infty$." },
    { term: "Signed area", meaning: "Area above the $x$-axis minus area below it." },
  ],
  formulas: [
    { name: "Width and partition points", latex: "\\Delta x = \\frac{b - a}{n}, \\qquad x_i = a + i\\,\\Delta x", description: "$n$ subintervals use $n + 1$ partition points." },
    { name: "Definite integral", latex: "\\int_a^b f(x)\\,dx = \\lim_{n \\to \\infty} \\sum_{i=1}^{n} f(x_i^*)\\,\\Delta x", description: "For continuous $f$, every choice of sample points gives the same limit." },
    {
      name: "Properties",
      latex: "\\int_a^c f = \\int_a^b f + \\int_b^c f, \\quad \\int_a^b k f = k\\int_a^b f, \\quad \\int_b^a f = -\\int_a^b f",
      description: "Additivity, constant multiples, and reversing the limits.",
    },
    { name: "Sum of squares", latex: "\\sum_{i=1}^{n} i^2 = \\frac{n(n + 1)(2n + 1)}{6}", description: "Used to evaluate the limit in Example 2." },
  ],
  examples: [
    {
      title: "Left, right, and midpoint sums",
      problem: "Approximate $\\int_0^2 x^2\\,dx$ with $n = 4$ using left, right, and midpoint sums.",
      steps: [
        { action: "Find the width and partition.", latex: "\\Delta x = \\frac{2 - 0}{4} = 0.5; \\quad 0,\\ 0.5,\\ 1,\\ 1.5,\\ 2", justification: "" },
        { action: "Left sum: use $0, 0.5, 1, 1.5$.", latex: "L_4 = 0.5\\,(0 + 0.25 + 1 + 2.25) = 1.75", justification: "" },
        { action: "Right sum: use $0.5, 1, 1.5, 2$.", latex: "R_4 = 0.5\\,(0.25 + 1 + 2.25 + 4) = 3.75", justification: "" },
        { action: "Midpoint sum: use $0.25, 0.75, 1.25, 1.75$.", latex: "M_4 = 0.5\\,(0.0625 + 0.5625 + 1.5625 + 3.0625) = 2.625", justification: "" },
      ],
      answer: "$L_4 = 1.75$, $R_4 = 3.75$, $M_4 = 2.625$",
      verification: "The exact value is $\\frac{8}{3} \\approx 2.667$. Since $x^2$ is increasing on $[0, 2]$, $L_4 < \\frac{8}{3} < R_4$ ✓, and the midpoint sum is closest ✓.",
    },
    {
      title: "The integral as a limit",
      problem: "Use right sums to find $\\int_0^1 x^2\\,dx$ exactly.",
      steps: [
        { action: "Set up the right sum with $\\Delta x = \\frac{1}{n}$ and $x_i = \\frac{i}{n}$.", latex: "R_n = \\sum_{i=1}^{n} \\left(\\frac{i}{n}\\right)^2 \\frac{1}{n} = \\frac{1}{n^3} \\sum_{i=1}^{n} i^2", justification: "" },
        { action: "Apply the sum-of-squares formula.", latex: "R_n = \\frac{n(n + 1)(2n + 1)}{6n^3} = \\frac{(n + 1)(2n + 1)}{6n^2}", justification: "" },
        { action: "Take the limit.", latex: "\\lim_{n \\to \\infty} \\frac{2n^2 + 3n + 1}{6n^2} = \\frac{2}{6} = \\frac{1}{3}", justification: "Divide numerator and denominator by $n^2$." },
      ],
      answer: "$\\displaystyle\\int_0^1 x^2\\,dx = \\frac{1}{3}$",
      verification: "$R_{10} = \\frac{11 \\cdot 21}{600} = 0.385$ and $R_{100} = \\frac{101 \\cdot 201}{60000} = 0.33835$, approaching $0.333\\ldots$ ✓.",
    },
    {
      title: "Signed area with geometry",
      problem: "Evaluate $\\int_{-1}^{2} x\\,dx$ using areas.",
      steps: [
        { action: "Below the axis: a triangle on $[-1, 0]$.", latex: "-\\tfrac{1}{2}(1)(1) = -\\tfrac{1}{2}", justification: "Counts as negative." },
        { action: "Above the axis: a triangle on $[0, 2]$.", latex: "\\tfrac{1}{2}(2)(2) = 2", justification: "" },
        { action: "Add the signed areas.", latex: "-\\tfrac{1}{2} + 2 = \\tfrac{3}{2}", justification: "" },
      ],
      answer: "$\\tfrac{3}{2}$",
      verification: "The total (unsigned) area is $\\frac{1}{2} + 2 = \\frac{5}{2}$, which differs from the integral — the integral subtracts the part below the axis ✓.",
    },
    {
      title: "Using properties",
      problem: "If $\\int_0^3 f(x)\\,dx = 5$ and $\\int_3^7 f(x)\\,dx = 2$, find $\\int_0^7 f(x)\\,dx$, $\\int_0^3 2f(x)\\,dx$, and $\\int_3^0 f(x)\\,dx$.",
      steps: [
        { action: "Additivity.", latex: "\\int_0^7 f = 5 + 2 = 7", justification: "" },
        { action: "Constant multiple.", latex: "\\int_0^3 2f = 2(5) = 10", justification: "" },
        { action: "Reversing the limits.", latex: "\\int_3^0 f = -5", justification: "" },
      ],
      answer: "$7$, $10$, and $-5$",
      verification: "Each result follows directly from one property in the formula list ✓.",
    },
  ],
  labLink: {
    href: labHref({ tool: "integral", f: "x^2", a: 0, b: 2, n: 4, method: "left" }),
    label: "Open the Riemann sums explorer",
    description: "Start from Example 1 and increase n to watch the left, right, and midpoint sums close in on $\\frac{8}{3}$.",
  },
  commonMistakes: [
    { mistake: "Using the right endpoint $b$ in a left sum (or $a$ in a right sum).", correction: "A left sum uses $x_0, \\ldots, x_{n-1}$; a right sum uses $x_1, \\ldots, x_n$." },
    { mistake: "Computing $\\Delta x$ as $\\frac{b - a}{n + 1}$ because there are $n + 1$ points.", correction: "$n$ subintervals have width $\\frac{b - a}{n}$." },
    { mistake: "Treating the integral as total area when the graph dips below the axis.", correction: "The integral is signed area; for total area, integrate $|f(x)|$." },
  ],
  applications: [
    "**Accumulation:** total water flow, distance from velocity, or rainfall from a varying rate.",
    "**Numerical integration:** calculators and software use refined sums (midpoint, trapezoid, Simpson) when no formula is available.",
    "**Probability and statistics:** areas under density curves give probabilities.",
  ],
  practice: [
    { id: "rs-p1", prompt: "Find $\\Delta x$ for $[1, 5]$ divided into $n = 8$ subintervals.", difficulty: "beginner", choices: ["$0.5$", "$\\tfrac{4}{9}$", "$2$", "$0.8$"], correctIndex: 0, explanation: "$\\frac{5 - 1}{8} = 0.5$." },
    { id: "rs-p2", prompt: "Compute the left Riemann sum of $f(x) = x$ on $[0, 4]$ with $n = 4$.", difficulty: "beginner", choices: ["$10$", "$6$", "$8$", "$4$"], correctIndex: 1, explanation: "$\\Delta x = 1$ and left endpoints $0, 1, 2, 3$: sum $= 6$." },
    { id: "rs-p3", prompt: "Evaluate $\\int_0^3 2\\,dx$.", difficulty: "beginner", choices: ["$3$", "$2$", "$6$", "$5$"], correctIndex: 2, explanation: "A rectangle of height 2 and width 3 has area 6." },
    { id: "rs-p4", prompt: "Evaluate $\\int_0^4 x\\,dx$ using geometry.", difficulty: "intermediate", choices: ["$16$", "$4$", "$2$", "$8$"], correctIndex: 3, explanation: "A triangle with base 4 and height 4: $\\frac{1}{2}(4)(4) = 8$." },
  ],
  quiz: [
    { id: "rs-q1", prompt: "Compute the midpoint sum of $f(x) = x^2$ on $[0, 2]$ with $n = 2$.", difficulty: "intermediate", choices: ["$2.5$", "$1$", "$5$", "$2.25$"], correctIndex: 0, explanation: "$\\Delta x = 1$, midpoints $0.5$ and $1.5$: $1(0.25 + 2.25) = 2.5$." },
    { id: "rs-q2", prompt: "For a function that is increasing on $[a, b]$, the left Riemann sum", difficulty: "intermediate", choices: ["overestimates the integral", "underestimates the integral", "always equals the integral", "is always negative"], correctIndex: 1, explanation: "Each rectangle uses the smallest value on its subinterval, so it lies below the curve." },
    { id: "rs-q3", prompt: "Evaluate $\\int_{-2}^{2} x^3\\,dx$.", difficulty: "advanced", choices: ["$8$", "$16$", "$0$", "$4$"], correctIndex: 2, explanation: "$x^3$ is odd: the signed areas on $[-2, 0]$ and $[0, 2]$ cancel." },
    { id: "rs-q4", prompt: "Evaluate $\\int_0^2 (3 - x)\\,dx$ using geometry.", difficulty: "intermediate", choices: ["$6$", "$2$", "$3$", "$4$"], correctIndex: 3, explanation: "A trapezoid with parallel sides $f(0) = 3$ and $f(2) = 1$ and width 2: $\\frac{3 + 1}{2} \\cdot 2 = 4$." },
  ],
  summary: [
    "A Riemann sum adds rectangle areas $f(x_i^*)\\,\\Delta x$ with $\\Delta x = \\frac{b - a}{n}$.",
    "Left and right sums bracket the integral for a monotonic function; midpoint sums are usually closer.",
    "$\\int_a^b f(x)\\,dx$ is the limit of Riemann sums — the signed area under the curve.",
    "Integrals add over adjacent intervals, scale with constants, and change sign when the limits are reversed.",
  ],
};
