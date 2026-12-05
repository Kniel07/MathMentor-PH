import type { WordProblem, WordProblemCategory } from "@/types/curriculum";

export const wordProblemCategories: { id: WordProblemCategory; name: string }[] = [
  { id: "age", name: "Age problems" },
  { id: "number", name: "Number problems" },
  { id: "consecutive-integer", name: "Consecutive integer problems" },
  { id: "work", name: "Work problems" },
  { id: "distance-speed-time", name: "Distance, speed, and time" },
  { id: "mixture", name: "Mixture problems" },
  { id: "percentage", name: "Percentage problems" },
  { id: "profit-loss", name: "Profit and loss" },
  { id: "business", name: "Business applications" },
  { id: "interest", name: "Simple and compound interest" },
  { id: "geometry", name: "Geometry applications" },
  { id: "motion", name: "Motion problems" },
  { id: "probability", name: "Probability applications" },
  { id: "statistics", name: "Statistics applications" },
  { id: "trigonometry", name: "Trigonometry applications" },
  { id: "calculus", name: "Calculus applications" },
  { id: "optimization", name: "Optimization problems" },
  { id: "modeling", name: "Real-world mathematical modeling" },
];

/**
 * Authored word problems. Each follows the required 10-part structure.
 * Numerical answers are independently re-checked in `word-problems.test.ts`.
 */
