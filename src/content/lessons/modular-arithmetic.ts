import type { Lesson } from "@/types/curriculum";

export const modularArithmeticLesson: Lesson = {
  slug: "modular-arithmetic-and-congruences",
  departmentSlug: "advanced-college-mathematics",
  subjectSlug: "number-theory",
  moduleSlug: "modular-arithmetic",
  title: "Modular Arithmetic and Linear Congruences",
  summaryLine:
    "Work with remainders using congruences, compute large powers modulo n, and solve linear congruences with modular inverses.",
  stage: "college",
  difficulty: "intermediate",
  estimatedMinutes: 40,
  reviewStatus: "in_review",
  standards: [
    {
      frameworkCode: "CHED_CMO_75_2017",
      code: null,
      description: "Number theory content for BSEd Mathematics. Course mapping to be verified against the program's curriculum.",
      verified: false,
    },
  ],
  objectives: [
    "State and use the definition of congruence modulo $n$.",
    "Find the least nonnegative residue of positive and negative integers.",
    "Use the properties of congruences to compute large powers modulo $n$.",
    "Find a modular inverse and solve linear congruences $ax \\equiv b \\pmod{n}$.",
  ],
  introduction:
    "If today is Saturday, what day will it be in 100 days? You do not count 100 days — you notice that every 7 days the weekday repeats, so only the remainder of 100 divided by 7 matters. Modular arithmetic is the arithmetic of remainders. It runs calendars and clocks, check digits on IDs and books, and the encryption that protects online banking.",
  concept:
    "Let $n$ be a positive integer. Integers $a$ and $b$ are **congruent modulo** $n$, written $a \\equiv b \\pmod{n}$, if $n$ divides $a - b$. Equivalently, $a$ and $b$ leave the same remainder when divided by $n$. For example, $17 \\equiv 2 \\pmod{5}$ because $17 - 2 = 15$ is divisible by 5.\n\nEvery integer is congruent to exactly one of $0, 1, \\ldots, n - 1$, its **least nonnegative residue**. For negative numbers, add multiples of $n$ until the result lands in that range: $-7 \\equiv -7 + 10 = 3 \\pmod{5}$.\n\nCongruences behave like equations for **addition, subtraction, and multiplication**: if $a \\equiv b$ and $c \\equiv d \\pmod{n}$, then $a + c \\equiv b + d$, $a - c \\equiv b - d$, and $ac \\equiv bd \\pmod{n}$. In particular $a^k \\equiv b^k \\pmod{n}$, so you may reduce the **base** of a power at any time — but not the exponent.\n\n**Division needs care.** A number $a$ has a **multiplicative inverse** modulo $n$ — a number $a^{-1}$ with $a \\cdot a^{-1} \\equiv 1 \\pmod{n}$ — exactly when $\\gcd(a, n) = 1$. Then the linear congruence $ax \\equiv b \\pmod{n}$ has the unique solution $x \\equiv a^{-1}b \\pmod{n}$. In general, $ax \\equiv b \\pmod{n}$ has solutions if and only if $\\gcd(a, n)$ divides $b$.",
  definitions: [
    { term: "Congruence", meaning: "$a \\equiv b \\pmod{n}$ means $n \\mid (a - b)$." },
    { term: "Modulus", meaning: "The positive integer $n$ in $a \\equiv b \\pmod{n}$." },
    { term: "Least nonnegative residue", meaning: "The unique $r$ with $0 \\le r < n$ and $a \\equiv r \\pmod{n}$; the remainder when $a$ is divided by $n$." },
    { term: "Modular inverse", meaning: "A number $a^{-1}$ with $a \\cdot a^{-1} \\equiv 1 \\pmod{n}$; it exists exactly when $\\gcd(a, n) = 1$." },
  ],
  formulas: [
    { name: "Definition", latex: "a \\equiv b \\pmod{n} \\iff n \\mid (a - b)", description: "Same remainder on division by $n$." },
    {
      name: "Operations",
      latex: "a \\equiv b,\\ c \\equiv d \\pmod{n} \\;\\Rightarrow\\; a \\pm c \\equiv b \\pm d,\\quad ac \\equiv bd \\pmod{n}",
      description: "Hence $a^k \\equiv b^k \\pmod{n}$ for every positive integer $k$.",
    },
    {
      name: "Solvability of a linear congruence",
      latex: "ax \\equiv b \\pmod{n} \\text{ is solvable} \\iff \\gcd(a, n) \\mid b",
      description: "When $\\gcd(a, n) = 1$ the solution is unique modulo $n$: $x \\equiv a^{-1}b$.",
    },
  ],
  examples: [
    {
      title: "Days of the week",
      problem: "If today is Saturday, what day of the week will it be 100 days from now?",
      steps: [
        { action: "Weekdays repeat every 7 days, so reduce 100 modulo 7.", latex: "100 = 7 \\cdot 14 + 2 \\;\\Rightarrow\\; 100 \\equiv 2 \\pmod{7}", justification: "Division algorithm." },
        { action: "Move 2 days forward from Saturday.", latex: "\\text{Saturday} \\to \\text{Sunday} \\to \\text{Monday}", justification: "" },
      ],
      answer: "Monday",
      verification: "98 days ($14$ full weeks) later is again a Saturday, and 2 more days gives Monday ✓.",
    },
    {
      title: "A large power",
      problem: "Find the remainder when $2^{50}$ is divided by 7.",
      steps: [
        { action: "Find a small power congruent to 1.", latex: "2^3 = 8 \\equiv 1 \\pmod{7}", justification: "" },
        { action: "Write the exponent using multiples of 3.", latex: "2^{50} = (2^3)^{16} \\cdot 2^2", justification: "$50 = 3 \\cdot 16 + 2$." },
        { action: "Replace $2^3$ by 1.", latex: "2^{50} \\equiv 1^{16} \\cdot 4 = 4 \\pmod{7}", justification: "Congruences are preserved by multiplication and powers." },
      ],
      answer: "The remainder is 4.",
      verification: "Exact computation: $2^{50} = 1\\,125\\,899\\,906\\,842\\,624$, and $1\\,125\\,899\\,906\\,842\\,624 - 4$ is divisible by 7 ✓.",
    },
    {
      title: "The last digit of a power",
      problem: "What is the last digit of $3^{2026}$?",
      steps: [
        { action: "The last digit is the residue modulo 10. List powers of 3.", latex: "3^1 \\equiv 3,\\ 3^2 \\equiv 9,\\ 3^3 \\equiv 7,\\ 3^4 \\equiv 1 \\pmod{10}", justification: "$27 \\equiv 7$ and $81 \\equiv 1$." },
        { action: "The pattern repeats every 4. Reduce the exponent's position in the cycle.", latex: "2026 = 4 \\cdot 506 + 2", justification: "Because $3^4 \\equiv 1$, $3^{4q + r} \\equiv 3^r$." },
        { action: "Read off the answer.", latex: "3^{2026} \\equiv 3^2 = 9 \\pmod{10}", justification: "" },
      ],
      answer: "The last digit is 9.",
      verification: "Modular exponentiation by computer gives $3^{2026} \\bmod 10 = 9$ ✓. (The exponent was reduced using the cycle length 4, not the modulus 10.)",
    },
    {
      title: "Solving a linear congruence",
      problem: "Solve $3x \\equiv 4 \\pmod{7}$.",
      steps: [
        { action: "Check solvability.", latex: "\\gcd(3, 7) = 1", justification: "So 3 has an inverse modulo 7 and the solution is unique." },
        { action: "Find the inverse of 3 modulo 7.", latex: "3 \\cdot 5 = 15 \\equiv 1 \\pmod{7} \\;\\Rightarrow\\; 3^{-1} \\equiv 5", justification: "Test $3 \\cdot 1, 3 \\cdot 2, \\ldots$ until the product is $\\equiv 1$." },
        { action: "Multiply both sides by 5.", latex: "x \\equiv 5 \\cdot 4 = 20 \\equiv 6 \\pmod{7}", justification: "$15x \\equiv x \\pmod{7}$." },
      ],
      answer: "$x \\equiv 6 \\pmod{7}$, that is, $x = 6 + 7t$ for any integer $t$.",
      verification: "$3 \\cdot 6 = 18 = 4 + 14 \\equiv 4 \\pmod{7}$ ✓.",
    },
  ],
  commonMistakes: [
    {
      mistake: "Giving a negative number as the residue, e.g. $-7 \\bmod 5 = -2$.",
      correction: "$-7 \\equiv -2 \\pmod{5}$ is true, but the least nonnegative residue is $3$ (add 5).",
    },
    {
      mistake: "Reducing the exponent modulo $n$: $2^{10} \\equiv 2^{10 \\bmod 7} = 2^3 \\pmod{7}$.",
      correction: "Only the base may be reduced modulo $n$. In fact $2^{10} = 1024 \\equiv 2$ but $2^3 \\equiv 1 \\pmod{7}$. Reduce exponents using a cycle, as in the examples.",
    },
    {
      mistake: "Cancelling a common factor without changing the modulus: from $6x \\equiv 4 \\pmod{8}$ concluding $3x \\equiv 2 \\pmod{8}$.",
      correction: "Dividing by $d = 2$ also divides the modulus: $3x \\equiv 2 \\pmod{4}$, so $x \\equiv 2 \\pmod{4}$ — both $x \\equiv 2$ and $x \\equiv 6 \\pmod{8}$ work.",
    },
  ],
  applications: [
    "**Calendars and clocks:** weekdays repeat modulo 7 and hours modulo 12 or 24.",
    "**Check digits:** ISBN-10 numbers use a weighted digit sum modulo 11 to catch typing errors.",
    "**Cryptography:** RSA encryption relies on fast modular exponentiation with very large moduli.",
  ],
  practice: [
    { id: "ma-p1", prompt: "Find the least nonnegative residue of $47$ modulo $6$.", difficulty: "beginner", choices: ["$5$", "$7$", "$1$", "$41$"], correctIndex: 0, explanation: "$47 = 6 \\cdot 7 + 5$." },
    { id: "ma-p2", prompt: "Find the least nonnegative residue of $-13$ modulo $5$.", difficulty: "intermediate", choices: ["$3$", "$2$", "$-2$", "$13$"], correctIndex: 1, explanation: "$-13 = 5 \\cdot (-3) + 2$, so the residue is $2$. (Check: $-13 - 2 = -15$ is divisible by 5.)" },
    { id: "ma-p3", prompt: "Which congruence is true?", difficulty: "beginner", choices: ["$25 \\equiv 4 \\pmod{6}$", "$17 \\equiv 2 \\pmod{4}$", "$38 \\equiv 3 \\pmod{7}$", "$40 \\equiv 2 \\pmod{3}$"], correctIndex: 2, explanation: "$38 - 3 = 35 = 7 \\cdot 5$. The other differences ($21$, $15$, $38$) are not divisible by $6$, $4$, $3$ respectively." },
    { id: "ma-p4", prompt: "Find the inverse of $2$ modulo $9$.", difficulty: "intermediate", choices: ["$4$", "$7$", "$8$", "$5$"], correctIndex: 3, explanation: "$2 \\cdot 5 = 10 \\equiv 1 \\pmod{9}$." },
  ],
  quiz: [
    { id: "ma-q1", prompt: "Today is Monday. What day of the week will it be 30 days from now?", difficulty: "beginner", choices: ["Tuesday", "Wednesday", "Thursday", "Monday"], correctIndex: 1, explanation: "$30 \\equiv 2 \\pmod{7}$, and two days after Monday is Wednesday." },
    { id: "ma-q2", prompt: "What is the last digit of $7^{2026}$?", difficulty: "intermediate", choices: ["$7$", "$3$", "$9$", "$1$"], correctIndex: 2, explanation: "Last digits of powers of 7 cycle $7, 9, 3, 1$. Since $2026 = 4 \\cdot 506 + 2$, the last digit is the second in the cycle, $9$." },
    { id: "ma-q3", prompt: "Solve $4x \\equiv 3 \\pmod{5}$.", difficulty: "intermediate", choices: ["$x \\equiv 2 \\pmod{5}$", "$x \\equiv 3 \\pmod{5}$", "$x \\equiv 4 \\pmod{5}$", "$x \\equiv 1 \\pmod{5}$"], correctIndex: 0, explanation: "$4 \\cdot 4 = 16 \\equiv 1$, so $4^{-1} \\equiv 4$ and $x \\equiv 4 \\cdot 3 = 12 \\equiv 2$. Check: $4 \\cdot 2 = 8 \\equiv 3$." },
    { id: "ma-q4", prompt: "Which congruence has **no** solution?", difficulty: "advanced", choices: ["$3x \\equiv 1 \\pmod{4}$", "$2x \\equiv 2 \\pmod{4}$", "$x \\equiv 3 \\pmod{4}$", "$2x \\equiv 1 \\pmod{4}$"], correctIndex: 3, explanation: "$\\gcd(2, 4) = 2$ does not divide 1. (Indeed $2x$ is always even, and an even number minus 1 is never divisible by 4.)" },
  ],
  summary: [
    "$a \\equiv b \\pmod{n}$ means $n$ divides $a - b$: same remainder.",
    "Add, subtract, multiply, and raise to powers freely; reduce bases, not exponents.",
    "Use a cycle of powers to find large powers modulo $n$.",
    "$ax \\equiv b \\pmod{n}$ is solvable iff $\\gcd(a, n) \\mid b$; when $\\gcd(a, n) = 1$, $x \\equiv a^{-1}b$.",
  ],
};
