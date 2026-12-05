import { Badge } from "@/components/ui/badge";
import { MASTERY_LABEL, type MasteryLevel } from "@/lib/mastery/mastery";

const VARIANT: Record<MasteryLevel, "outline" | "danger" | "warning" | "default" | "success"> = {
  insufficient: "outline",
  needs_improvement: "danger",
  developing: "warning",
  proficient: "default",
  advanced: "success",
};

export function MasteryChip({ level }: { level: MasteryLevel }) {
  return <Badge variant={VARIANT[level]}>{MASTERY_LABEL[level]}</Badge>;
}
