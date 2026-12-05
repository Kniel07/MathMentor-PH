import type { Lesson } from "@/types/curriculum";

export const quadraticFormulaLesson: Lesson = {
  slug: "solving-quadratics-with-the-quadratic-formula",
  departmentSlug: "algebra",
  subjectSlug: "intermediate-algebra",
  moduleSlug: "quadratic-formula",
  title: "Solving Quadratic Equations with the Quadratic Formula",
  summaryLine:
    "Derive and apply the quadratic formula, and use the discriminant to predict the nature of the roots.",
  stage: "junior_high",
  difficulty: "intermediate",
  estimatedMinutes: 35,
  reviewStatus: "in_review",
  standards: [
    {
      frameworkCode: "DEPED_K12",
      code: null,
      description:
        "Quadratic equations — Junior High School mathematics (Grade 9 in the K to 12 curriculum guide). Competency code to be verified against the current issuance.",
      verified: false,
    },
  ],
  objectives: [
    "Write a quadratic equation in standard form $ax^2 + bx + c = 0$ and identify $a$, $b$, and $c$.",
    "Explain how the quadratic formula follows from completing the square.",
    "Solve quadratic equations using the quadratic formula, giving exact and approximate answers.",
    "Use the discriminant $b^2 - 4ac$ to determine the number and nature of the roots.",
    "Verify solutions by substituting them into the original equation.",
  ],
  introduction:
    "Factoring is fast when it works, but many quadratic equations — such as $x^2 + 4x - 1 = 0$ — have no factors with integer coefficients. The quadratic formula solves **every** quadratic equation, whether its roots are integers, fractions, irrational numbers, or not real at all. It is one of the most frequently used results in secondary mathematics, from projectile motion in physics to profit models in business.",
  concept:
    "Start from the standard form $ax^2 + bx + c = 0$ with $a \\neq 0$ and complete the square.\n\nDivide by $a$: $$x^2 + \\frac{b}{a}x = -\\frac{c}{a}$$\n\nAdd $\\left(\\frac{b}{2a}\\right)^2$ to both sides so the left side becomes a perfect square: $$\\left(x + \\frac{b}{2a}\\right)^2 = \\frac{b^2 - 4ac}{4a^2}$$\n\nTake the square root of both sides (both signs) and isolate $x$: $$x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}$$\n\nThe expression under the radical, $D = b^2 - 4ac$, is the **discriminant**. Because the square root of a negative number is not real, the sign of $D$ tells us what kind of roots to expect before we compute them.",
  definitions: [
    {
      term: "Quadratic equation",
      meaning: "An equation that can be written as $ax^2 + bx + c = 0$ where $a$, $b$, $c$ are real numbers and $a \\neq 0$.",
    },
    {
      term: "Standard form",
      meaning: "The arrangement $ax^2 + bx + c = 0$, with all terms on one side and zero on the other.",
    },
    {
      term: "Roots (solutions)",
      meaning: "Values of $x$ that make the equation true; graphically, the $x$-intercepts of $y = ax^2 + bx + c$ when they are real.",
    },
    {
      term: "Discriminant",
      meaning: "The quantity $D = b^2 - 4ac$, which determines the number and nature of the roots.",
    },
  ],
  formulas: [
    {
      name: "Quadratic formula",
      latex: "x = \\dfrac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}, \\quad a \\neq 0",
      description: "Gives both roots of $ax^2 + bx + c = 0$.",
    },
    {
      name: "Discriminant",
      latex: "D = b^2 - 4ac",
      description:
        "$D > 0$: two distinct real roots. $D = 0$: one repeated real root. $D < 0$: no real roots (two complex conjugate roots).",
    },
    {
      name: "Sum and product of roots",
      latex: "r_1 + r_2 = -\\dfrac{b}{a}, \\qquad r_1 r_2 = \\dfrac{c}{a}",
      description: "A quick check on computed roots.",
    },
  ],
  examples: [
    {
      title: "Two rational roots",
      problem: "Solve $2x^2 - 7x + 3 = 0$.",
      steps: [
        {
          action: "Identify the coefficients from the standard form.",
          latex: "a = 2,\\quad b = -7,\\quad c = 3",
          justification: "The equation is already in the form $ax^2 + bx + c = 0$.",
        },
        {
          action: "Compute the discriminant.",
          latex: "D = (-7)^2 - 4(2)(3) = 49 - 24 = 25",
          justification: "$D > 0$ and is a perfect square, so there are two distinct rational roots.",
        },
        {
          action: "Substitute into the quadratic formula.",
          latex: "x = \\dfrac{-(-7) \\pm \\sqrt{25}}{2(2)} = \\dfrac{7 \\pm 5}{4}",
          justification: "Note that $-b = -(-7) = 7$.",
        },
        {
          action: "Separate the two signs.",
          latex: "x_1 = \\dfrac{7 + 5}{4} = 3, \\qquad x_2 = \\dfrac{7 - 5}{4} = \\dfrac{1}{2}",
          justification: "The $\\pm$ sign produces one root for each sign.",
        },
      ],
      answer: "$x = 3$ or $x = \\tfrac{1}{2}$",
      verification:
        "$2(3)^2 - 7(3) + 3 = 18 - 21 + 3 = 0$ ✓ and $2\\left(\\tfrac{1}{2}\\right)^2 - 7\\left(\\tfrac{1}{2}\\right) + 3 = \\tfrac{1}{2} - \\tfrac{7}{2} + 3 = 0$ ✓. Also, sum $= 3.5 = -\\tfrac{b}{a}$ and product $= 1.5 = \\tfrac{c}{a}$.",
    },
    {
      title: "Irrational roots",
      problem: "Solve $x^2 + 4x - 1 = 0$. Give exact answers and approximations to three decimal places.",
      steps: [
        {
          action: "Identify the coefficients.",
          latex: "a = 1,\\quad b = 4,\\quad c = -1",
          justification: "Read directly from the standard form.",
        },
        {
          action: "Compute the discriminant.",
          latex: "D = 4^2 - 4(1)(-1) = 16 + 4 = 20",
          justification: "$D > 0$ but is not a perfect square, so the two real roots are irrational.",
        },
        {
          action: "Apply the formula and simplify the radical.",
          latex: "x = \\dfrac{-4 \\pm \\sqrt{20}}{2} = \\dfrac{-4 \\pm 2\\sqrt{5}}{2}",
          justification: "$\\sqrt{20} = \\sqrt{4 \\cdot 5} = 2\\sqrt{5}$.",
        },
        {
          action: "Divide every term of the numerator by 2.",
          latex: "x = -2 \\pm \\sqrt{5}",
          justification: "Both $-4$ and $2\\sqrt{5}$ are divided by the denominator — not just one of them.",
        },
      ],
      answer: "$x = -2 + \\sqrt{5} \\approx 0.236$ or $x = -2 - \\sqrt{5} \\approx -4.236$",
      verification:
        "$(-2 + \\sqrt{5})^2 + 4(-2 + \\sqrt{5}) - 1 = (9 - 4\\sqrt{5}) + (-8 + 4\\sqrt{5}) - 1 = 0$ ✓. The other root checks the same way with the sign of $\\sqrt{5}$ reversed.",
    },
    {
      title: "Using the discriminant to classify roots",
      problem: "Without solving completely, describe the roots of (a) $x^2 - 6x + 9 = 0$ and (b) $x^2 + 2x + 5 = 0$.",
      steps: [
        {
          action: "Compute $D$ for equation (a).",
          latex: "D = (-6)^2 - 4(1)(9) = 36 - 36 = 0",
          justification: "$D = 0$ means one repeated real root, $x = -\\tfrac{b}{2a} = 3$.",
        },
        {
          action: "Compute $D$ for equation (b).",
          latex: "D = 2^2 - 4(1)(5) = 4 - 20 = -16",
          justification: "$D < 0$, so there are no real roots; the graph of $y = x^2 + 2x + 5$ never meets the $x$-axis.",
        },
        {
          action: "(Extension) Find the complex roots of (b).",
          latex: "x = \\dfrac{-2 \\pm \\sqrt{-16}}{2} = \\dfrac{-2 \\pm 4i}{2} = -1 \\pm 2i",
          justification: "$\\sqrt{-16} = 4i$ where $i^2 = -1$.",
        },
      ],
      answer: "(a) one repeated real root, $x = 3$. (b) no real roots; the complex roots are $-1 \\pm 2i$.",
      verification:
        "(a) $x^2 - 6x + 9 = (x - 3)^2$, which is zero only at $x = 3$ ✓. (b) $(-1 + 2i)^2 + 2(-1 + 2i) + 5 = (-3 - 4i) + (-2 + 4i) + 5 = 0$ ✓.",
    },
  ],
  visual: {
    kind: "plot",
    alt: "Graph of y equals 2 x squared minus 7 x plus 3, an upward parabola crossing the x-axis at x equals one half and x equals 3, with its vertex at (1.75, negative 3.125).",
    x: [-1, 4.5],
    y: [-4, 8],
    curves: [{ expr: "2*x^2 - 7*x + 3", label: "y = 2x² − 7x + 3" }],
    points: [
      { x: 0.5, y: 0, label: "x = ½" },
      { x: 3, y: 0, label: "x = 3" },
      { x: 1.75, y: -3.125, label: "vertex (1.75, −3.125)" },
    ],
    caption:
      "The graph of $y = 2x^2 - 7x + 3$ crosses the $x$-axis at $x = \\tfrac{1}{2}$ and $x = 3$ — exactly the roots found in Example 1.",
  },
  commonMistakes: [
    {
      mistake: "Using $b$ instead of $-b$ when $b$ is negative, e.g. writing $\\frac{-7 \\pm 5}{4}$ for $2x^2 - 7x + 3 = 0$.",
      correction: "Substitute with parentheses: $-b = -(-7) = 7$.",
    },
    {
      mistake: "Dividing only the radical by $2a$: $x = -b \\pm \\frac{\\sqrt{b^2 - 4ac}}{2a}$.",
      correction: "The entire numerator $-b \\pm \\sqrt{b^2 - 4ac}$ is divided by $2a$.",
    },
    {
      mistake: "Reading coefficients before writing the equation in standard form, e.g. using $c = 5$ for $x^2 = 4x + 5$.",
      correction: "First rewrite as $x^2 - 4x - 5 = 0$, so $a = 1$, $b = -4$, $c = -5$.",
    },
    {
      mistake: "Computing $-4ac$ with the wrong sign when $c$ is negative.",
      correction: "$-4(1)(-1) = +4$. Write each factor in parentheses.",
    },
    {
      mistake: "Concluding \"no solution\" when $D < 0$.",
      correction: "There are no **real** solutions; there are two complex solutions.",
    },
  ],
  applications: [
    "**Projectile motion:** the height of an object launched upward is modeled by $h(t) = -4.9t^2 + v_0 t + h_0$ (meters, seconds). Setting $h(t) = 0$ and using the quadratic formula gives when it lands.",
    "**Area problems:** a rectangular garden whose length is 3 m more than its width and whose area is 40 m² leads to $w^2 + 3w - 40 = 0$.",
    "**Business:** if profit is a quadratic function of price, break-even prices are the roots of the profit equation.",
  ],
  practice: [
    {
      id: "qf-p1",
      prompt: "What is the discriminant of $3x^2 + 2x + 5 = 0$?",
      difficulty: "beginner",
      choices: ["$-56$", "$64$", "$56$", "$-64$"],
      correctIndex: 0,
      explanation: "$D = 2^2 - 4(3)(5) = 4 - 60 = -56$. Since $D < 0$, the equation has no real roots.",
    },
    {
      id: "qf-p2",
      prompt: "Solve $x^2 - 5x + 6 = 0$ using the quadratic formula.",
      difficulty: "beginner",
      choices: ["$x = -2$ or $x = -3$", "$x = 2$ or $x = 3$", "$x = 1$ or $x = 6$", "$x = -1$ or $x = 6$"],
      correctIndex: 1,
      explanation: "$D = 25 - 24 = 1$, so $x = \\frac{5 \\pm 1}{2}$, giving $3$ and $2$. Check: $3^2 - 15 + 6 = 0$ ✓.",
    },
    {
      id: "qf-p3",
      prompt: "Solve $x^2 = 4x + 5$.",
      difficulty: "intermediate",
      choices: ["$x = 5$ or $x = -1$", "$x = -5$ or $x = 1$", "$x = 4$ or $x = 5$", "$x = 2 \\pm \\sqrt{5}$"],
      correctIndex: 0,
      explanation:
        "Standard form: $x^2 - 4x - 5 = 0$. $D = 16 + 20 = 36$, so $x = \\frac{4 \\pm 6}{2}$, giving $5$ and $-1$.",
    },
    {
      id: "qf-p4",
      prompt: "Describe the roots of $4x^2 - 12x + 9 = 0$.",
      difficulty: "intermediate",
      choices: [
        "Two distinct rational roots",
        "Two distinct irrational roots",
        "One repeated real root",
        "No real roots",
      ],
      correctIndex: 2,
      explanation: "$D = 144 - 144 = 0$, so there is one repeated root, $x = \\frac{12}{8} = \\frac{3}{2}$.",
    },
  ],
  quiz: [
    {
      id: "qf-q1",
      prompt: "Solve $3x^2 - x - 2 = 0$.",
      difficulty: "intermediate",
      choices: ["$x = 1$ or $x = -\\tfrac{2}{3}$", "$x = -1$ or $x = \\tfrac{2}{3}$", "$x = 2$ or $x = -\\tfrac{1}{3}$", "$x = \\tfrac{1 \\pm \\sqrt{23}}{6}$"],
      correctIndex: 0,
      explanation: "$D = 1 + 24 = 25$, so $x = \\frac{1 \\pm 5}{6}$: $x = 1$ or $x = -\\frac{4}{6} = -\\frac{2}{3}$.",
    },
    {
      id: "qf-q2",
      prompt: "For which values of $k$ does $x^2 + kx + 9 = 0$ have exactly one real root?",
      difficulty: "advanced",
      choices: ["$k = 3$ only", "$k = \\pm 3$", "$k = 6$ only", "$k = \\pm 6$"],
      correctIndex: 3,
      explanation: "One real root requires $D = k^2 - 36 = 0$, so $k = 6$ or $k = -6$.",
    },
    {
      id: "qf-q3",
      prompt: "Find the exact solutions of $x^2 + 2x - 2 = 0$.",
      difficulty: "intermediate",
      choices: ["$x = -1 \\pm \\sqrt{3}$", "$x = 1 \\pm \\sqrt{3}$", "$x = -2 \\pm 2\\sqrt{3}$", "$x = -1 \\pm \\sqrt{12}$"],
      correctIndex: 0,
      explanation: "$D = 4 + 8 = 12$, so $x = \\frac{-2 \\pm 2\\sqrt{3}}{2} = -1 \\pm \\sqrt{3}$.",
    },
    {
      id: "qf-q4",
      prompt: "A rectangle's length is 3 m more than its width, and its area is 40 m². What is its length?",
      difficulty: "intermediate",
      choices: ["5 m", "8 m", "10 m", "13 m"],
      correctIndex: 1,
      explanation:
        "$w(w + 3) = 40 \\Rightarrow w^2 + 3w - 40 = 0$. $D = 9 + 160 = 169$, so $w = \\frac{-3 \\pm 13}{2}$, giving $w = 5$ (reject $-8$). Length $= 8$ m.",
    },
  ],
  summary: [
    "Write the equation in standard form $ax^2 + bx + c = 0$ before reading $a$, $b$, $c$.",
    "The quadratic formula $x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}$ comes from completing the square and solves every quadratic.",
    "The discriminant $b^2 - 4ac$ tells you whether there are two, one, or no real roots.",
    "Always verify roots by substitution or with the sum and product of roots.",
  ],
};
