import { labHref } from "@/lib/math/lab-link";
import type { Lesson } from "@/types/curriculum";

export const binomialDistributionLesson: Lesson = {
  slug: "the-binomial-distribution",
  departmentSlug: "statistics-probability",
  subjectSlug: "probability",
  moduleSlug: "probability-distributions",
  title: "The Binomial Distribution",
  summaryLine:
    "Recognize binomial settings, compute P(X = k) with combinations, find cumulative probabilities, and use the mean np and standard deviation √(np(1 − p)).",
  stage: "college",
  difficulty: "intermediate",
  estimatedMinutes: 45,
  reviewStatus: "in_review",
  standards: [
    {
      frameworkCode: "DEPED_K12",
      code: null,
      description:
        "Random variables and discrete probability distributions — Senior High School Statistics and Probability. The binomial distribution itself is usually developed in college statistics. Competency codes to be verified.",
      verified: false,
    },
  ],
  objectives: [
    "Identify the four conditions of a binomial setting.",
    "Compute $P(X = k)$ using $\\binom{n}{k} p^k (1 - p)^{n - k}$.",
    "Compute cumulative probabilities such as $P(X \\le k)$ and $P(X \\ge k)$, using the complement when it is shorter.",
    "Find and interpret the mean and standard deviation of a binomial random variable.",
  ],
  introduction:
    "A student guesses every answer on a 10-item multiple-choice quiz with 4 choices per item. How likely is a passing score? A factory knows 10% of its bulbs are defective. How many defective bulbs should a sample of 20 contain? Both questions count **successes in repeated independent trials** — the setting of the binomial distribution.",
  concept:
    "A **binomial setting** has four conditions (remember **BINS**):\n\n1. **B**inary: each trial has two outcomes, called *success* and *failure*.\n2. **I**ndependent: the outcome of one trial does not affect another.\n3. **N**umber fixed: there are exactly $n$ trials, decided in advance.\n4. **S**ame probability: each trial has the same probability of success $p$.\n\nThe random variable $X$ = number of successes is **binomial**, written $X \\sim B(n, p)$, with possible values $0, 1, \\ldots, n$.\n\n**Why the formula works.** One particular sequence with $k$ successes and $n - k$ failures (for example SSF…F) has probability $p^k (1 - p)^{n - k}$, by independence. The successes can occupy any $k$ of the $n$ positions, and there are $\\binom{n}{k}$ ways to choose those positions. All these sequences are different outcomes, so their probabilities add: $$P(X = k) = \\binom{n}{k} p^k (1 - p)^{n - k}.$$\n\nCumulative probabilities add individual terms: $P(X \\le k) = \\sum_{i=0}^{k} P(X = i)$. When the sum is long, use the **complement**: $P(X \\ge 1) = 1 - P(X = 0)$.",
  definitions: [
    { term: "Trial", meaning: "One repetition of the experiment, with outcome success or failure." },
    { term: "Binomial random variable", meaning: "$X$ = the number of successes in $n$ independent trials, each with success probability $p$." },
    { term: "Probability distribution", meaning: "A list of every possible value of $X$ with its probability; the probabilities sum to 1." },
    { term: "Cumulative probability", meaning: "$P(X \\le k)$, the probability of at most $k$ successes." },
  ],
  formulas: [
    { name: "Binomial probability", latex: "P(X = k) = \\dbinom{n}{k} p^k (1 - p)^{n - k}", description: "For $k = 0, 1, \\ldots, n$." },
    { name: "Mean", latex: "\\mu = np", description: "The long-run average number of successes." },
    { name: "Standard deviation", latex: "\\sigma = \\sqrt{np(1 - p)}", description: "The typical distance of $X$ from its mean." },
    { name: "Complement", latex: "P(X \\ge 1) = 1 - P(X = 0) = 1 - (1 - p)^n", description: "The shortcut for “at least one”." },
  ],
  examples: [
    {
      title: "Exactly 3 heads in 5 tosses",
      problem: "A fair coin is tossed 5 times. What is the probability of exactly 3 heads?",
      steps: [
        { action: "Check BINS and name the parameters.", latex: "n = 5, \\quad p = \\tfrac{1}{2}, \\quad k = 3", justification: "Two outcomes, independent tosses, fixed $n$, constant $p$." },
        { action: "Apply the binomial formula.", latex: "P(X = 3) = \\binom{5}{3} \\left(\\tfrac{1}{2}\\right)^3 \\left(\\tfrac{1}{2}\\right)^2 = 10 \\cdot \\tfrac{1}{32}", justification: "$\\binom{5}{3} = 10$ positions for the 3 heads." },
        { action: "Simplify.", latex: "P(X = 3) = \\tfrac{10}{32} = 0.3125", justification: "" },
      ],
      answer: "$P(X = 3) = \\tfrac{5}{16} = 0.3125$",
      verification: "The full distribution is $\\tfrac{1}{32}(1, 5, 10, 10, 5, 1)$, which sums to $\\tfrac{32}{32} = 1$ ✓.",
    },
    {
      title: "Passing by guessing",
      problem: "A student guesses on all 10 items of a quiz, each with 4 choices. What is the probability of at least 7 correct answers?",
      steps: [
        { action: "Name the parameters.", latex: "n = 10, \\quad p = \\tfrac{1}{4}, \\quad 1 - p = \\tfrac{3}{4}", justification: "One correct choice out of 4 equally likely choices." },
        { action: "“At least 7” means 7, 8, 9, or 10.", latex: "P(X \\ge 7) = \\sum_{k=7}^{10} \\binom{10}{k} \\left(\\tfrac{1}{4}\\right)^k \\left(\\tfrac{3}{4}\\right)^{10-k}", justification: "The events $X = 7, \\ldots, 10$ do not overlap, so their probabilities add." },
        { action: "Put every term over $4^{10} = 1\\,048\\,576$.", latex: "= \\frac{120 \\cdot 27 + 45 \\cdot 9 + 10 \\cdot 3 + 1}{1\\,048\\,576} = \\frac{3676}{1\\,048\\,576}", justification: "$\\binom{10}{7} = 120$, $\\binom{10}{8} = 45$, $\\binom{10}{9} = 10$, $\\binom{10}{10} = 1$; numerators $3^{10-k}$." },
        { action: "Convert to a decimal.", latex: "P(X \\ge 7) \\approx 0.0035", justification: "" },
      ],
      answer: "About 0.0035 — roughly 1 chance in 285.",
      verification: "$3240 + 405 + 30 + 1 = 3676$ and $3676 \\div 1\\,048\\,576 \\approx 0.003506$ ✓. Guessing is far more likely to give 0 correct: $(\\tfrac{3}{4})^{10} \\approx 0.0563$.",
    },
    {
      title: "Defective bulbs",
      problem: "10% of bulbs from a factory are defective. In a random sample of 20 bulbs, find the mean and standard deviation of the number defective, and $P(X \\le 1)$.",
      steps: [
        { action: "Mean.", latex: "\\mu = np = 20(0.1) = 2", justification: "On average, 2 defective bulbs per sample of 20." },
        { action: "Standard deviation.", latex: "\\sigma = \\sqrt{20(0.1)(0.9)} = \\sqrt{1.8} \\approx 1.34", justification: "" },
        { action: "At most one defective: add $k = 0$ and $k = 1$.", latex: "P(X \\le 1) = 0.9^{20} + \\binom{20}{1}(0.1)(0.9)^{19}", justification: "$\\binom{20}{0} = 1$ and $0.1^0 = 1$ in the first term." },
        { action: "Factor out $0.9^{19}$ and evaluate.", latex: "= 0.9^{19}(0.9 + 2) = 2.9(0.9)^{19} \\approx 0.3917", justification: "$0.9^{19} \\approx 0.13509$." },
      ],
      answer: "$\\mu = 2$, $\\sigma \\approx 1.34$, $P(X \\le 1) \\approx 0.3917$.",
      verification: "$0.9^{20} \\approx 0.12158$ and $20(0.1)(0.9)^{19} \\approx 0.27017$; their sum is $0.39175$ ✓.",
    },
  ],
  labLink: {
    href: labHref({ tool: "probability", dist: "binomial", n: 10, p: 0.25 }),
    label: "Open the binomial explorer",
    description: "See the distribution for the guessing quiz ($n = 10$, $p = 0.25$), then change $n$ and $p$ and watch the shape change.",
  },
  commonMistakes: [
    { mistake: "Forgetting the $\\binom{n}{k}$ factor and using only $p^k(1 - p)^{n - k}$.", correction: "That is the probability of **one** sequence. Multiply by the number of sequences, $\\binom{n}{k}$." },
    { mistake: "Treating “at least 7” as only $X = 7$, or as $X > 7$.", correction: "“At least 7” is $X \\ge 7$: include 7. “More than 7” is $X \\ge 8$." },
    { mistake: "Using the binomial model when trials are dependent, e.g. drawing cards without replacement from a small deck.", correction: "Check BINS first. Without replacement, $p$ changes from draw to draw, so the model is not binomial." },
    { mistake: "Writing the standard deviation as $np(1 - p)$.", correction: "$np(1 - p)$ is the **variance**; the standard deviation is its square root." },
  ],
  applications: [
    "**Quality control:** deciding whether a batch has more defects than expected.",
    "**Testing:** judging how likely a score is from guessing alone.",
    "**Health:** the number of patients in a group who respond to a treatment with a known success rate.",
    "**Elections and surveys:** the number of respondents in a sample who favor a candidate.",
  ],
  practice: [
    { id: "bd-p1", prompt: "Which situation is a binomial setting?", difficulty: "beginner", choices: ["Rolling a die until a 6 appears", "Counting the heads in 12 tosses of a fair coin", "Measuring the heights of 12 students", "Drawing 3 cards from a deck without replacement and counting aces"], correctIndex: 1, explanation: "Coin tosses: two outcomes, independent, fixed $n = 12$, same $p = \\tfrac{1}{2}$. A die rolled “until a 6” has no fixed $n$; heights are not success/failure; drawing without replacement changes $p$." },
    { id: "bd-p2", prompt: "If $X \\sim B(6, 0.5)$, find $P(X = 2)$.", difficulty: "beginner", choices: ["$\\tfrac{15}{64}$", "$\\tfrac{1}{4}$", "$\\tfrac{6}{64}$", "$\\tfrac{30}{64}$"], correctIndex: 0, explanation: "$\\binom{6}{2}(0.5)^6 = \\tfrac{15}{64}$." },
    { id: "bd-p3", prompt: "Find the mean of $X \\sim B(50, 0.2)$.", difficulty: "beginner", choices: ["$8$", "$2.83$", "$10$", "$40$"], correctIndex: 2, explanation: "$\\mu = np = 50(0.2) = 10$." },
    { id: "bd-p4", prompt: "Find the standard deviation of $X \\sim B(100, 0.5)$.", difficulty: "intermediate", choices: ["$25$", "$5$", "$50$", "$2.5$"], correctIndex: 1, explanation: "$\\sigma = \\sqrt{100(0.5)(0.5)} = \\sqrt{25} = 5$. (25 is the variance.)" },
  ],
  quiz: [
    { id: "bd-q1", prompt: "A player makes 70% of free throws. In 6 independent attempts, what is the probability of making exactly 4?", difficulty: "intermediate", choices: ["$0.2401$", "$0.0216$", "$0.6000$", "$0.3241$"], correctIndex: 3, explanation: "$\\binom{6}{4}(0.7)^4(0.3)^2 = 15(0.2401)(0.09) = 0.324135 \\approx 0.3241$." },
    { id: "bd-q2", prompt: "Each seed germinates with probability 0.9, independently. If 8 seeds are planted, what is the probability that at least 7 germinate?", difficulty: "advanced", choices: ["$0.8131$", "$0.3826$", "$0.4305$", "$0.9619$"], correctIndex: 0, explanation: "$P(X = 8) = 0.9^8 \\approx 0.43047$ and $P(X = 7) = 8(0.9)^7(0.1) \\approx 0.38264$; the sum is $\\approx 0.8131$." },
    { id: "bd-q3", prompt: "If 10% of items are defective, what is the probability that a random sample of 20 contains at least one defective item?", difficulty: "intermediate", choices: ["$0.1216$", "$0.8784$", "$0.2702$", "$0.1000$"], correctIndex: 1, explanation: "Use the complement: $1 - 0.9^{20} \\approx 1 - 0.1216 = 0.8784$." },
    { id: "bd-q4", prompt: "Five cards are drawn from a standard deck without replacement and X is the number of aces. Why is X not binomial?", difficulty: "intermediate", choices: ["There are more than two outcomes per card", "The number of draws is not fixed", "The draws are not independent, so the probability of an ace changes", "The probability of an ace is too small"], correctIndex: 2, explanation: "After each draw the deck changes, so $P(\\text{ace})$ is not the same on every trial and the draws are dependent." },
  ],
  summary: [
    "Binomial setting (BINS): binary outcomes, independent trials, fixed number $n$, same probability $p$.",
    "$P(X = k) = \\binom{n}{k} p^k (1 - p)^{n - k}$: the probability of one sequence times the number of sequences.",
    "Add terms for cumulative probabilities; use the complement for “at least one”.",
    "$\\mu = np$ and $\\sigma = \\sqrt{np(1 - p)}$.",
  ],
};
