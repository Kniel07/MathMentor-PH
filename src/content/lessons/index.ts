import type { Lesson } from "@/types/curriculum";
import { centralTendencyLesson } from "./central-tendency";
import { combinationsLesson } from "./combinations";
import { compositeFunctionsLesson } from "./composite-functions";
import { derivativeRulesLesson } from "./derivative-rules";
import { gcfLcmLesson } from "./gcf-lcm";
import { learningObjectivesLesson } from "./learning-objectives";
import { limitsLesson } from "./limits";
import { linearEquationsLesson } from "./linear-equations";
import { modularArithmeticLesson } from "./modular-arithmetic";
import { pythagoreanTheoremLesson } from "./pythagorean-theorem";
import { quadraticFormulaLesson } from "./quadratic-formula";
import { riemannSumsLesson } from "./riemann-sums";
import { rightTriangleTrigLesson } from "./right-triangle-trigonometry";

/**
 * Registry of authored lessons, in curriculum order (department A–J).
 * Add a lesson here and declare it in `departments.ts` to publish it.
 */
export const lessons: Lesson[] = [
  gcfLcmLesson,
  linearEquationsLesson,
  quadraticFormulaLesson,
  pythagoreanTheoremLesson,
  rightTriangleTrigLesson,
  compositeFunctionsLesson,
  centralTendencyLesson,
  combinationsLesson,
  limitsLesson,
  derivativeRulesLesson,
  riemannSumsLesson,
  modularArithmeticLesson,
  learningObjectivesLesson,
];
