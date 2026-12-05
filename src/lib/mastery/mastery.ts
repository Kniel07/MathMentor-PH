import type { Difficulty } from "@/types/curriculum";
import type { AnswerEvidence, MasteryThresholds } from "@/types/progress";

/**
 * Mastery is computed from assessment evidence only — never from the
 * number of lessons opened or completed. See docs/ARCHITECTURE.md §8.
 */

export const DIFFICULTY_WEIGHT: Record<Difficulty, number> = {
  beginner: 1,
  intermediate: 1.5,
  advanced: 2,
  challenge: 2.5,
};

/** Answers needed before a level is shown at all. */
export const MIN_EVIDENCE_FOR_LEVEL = 3;
/** Answers needed before the score is no longer discounted for low confidence. */
export const FULL_CONFIDENCE_EVIDENCE = 10;

export const DEFAULT_THRESHOLDS: MasteryThresholds = {
  developing: 50,
  proficient: 70,
  advanced: 85,
};

export type MasteryLevel =
  | "insufficient"
  | "needs_improvement"
  | "developing"
  | "proficient"
  | "advanced";

export const MASTERY_LABEL: Record<MasteryLevel, string> = {
  insufficient: "Not enough evidence",
  needs_improvement: "Needs Improvement",
  developing: "Developing",
  proficient: "Proficient",
  advanced: "Advanced",
};

export interface MasteryResult {
  evidenceCount: number;
  correctCount: number;
  /** Weighted accuracy 0–1, before confidence discount. */
  accuracy: number;
  /** 0–100 integer, accuracy discounted by confidence. */
  percent: number;
  level: MasteryLevel;
}

export function validateThresholds(t: MasteryThresholds): string | null {
  const values = [t.developing, t.proficient, t.advanced];
  if (values.some((v) => !Number.isInteger(v) || v < 1 || v > 100)) {
    return "Each threshold must be a whole number from 1 to 100.";
  }
  if (!(t.developing < t.proficient && t.proficient < t.advanced)) {
    return "Thresholds must increase: Developing < Proficient < Advanced.";
  }
  return null;
}

export function levelForPercent(
  percent: number,
  thresholds: MasteryThresholds = DEFAULT_THRESHOLDS,
): Exclude<MasteryLevel, "insufficient"> {
  if (percent >= thresholds.advanced) return "advanced";
  if (percent >= thresholds.proficient) return "proficient";
  if (percent >= thresholds.developing) return "developing";
  return "needs_improvement";
}

export function computeMastery(
  evidence: readonly AnswerEvidence[],
  thresholds: MasteryThresholds = DEFAULT_THRESHOLDS,
): MasteryResult {
  const evidenceCount = evidence.length;
  let weightedCorrect = 0;
  let weightedAttempted = 0;
  let correctCount = 0;

  for (const e of evidence) {
    const w = DIFFICULTY_WEIGHT[e.difficulty];
    weightedAttempted += w;
    if (e.correct) {
      weightedCorrect += w;
      correctCount += 1;
    }
  }

  const accuracy = weightedAttempted === 0 ? 0 : weightedCorrect / weightedAttempted;
  const confidence = Math.min(1, evidenceCount / FULL_CONFIDENCE_EVIDENCE);
  const percent = Math.round(100 * accuracy * confidence);

  const level: MasteryLevel =
    evidenceCount < MIN_EVIDENCE_FOR_LEVEL ? "insufficient" : levelForPercent(percent, thresholds);

  return { evidenceCount, correctCount, accuracy, percent, level };
}

/** Groups evidence by a key (topic or subject) and computes mastery per group. */
export function masteryByKey(
  evidence: readonly AnswerEvidence[],
  keyOf: (e: AnswerEvidence) => string,
  thresholds: MasteryThresholds = DEFAULT_THRESHOLDS,
): Map<string, MasteryResult> {
  const groups = new Map<string, AnswerEvidence[]>();
  for (const e of evidence) {
    const k = keyOf(e);
    const list = groups.get(k);
    if (list) list.push(e);
    else groups.set(k, [e]);
  }
  const out = new Map<string, MasteryResult>();
  for (const [k, list] of groups) out.set(k, computeMastery(list, thresholds));
  return out;
}

/** Topics with enough evidence whose level is below Proficient, weakest first. */
export function weakestKeys(results: Map<string, MasteryResult>, limit = 3): string[] {
  return [...results.entries()]
    .filter(([, r]) => r.level === "needs_improvement" || r.level === "developing")
    .sort((a, b) => a[1].percent - b[1].percent)
    .slice(0, limit)
    .map(([k]) => k);
}
