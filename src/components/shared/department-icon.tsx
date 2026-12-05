import {
  BookOpenText,
  ChartBar,
  ChartSpline,
  GraduationCap,
  Hash,
  Presentation,
  Angle,
  Sigma,
  Triangle,
  Variable,
  type LucideIcon,
} from "lucide-react";
import type { DepartmentIcon as IconName } from "@/types/curriculum";

const ICONS: Record<IconName, LucideIcon> = {
  hash: Hash,
  variable: Variable,
  triangle: Triangle,
  radian: Angle,
  "chart-spline": ChartSpline,
  "chart-bar": ChartBar,
  sigma: Sigma,
  "graduation-cap": GraduationCap,
  "book-open-text": BookOpenText,
  presentation: Presentation,
};

export function DepartmentIcon({ name, className }: { name: IconName; className?: string }) {
  const Icon = ICONS[name];
  return <Icon className={className} aria-hidden />;
}
