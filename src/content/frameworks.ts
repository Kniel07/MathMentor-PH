import type { CurriculumFramework } from "@/types/curriculum";

/**
 * Curriculum frameworks used as references. MathMentor PH does not
 * reproduce competency codes unless they have been verified against the
 * official issuance; unverified references carry `code: null`.
 */
export const frameworks: CurriculumFramework[] = [
  {
    code: "DEPED_MATATAG",
    name: "DepEd MATATAG Curriculum — Mathematics",
    issuer: "Department of Education (DepEd)",
    appliesTo: ["junior_high"],
    note: "Revised K to 10 curriculum being rolled out by grade level. Used as the primary reference for applicable Junior High School grades.",
  },
  {
    code: "DEPED_K12",
    name: "DepEd K to 12 Mathematics Curriculum Guide",
    issuer: "Department of Education (DepEd)",
    appliesTo: ["junior_high", "senior_high"],
    note: "Reference for grade levels not yet covered by MATATAG and for Senior High School mathematics subjects such as General Mathematics, Statistics and Probability, Pre-Calculus, and Basic Calculus.",
  },
  {
    code: "CHED_CMO_75_2017",
    name: "CHED Memorandum Order No. 75, Series of 2017",
    issuer: "Commission on Higher Education (CHED)",
    appliesTo: ["college"],
    note: "Policies, Standards and Guidelines for the Bachelor of Secondary Education program. Used as a reference for BSEd Mathematics preparation.",
  },
];
