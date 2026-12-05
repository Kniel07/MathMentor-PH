import type { Lesson } from "@/types/curriculum";

export const combinationsLesson: Lesson = {
  slug: "permutations-and-combinations",
  departmentSlug: "statistics-probability",
  subjectSlug: "probability",
  moduleSlug: "combinations",
  title: "Permutations and Combinations",
  summaryLine:
    "Decide whether order matters, count arrangements and selections, and use counts to compute probabilities.",
  stage: "senior_high",
  difficulty: "intermediate",
  estimatedMinutes: 40,
  reviewStatus: "in_review",
  standards: [
    {
      frameworkCode: "DEPED_K12",
      code: null,
      description:
        "Permutations and combinations — Junior High School (Grade 10 in the K to 12 curriculum guide). Competency code to be verified.",
      verified: false,
    },
  ],
  objectives: [
    "Use the fundamental counting principle.",
    "Distinguish permutations (order matters) from combinations (order does not matter).",
    "Compute $_nP_r$ and $_nC_r$ using factorials.",
    "Solve multi-stage selection problems by multiplying counts.",
    "Compute simple probabilities using combinations.",
  ],
  introduction:
    "How many ways can a class elect a president, vice-president, and secretary? How many different committees can be formed? What are the odds of winning a 6/42 lotto? Counting techniques answer such questions without listing every possibility — and they are the foundation of probability.",
  concept:
    "**Fundamental counting principle:** if one task can be done in $m$ ways and a second in $n$ ways, the two together can be done in $m \\times n$ ways.\n\n**Factorial:** $n! = n(n - 1)(n - 2) \\cdots 2 \\cdot 1$, with $0! = 1$.\n\nA **permutation** is an arrangement in which **order matters** (president, then vice-president, then secretary are different roles). The number of permutations of $n$ objects taken $r$ at a time is $$_nP_r = \\frac{n!}{(n - r)!}.$$\n\nA **combination** is a selection in which **order does not matter** (a committee of 3 has no ranks). Each combination of $r$ objects can be arranged in $r!$ orders, so $$_nC_r = \\frac{_nP_r}{r!} = \\frac{n!}{r!\\,(n - r)!}.$$\n\nThe key question to ask is: *if I swap two chosen items, do I get a different outcome?* If yes, use permutations; if no, use combinations.",
  definitions: [
    { term: "Factorial", meaning: "$n! = n(n-1)\\cdots 1$ for positive integers $n$; $0! = 1$ by definition." },
    { term: "Permutation", meaning: "An ordered arrangement of objects." },
    { term: "Combination", meaning: "An unordered selection of objects." },
    { term: "Sample space", meaning: "The set of all equally likely outcomes of an experiment." },
  ],
  formulas: [
    { name: "Permutations", latex: "_nP_r = \\dfrac{n!}{(n - r)!}", description: "Ordered arrangements of $r$ objects chosen from $n$." },
    { name: "Combinations", latex: "_nC_r = \\dbinom{n}{r} = \\dfrac{n!}{r!\\,(n - r)!}", description: "Unordered selections of $r$ objects from $n$." },
    { name: "Symmetry", latex: "\\dbinom{n}{r} = \\dbinom{n}{n - r}", description: "Choosing $r$ to include is the same as choosing $n - r$ to leave out." },
  ],
  examples: [
    {
      title: "Officers versus a committee",
      problem: "From 10 students, (a) how many ways can a president, vice-president, and secretary be chosen? (b) How many 3-member committees can be formed?",
      steps: [
        { action: "(a) Order matters — the roles are different.", latex: "_{10}P_3 = \\frac{10!}{7!} = 10 \\cdot 9 \\cdot 8 = 720", justification: "Permutation formula; equivalently the counting principle." },
        { action: "(b) Order does not matter — members are equal.", latex: "_{10}C_3 = \\frac{10!}{3!\\,7!} = \\frac{720}{6} = 120", justification: "Each committee corresponds to $3! = 6$ officer assignments." },
      ],
      answer: "(a) 720 ways. (b) 120 committees.",
      verification: "$120 \\times 3! = 720$ ✓",
    },
    {
      title: "A two-stage selection",
      problem: "A committee of 4 is chosen from 5 boys and 4 girls. How many committees have exactly 2 girls?",
      steps: [
        { action: "Choose the girls.", latex: "_4C_2 = 6", justification: "Order does not matter." },
        { action: "Choose the boys to fill the other 2 seats.", latex: "_5C_2 = 10", justification: "" },
        { action: "Multiply the stages.", latex: "6 \\times 10 = 60", justification: "Fundamental counting principle." },
      ],
      answer: "60 committees",
      verification: "Summing over 0–4 girls: $5 + 40 + 60 + 20 + 1 = 126 = {}_9C_4$ ✓.",
    },
    {
      title: "Lotto probability",
      problem: "In a 6/42 lotto, 6 different numbers are drawn from 1 to 42. What is the probability that one ticket matches all six?",
      steps: [
        { action: "Count the possible draws.", latex: "_{42}C_6 = \\frac{42 \\cdot 41 \\cdot 40 \\cdot 39 \\cdot 38 \\cdot 37}{6!} = 5\\,245\\,786", justification: "Order of drawing does not matter." },
        { action: "Exactly one draw matches the ticket.", latex: "P = \\frac{1}{5\\,245\\,786} \\approx 1.9 \\times 10^{-7}", justification: "All draws are equally likely." },
      ],
      answer: "$P = \\tfrac{1}{5\\,245\\,786}$, about 1 in 5.2 million.",
      verification: "$42 \\cdot 41 \\cdot 40 \\cdot 39 \\cdot 38 \\cdot 37 = 3\\,776\\,965\\,920$ and $3\\,776\\,965\\,920 \\div 720 = 5\\,245\\,786$ ✓.",
    },
    {
      title: "Handshakes",
      problem: "Eight people each shake hands once with every other person. How many handshakes occur?",
      steps: [
        { action: "A handshake is an unordered pair.", latex: "_8C_2 = \\frac{8 \\cdot 7}{2} = 28", justification: "A shaking B is the same handshake as B shaking A." },
      ],
      answer: "28 handshakes",
      verification: "Each person shakes 7 hands: $8 \\times 7 = 56$ counts every handshake twice, and $56 \\div 2 = 28$ ✓.",
    },
  ],
  commonMistakes: [
    { mistake: "Using permutations for committees or groups.", correction: "If swapping two members gives the same group, order does not matter: use combinations." },
    { mistake: "Adding the counts of separate stages.", correction: "Stages that happen together are **multiplied**; add only for separate, non-overlapping cases." },
    { mistake: "Thinking $0! = 0$.", correction: "$0! = 1$, which makes $_nC_0 = _nC_n = 1$." },
    { mistake: "Cancelling factorials incorrectly, e.g. $\\frac{10!}{7!} = \\frac{10}{7}$.", correction: "$\\frac{10!}{7!} = 10 \\cdot 9 \\cdot 8$." },
  ],
  applications: [
    "**Probability:** lotteries, card games, and quality-control sampling rely on counting outcomes.",
    "**Scheduling:** the number of possible class or tournament schedules.",
    "**Security:** the number of possible PINs or passwords measures how hard they are to guess.",
  ],
  practice: [
    { id: "pc-p1", prompt: "Compute $_6C_2$.", difficulty: "beginner", choices: ["$30$", "$15$", "$12$", "$720$"], correctIndex: 1, explanation: "$\\frac{6 \\cdot 5}{2} = 15$." },
    { id: "pc-p2", prompt: "Compute $_5P_2$.", difficulty: "beginner", choices: ["$20$", "$10$", "$25$", "$60$"], correctIndex: 0, explanation: "$\\frac{5!}{3!} = 5 \\cdot 4 = 20$." },
    { id: "pc-p3", prompt: "Compute $_{10}C_8$.", difficulty: "intermediate", choices: ["$90$", "$80$", "$45$", "$1\\,814\\,400$"], correctIndex: 2, explanation: "By symmetry $_{10}C_8 = _{10}C_2 = \\frac{10 \\cdot 9}{2} = 45$." },
    { id: "pc-p4", prompt: "In how many ways can 2 books be chosen from 7 to bring on a trip?", difficulty: "beginner", choices: ["$42$", "$14$", "$49$", "$21$"], correctIndex: 3, explanation: "Order does not matter: $_7C_2 = 21$." },
  ],
  quiz: [
    { id: "pc-q1", prompt: "How many diagonals does a decagon (10-sided polygon) have?", difficulty: "advanced", choices: ["$45$", "$35$", "$90$", "$70$"], correctIndex: 1, explanation: "Pairs of vertices: $_{10}C_2 = 45$. Ten of these are sides, so $45 - 10 = 35$ diagonals." },
    { id: "pc-q2", prompt: "A pizza shop offers 8 toppings. How many different 3-topping pizzas are possible?", difficulty: "intermediate", choices: ["$336$", "$24$", "$56$", "$512$"], correctIndex: 2, explanation: "Order does not matter: $_8C_3 = \\frac{8 \\cdot 7 \\cdot 6}{6} = 56$." },
    { id: "pc-q3", prompt: "How many different arrangements of the letters of the word MATH are there?", difficulty: "beginner", choices: ["$24$", "$4$", "$16$", "$256$"], correctIndex: 0, explanation: "Four distinct letters: $4! = 24$." },
    { id: "pc-q4", prompt: "A 3-member committee is chosen from 6 people, and Ana must be included. How many committees are possible?", difficulty: "intermediate", choices: ["$20$", "$15$", "$60$", "$10$"], correctIndex: 3, explanation: "Ana fills one seat; choose the other 2 from the remaining 5: $_5C_2 = 10$." },
  ],
  summary: [
    "Multiply the counts of stages that happen together (fundamental counting principle).",
    "Order matters → permutations $\\frac{n!}{(n-r)!}$; order does not matter → combinations $\\frac{n!}{r!(n-r)!}$.",
    "$_nC_r = \\frac{_nP_r}{r!}$ because each selection has $r!$ orders.",
    "Probability of equally likely outcomes = favorable count ÷ total count.",
  ],
};
