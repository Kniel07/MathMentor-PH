import { labHref } from "@/lib/math/lab-link";
import type { Lesson } from "@/types/curriculum";

export const normalDistributionLesson: Lesson = {
  slug: "the-normal-distribution-and-z-scores",
  departmentSlug: "statistics-probability",
  subjectSlug: "probability",
  moduleSlug: "normal-distribution",
  title: "The Normal Distribution and z-Scores",
  summaryLine:
    "Describe the normal curve, standardize values with z-scores, find areas with Φ, apply the empirical rule, and work backward from a percentile.",
  stage: "senior_high",
  difficulty: "intermediate",
  estimatedMinutes: 50,
  reviewStatus: "in_review",
  standards: [
    {
      frameworkCode: "DEPED_K12",
      code: null,
      description:
        "The normal distribution, standard scores, and areas under the normal curve — Senior High School Statistics and Probability (Grade 11 core subject). Competency codes to be verified.",
      verified: false,
    },
  ],
  objectives: [
    "Describe the properties of a normal distribution.",
    "Convert a raw score to a z-score and interpret it.",
    "Find probabilities as areas under the normal curve using the standard normal CDF Φ.",
    "Apply the empirical (68–95–99.7) rule.",
    "Find the raw score that corresponds to a given percentile.",
  ],
  introduction:
    "Heights of Grade 11 students, scores on a large national exam, and the weights of 1-kilo rice packs all cluster around an average, with fewer and fewer values far from it. Plotted, they make a bell-shaped curve — the **normal distribution**. One table (or one function) answers probability questions for every normal distribution, once values are converted to **z-scores**.",
  concept:
    "A **normal distribution** $X \\sim N(\\mu, \\sigma^2)$ has a bell-shaped density curve that is:\n\n- symmetric about the mean $\\mu$, where mean = median = mode;\n- spread out according to the standard deviation $\\sigma$ (larger $\\sigma$, wider and lower curve);\n- always above the $x$-axis, with **total area 1**.\n\nFor a continuous variable, **probability is area under the curve**: $P(a \\le X \\le b)$ is the area between $a$ and $b$. A single value has probability 0, so $P(X < a) = P(X \\le a)$.\n\n**Standardizing.** The z-score $$z = \\frac{x - \\mu}{\\sigma}$$ tells how many standard deviations $x$ lies above ($z > 0$) or below ($z < 0$) the mean. If $X$ is normal, then $Z$ follows the **standard normal distribution** $N(0, 1)$. Its cumulative areas $\\Phi(z) = P(Z \\le z)$ are listed in z-tables, so every normal probability becomes a standard normal one: $$P(X \\le x) = \\Phi\\!\\left(\\frac{x - \\mu}{\\sigma}\\right).$$\n\nBy symmetry, $\\Phi(-z) = 1 - \\Phi(z)$.",
  definitions: [
    { term: "Normal distribution", meaning: "A continuous distribution with a symmetric, bell-shaped density determined by $\\mu$ and $\\sigma$." },
    { term: "Standard normal distribution", meaning: "The normal distribution with $\\mu = 0$ and $\\sigma = 1$, written $Z \\sim N(0, 1)$." },
    { term: "z-score", meaning: "$z = \\frac{x - \\mu}{\\sigma}$, the number of standard deviations a value lies from the mean." },
    { term: "$\\Phi(z)$", meaning: "The area under the standard normal curve to the left of $z$, i.e. $P(Z \\le z)$." },
    { term: "Percentile", meaning: "The value below which a given percentage of the distribution lies." },
  ],
  formulas: [
    { name: "z-score", latex: "z = \\dfrac{x - \\mu}{\\sigma}", description: "Standardizes a value." },
    { name: "Back to raw score", latex: "x = \\mu + z\\sigma", description: "Used for percentiles and cut-off scores." },
    { name: "Areas", latex: "P(a \\le X \\le b) = \\Phi(z_b) - \\Phi(z_a)", description: "Where $z_a$ and $z_b$ are the z-scores of $a$ and $b$." },
    { name: "Symmetry", latex: "\\Phi(-z) = 1 - \\Phi(z)", description: "Areas in the two tails are equal." },
    { name: "Empirical rule", latex: "P(|Z| \\le 1) \\approx 0.68,\\; P(|Z| \\le 2) \\approx 0.95,\\; P(|Z| \\le 3) \\approx 0.997", description: "Within 1, 2, and 3 standard deviations of the mean." },
  ],
  examples: [
    {
      title: "Reading the standard normal table",
      problem: "Find $P(Z \\le 1.25)$ and $P(Z > 1.25)$.",
      steps: [
        { action: "Look up $\\Phi(1.25)$: row 1.2, column 0.05.", latex: "P(Z \\le 1.25) = \\Phi(1.25) \\approx 0.8944", justification: "z-tables list areas to the left of $z$." },
        { action: "Use the complement for the right tail.", latex: "P(Z > 1.25) = 1 - 0.8944 = 0.1056", justification: "The total area is 1." },
      ],
      answer: "$P(Z \\le 1.25) \\approx 0.8944$ and $P(Z > 1.25) \\approx 0.1056$.",
      verification: "$0.8944 + 0.1056 = 1$ ✓, and $0.8944 > 0.5$ as expected for a positive $z$ ✓.",
    },
    {
      title: "An upper tail",
      problem: "Scores on a test are normally distributed with $\\mu = 75$ and $\\sigma = 8$. What proportion of students score above 87?",
      steps: [
        { action: "Standardize.", latex: "z = \\frac{87 - 75}{8} = 1.5", justification: "87 is 1.5 standard deviations above the mean." },
        { action: "Find the area to the right.", latex: "P(X > 87) = 1 - \\Phi(1.5) = 1 - 0.9332 = 0.0668", justification: "Complement of the left area." },
      ],
      answer: "About 6.68% of students score above 87.",
      verification: "$75 + 1.5(8) = 87$ ✓. The empirical rule puts about 2.5% above $z = 2$ and 16% above $z = 1$; 6.68% lies between them ✓.",
    },
    {
      title: "An area between two values",
      problem: "Heights of a group of students are normal with $\\mu = 160$ cm and $\\sigma = 6$ cm. Find $P(154 \\le X \\le 172)$.",
      steps: [
        { action: "Standardize both endpoints.", latex: "z_1 = \\frac{154 - 160}{6} = -1, \\qquad z_2 = \\frac{172 - 160}{6} = 2", justification: "" },
        { action: "Subtract the left areas.", latex: "\\Phi(2) - \\Phi(-1) \\approx 0.97725 - 0.15866 = 0.81859", justification: "$\\Phi(-1) = 1 - \\Phi(1) = 1 - 0.84134$." },
      ],
      answer: "$P(154 \\le X \\le 172) \\approx 0.8186$",
      verification: "By the empirical rule: half of 68% (from $z = -1$ to 0) plus half of 95% (from 0 to $z = 2$) is $0.34 + 0.475 = 0.815$, close to 0.8186 ✓.",
    },
    {
      title: "Working backward from a percentile",
      problem: "For the test with $\\mu = 75$ and $\\sigma = 8$, what score is needed to be in the top 10%?",
      steps: [
        { action: "Top 10% means 90% of scores lie below the cut-off.", latex: "\\Phi(z) = 0.90 \\;\\Rightarrow\\; z \\approx 1.28", justification: "From the table, $\\Phi(1.28) \\approx 0.8997$ is the closest area to 0.90." },
        { action: "Convert back to a raw score.", latex: "x = \\mu + z\\sigma = 75 + 1.28(8) = 85.24", justification: "" },
      ],
      answer: "A score of about 85.2 or higher.",
      verification: "$z = \\frac{85.24 - 75}{8} = 1.28$ and $\\Phi(1.28) \\approx 0.8997 \\approx 0.90$ ✓. (The more precise $z = 1.2816$ gives 85.25.)",
    },
  ],
  visual: {
    kind: "plot",
    alt: "The standard normal curve: a symmetric bell shape centered at z equals 0, highest there at about 0.4, and nearly touching the axis beyond z equals plus or minus 3.",
    x: [-4, 4],
    y: [-0.05, 0.45],
    curves: [{ expr: "exp(-x^2/2)/sqrt(2pi)", label: "standard normal density" }],
    caption:
      "The standard normal density $\\frac{1}{\\sqrt{2\\pi}}e^{-z^2/2}$. The area under the whole curve is 1; the area to the left of $z$ is $\\Phi(z)$.",
  },
  labLink: {
    href: labHref({ tool: "probability", dist: "normal", mu: 75, sigma: 8 }),
    label: "Open the normal explorer",
    description: "Shade areas under $N(75, 8^2)$ for the test-score examples, and try the $\\mu \\pm k\\sigma$ buttons to see the empirical rule.",
  },
  commonMistakes: [
    { mistake: "Using $\\Phi(z)$ directly for a “greater than” question.", correction: "z-tables give **left** areas. For $P(X > x)$, compute $1 - \\Phi(z)$." },
    { mistake: "Dividing by the variance: $z = \\frac{x - \\mu}{\\sigma^2}$.", correction: "Divide by the **standard deviation** $\\sigma$. In $N(75, 64)$, $\\sigma = 8$, not 64." },
    { mistake: "Reading a negative z as a negative probability.", correction: "Probabilities are areas, always between 0 and 1. A negative $z$ only means the value is below the mean." },
    { mistake: "Treating the empirical rule as exact.", correction: "68%, 95%, and 99.7% are rounded; for example $P(|Z| \\le 2) \\approx 0.9545$. Use Φ for precise answers." },
  ],
  applications: [
    "**Testing:** standard scores compare performance on exams with different averages and spreads.",
    "**Manufacturing:** checking that product weights (e.g. 1-kilo rice packs) stay within tolerance.",
    "**Health:** growth charts compare a child's height or weight with the population.",
    "**Research:** many statistical tests and confidence intervals rely on the normal distribution.",
  ],
  practice: [
    { id: "nd-p1", prompt: "In $N(75, 10^2)$, what is the z-score of $x = 90$?", difficulty: "beginner", choices: ["$15$", "$0.15$", "$1.5$", "$-1.5$"], correctIndex: 2, explanation: "$z = \\frac{90 - 75}{10} = 1.5$." },
    { id: "nd-p2", prompt: "By the empirical rule, about what percentage of a normal distribution lies within 2 standard deviations of the mean?", difficulty: "beginner", choices: ["$68\\%$", "$95\\%$", "$99.7\\%$", "$50\\%$"], correctIndex: 1, explanation: "Within $\\mu \\pm 2\\sigma$ lies about 95%." },
    { id: "nd-p3", prompt: "What is $P(Z > 0)$?", difficulty: "beginner", choices: ["$0.5$", "$0$", "$1$", "$0.3989$"], correctIndex: 0, explanation: "The curve is symmetric about 0, so half the area lies to the right." },
    { id: "nd-p4", prompt: "Given $\\Phi(1.5) \\approx 0.9332$, find $P(Z \\le -1.5)$.", difficulty: "intermediate", choices: ["$0.9332$", "$-0.9332$", "$0.4332$", "$0.0668$"], correctIndex: 3, explanation: "By symmetry, $\\Phi(-1.5) = 1 - 0.9332 = 0.0668$." },
  ],
  quiz: [
    { id: "nd-q1", prompt: "Test scores are $N(75, 8^2)$. Find $P(X \\le 83)$.", difficulty: "intermediate", choices: ["$0.8413$", "$0.1587$", "$0.6826$", "$0.9772$"], correctIndex: 0, explanation: "$z = \\frac{83 - 75}{8} = 1$ and $\\Phi(1) \\approx 0.8413$." },
    { id: "nd-q2", prompt: "Test scores are $N(75, 8^2)$. Find $P(70 \\le X \\le 80)$.", difficulty: "advanced", choices: ["$0.7340$", "$0.4680$", "$0.2660$", "$0.6826$"], correctIndex: 1, explanation: "$z = \\pm 0.625$, so the area is $2\\Phi(0.625) - 1 \\approx 2(0.7340) - 1 = 0.4680$." },
    { id: "nd-q3", prompt: "A commute takes a normally distributed time with mean 30 minutes and SD 5 minutes. What is the probability that it takes more than 40 minutes?", difficulty: "intermediate", choices: ["$0.9772$", "$0.0456$", "$0.0228$", "$0.1587$"], correctIndex: 2, explanation: "$z = \\frac{40 - 30}{5} = 2$, and $1 - \\Phi(2) \\approx 1 - 0.9772 = 0.0228$." },
    { id: "nd-q4", prompt: "Which z-score marks the 95th percentile of the standard normal distribution?", difficulty: "intermediate", choices: ["$1.96$", "$1.645$", "$2.33$", "$0.95$"], correctIndex: 1, explanation: "$\\Phi(1.645) \\approx 0.95$. (1.96 leaves 2.5% in the upper tail, the 97.5th percentile.)" },
  ],
  summary: [
    "Normal curves are symmetric about $\\mu$, with total area 1; probability is area.",
    "$z = \\frac{x - \\mu}{\\sigma}$ converts any normal value to the standard normal scale.",
    "$P(X \\le x) = \\Phi(z)$; use $1 - \\Phi(z)$ for right tails and $\\Phi(z_b) - \\Phi(z_a)$ for intervals.",
    "Empirical rule: about 68%, 95%, and 99.7% within 1, 2, and 3 standard deviations.",
    "Percentiles work backward: find $z$ from the area, then $x = \\mu + z\\sigma$.",
  ],
};
