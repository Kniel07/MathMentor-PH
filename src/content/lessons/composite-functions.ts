import type { Lesson } from "@/types/curriculum";

export const compositeFunctionsLesson: Lesson = {
  slug: "composition-of-functions",
  departmentSlug: "functions-analytic-geometry",
  subjectSlug: "functions-and-their-graphs",
  moduleSlug: "composite-functions",
  title: "Composition of Functions",
  summaryLine:
    "Form and evaluate composite functions, find their domains, and decompose a function into simpler parts.",
  stage: "senior_high",
  difficulty: "intermediate",
  estimatedMinutes: 35,
  reviewStatus: "in_review",
  standards: [
    {
      frameworkCode: "DEPED_K12",
      code: null,
      description: "Operations on functions, including composition — Senior High School General Mathematics. Competency code to be verified.",
      verified: false,
    },
  ],
  objectives: [
    "Define $(f \\circ g)(x) = f(g(x))$ and evaluate composite functions at a number.",
    "Find formulas for $f \\circ g$ and $g \\circ f$ and show that composition is not commutative.",
    "Determine the domain of a composite function.",
    "Decompose a given function as a composition of two simpler functions.",
  ],
  introduction:
    "Many processes happen in stages: a price is discounted and then a coupon is applied; a temperature in Celsius is converted to Fahrenheit and then used in a formula. Composition of functions models such chains — the output of one function becomes the input of the next. It is also the idea behind the chain rule in calculus.",
  concept:
    "The **composite** of $f$ with $g$ is $$(f \\circ g)(x) = f(g(x)).$$ Read it from the inside out: first apply $g$, then apply $f$ to the result.\n\n**Order matters.** In general $f(g(x)) \\neq g(f(x))$. With $f(x) = 2x + 3$ and $g(x) = x^2$: $f(g(x)) = 2x^2 + 3$ while $g(f(x)) = (2x + 3)^2$.\n\n**Domain.** A number $x$ is in the domain of $f \\circ g$ when (1) $x$ is in the domain of $g$, **and** (2) $g(x)$ is in the domain of $f$. Simplifying the formula can hide condition (1), so always check the inner function first.\n\n**Decomposition** works backwards: to write $h(x) = (3x - 1)^5$ as $f(g(x))$, take the \"inside\" $g(x) = 3x - 1$ and the \"outside\" $f(x) = x^5$.",
  definitions: [
    { term: "Composite function", meaning: "$(f \\circ g)(x) = f(g(x))$, read \"$f$ composed with $g$\" or \"$f$ of $g$ of $x$\"." },
    { term: "Inner function", meaning: "The function applied first ($g$ in $f \\circ g$)." },
    { term: "Outer function", meaning: "The function applied second ($f$ in $f \\circ g$)." },
    { term: "Domain of $f \\circ g$", meaning: "All $x$ in the domain of $g$ for which $g(x)$ is in the domain of $f$." },
  ],
  formulas: [
    { name: "Composition", latex: "(f \\circ g)(x) = f\\big(g(x)\\big)", description: "Apply $g$ first, then $f$." },
    { name: "Domain condition", latex: "\\operatorname{dom}(f \\circ g) = \\{\\, x \\in \\operatorname{dom} g \\;:\\; g(x) \\in \\operatorname{dom} f \\,\\}", description: "Inputs must be allowed in $g$, and the outputs of $g$ must be allowed in $f$." },
    { name: "Not commutative", latex: "f \\circ g \\neq g \\circ f \\quad \\text{(in general)}", description: "Equality holds only for special pairs, e.g. a function and its inverse." },
  ],
  examples: [
    {
      title: "Forming both compositions",
      problem: "Let $f(x) = 2x + 3$ and $g(x) = x^2$. Find $(f \\circ g)(x)$, $(g \\circ f)(x)$, and evaluate each at $x = 1$.",
      steps: [
        { action: "Substitute $g(x)$ into $f$.", latex: "(f \\circ g)(x) = f(x^2) = 2x^2 + 3", justification: "Replace every $x$ in $f$ with $x^2$." },
        { action: "Substitute $f(x)$ into $g$.", latex: "(g \\circ f)(x) = g(2x + 3) = (2x + 3)^2 = 4x^2 + 12x + 9", justification: "Square the whole expression $2x + 3$." },
        { action: "Evaluate at $x = 1$.", latex: "(f \\circ g)(1) = 5, \\qquad (g \\circ f)(1) = 25", justification: "Different values show $f \\circ g \\neq g \\circ f$." },
      ],
      answer: "$(f \\circ g)(x) = 2x^2 + 3$ and $(g \\circ f)(x) = 4x^2 + 12x + 9$; at $x = 1$ they equal 5 and 25.",
      verification: "Inside-out at $x = 1$: $g(1) = 1$, $f(1) = 5$ ✓; $f(1) = 5$, $g(5) = 25$ ✓.",
    },
    {
      title: "Domain of a composite",
      problem: "Let $f(x) = \\sqrt{x}$ and $g(x) = x - 4$. Find $f \\circ g$ and $g \\circ f$ with their domains.",
      steps: [
        { action: "Form $f \\circ g$.", latex: "(f \\circ g)(x) = \\sqrt{x - 4}", justification: "Requires $x - 4 \\ge 0$." },
        { action: "Find its domain.", latex: "x \\ge 4", justification: "$g$ accepts every real number; $f$ needs a nonnegative input." },
        { action: "Form $g \\circ f$ and its domain.", latex: "(g \\circ f)(x) = \\sqrt{x} - 4, \\quad x \\ge 0", justification: "The inner function $\\sqrt{x}$ needs $x \\ge 0$; $g$ accepts any output." },
      ],
      answer: "$(f \\circ g)(x) = \\sqrt{x - 4}$ for $x \\ge 4$; $(g \\circ f)(x) = \\sqrt{x} - 4$ for $x \\ge 0$.",
      verification: "$(f \\circ g)(3) = \\sqrt{-1}$ is undefined, consistent with $3 \\notin [4, \\infty)$ ✓; $(g \\circ f)(9) = 3 - 4 = -1$ ✓.",
    },
    {
      title: "Order matters in real life",
      problem: "A store gives 20% off and accepts a ₱100 coupon. Let $p(x) = 0.8x$ (discount) and $d(x) = x - 100$ (coupon). Compare $(p \\circ d)(1000)$ and $(d \\circ p)(1000)$.",
      steps: [
        { action: "Coupon first, then discount.", latex: "(p \\circ d)(1000) = p(900) = 720", justification: "Apply $d$ first: $1000 - 100 = 900$; then $0.8 \\times 900$." },
        { action: "Discount first, then coupon.", latex: "(d \\circ p)(1000) = d(800) = 700", justification: "Apply $p$ first: $0.8 \\times 1000 = 800$; then subtract 100." },
      ],
      answer: "₱720 versus ₱700 — applying the discount first saves the customer ₱20 more.",
      verification: "In general $(p \\circ d)(x) = 0.8x - 80$ and $(d \\circ p)(x) = 0.8x - 100$; they always differ by 20 ✓.",
    },
    {
      title: "Decomposing a function",
      problem: "Write $h(x) = \\sqrt{x^2 + 5}$ as $f(g(x))$.",
      steps: [
        { action: "Identify what is computed first.", latex: "g(x) = x^2 + 5", justification: "The expression under the radical is evaluated before the square root." },
        { action: "Identify the last operation.", latex: "f(x) = \\sqrt{x}", justification: "The square root is applied last." },
      ],
      answer: "$f(x) = \\sqrt{x}$ and $g(x) = x^2 + 5$",
      verification: "$f(g(x)) = \\sqrt{x^2 + 5} = h(x)$ ✓",
    },
  ],
  commonMistakes: [
    { mistake: "Multiplying instead of composing: $(f \\circ g)(x) = f(x) \\cdot g(x)$.", correction: "The circle means substitution: $f(g(x))$. The product is written $(fg)(x)$." },
    { mistake: "Applying the functions in the wrong order.", correction: "Work inside-out: in $f(g(x))$, $g$ acts first." },
    { mistake: "Finding the domain from the simplified formula only.", correction: "First require $x$ to be in the domain of the inner function." },
    { mistake: "Squaring term by term: $(2x + 3)^2 = 4x^2 + 9$.", correction: "$(2x + 3)^2 = 4x^2 + 12x + 9$ — use the special product $(a + b)^2 = a^2 + 2ab + b^2$." },
  ],
  applications: [
    "**Pricing:** sequential discounts, coupons, and taxes are compositions; their order changes the final price.",
    "**Unit conversion:** converting kilometers to meters and then meters to centimeters composes two linear functions.",
    "**Calculus:** the chain rule differentiates composite functions such as $(3x - 1)^5$.",
  ],
  practice: [
    { id: "cf-p1", prompt: "If $f(x) = x + 1$ and $g(x) = 3x$, find $(f \\circ g)(2)$.", difficulty: "beginner", choices: ["$9$", "$7$", "$6$", "$5$"], correctIndex: 1, explanation: "$g(2) = 6$, then $f(6) = 7$." },
    { id: "cf-p2", prompt: "With the same $f(x) = x + 1$ and $g(x) = 3x$, find $(g \\circ f)(2)$.", difficulty: "beginner", choices: ["$9$", "$7$", "$6$", "$12$"], correctIndex: 0, explanation: "$f(2) = 3$, then $g(3) = 9$ — different from $(f \\circ g)(2) = 7$." },
    { id: "cf-p3", prompt: "If $f(x) = x^2$ and $g(x) = x - 3$, find $(f \\circ g)(x)$.", difficulty: "intermediate", choices: ["$x^2 - 3$", "$x^2 - 9$", "$x^2 - 6x + 9$", "$x^3 - 3x^2$"], correctIndex: 2, explanation: "$(f \\circ g)(x) = (x - 3)^2 = x^2 - 6x + 9$." },
    { id: "cf-p4", prompt: "If $f(x) = \\tfrac{1}{x}$ and $g(x) = x - 2$, what is the domain of $f \\circ g$?", difficulty: "intermediate", choices: ["All real numbers", "$x \\neq 0$", "$x \\neq -2$", "$x \\neq 2$"], correctIndex: 3, explanation: "$(f \\circ g)(x) = \\frac{1}{x - 2}$, which is undefined only when $x - 2 = 0$." },
  ],
  quiz: [
    { id: "cf-q1", prompt: "If $f(x) = 2x - 1$ and $g(x) = x^2 + 1$, find $(f \\circ g)(x)$.", difficulty: "intermediate", choices: ["$2x^2 + 1$", "$4x^2 - 4x + 2$", "$2x^2 + 2$", "$2x^3 - x^2 + 2x - 1$"], correctIndex: 0, explanation: "$f(x^2 + 1) = 2(x^2 + 1) - 1 = 2x^2 + 1$." },
    { id: "cf-q2", prompt: "With the same functions, find $(g \\circ f)(x)$.", difficulty: "intermediate", choices: ["$2x^2 + 1$", "$4x^2 + 2$", "$4x^2 - 4x + 2$", "$4x^2 - 2x$"], correctIndex: 2, explanation: "$g(2x - 1) = (2x - 1)^2 + 1 = 4x^2 - 4x + 1 + 1 = 4x^2 - 4x + 2$." },
    { id: "cf-q3", prompt: "Which pair satisfies $f(g(x)) = \\sqrt{x^2 + 5}$?", difficulty: "beginner", choices: ["$f(x) = x^2 + 5,\\; g(x) = \\sqrt{x}$", "$f(x) = \\sqrt{x},\\; g(x) = x^2 + 5$", "$f(x) = \\sqrt{x} + 5,\\; g(x) = x^2$", "$f(x) = x + 5,\\; g(x) = \\sqrt{x}$"], correctIndex: 1, explanation: "The inner function $x^2 + 5$ is computed first, then the square root." },
    { id: "cf-q4", prompt: "If $f(x) = 3x + 2$, find $(f \\circ f)(x)$.", difficulty: "intermediate", choices: ["$9x + 4$", "$9x^2 + 4$", "$6x + 4$", "$9x + 8$"], correctIndex: 3, explanation: "$f(3x + 2) = 3(3x + 2) + 2 = 9x + 8$." },
  ],
  summary: [
    "$(f \\circ g)(x) = f(g(x))$: apply $g$ first, then $f$.",
    "Composition is generally not commutative; check by evaluating both orders.",
    "Domain of $f \\circ g$: $x$ must suit $g$, and $g(x)$ must suit $f$.",
    "Decompose by identifying the first (inner) and last (outer) operations.",
  ],
};
