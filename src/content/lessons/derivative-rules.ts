import { labHref } from "@/lib/math/lab-link";
import type { Lesson } from "@/types/curriculum";

export const derivativeRulesLesson: Lesson = {
  slug: "power-rule-and-basic-derivative-rules",
  departmentSlug: "calculus",
  subjectSlug: "calculus-i-differential-calculus",
  moduleSlug: "derivative-rules",
  title: "The Power Rule and Basic Derivative Rules",
  summaryLine:
    "Differentiate polynomials and power functions with the constant, power, constant-multiple, and sum rules, and use derivatives for tangent lines and velocity.",
  stage: "college",
  difficulty: "intermediate",
  estimatedMinutes: 40,
  reviewStatus: "in_review",
  standards: [
    {
      frameworkCode: "DEPED_K12",
      code: null,
      description: "Rules of differentiation — Senior High School Basic Calculus (STEM strand); also Calculus I in BSEd Mathematics. Competency codes to be verified.",
      verified: false,
    },
    {
      frameworkCode: "CHED_CMO_75_2017",
      code: null,
      description: "Differential calculus content for BSEd Mathematics. Course mapping to be verified against the program's curriculum.",
      verified: false,
    },
  ],
  objectives: [
    "Compute a derivative from the limit definition for a simple polynomial.",
    "Apply the constant, power, constant-multiple, and sum/difference rules.",
    "Rewrite radicals and reciprocals as powers before differentiating.",
    "Find the equation of a tangent line.",
    "Interpret the derivative of position as velocity.",
  ],
  introduction:
    "The derivative measures how fast a quantity changes at an instant — the slope of a curve at a point, the velocity of a moving object, the marginal cost of producing one more item. Computing every derivative from the limit definition would be slow, so we derive a few rules once and then use them everywhere.",
  concept:
    "The **derivative** of $f$ at $x$ is $$f'(x) = \\lim_{h \\to 0} \\frac{f(x + h) - f(x)}{h},$$ the limit of slopes of secant lines, which is the slope of the tangent line.\n\nFor $f(x) = x^2$: $\\frac{(x + h)^2 - x^2}{h} = \\frac{2xh + h^2}{h} = 2x + h$, which approaches $2x$ as $h \\to 0$. So $\\frac{d}{dx}x^2 = 2x$.\n\nThe same pattern holds for every real exponent — the **power rule**: $\\frac{d}{dx}x^n = nx^{n - 1}$. Combined with three structural rules, it differentiates every polynomial:\n\n- **Constant rule:** the derivative of a constant is $0$ (a horizontal line has slope 0).\n- **Constant multiple rule:** $\\frac{d}{dx}[c\\,f(x)] = c\\,f'(x)$.\n- **Sum/difference rule:** differentiate term by term.\n\nTo use the power rule on radicals and reciprocals, first rewrite them as powers: $\\sqrt{x} = x^{1/2}$ and $\\frac{1}{x^2} = x^{-2}$.\n\nThese rules do **not** apply to products or compositions term by term; those need the product and chain rules, studied next.",
  definitions: [
    { term: "Derivative", meaning: "$f'(x) = \\lim_{h \\to 0} \\frac{f(x + h) - f(x)}{h}$, when the limit exists." },
    { term: "Tangent line", meaning: "The line through $(a, f(a))$ with slope $f'(a)$." },
    { term: "Differentiable", meaning: "A function is differentiable at $a$ if $f'(a)$ exists." },
    { term: "Velocity", meaning: "The derivative of position with respect to time, $v(t) = s'(t)$." },
  ],
  formulas: [
    { name: "Power rule", latex: "\\frac{d}{dx}\\,x^n = n\\,x^{n-1}", description: "For any real exponent $n$ (where defined)." },
    { name: "Constant and constant-multiple rules", latex: "\\frac{d}{dx}\\,c = 0, \\qquad \\frac{d}{dx}\\,[c\\,f(x)] = c\\,f'(x)", description: "A constant has slope 0; a constant factor stays in front of the derivative." },
    { name: "Sum and difference rule", latex: "\\frac{d}{dx}\\,[f(x) \\pm g(x)] = f'(x) \\pm g'(x)", description: "Differentiate term by term." },
    { name: "Tangent line at $x = a$", latex: "y - f(a) = f'(a)\\,(x - a)", description: "Point-slope form." },
  ],
  examples: [
    {
      title: "A polynomial",
      problem: "Differentiate $f(x) = 3x^4 - 5x^2 + 7x - 2$.",
      steps: [
        { action: "Differentiate term by term.", latex: "f'(x) = 3(4x^3) - 5(2x) + 7(1) - 0", justification: "Sum/difference, constant multiple, power, and constant rules." },
        { action: "Simplify.", latex: "f'(x) = 12x^3 - 10x + 7", justification: "" },
      ],
      answer: "$f'(x) = 12x^3 - 10x + 7$",
      verification: "Numerical check at $x = 1$: $\\frac{f(1.001) - f(0.999)}{0.002} \\approx 9.000$, and $f'(1) = 12 - 10 + 7 = 9$ ✓.",
    },
    {
      title: "Radicals and reciprocals",
      problem: "Differentiate $g(x) = \\sqrt{x} + \\dfrac{1}{x^2}$ for $x > 0$.",
      steps: [
        { action: "Rewrite as powers.", latex: "g(x) = x^{1/2} + x^{-2}", justification: "$\\sqrt{x} = x^{1/2}$ and $\\frac{1}{x^2} = x^{-2}$." },
        { action: "Apply the power rule to each term.", latex: "g'(x) = \\tfrac{1}{2}x^{-1/2} - 2x^{-3}", justification: "$\\frac{1}{2} - 1 = -\\frac{1}{2}$ and $-2 - 1 = -3$." },
        { action: "Rewrite without negative exponents.", latex: "g'(x) = \\frac{1}{2\\sqrt{x}} - \\frac{2}{x^3}", justification: "" },
      ],
      answer: "$g'(x) = \\dfrac{1}{2\\sqrt{x}} - \\dfrac{2}{x^3}$",
      verification: "At $x = 1$: $g'(1) = 0.5 - 2 = -1.5$, and the symmetric difference quotient with $h = 0.001$ gives $\\approx -1.500$ ✓.",
    },
    {
      title: "A tangent line",
      problem: "Find the equation of the tangent line to $y = x^3 - 2x$ at $x = 1$.",
      steps: [
        { action: "Find the point of tangency.", latex: "y(1) = 1 - 2 = -1 \\;\\Rightarrow\\; (1, -1)", justification: "Substitute $x = 1$ into the function." },
        { action: "Find the slope.", latex: "y' = 3x^2 - 2, \\quad y'(1) = 1", justification: "Power and sum rules." },
        { action: "Use point-slope form.", latex: "y - (-1) = 1(x - 1) \\;\\Rightarrow\\; y = x - 2", justification: "" },
      ],
      answer: "$y = x - 2$",
      verification: "The line passes through $(1, -1)$ since $1 - 2 = -1$ ✓, and $x^3 - 2x - (x - 2) = (x - 1)^2(x + 2)$ has a double root at $x = 1$, confirming tangency ✓.",
    },
    {
      title: "Velocity and maximum height",
      problem: "A ball is thrown upward; its height in meters after $t$ seconds is $s(t) = -4.9t^2 + 19.6t + 1$. Find its velocity function, when it stops rising, and its maximum height.",
      steps: [
        { action: "Differentiate position.", latex: "v(t) = s'(t) = -9.8t + 19.6", justification: "Velocity is the derivative of position." },
        { action: "The ball stops rising when $v(t) = 0$.", latex: "-9.8t + 19.6 = 0 \\;\\Rightarrow\\; t = 2", justification: "At the top, the velocity changes from positive to negative." },
        { action: "Evaluate the height at $t = 2$.", latex: "s(2) = -19.6 + 39.2 + 1 = 20.6", justification: "" },
      ],
      answer: "$v(t) = -9.8t + 19.6$ m/s; it stops rising at $t = 2$ s at a maximum height of $20.6$ m.",
      verification: "$s(1.9) = 20.551$ and $s(2.1) = 20.551$, both less than $s(2) = 20.6$ ✓.",
    },
  ],
  visual: {
    kind: "plot",
    alt: "Graph of y equals x cubed minus 2 x and the dashed tangent line y equals x minus 2, which touches the curve at the point (1, negative 1).",
    x: [-2.5, 2.5],
    y: [-4, 4],
    curves: [
      { expr: "x^3 - 2*x", label: "y = x³ − 2x" },
      { expr: "x - 2", label: "tangent: y = x − 2", dashed: true },
    ],
    points: [{ x: 1, y: -1, label: "(1, −1)", labelPlacement: "below" }],
    caption: "The tangent line from Example 3 touches $y = x^3 - 2x$ at $(1, -1)$ with slope $y'(1) = 1$.",
  },
  labLink: {
    href: labHref({ tool: "derivative", f: "x^3 - 2x", a: 1 }),
    label: "Open the derivative explorer",
    description: "See the secant through $(1, -1)$ turn into the tangent $y = x - 2$ as h shrinks, and draw the graph of $y'$.",
  },
  commonMistakes: [
    { mistake: "Writing $\\frac{d}{dx}(7) = 1$ or $\\frac{d}{dx}(7) = 7$.", correction: "The derivative of any constant is $0$." },
    { mistake: "Differentiating a product factor by factor: $\\frac{d}{dx}(x^2 \\cdot x^3) = 2x \\cdot 3x^2$.", correction: "Simplify first: $x^2 \\cdot x^3 = x^5$, so the derivative is $5x^4$ (or use the product rule)." },
    { mistake: "Applying the power rule to $\\frac{1}{x^2}$ as if it were $x^2$.", correction: "Rewrite as $x^{-2}$; the derivative is $-2x^{-3}$." },
    { mistake: "Subtracting 1 from a negative exponent incorrectly: $\\frac{d}{dx}x^{-2} = -2x^{-1}$.", correction: "$-2 - 1 = -3$, so the derivative is $-2x^{-3}$." },
  ],
  applications: [
    "**Physics:** velocity and acceleration are first and second derivatives of position.",
    "**Economics:** marginal cost is the derivative of the cost function.",
    "**Optimization:** maxima and minima occur where the derivative is zero or undefined.",
  ],
  practice: [
    { id: "dr-p1", prompt: "Find $\\dfrac{d}{dx}\\,x^7$.", difficulty: "beginner", choices: ["$7x^6$", "$x^6$", "$7x^7$", "$6x^7$"], correctIndex: 0, explanation: "Power rule: $7x^{7-1} = 7x^6$." },
    { id: "dr-p2", prompt: "Find $\\dfrac{d}{dx}\\,(5x^3 - 4x)$.", difficulty: "beginner", choices: ["$15x^2 - 4x$", "$15x^2 - 4$", "$5x^2 - 4$", "$15x^3 - 4$"], correctIndex: 1, explanation: "$5(3x^2) - 4(1) = 15x^2 - 4$." },
    { id: "dr-p3", prompt: "Find $\\dfrac{d}{dx}\\left(\\dfrac{1}{x}\\right)$.", difficulty: "intermediate", choices: ["$\\ln x$", "$\\dfrac{1}{x^2}$", "$-\\dfrac{1}{x^2}$", "$0$"], correctIndex: 2, explanation: "$\\frac{1}{x} = x^{-1}$, so the derivative is $-x^{-2} = -\\frac{1}{x^2}$." },
    { id: "dr-p4", prompt: "What is the slope of the tangent line to $y = x^2$ at $x = 3$?", difficulty: "beginner", choices: ["$9$", "$3$", "$2$", "$6$"], correctIndex: 3, explanation: "$y' = 2x$, so the slope at $x = 3$ is $6$." },
  ],
  quiz: [
    { id: "dr-q1", prompt: "Find $f'(x)$ if $f(x) = 2\\sqrt{x}$.", difficulty: "intermediate", choices: ["$\\dfrac{1}{\\sqrt{x}}$", "$\\sqrt{x}$", "$\\dfrac{2}{\\sqrt{x}}$", "$4\\sqrt{x}$"], correctIndex: 0, explanation: "$2x^{1/2}$ has derivative $2 \\cdot \\frac{1}{2}x^{-1/2} = \\frac{1}{\\sqrt{x}}$." },
    { id: "dr-q2", prompt: "If $f(x) = x^4 - 3x^2 + 2$, find $f'(2)$.", difficulty: "intermediate", choices: ["$6$", "$20$", "$32$", "$44$"], correctIndex: 1, explanation: "$f'(x) = 4x^3 - 6x$, so $f'(2) = 32 - 12 = 20$." },
    { id: "dr-q3", prompt: "Which is the tangent line to $y = x^2$ at $(2, 4)$?", difficulty: "intermediate", choices: ["$y = 2x$", "$y = 4x$", "$y = 4x - 4$", "$y = 2x + 4$"], correctIndex: 2, explanation: "Slope $y'(2) = 4$; $y - 4 = 4(x - 2)$ gives $y = 4x - 4$." },
    { id: "dr-q4", prompt: "Find $\\dfrac{d}{dx}\\,(x^3 \\cdot x^2)$.", difficulty: "intermediate", choices: ["$6x^3$", "$6x$", "$5x^6$", "$5x^4$"], correctIndex: 3, explanation: "Simplify first: $x^3 \\cdot x^2 = x^5$, whose derivative is $5x^4$. Multiplying the separate derivatives ($3x^2 \\cdot 2x = 6x^3$) is wrong." },
  ],
  summary: [
    "$f'(x)$ is the limit of difference quotients — the slope of the tangent line.",
    "Power rule: $\\frac{d}{dx}x^n = nx^{n-1}$; constants differentiate to 0; constants factor out; sums go term by term.",
    "Rewrite roots and reciprocals as powers before differentiating.",
    "Tangent line: $y - f(a) = f'(a)(x - a)$; velocity is the derivative of position.",
  ],
};
