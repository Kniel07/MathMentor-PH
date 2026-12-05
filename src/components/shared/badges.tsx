import { ShieldAlert, ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { STAGE_LABEL } from "@/lib/data/curriculum";
import type { Difficulty, EducationStage, ReviewStatus } from "@/types/curriculum";

export function StageBadge({ stage }: { stage: EducationStage }) {
  const variant = stage === "college" ? "accent" : stage === "senior_high" ? "default" : "outline";
  return <Badge variant={variant}>{STAGE_LABEL[stage]}</Badge>;
}

const DIFFICULTY_LABEL: Record<Difficulty, string> = {
  beginner: "Beginner",
  intermediate: "Intermediate",
  advanced: "Advanced",
  challenge: "Challenge",
};

export function DifficultyBadge({ difficulty }: { difficulty: Difficulty }) {
  const variant =
    difficulty === "beginner" ? "success" : difficulty === "intermediate" ? "default" : difficulty === "advanced" ? "warning" : "danger";
  return <Badge variant={variant}>{DIFFICULTY_LABEL[difficulty]}</Badge>;
}

const REVIEW_LABEL: Record<ReviewStatus, string> = {
  draft: "Draft",
  ai_unreviewed: "AI-generated · not reviewed",
  in_review: "Pending expert review",
  approved: "Expert reviewed",
};

/** Every piece of content shows its editorial status; only "approved" is shown as reviewed. */
export function ReviewBadge({ status }: { status: ReviewStatus }) {
  if (status === "approved") {
    return (
      <Badge variant="success">
        <ShieldCheck aria-hidden /> {REVIEW_LABEL[status]}
      </Badge>
    );
  }
  return (
    <Badge variant="warning" title="Mathematically verified by automated checks; awaiting human expert review.">
      <ShieldAlert aria-hidden /> {REVIEW_LABEL[status]}
    </Badge>
  );
}
