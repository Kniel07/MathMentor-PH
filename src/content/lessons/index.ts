import type { Lesson } from "@/types/curriculum";
import { pythagoreanTheoremLesson } from "./pythagorean-theorem";
import { quadraticFormulaLesson } from "./quadratic-formula";

/** Registry of authored lessons. Add a lesson here to publish it. */
export const lessons: Lesson[] = [quadraticFormulaLesson, pythagoreanTheoremLesson];
