import type { Lesson } from "@/types/curriculum";

export const centralTendencyLesson: Lesson = {
  slug: "mean-median-and-mode",
  departmentSlug: "statistics-probability",
  subjectSlug: "descriptive-statistics",
  moduleSlug: "mean-median-and-mode",
  title: "Measures of Central Tendency: Mean, Median, and Mode",
  summaryLine:
    "Compute the mean, median, mode, and weighted mean, and choose the measure that best represents a data set.",
  stage: "senior_high",
  difficulty: "beginner",
  estimatedMinutes: 30,
  reviewStatus: "in_review",
  standards: [
    {
      frameworkCode: "DEPED_K12",
      code: null,
      description:
        "Measures of central tendency of ungrouped data — Junior High School statistics and Senior High School Statistics and Probability. Competency codes to be verified.",
      verified: false,
    },
  ],
  objectives: [
    "Compute the mean, median, and mode of ungrouped data.",
    "Find the median for both odd and even numbers of observations.",
    "Compute a weighted mean, including a general weighted average (GWA).",
    "Explain how outliers affect each measure and choose the most appropriate one.",
  ],
  introduction:
    "When a teacher reports \"the class average was 82,\" a single number is standing in for thirty different scores. Measures of central tendency summarize where the data cluster. Choosing the right one matters: the average monthly income in a barangay can be pulled far upward by one very wealthy household, while the median tells you what a typical family earns.",
  concept:
    "For data values $x_1, x_2, \\ldots, x_n$:\n\nThe **mean** is the sum divided by the count, $\\bar{x} = \\frac{\\sum x_i}{n}$. It uses every value, so a single extreme value (an **outlier**) can move it a lot.\n\nThe **median** is the middle value after the data are **sorted**. If $n$ is odd it is the value in position $\\frac{n + 1}{2}$; if $n$ is even it is the mean of the two middle values. It is **resistant** to outliers.\n\nThe **mode** is the most frequent value. A data set may have one mode, several (bimodal, multimodal), or none. It is the only measure that also works for categorical data such as favorite subject.\n\nWhen values have different importance, use a **weighted mean**: $\\bar{x}_w = \\frac{\\sum w_i x_i}{\\sum w_i}$. A college GWA is a weighted mean of grades with units as weights.",
  definitions: [
    { term: "Mean ($\\bar{x}$)", meaning: "The sum of the values divided by the number of values." },
    { term: "Median", meaning: "The middle value of the sorted data (average of the two middle values when $n$ is even)." },
    { term: "Mode", meaning: "The value that occurs most often." },
    { term: "Outlier", meaning: "A value far from the rest of the data." },
    { term: "Weighted mean", meaning: "A mean in which each value counts according to an assigned weight." },
  ],
  formulas: [
    { name: "Mean", latex: "\\bar{x} = \\dfrac{\\sum_{i=1}^{n} x_i}{n}", description: "Add all $n$ values, then divide by $n$." },
    { name: "Position of the median", latex: "\\text{position} = \\dfrac{n + 1}{2}", description: "In the sorted list; a position such as 3.5 means \"average the 3rd and 4th values\"." },
    { name: "Weighted mean", latex: "\\bar{x}_w = \\dfrac{\\sum w_i x_i}{\\sum w_i}", description: "$w_i$ is the weight of value $x_i$." },
  ],
  examples: [
    {
      title: "Odd number of values",
      problem: "Seven quiz scores are 12, 15, 15, 18, 20, 9, 16. Find the mean, median, and mode.",
      steps: [
        { action: "Sort the data.", latex: "9,\\ 12,\\ 15,\\ 15,\\ 16,\\ 18,\\ 20", justification: "The median requires sorted data." },
        { action: "Mean.", latex: "\\bar{x} = \\frac{105}{7} = 15", justification: "$9 + 12 + 15 + 15 + 16 + 18 + 20 = 105$." },
        { action: "Median: position $\\frac{7 + 1}{2} = 4$.", latex: "\\text{median} = 15", justification: "The 4th sorted value." },
        { action: "Mode.", latex: "\\text{mode} = 15", justification: "15 occurs twice; every other value occurs once." },
      ],
      answer: "Mean $= 15$, median $= 15$, mode $= 15$",
      verification: "Deviations from the mean sum to zero: $-6 - 3 + 0 + 0 + 1 + 3 + 5 = 0$ ✓.",
    },
    {
      title: "Even number of values",
      problem: "Find the mean, median, and mode of 4, 8, 6, 10, 2, 8.",
      steps: [
        { action: "Sort.", latex: "2,\\ 4,\\ 6,\\ 8,\\ 8,\\ 10", justification: "" },
        { action: "Mean.", latex: "\\bar{x} = \\frac{38}{6} \\approx 6.33", justification: "Sum is 38, $n = 6$." },
        { action: "Median: position 3.5, so average the 3rd and 4th values.", latex: "\\text{median} = \\frac{6 + 8}{2} = 7", justification: "With even $n$ there are two middle values." },
        { action: "Mode.", latex: "\\text{mode} = 8", justification: "8 appears twice." },
      ],
      answer: "Mean $\\approx 6.33$, median $= 7$, mode $= 8$",
      verification: "Three values lie below 7 and three above ✓.",
    },
    {
      title: "The effect of an outlier",
      problem: "Five employees earn ₱15,000, ₱16,000, ₱17,000, ₱18,000, and ₱120,000 per month. Which measure better describes a typical salary?",
      steps: [
        { action: "Mean.", latex: "\\bar{x} = \\frac{186000}{5} = 37200", justification: "The single large salary inflates the sum." },
        { action: "Median.", latex: "\\text{median} = 17000", justification: "The middle of the sorted list." },
      ],
      answer: "The median, ₱17,000. The mean, ₱37,200, is higher than what four of the five employees earn.",
      verification: "Removing the outlier gives mean ₱16,500 and median ₱16,500, close to the original median ✓.",
    },
    {
      title: "Weighted mean (GWA)",
      problem: "A student earns a grade of 1.5 in a 3-unit course and 2.0 in a 2-unit course. Find the general weighted average.",
      steps: [
        { action: "Multiply each grade by its units.", latex: "3(1.5) + 2(2.0) = 4.5 + 4.0 = 8.5", justification: "Units are the weights." },
        { action: "Divide by the total units.", latex: "\\bar{x}_w = \\frac{8.5}{5} = 1.7", justification: "Weighted mean formula." },
      ],
      answer: "GWA $= 1.70$",
      verification: "The answer lies between 1.5 and 2.0 and closer to 1.5, which carries more units ✓.",
    },
  ],
  commonMistakes: [
    { mistake: "Finding the median without sorting first.", correction: "Always sort the data before locating the middle." },
    { mistake: "Taking the $\\frac{n+1}{2}$-th value as the median itself.", correction: "$\\frac{n+1}{2}$ is a **position**, not the median value." },
    { mistake: "Saying \"there is no mode\" when two values tie for most frequent.", correction: "The data are **bimodal**; report both modes." },
    { mistake: "Averaging grades without weights when courses have different units.", correction: "Use the weighted mean with units as weights." },
  ],
  applications: [
    "**Classroom assessment:** teachers report class means and use medians when a few scores are extreme.",
    "**Economics:** household income is usually reported as a median because a few very large incomes distort the mean.",
    "**Retail:** the mode identifies the best-selling shoe size or the most requested product.",
  ],
  practice: [
    { id: "ct-p1", prompt: "Find the mean of 3, 7, 8, 10, 12.", difficulty: "beginner", choices: ["$8$", "$7.5$", "$10$", "$40$"], correctIndex: 0, explanation: "$\\frac{3 + 7 + 8 + 10 + 12}{5} = \\frac{40}{5} = 8$." },
    { id: "ct-p2", prompt: "Find the median of 11, 3, 7, 5.", difficulty: "beginner", choices: ["$7$", "$5$", "$6$", "$9$"], correctIndex: 2, explanation: "Sorted: 3, 5, 7, 11. Median $= \\frac{5 + 7}{2} = 6$." },
    { id: "ct-p3", prompt: "Find the mode of 2, 3, 3, 5, 5, 7.", difficulty: "beginner", choices: ["$3$", "$5$", "No mode", "$3$ and $5$"], correctIndex: 3, explanation: "3 and 5 each appear twice, so the data are bimodal." },
    { id: "ct-p4", prompt: "The mean of four numbers is 15. Three of them are 10, 12, and 20. What is the fourth?", difficulty: "intermediate", choices: ["$13$", "$18$", "$15$", "$23$"], correctIndex: 1, explanation: "The total must be $4 \\times 15 = 60$, so the fourth is $60 - 42 = 18$." },
  ],
  quiz: [
    { id: "ct-q1", prompt: "Find the mean of 5, 5, 6, 8, 11.", difficulty: "beginner", choices: ["$6$", "$5$", "$7$", "$8$"], correctIndex: 2, explanation: "$\\frac{35}{5} = 7$." },
    { id: "ct-q2", prompt: "The value 30 is added to the data 5, 5, 6, 8, 11. Which measure changes the most?", difficulty: "intermediate", choices: ["Mean", "Median", "Mode", "They change equally"], correctIndex: 0, explanation: "The mean rises from 7 to $\\frac{65}{6} \\approx 10.83$; the median moves from 6 to 7; the mode stays 5." },
    { id: "ct-q3", prompt: "Grades: 2.0 in a 3-unit course and 1.0 in a 1-unit course. What is the GWA?", difficulty: "intermediate", choices: ["$1.50$", "$1.75$", "$1.25$", "$2.25$"], correctIndex: 1, explanation: "$\\frac{3(2.0) + 1(1.0)}{4} = \\frac{7}{4} = 1.75$." },
    { id: "ct-q4", prompt: "What is the median of the whole numbers 1 through 10?", difficulty: "beginner", choices: ["$5$", "$6$", "$5.5$", "$55$"], correctIndex: 2, explanation: "With 10 values the median is the average of the 5th and 6th: $\\frac{5 + 6}{2} = 5.5$." },
  ],
  summary: [
    "Mean = sum ÷ count; it uses every value and is sensitive to outliers.",
    "Median = middle of the sorted data; it resists outliers.",
    "Mode = most frequent value; there may be none, one, or several.",
    "Use a weighted mean when values carry different weights, such as units.",
  ],
};
