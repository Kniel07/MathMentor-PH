import type { Lesson } from "@/types/curriculum";

export const gcfLcmLesson: Lesson = {
  slug: "gcf-and-lcm",
  departmentSlug: "foundations",
  subjectSlug: "elementary-number-theory",
  moduleSlug: "greatest-common-factor",
  title: "Greatest Common Factor and Least Common Multiple",
  summaryLine:
    "Find the GCF and LCM by prime factorization and by the Euclidean algorithm, and decide which one a word problem needs.",
  stage: "foundational",
  difficulty: "beginner",
  estimatedMinutes: 30,
  reviewStatus: "in_review",
  standards: [
    {
      frameworkCode: "DEPED_K12",
      code: null,
      description:
        "Factors, multiples, GCF and LCM — foundational number sense (elementary to Grade 7). Competency code to be verified.",
      verified: false,
    },
  ],
  objectives: [
    "Write a whole number as a product of primes.",
    "Find the GCF and LCM of two or more numbers using prime factorization.",
    "Compute the GCF of large numbers with the Euclidean algorithm.",
    "Use the relationship $\\gcd(a, b) \\cdot \\operatorname{lcm}(a, b) = ab$.",
    "Decide whether a word problem calls for the GCF or the LCM.",
  ],
  introduction:
    "Simplifying fractions, adding fractions with unlike denominators, scheduling events that repeat, and cutting materials into equal pieces all depend on two ideas: the **greatest common factor** and the **least common multiple**. The Euclidean algorithm for the GCF, recorded more than 2,000 years ago, is still one of the most efficient algorithms in mathematics and computing.",
  concept:
    "Every whole number greater than 1 can be written as a product of primes in exactly one way (the **Fundamental Theorem of Arithmetic**). For example, $84 = 2^2 \\cdot 3 \\cdot 7$ and $90 = 2 \\cdot 3^2 \\cdot 5$.\n\nThe **GCF** uses the primes the numbers share, each raised to its **smallest** exponent: $\\gcd(84, 90) = 2^1 \\cdot 3^1 = 6$.\n\nThe **LCM** uses every prime that appears, each raised to its **largest** exponent: $\\operatorname{lcm}(84, 90) = 2^2 \\cdot 3^2 \\cdot 5 \\cdot 7 = 1260$.\n\nBecause the smallest and largest exponents of each prime together account for all the prime factors of both numbers, $$\\gcd(a, b) \\cdot \\operatorname{lcm}(a, b) = ab.$$ Check: $6 \\cdot 1260 = 7560 = 84 \\cdot 90$.\n\n**The Euclidean algorithm.** Any common divisor of $a$ and $b$ also divides the remainder $a - qb$, so $\\gcd(a, b) = \\gcd(b, r)$ where $r$ is the remainder when $a$ is divided by $b$. Repeat until the remainder is 0; the last nonzero remainder is the GCF.",
  definitions: [
    { term: "Factor (divisor)", meaning: "$d$ is a factor of $n$ if $n = dk$ for some whole number $k$." },
    { term: "Multiple", meaning: "$m$ is a multiple of $n$ if $m = nk$ for some whole number $k$." },
    { term: "Prime number", meaning: "A whole number greater than 1 whose only positive factors are 1 and itself." },
    { term: "Greatest common factor (GCF)", meaning: "The largest whole number that divides each of the given numbers." },
    { term: "Least common multiple (LCM)", meaning: "The smallest positive whole number that is a multiple of each given number." },
    { term: "Relatively prime", meaning: "Two numbers whose GCF is 1, such as 14 and 15." },
  ],
  formulas: [
    { name: "Product relationship", latex: "\\gcd(a, b) \\cdot \\operatorname{lcm}(a, b) = ab", description: "For positive whole numbers $a$ and $b$." },
    { name: "Euclidean algorithm", latex: "\\gcd(a, b) = \\gcd(b,\\, a \\bmod b), \\qquad \\gcd(a, 0) = a", description: "$a \\bmod b$ is the remainder when $a$ is divided by $b$." },
    { name: "LCM of relatively prime numbers", latex: "\\gcd(a, b) = 1 \\;\\Rightarrow\\; \\operatorname{lcm}(a, b) = ab", description: "Only in this case is the LCM simply the product." },
  ],
  examples: [
    {
      title: "GCF and LCM by prime factorization",
      problem: "Find the GCF and LCM of 84 and 90.",
      steps: [
        { action: "Factor each number into primes.", latex: "84 = 2^2 \\cdot 3 \\cdot 7, \\qquad 90 = 2 \\cdot 3^2 \\cdot 5", justification: "Divide repeatedly by primes: $84 = 2 \\cdot 42 = 2 \\cdot 2 \\cdot 21$, and so on." },
        { action: "GCF: shared primes, smallest exponents.", latex: "\\gcd = 2^1 \\cdot 3^1 = 6", justification: "7 and 5 are not shared, so they are left out." },
        { action: "LCM: all primes, largest exponents.", latex: "\\operatorname{lcm} = 2^2 \\cdot 3^2 \\cdot 5 \\cdot 7 = 1260", justification: "Each number's full factorization must be contained in the LCM." },
      ],
      answer: "$\\gcd(84, 90) = 6$ and $\\operatorname{lcm}(84, 90) = 1260$",
      verification: "$6 \\times 1260 = 7560 = 84 \\times 90$ ✓, and $1260 \\div 84 = 15$, $1260 \\div 90 = 14$ ✓.",
    },
    {
      title: "The Euclidean algorithm",
      problem: "Find $\\gcd(252, 198)$, then use it to find $\\operatorname{lcm}(252, 198)$.",
      steps: [
        { action: "Divide 252 by 198.", latex: "252 = 1 \\cdot 198 + 54", justification: "$\\gcd(252, 198) = \\gcd(198, 54)$." },
        { action: "Divide 198 by 54.", latex: "198 = 3 \\cdot 54 + 36", justification: "$\\gcd(198, 54) = \\gcd(54, 36)$." },
        { action: "Divide 54 by 36.", latex: "54 = 1 \\cdot 36 + 18", justification: "$\\gcd(54, 36) = \\gcd(36, 18)$." },
        { action: "Divide 36 by 18.", latex: "36 = 2 \\cdot 18 + 0", justification: "The remainder is 0, so the last nonzero remainder, 18, is the GCF." },
        { action: "Use the product relationship for the LCM.", latex: "\\operatorname{lcm} = \\frac{252 \\cdot 198}{18} = 252 \\cdot 11 = 2772", justification: "$\\gcd \\cdot \\operatorname{lcm} = ab$." },
      ],
      answer: "$\\gcd(252, 198) = 18$ and $\\operatorname{lcm}(252, 198) = 2772$",
      verification: "$252 = 18 \\cdot 14$ and $198 = 18 \\cdot 11$, and 14 and 11 share no common factor ✓.",
    },
    {
      title: "An LCM word problem",
      problem: "At a terminal, one jeepney route departs every 12 minutes and another every 18 minutes. Both depart at 6:00 AM. When do they next depart together?",
      steps: [
        { action: "Decide which concept applies.", latex: "\\text{next common departure} = \\operatorname{lcm}(12, 18)", justification: "Departure times are multiples of each interval; we need the smallest common one." },
        { action: "Factor and take largest exponents.", latex: "12 = 2^2 \\cdot 3, \\; 18 = 2 \\cdot 3^2 \\;\\Rightarrow\\; \\operatorname{lcm} = 2^2 \\cdot 3^2 = 36", justification: "LCM rule." },
      ],
      answer: "They next depart together 36 minutes later, at 6:36 AM.",
      verification: "Route 1 departs at 12, 24, 36 minutes; route 2 at 18, 36 minutes. 36 is the first time on both lists ✓.",
    },
    {
      title: "A GCF word problem",
      problem: "Two ribbons, 48 cm and 72 cm long, are cut into pieces of equal length with no ribbon left over. What is the longest possible piece, and how many pieces are there?",
      steps: [
        { action: "Decide which concept applies.", latex: "\\text{longest piece} = \\gcd(48, 72)", justification: "The piece length must divide both lengths, and we want the largest such length." },
        { action: "Compute the GCF.", latex: "48 = 2^4 \\cdot 3, \\; 72 = 2^3 \\cdot 3^2 \\;\\Rightarrow\\; \\gcd = 2^3 \\cdot 3 = 24", justification: "GCF rule." },
        { action: "Count the pieces.", latex: "\\frac{48}{24} + \\frac{72}{24} = 2 + 3 = 5", justification: "Divide each length by the piece length." },
      ],
      answer: "Pieces of 24 cm; 5 pieces in all.",
      verification: "$2 \\times 24 = 48$ and $3 \\times 24 = 72$ with nothing left over ✓.",
    },
  ],
  commonMistakes: [
    { mistake: "Using the largest exponents for the GCF (or the smallest for the LCM).", correction: "GCF: shared primes, **smallest** exponents. LCM: all primes, **largest** exponents." },
    { mistake: "Assuming the LCM is always the product of the numbers.", correction: "Only when the numbers are relatively prime. $\\operatorname{lcm}(12, 18) = 36$, not $216$." },
    { mistake: "Taking the last quotient (instead of the last nonzero remainder) as the answer in the Euclidean algorithm.", correction: "The GCF is the last **nonzero remainder**." },
    { mistake: "Choosing GCF vs LCM by keywords alone.", correction: "Ask: am I splitting things into equal groups (GCF) or waiting for repeating events to line up (LCM)?" },
  ],
  applications: [
    "**Fractions:** reduce $\\tfrac{84}{90}$ by the GCF 6 to $\\tfrac{14}{15}$; add $\\tfrac{1}{12} + \\tfrac{1}{18}$ using the LCD 36.",
    "**Scheduling:** events that repeat on different cycles coincide at multiples of the LCM.",
    "**Tiling and packaging:** the largest square tile that exactly covers a rectangular floor has side equal to the GCF of its dimensions.",
  ],
  practice: [
    { id: "gl-p1", prompt: "Find $\\gcd(36, 60)$.", difficulty: "beginner", choices: ["$6$", "$12$", "$180$", "$4$"], correctIndex: 1, explanation: "$36 = 2^2 \\cdot 3^2$, $60 = 2^2 \\cdot 3 \\cdot 5$, so the GCF is $2^2 \\cdot 3 = 12$." },
    { id: "gl-p2", prompt: "Find $\\operatorname{lcm}(8, 12)$.", difficulty: "beginner", choices: ["$96$", "$4$", "$48$", "$24$"], correctIndex: 3, explanation: "$8 = 2^3$, $12 = 2^2 \\cdot 3$, so the LCM is $2^3 \\cdot 3 = 24$." },
    { id: "gl-p3", prompt: "Use the Euclidean algorithm to find $\\gcd(105, 45)$.", difficulty: "intermediate", choices: ["$5$", "$9$", "$15$", "$45$"], correctIndex: 2, explanation: "$105 = 2 \\cdot 45 + 15$ and $45 = 3 \\cdot 15 + 0$, so the GCF is 15." },
    { id: "gl-p4", prompt: "Two numbers have GCF 6 and product 432. What is their LCM?", difficulty: "intermediate", choices: ["$72$", "$36$", "$2592$", "$426$"], correctIndex: 0, explanation: "$\\operatorname{lcm} = \\frac{ab}{\\gcd} = \\frac{432}{6} = 72$ (for example, 18 and 24)." },
  ],
  quiz: [
    { id: "gl-q1", prompt: "Find $\\operatorname{lcm}(4, 6, 10)$.", difficulty: "beginner", choices: ["$240$", "$30$", "$60$", "$120$"], correctIndex: 2, explanation: "$4 = 2^2$, $6 = 2 \\cdot 3$, $10 = 2 \\cdot 5$, so the LCM is $2^2 \\cdot 3 \\cdot 5 = 60$." },
    { id: "gl-q2", prompt: "Find the GCF of $2^3 \\cdot 3^2 \\cdot 5$ and $2^2 \\cdot 3^4 \\cdot 7$.", difficulty: "intermediate", choices: ["$36$", "$72$", "$2^3 \\cdot 3^4 \\cdot 5 \\cdot 7$", "$6$"], correctIndex: 0, explanation: "Shared primes are 2 and 3 with smallest exponents 2 and 2: $2^2 \\cdot 3^2 = 36$." },
    { id: "gl-q3", prompt: "A floor measures 240 cm by 360 cm. What is the side of the largest square tile that covers it exactly with no cutting?", difficulty: "intermediate", choices: ["$60$ cm", "$720$ cm", "$40$ cm", "$120$ cm"], correctIndex: 3, explanation: "$\\gcd(240, 360) = 120$, giving a $2 \\times 3$ arrangement of tiles." },
    { id: "gl-q4", prompt: "Three bells ring every 15, 20, and 25 minutes. They ring together at noon. When do they next ring together?", difficulty: "intermediate", choices: ["1:00 PM", "5:00 PM", "2:00 PM", "7:30 PM"], correctIndex: 1, explanation: "$\\operatorname{lcm}(15, 20, 25) = 2^2 \\cdot 3 \\cdot 5^2 = 300$ minutes $= 5$ hours, so 5:00 PM." },
  ],
  summary: [
    "Prime factorization gives both: GCF uses shared primes at the smallest exponents; LCM uses all primes at the largest exponents.",
    "The Euclidean algorithm finds the GCF quickly: the last nonzero remainder.",
    "$\\gcd(a, b) \\cdot \\operatorname{lcm}(a, b) = ab$.",
    "Equal splitting suggests GCF; repeating events lining up suggests LCM.",
  ],
};