export const wordProblems: WordProblem[] = [
  {
    slug: "siblings-ages",
    title: "Ana and Ben's ages",
    category: "age",
    difficulty: "beginner",
    reviewStatus: "in_review",
    statement:
      "Ana is 4 times as old as her brother Ben. In 6 years, Ana will be twice as old as Ben. How old are Ana and Ben now?",
    given: ["Ana's age now is 4 times Ben's age now.", "In 6 years, Ana's age will be twice Ben's age."],
    unknown: "The present ages of Ana and Ben.",
    variables: [
      { symbol: "b", meaning: "Ben's age now (years)" },
      { symbol: "4b", meaning: "Ana's age now (years)" },
    ],
    translation: "Ana's age in 6 years $(4b + 6)$ equals twice Ben's age in 6 years $(b + 6)$.",
    equation: "4b + 6 = 2(b + 6)",
    steps: [
      { action: "Distribute on the right side.", latex: "4b + 6 = 2b + 12", justification: "Distributive property." },
      { action: "Subtract $2b$ and $6$ from both sides.", latex: "2b = 6", justification: "Addition property of equality." },
      { action: "Divide both sides by 2.", latex: "b = 3", justification: "Multiplication property of equality." },
      { action: "Find Ana's age.", latex: "4b = 4(3) = 12", justification: "Substitute into the expression for Ana's age." },
    ],
    finalAnswer: "Ben is 3 years old and Ana is 12 years old.",
    verification: "Now: $12 = 4 \\times 3$ ✓. In 6 years: Ana is 18 and Ben is 9, and $18 = 2 \\times 9$ ✓.",
    realWorldMeaning:
      "The age gap (9 years) never changes, but the ratio of ages does — from 4 : 1 now to 2 : 1 in six years.",
  },
  {
    slug: "three-consecutive-odd-integers",
    title: "Three consecutive odd integers",
    category: "consecutive-integer",
    difficulty: "beginner",
    reviewStatus: "in_review",
    statement: "The sum of three consecutive odd integers is 81. Find the integers.",
    given: ["The integers are odd and consecutive.", "Their sum is 81."],
    unknown: "The three integers.",
    variables: [
      { symbol: "n", meaning: "the smallest odd integer" },
      { symbol: "n + 2, \\; n + 4", meaning: "the next two odd integers" },
    ],
    translation: "Consecutive odd integers differ by 2, and their sum is 81.",
    equation: "n + (n + 2) + (n + 4) = 81",
    steps: [
      { action: "Combine like terms.", latex: "3n + 6 = 81", justification: "Add the $n$ terms and the constants." },
      { action: "Subtract 6 from both sides.", latex: "3n = 75", justification: "Addition property of equality." },
      { action: "Divide by 3.", latex: "n = 25", justification: "Multiplication property of equality." },
    ],
    finalAnswer: "The integers are 25, 27, and 29.",
    verification: "$25 + 27 + 29 = 81$ ✓, and all three are odd and consecutive ✓.",
    realWorldMeaning:
      "Representing consecutive odd (or even) integers as $n, n + 2, n + 4$ is a reusable pattern; the middle number is always the average, $81 \\div 3 = 27$.",
  },
  {
    slug: "checking-exam-papers",
    title: "Two teachers checking papers",
    category: "work",
    difficulty: "intermediate",
    reviewStatus: "in_review",
    statement:
      "Mr. Santos can check a set of exam papers in 6 hours. Ms. Reyes can check the same set in 3 hours. How long will it take them to check the set working together?",
    given: ["Mr. Santos alone: 6 hours.", "Ms. Reyes alone: 3 hours."],
    unknown: "Time to finish the job together.",
    variables: [{ symbol: "t", meaning: "hours needed working together" }],
    translation:
      "Rates add: Mr. Santos checks $\\tfrac{1}{6}$ of the set per hour and Ms. Reyes $\\tfrac{1}{3}$. In $t$ hours together they complete 1 whole set.",
    equation: "\\frac{t}{6} + \\frac{t}{3} = 1",
    steps: [
      { action: "Multiply both sides by the LCD, 6.", latex: "t + 2t = 6", justification: "Clears the fractions." },
      { action: "Combine like terms.", latex: "3t = 6", justification: "" },
      { action: "Divide by 3.", latex: "t = 2", justification: "Multiplication property of equality." },
    ],
    finalAnswer: "Together they finish in 2 hours.",
    verification: "In 2 hours: Mr. Santos checks $\\tfrac{2}{6} = \\tfrac{1}{3}$ and Ms. Reyes checks $\\tfrac{2}{3}$; $\\tfrac{1}{3} + \\tfrac{2}{3} = 1$ ✓.",
    realWorldMeaning:
      "Working together is faster than the faster person alone (3 h), but not twice as fast unless both work at the same rate.",
  },
  {
    slug: "alcohol-solution-mixture",
    title: "Mixing alcohol solutions",
    category: "mixture",
    difficulty: "intermediate",
    reviewStatus: "in_review",
    statement:
      "How many liters of a 20% alcohol solution must be mixed with 40 liters of a 50% alcohol solution to obtain a 30% alcohol solution?",
    given: ["Solution 1: 20% alcohol, unknown volume.", "Solution 2: 50% alcohol, 40 L.", "Mixture: 30% alcohol."],
    unknown: "The volume of the 20% solution.",
    variables: [{ symbol: "x", meaning: "liters of 20% solution" }],
    translation: "Pure alcohol before mixing equals pure alcohol after mixing.",
    equation: "0.20x + 0.50(40) = 0.30(x + 40)",
    steps: [
      { action: "Simplify each side.", latex: "0.20x + 20 = 0.30x + 12", justification: "Multiply out the products." },
      { action: "Collect $x$ terms on one side.", latex: "8 = 0.10x", justification: "Subtract $0.20x$ and $12$ from both sides." },
      { action: "Divide by 0.10.", latex: "x = 80", justification: "Multiplication property of equality." },
    ],
    finalAnswer: "80 liters of the 20% solution are needed.",
    verification: "Alcohol: $0.20(80) + 0.50(40) = 16 + 20 = 36$ L in $120$ L of mixture, and $36 \\div 120 = 0.30$ ✓.",
    realWorldMeaning:
      "Because 30% is closer to 20% than to 50%, more of the weaker solution is required — twice as much here, since 30 is twice as far from 50 as from 20.",
  },
  {
    slug: "buses-opposite-directions",
    title: "Buses leaving a terminal",
    category: "distance-speed-time",
    difficulty: "intermediate",
    reviewStatus: "in_review",
    statement:
      "Two buses leave the same terminal at the same time and travel in opposite directions, one at 40 km/h and the other at 60 km/h. After how many hours will they be 250 km apart?",
    given: ["Speeds: 40 km/h and 60 km/h.", "Opposite directions, same start time.", "Target separation: 250 km."],
    unknown: "Time until they are 250 km apart.",
    variables: [{ symbol: "t", meaning: "time in hours" }],
    translation: "Distance = rate × time. Moving apart, their distances add to 250 km.",
    equation: "40t + 60t = 250",
    steps: [
      { action: "Combine like terms.", latex: "100t = 250", justification: "The separation grows at the combined rate, 100 km/h." },
      { action: "Divide by 100.", latex: "t = 2.5", justification: "Multiplication property of equality." },
    ],
    finalAnswer: "They will be 250 km apart after 2.5 hours (2 hours 30 minutes).",
    verification: "$40(2.5) + 60(2.5) = 100 + 150 = 250$ km ✓.",
    realWorldMeaning: "When objects move apart, their separation changes at the sum of their speeds.",
  },
  {
    slug: "simple-interest-savings",
    title: "Simple interest on savings",
    category: "interest",
    difficulty: "beginner",
    reviewStatus: "in_review",
    statement:
      "Liza deposits ₱20,000 in an account that pays 5% simple interest per year. How much interest does she earn in 3 years, and what is the total amount?",
    given: ["Principal $P$ = ₱20,000.", "Annual simple interest rate $r = 5\\% = 0.05$.", "Time $t = 3$ years."],
    unknown: "Interest earned and the final amount (maturity value).",
    variables: [
      { symbol: "I", meaning: "simple interest (₱)" },
      { symbol: "F", meaning: "final amount (₱)" },
    ],
    translation: "Simple interest is computed on the original principal only.",
    equation: "I = Prt, \\qquad F = P + I",
    steps: [
      { action: "Compute the interest.", latex: "I = 20000(0.05)(3) = 3000", justification: "Substitute into $I = Prt$." },
      { action: "Compute the final amount.", latex: "F = 20000 + 3000 = 23000", justification: "Maturity value is principal plus interest." },
    ],
    finalAnswer: "Liza earns ₱3,000 in interest, for a total of ₱23,000.",
    verification: "Each year earns $0.05 \\times 20000 = 1000$, that is, ₱1,000; three years give ₱3,000 ✓.",
    realWorldMeaning:
      "With annual compounding at the same rate the total would be $20000(1.05)^3 = 23152.50$, that is, ₱23,152.50 — compound interest earns interest on interest.",
  },
  {
    slug: "flagpole-angle-of-elevation",
    title: "Height of a flagpole",
    category: "trigonometry",
    difficulty: "intermediate",
    reviewStatus: "in_review",
    statement:
      "From a point on level ground 30 m from the base of a flagpole, the angle of elevation to the top of the pole is 40°. How tall is the flagpole, to the nearest hundredth of a meter?",
    given: ["Horizontal distance: 30 m.", "Angle of elevation: 40°.", "The pole is vertical on level ground."],
    unknown: "The height of the flagpole.",
    variables: [{ symbol: "h", meaning: "height of the flagpole (m)" }],
    translation: "The height is opposite the 40° angle and the 30 m distance is adjacent, so use tangent.",
    equation: "\\tan 40^\\circ = \\frac{h}{30}",
    steps: [
      { action: "Multiply both sides by 30.", latex: "h = 30 \\tan 40^\\circ", justification: "Isolate $h$." },
      { action: "Evaluate (calculator in degree mode).", latex: "h \\approx 30(0.8391) \\approx 25.17", justification: "$\\tan 40^\\circ \\approx 0.83910$." },
    ],
    finalAnswer: "The flagpole is approximately 25.17 m tall.",
    verification: "$\\tan^{-1}\\!\\left(\\tfrac{25.17}{30}\\right) \\approx 40.0^\\circ$ ✓.",
    realWorldMeaning:
      "Surveyors find heights they cannot measure directly by measuring an angle and a horizontal distance. This assumes the angle is measured from ground level; from eye level, add the observer's eye height.",
  },
  {
    slug: "two-dice-sum-seven",
    title: "Rolling a sum of 7",
    category: "probability",
    difficulty: "beginner",
    reviewStatus: "in_review",
    statement: "Two fair six-sided dice are rolled. What is the probability that the sum is 7?",
    given: ["Two fair dice, each with faces 1–6.", "All outcomes are equally likely."],
    unknown: "$P(\\text{sum} = 7)$",
    variables: [{ symbol: "S", meaning: "the event that the sum is 7" }],
    translation: "Probability = favorable outcomes ÷ total equally likely outcomes.",
    equation: "P(S) = \\frac{n(S)}{n(\\text{sample space})}",
    steps: [
      { action: "Count the sample space.", latex: "6 \\times 6 = 36", justification: "Fundamental counting principle." },
      {
        action: "List favorable outcomes.",
        latex: "(1,6),(2,5),(3,4),(4,3),(5,2),(6,1) \\Rightarrow n(S) = 6",
        justification: "Ordered pairs, because the dice are distinct.",
      },
      { action: "Divide.", latex: "P(S) = \\frac{6}{36} = \\frac{1}{6}", justification: "Simplify the fraction." },
    ],
    finalAnswer: "$P(\\text{sum} = 7) = \\tfrac{1}{6} \\approx 0.167$",
    verification: "7 is the most likely sum: sums 2 through 12 have $1, 2, 3, 4, 5, 6, 5, 4, 3, 2, 1$ outcomes, totaling 36 ✓.",
    realWorldMeaning: "Over many rolls, about one roll in six will total 7 — no other sum occurs as often.",
  },
  {
    slug: "fencing-along-a-river",
    title: "Maximizing a fenced area along a river",
    category: "optimization",
    difficulty: "advanced",
    reviewStatus: "in_review",
    statement:
      "A farmer has 200 m of fencing to enclose a rectangular field along a straight river. No fence is needed along the river. What dimensions maximize the area, and what is the maximum area?",
    given: ["Total fencing: 200 m.", "Three sides are fenced; the river forms the fourth."],
    unknown: "Dimensions giving maximum area, and that area.",
    variables: [
      { symbol: "x", meaning: "length of each side perpendicular to the river (m)" },
      { symbol: "200 - 2x", meaning: "length of the side parallel to the river (m)" },
      { symbol: "A", meaning: "area (m²)" },
    ],
    translation: "Area = width × length, with the fencing constraint $2x + \\ell = 200$ and $0 < x < 100$.",
    equation: "A(x) = x(200 - 2x) = 200x - 2x^2",
    steps: [
      { action: "Differentiate.", latex: "A'(x) = 200 - 4x", justification: "Power rule." },
      { action: "Find the critical point.", latex: "200 - 4x = 0 \\Rightarrow x = 50", justification: "Maxima of a differentiable function on an open interval occur where $A'(x) = 0$." },
      { action: "Confirm it is a maximum.", latex: "A''(x) = -4 < 0", justification: "Second derivative test: concave down." },
      { action: "Compute the dimensions and area.", latex: "200 - 2(50) = 100, \\quad A = 50 \\times 100 = 5000", justification: "Substitute $x = 50$." },
    ],
    finalAnswer: "Use 50 m for each side perpendicular to the river and 100 m along the river, for a maximum area of 5,000 m².",
    verification:
      "Fencing: $50 + 50 + 100 = 200$ m ✓. Nearby values give less area: $x = 49$ gives $49 \\times 102 = 4998$ and $x = 51$ gives $51 \\times 98 = 4998$ ✓. Without calculus, $A(x) = -2(x - 50)^2 + 5000$ has its vertex at $x = 50$ ✓.",
    realWorldMeaning:
      "The optimal side along the river is twice each perpendicular side. The same reasoning applies to any design problem with a fixed budget of material.",
  },
];
