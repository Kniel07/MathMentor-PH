import type { Lesson } from "@/types/curriculum";

export const rightTriangleTrigLesson: Lesson = {
  slug: "sine-cosine-and-tangent-in-right-triangles",
  departmentSlug: "trigonometry",
  subjectSlug: "plane-trigonometry",
  moduleSlug: "right-triangle-trigonometry",
  title: "Sine, Cosine, and Tangent in Right Triangles",
  summaryLine:
    "Define the trigonometric ratios, use exact values for special angles, and solve right triangles for missing sides and angles.",
  stage: "senior_high",
  difficulty: "intermediate",
  estimatedMinutes: 40,
  reviewStatus: "in_review",
  standards: [
    {
      frameworkCode: "DEPED_K12",
      code: null,
      description:
        "Right triangle trigonometry — Junior High School (Grade 9 in the K to 12 curriculum guide) and Senior High School Pre-Calculus. Competency codes to be verified.",
      verified: false,
    },
  ],
  objectives: [
    "Identify the opposite side, adjacent side, and hypotenuse relative to an acute angle.",
    "Define $\\sin\\theta$, $\\cos\\theta$, and $\\tan\\theta$ as ratios of sides, and their reciprocals.",
    "State exact values for $30^\\circ$, $45^\\circ$, and $60^\\circ$.",
    "Find a missing side using a trigonometric ratio.",
    "Find a missing angle using an inverse trigonometric function.",
  ],
  introduction:
    "Similar right triangles have equal ratios of corresponding sides. That means the ratio of two sides depends only on the angle — not on how big the triangle is. Trigonometry names these ratios, which lets us measure heights, distances, and slopes that cannot be measured directly. The same ratios later become functions on the unit circle, with uses in waves, sound, and electricity.",
  concept:
    "Fix an acute angle $\\theta$ in a right triangle. Relative to $\\theta$, the **opposite** side faces the angle, the **adjacent** side touches it (and is not the hypotenuse), and the **hypotenuse** is opposite the right angle.\n\n$$\\sin\\theta = \\frac{\\text{opposite}}{\\text{hypotenuse}}, \\qquad \\cos\\theta = \\frac{\\text{adjacent}}{\\text{hypotenuse}}, \\qquad \\tan\\theta = \\frac{\\text{opposite}}{\\text{adjacent}}$$\n\nA common memory aid is **SOH-CAH-TOA**. The reciprocal ratios are $\\csc\\theta = \\frac{1}{\\sin\\theta}$, $\\sec\\theta = \\frac{1}{\\cos\\theta}$, and $\\cot\\theta = \\frac{1}{\\tan\\theta}$.\n\n**Special triangles.** Halving an equilateral triangle with side 2 gives a $30^\\circ$-$60^\\circ$-$90^\\circ$ triangle with sides $1, \\sqrt{3}, 2$. Cutting a unit square along its diagonal gives a $45^\\circ$-$45^\\circ$-$90^\\circ$ triangle with sides $1, 1, \\sqrt{2}$. These give exact values such as $\\sin 30^\\circ = \\tfrac{1}{2}$ and $\\tan 45^\\circ = 1$.\n\nTo find an **angle** from a ratio, use the inverse functions: if $\\tan\\theta = 0.7$ then $\\theta = \\tan^{-1}(0.7)$. Note that $\\tan^{-1}$ means the inverse function, **not** $\\frac{1}{\\tan}$.",
  definitions: [
    { term: "Opposite side", meaning: "The leg across from the angle $\\theta$." },
    { term: "Adjacent side", meaning: "The leg that forms the angle $\\theta$ together with the hypotenuse." },
    { term: "Hypotenuse", meaning: "The side opposite the right angle; the longest side." },
    { term: "Inverse trigonometric function", meaning: "$\\sin^{-1}$, $\\cos^{-1}$, $\\tan^{-1}$ return the acute angle with a given ratio." },
    { term: "Angle of elevation", meaning: "The angle above the horizontal from an observer up to an object." },
  ],
  formulas: [
    { name: "The three primary ratios", latex: "\\sin\\theta = \\frac{o}{h}, \\quad \\cos\\theta = \\frac{a}{h}, \\quad \\tan\\theta = \\frac{o}{a}", description: "$o$ = opposite, $a$ = adjacent, $h$ = hypotenuse." },
    { name: "Reciprocal ratios", latex: "\\csc\\theta = \\frac{h}{o}, \\quad \\sec\\theta = \\frac{h}{a}, \\quad \\cot\\theta = \\frac{a}{o}", description: "The reciprocals of sine, cosine, and tangent." },
    { name: "Quotient identity", latex: "\\tan\\theta = \\frac{\\sin\\theta}{\\cos\\theta}", description: "Follows directly from the definitions." },
    { name: "Special angles", latex: "\\sin 30^\\circ = \\tfrac{1}{2}, \\; \\cos 30^\\circ = \\tfrac{\\sqrt{3}}{2}, \\; \\tan 45^\\circ = 1, \\; \\sin 60^\\circ = \\tfrac{\\sqrt{3}}{2}, \\; \\tan 60^\\circ = \\sqrt{3}", description: "From the $1 : \\sqrt{3} : 2$ and $1 : 1 : \\sqrt{2}$ triangles." },
  ],
  examples: [
    {
      title: "Writing the ratios",
      problem: "A right triangle has legs 5 and 12 and hypotenuse 13. Let $\\theta$ be the angle opposite the side of length 5. Find $\\sin\\theta$, $\\cos\\theta$, and $\\tan\\theta$.",
      steps: [
        { action: "Label the sides relative to $\\theta$.", latex: "o = 5, \\quad a = 12, \\quad h = 13", justification: "The side of length 5 faces $\\theta$; the other leg touches it." },
        { action: "Apply SOH-CAH-TOA.", latex: "\\sin\\theta = \\tfrac{5}{13}, \\quad \\cos\\theta = \\tfrac{12}{13}, \\quad \\tan\\theta = \\tfrac{5}{12}", justification: "Definitions of the ratios." },
      ],
      answer: "$\\sin\\theta = \\tfrac{5}{13}$, $\\cos\\theta = \\tfrac{12}{13}$, $\\tan\\theta = \\tfrac{5}{12}$",
      verification: "$\\sin^2\\theta + \\cos^2\\theta = \\tfrac{25 + 144}{169} = 1$ ✓, and $\\tfrac{\\sin\\theta}{\\cos\\theta} = \\tfrac{5}{12} = \\tan\\theta$ ✓.",
    },
    {
      title: "Finding a missing side",
      problem: "In a right triangle the hypotenuse is 20 cm and one acute angle is $35^\\circ$. Find the side opposite and the side adjacent to that angle, to two decimal places.",
      steps: [
        { action: "Choose the ratio linking opposite and hypotenuse.", latex: "\\sin 35^\\circ = \\frac{o}{20} \\;\\Rightarrow\\; o = 20 \\sin 35^\\circ \\approx 11.47", justification: "$\\sin 35^\\circ \\approx 0.57358$ (calculator in degree mode)." },
        { action: "Choose the ratio linking adjacent and hypotenuse.", latex: "\\cos 35^\\circ = \\frac{a}{20} \\;\\Rightarrow\\; a = 20 \\cos 35^\\circ \\approx 16.38", justification: "$\\cos 35^\\circ \\approx 0.81915$." },
      ],
      answer: "Opposite $\\approx 11.47$ cm, adjacent $\\approx 16.38$ cm",
      verification: "$11.47^2 + 16.38^2 \\approx 131.56 + 268.30 = 399.86 \\approx 20^2$ ✓ (difference due to rounding).",
    },
    {
      title: "Finding a missing angle",
      problem: "The legs of a right triangle are 7 (opposite $\\theta$) and 10 (adjacent to $\\theta$). Find $\\theta$ to the nearest tenth of a degree.",
      steps: [
        { action: "Use tangent, which links the two legs.", latex: "\\tan\\theta = \\frac{7}{10} = 0.7", justification: "Opposite over adjacent." },
        { action: "Apply the inverse tangent.", latex: "\\theta = \\tan^{-1}(0.7) \\approx 35.0^\\circ", justification: "$\\tan^{-1}$ returns the acute angle whose tangent is 0.7." },
      ],
      answer: "$\\theta \\approx 35.0^\\circ$",
      verification: "$\\tan 35.0^\\circ \\approx 0.7002$ ✓",
    },
    {
      title: "Exact values from a special triangle",
      problem: "Find the exact values of $\\sin 60^\\circ$, $\\cos 60^\\circ$, and $\\tan 30^\\circ$.",
      steps: [
        { action: "Use the $30^\\circ$-$60^\\circ$-$90^\\circ$ triangle with sides $1, \\sqrt{3}, 2$.", latex: "\\text{side opposite } 30^\\circ = 1, \\quad \\text{opposite } 60^\\circ = \\sqrt{3}, \\quad h = 2", justification: "Half of an equilateral triangle with side 2; the height is $\\sqrt{2^2 - 1^2} = \\sqrt{3}$." },
        { action: "Read off the ratios.", latex: "\\sin 60^\\circ = \\frac{\\sqrt{3}}{2}, \\quad \\cos 60^\\circ = \\frac{1}{2}, \\quad \\tan 30^\\circ = \\frac{1}{\\sqrt{3}} = \\frac{\\sqrt{3}}{3}", justification: "Rationalize the denominator: multiply by $\\tfrac{\\sqrt{3}}{\\sqrt{3}}$." },
      ],
      answer: "$\\sin 60^\\circ = \\tfrac{\\sqrt{3}}{2}$, $\\cos 60^\\circ = \\tfrac{1}{2}$, $\\tan 30^\\circ = \\tfrac{\\sqrt{3}}{3}$",
      verification: "Decimals agree with a calculator: $0.8660$, $0.5$, $0.5774$ ✓.",
    },
  ],
  visual: {
    kind: "right-triangle",
    alt: "A right triangle with angle theta at the bottom left. The horizontal leg is labeled adjacent, the vertical leg on the right is labeled opposite, and the slanted side is labeled hypotenuse.",
    angle: "θ",
    adjacent: "adjacent",
    opposite: "opposite",
    hypotenuse: "hypotenuse",
    caption: "Opposite and adjacent are named **relative to the angle** $\\theta$. Measured from the other acute angle, the two legs swap names; the hypotenuse does not change.",
  },
  commonMistakes: [
    { mistake: "Calculator set to radians, giving $\\sin 30 \\approx -0.988$.", correction: "Set the calculator to **degree** mode when angles are in degrees." },
    { mistake: "Labeling opposite/adjacent relative to the wrong angle.", correction: "Always mark the angle you are using first, then label the sides from it." },
    { mistake: "Reading $\\sin^{-1} x$ as $\\frac{1}{\\sin x}$.", correction: "$\\sin^{-1}$ is the inverse function (an angle); $\\frac{1}{\\sin x} = \\csc x$." },
    { mistake: "Using SOH-CAH-TOA in a triangle that has no right angle.", correction: "For non-right triangles use the Law of Sines or the Law of Cosines." },
  ],
  applications: [
    "**Accessibility ramps:** a ramp rising 1 m over a 12 m horizontal run makes an angle of $\\tan^{-1}(1/12) \\approx 4.76^\\circ$ with the ground.",
    "**Heights and distances:** a tree's height equals its distance times the tangent of the angle of elevation to its top.",
    "**Construction and roofing:** roof pitch, stair angles, and the length of rafters are computed with trigonometric ratios.",
  ],
  practice: [
    { id: "rt-p1", prompt: "In a right triangle, the side opposite $\\theta$ is 8 and the hypotenuse is 17. Find $\\sin\\theta$.", difficulty: "beginner", choices: ["$\\tfrac{8}{15}$", "$\\tfrac{8}{17}$", "$\\tfrac{15}{17}$", "$\\tfrac{17}{8}$"], correctIndex: 1, explanation: "$\\sin\\theta = \\frac{\\text{opposite}}{\\text{hypotenuse}} = \\frac{8}{17}$." },
    { id: "rt-p2", prompt: "What is the exact value of $\\tan 60^\\circ$?", difficulty: "beginner", choices: ["$\\tfrac{\\sqrt{3}}{3}$", "$\\tfrac{1}{2}$", "$\\sqrt{3}$", "$\\tfrac{\\sqrt{3}}{2}$"], correctIndex: 2, explanation: "In the $1 : \\sqrt{3} : 2$ triangle, $\\tan 60^\\circ = \\frac{\\sqrt{3}}{1} = \\sqrt{3}$." },
    { id: "rt-p3", prompt: "The hypotenuse is 10 and one acute angle is $60^\\circ$. How long is the side adjacent to that angle?", difficulty: "intermediate", choices: ["$5\\sqrt{3}$", "$10\\sqrt{3}$", "$20$", "$5$"], correctIndex: 3, explanation: "$a = 10\\cos 60^\\circ = 10 \\cdot \\frac{1}{2} = 5$." },
    { id: "rt-p4", prompt: "The side opposite $\\theta$ is 9 and the hypotenuse is 18. Find $\\theta$.", difficulty: "intermediate", choices: ["$30^\\circ$", "$45^\\circ$", "$60^\\circ$", "$26.6^\\circ$"], correctIndex: 0, explanation: "$\\sin\\theta = \\frac{9}{18} = \\frac{1}{2}$, so $\\theta = 30^\\circ$." },
  ],
  quiz: [
    { id: "rt-q1", prompt: "A ramp rises 1 m over a horizontal distance of 12 m. To the nearest hundredth of a degree, what angle does it make with the ground?", difficulty: "intermediate", choices: ["$4.76^\\circ$", "$4.78^\\circ$", "$85.24^\\circ$", "$0.08^\\circ$"], correctIndex: 0, explanation: "$\\theta = \\tan^{-1}\\left(\\frac{1}{12}\\right) \\approx 4.76^\\circ$. (Using $\\sin^{-1}(1/12) \\approx 4.78^\\circ$ wrongly treats 12 m as the ramp's length.)" },
    { id: "rt-q2", prompt: "A 6 m ladder makes a $70^\\circ$ angle with level ground. How high up the wall does it reach, to the nearest hundredth?", difficulty: "intermediate", choices: ["$2.05$ m", "$16.48$ m", "$5.64$ m", "$6.39$ m"], correctIndex: 2, explanation: "$h = 6\\sin 70^\\circ \\approx 6(0.93969) \\approx 5.64$ m." },
    { id: "rt-q3", prompt: "What is the exact value of $\\cos 45^\\circ$?", difficulty: "beginner", choices: ["$1$", "$\\tfrac{\\sqrt{2}}{2}$", "$\\sqrt{2}$", "$\\tfrac{1}{2}$"], correctIndex: 1, explanation: "In the $1 : 1 : \\sqrt{2}$ triangle, $\\cos 45^\\circ = \\frac{1}{\\sqrt{2}} = \\frac{\\sqrt{2}}{2}$." },
    { id: "rt-q4", prompt: "If $\\theta$ is acute and $\\sin\\theta = \\tfrac{3}{5}$, what is $\\tan\\theta$?", difficulty: "advanced", choices: ["$\\tfrac{4}{5}$", "$\\tfrac{5}{3}$", "$\\tfrac{4}{3}$", "$\\tfrac{3}{4}$"], correctIndex: 3, explanation: "Take opposite 3 and hypotenuse 5; the adjacent side is $\\sqrt{25 - 9} = 4$. So $\\tan\\theta = \\frac{3}{4}$." },
  ],
  summary: [
    "SOH-CAH-TOA: $\\sin = \\frac{o}{h}$, $\\cos = \\frac{a}{h}$, $\\tan = \\frac{o}{a}$, always relative to a chosen acute angle.",
    "Exact values for $30^\\circ$, $45^\\circ$, $60^\\circ$ come from the $1 : \\sqrt{3} : 2$ and $1 : 1 : \\sqrt{2}$ triangles.",
    "Use a ratio to find a side; use an inverse function to find an angle.",
    "Check calculator mode and verify with the Pythagorean theorem.",
  ],
};
