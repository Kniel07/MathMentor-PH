import type { Lesson } from "@/types/curriculum";

export const pythagoreanTheoremLesson: Lesson = {
  slug: "the-pythagorean-theorem",
  departmentSlug: "geometry",
  subjectSlug: "plane-geometry",
  moduleSlug: "pythagorean-theorem",
  title: "The Pythagorean Theorem and Its Converse",
  summaryLine:
    "Relate the sides of a right triangle, prove the theorem, and use its converse to test for right angles.",
  stage: "junior_high",
  difficulty: "beginner",
  estimatedMinutes: 30,
  reviewStatus: "in_review",
  standards: [
    {
      frameworkCode: "DEPED_K12",
      code: null,
      description:
        "Pythagorean theorem — Junior High School geometry. Grade placement and competency code to be verified against the current MATATAG / K to 12 issuance.",
      verified: false,
    },
  ],
  objectives: [
    "State the Pythagorean theorem and identify the legs and hypotenuse of a right triangle.",
    "Explain an area-based proof of the theorem.",
    "Find a missing side length of a right triangle.",
    "Use the converse to decide whether a triangle is a right triangle.",
  ],
  introduction:
    "Builders in many cultures have used a rope with knots at lengths 3, 4, and 5 to lay out a perfect right angle. The reason it works is the Pythagorean theorem — a relationship between the three sides of every right triangle. It connects geometry with algebra and underlies the distance formula, trigonometry, and vectors.",
  concept:
    "In a right triangle with legs $a$ and $b$ and hypotenuse $c$ (the side opposite the right angle), $$a^2 + b^2 = c^2.$$\n\n**Why it is true (area proof).** Place four copies of the triangle inside a square of side $a + b$ so that their hypotenuses form a tilted inner square of side $c$. The big square's area can be written two ways: $$(a + b)^2 = 4 \\cdot \\tfrac{1}{2}ab + c^2.$$ Expanding the left side gives $a^2 + 2ab + b^2 = 2ab + c^2$, and subtracting $2ab$ leaves $a^2 + b^2 = c^2$.\n\n**Converse.** If the sides of a triangle satisfy $a^2 + b^2 = c^2$ (with $c$ the longest side), then the triangle is a right triangle. If $a^2 + b^2 > c^2$ the triangle is acute; if $a^2 + b^2 < c^2$ it is obtuse.",
  definitions: [
    { term: "Right triangle", meaning: "A triangle with one $90^\\circ$ angle." },
    { term: "Legs", meaning: "The two sides that form the right angle." },
    { term: "Hypotenuse", meaning: "The side opposite the right angle; always the longest side." },
    {
      term: "Pythagorean triple",
      meaning: "Positive integers $(a, b, c)$ with $a^2 + b^2 = c^2$, such as $(3, 4, 5)$, $(5, 12, 13)$, $(8, 15, 17)$, $(7, 24, 25)$.",
    },
  ],
  formulas: [
    { name: "Pythagorean theorem", latex: "a^2 + b^2 = c^2", description: "$c$ is the hypotenuse." },
    { name: "Hypotenuse", latex: "c = \\sqrt{a^2 + b^2}", description: "When both legs are known." },
    { name: "Missing leg", latex: "a = \\sqrt{c^2 - b^2}", description: "When the hypotenuse and one leg are known." },
  ],
  examples: [
    {
      title: "Finding the hypotenuse",
      problem: "The legs of a right triangle are 6 cm and 8 cm. Find the hypotenuse.",
      steps: [
        {
          action: "Substitute the legs into the theorem.",
          latex: "c^2 = 6^2 + 8^2 = 36 + 64 = 100",
          justification: "The legs are $a$ and $b$; the unknown is the hypotenuse $c$.",
        },
        {
          action: "Take the positive square root.",
          latex: "c = \\sqrt{100} = 10",
          justification: "Length is positive, so we reject $-10$.",
        },
      ],
      answer: "$c = 10$ cm",
      verification: "$6^2 + 8^2 = 100 = 10^2$ ✓ (a multiple of the 3-4-5 triple).",
    },
    {
      title: "Finding a missing leg",
      problem: "A right triangle has hypotenuse 13 m and one leg 5 m. Find the other leg.",
      steps: [
        {
          action: "Isolate the unknown leg.",
          latex: "b^2 = c^2 - a^2 = 13^2 - 5^2 = 169 - 25 = 144",
          justification: "Subtract the known leg's square from the hypotenuse's square.",
        },
        { action: "Take the positive square root.", latex: "b = 12", justification: "$12^2 = 144$." },
      ],
      answer: "$b = 12$ m",
      verification: "$5^2 + 12^2 = 25 + 144 = 169 = 13^2$ ✓",
    },
    {
      title: "Applying the converse",
      problem: "Is a triangle with sides 7, 24, and 25 a right triangle?",
      steps: [
        {
          action: "Compare the sum of the squares of the two shorter sides with the square of the longest.",
          latex: "7^2 + 24^2 = 49 + 576 = 625, \\qquad 25^2 = 625",
          justification: "The converse requires $c$ to be the longest side.",
        },
      ],
      answer: "Yes. Since $7^2 + 24^2 = 25^2$, the triangle is a right triangle with the right angle opposite the side of length 25.",
      verification: "Equality holds exactly, so the converse applies.",
    },
    {
      title: "A ladder against a wall",
      problem: "A 5-meter ladder leans against a vertical wall with its foot 1.4 m from the wall. How high up the wall does it reach?",
      steps: [
        {
          action: "Model with a right triangle: ladder = hypotenuse, ground distance and height = legs.",
          latex: "h^2 + 1.4^2 = 5^2",
          justification: "The wall is perpendicular to the level ground.",
        },
        { action: "Solve for $h^2$.", latex: "h^2 = 25 - 1.96 = 23.04", justification: "Subtract $1.4^2 = 1.96$." },
        { action: "Take the square root.", latex: "h = \\sqrt{23.04} = 4.8", justification: "$4.8^2 = 23.04$." },
      ],
      answer: "The ladder reaches $4.8$ m up the wall.",
      verification: "$4.8^2 + 1.4^2 = 23.04 + 1.96 = 25 = 5^2$ ✓",
    },
  ],
  commonMistakes: [
    {
      mistake: "Adding when the hypotenuse is given: computing $13^2 + 5^2$ to find a leg.",
      correction: "If $c$ is known, subtract: $b^2 = c^2 - a^2$.",
    },
    { mistake: "Writing $\\sqrt{a^2 + b^2} = a + b$.", correction: "Square roots do not distribute over addition: $\\sqrt{36 + 64} = 10$, not $14$." },
    { mistake: "Applying the theorem to a triangle that is not a right triangle.", correction: "Confirm a right angle first; for other triangles use the Law of Cosines." },
    { mistake: "Forgetting to take the square root at the end.", correction: "$c^2 = 100$ gives $c = 10$, not $100$." },
  ],
  applications: [
    "**Construction:** checking that corners are square using the 3-4-5 rule.",
    "**Screens:** a TV's advertised size is its diagonal, computed from width and height.",
    "**Coordinate geometry:** the distance formula $d = \\sqrt{(x_2 - x_1)^2 + (y_2 - y_1)^2}$ is the theorem applied on the Cartesian plane.",
  ],
  practice: [
    {
      id: "pt-p1",
      prompt: "The legs of a right triangle are 9 and 12. Find the hypotenuse.",
      difficulty: "beginner",
      choices: ["$15$", "$21$", "$\\sqrt{63}$", "$108$"],
      correctIndex: 0,
      explanation: "$c = \\sqrt{81 + 144} = \\sqrt{225} = 15$.",
    },
    {
      id: "pt-p2",
      prompt: "A right triangle has hypotenuse 17 and one leg 8. Find the other leg.",
      difficulty: "beginner",
      choices: ["$9$", "$\\sqrt{353}$", "$15$", "$25$"],
      correctIndex: 2,
      explanation: "$b = \\sqrt{289 - 64} = \\sqrt{225} = 15$.",
    },
    {
      id: "pt-p3",
      prompt: "Which set of side lengths forms a right triangle?",
      difficulty: "beginner",
      choices: ["$4, 5, 6$", "$6, 8, 10$", "$5, 6, 7$", "$2, 3, 4$"],
      correctIndex: 1,
      explanation: "$6^2 + 8^2 = 100 = 10^2$. For the others, e.g. $4^2 + 5^2 = 41 \\neq 36$.",
    },
    {
      id: "pt-p4",
      prompt: "What is the length of the diagonal of a square with side 1?",
      difficulty: "intermediate",
      choices: ["$1$", "$2$", "$\\sqrt{2}$", "$\\tfrac{1}{2}$"],
      correctIndex: 2,
      explanation: "$d = \\sqrt{1^2 + 1^2} = \\sqrt{2}$.",
    },
  ],
  quiz: [
    {
      id: "pt-q1",
      prompt: "A rectangular screen is 16 inches wide and 12 inches tall. How long is its diagonal?",
      difficulty: "beginner",
      choices: ["$20$ in", "$28$ in", "$\\sqrt{28}$ in", "$24$ in"],
      correctIndex: 0,
      explanation: "$\\sqrt{256 + 144} = \\sqrt{400} = 20$.",
    },
    {
      id: "pt-q2",
      prompt: "Find the distance between $(1, 2)$ and $(4, 6)$.",
      difficulty: "intermediate",
      choices: ["$7$", "$5$", "$\\sqrt{7}$", "$25$"],
      correctIndex: 1,
      explanation: "$\\sqrt{(4 - 1)^2 + (6 - 2)^2} = \\sqrt{9 + 16} = 5$.",
    },
    {
      id: "pt-q3",
      prompt: "A triangle has sides 10, 24, and 26. What kind of triangle is it?",
      difficulty: "intermediate",
      choices: ["Acute", "Right", "Obtuse", "No such triangle exists"],
      correctIndex: 1,
      explanation: "$10^2 + 24^2 = 100 + 576 = 676 = 26^2$, so it is a right triangle.",
    },
    {
      id: "pt-q4",
      prompt: "An isosceles right triangle has legs of length 5. What is its hypotenuse?",
      difficulty: "intermediate",
      choices: ["$10$", "$5\\sqrt{2}$", "$\\sqrt{10}$", "$25$"],
      correctIndex: 1,
      explanation: "$c = \\sqrt{25 + 25} = \\sqrt{50} = 5\\sqrt{2}$.",
    },
  ],
  summary: [
    "In a right triangle, $a^2 + b^2 = c^2$ where $c$ is the hypotenuse.",
    "To find a leg, subtract: $a = \\sqrt{c^2 - b^2}$.",
    "The converse tests for right angles: if $a^2 + b^2 = c^2$ with $c$ longest, the triangle is right.",
    "The distance formula is the Pythagorean theorem on the coordinate plane.",
  ],
};
