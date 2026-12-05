import {
  BookOpenText,
  Bot,
  ChartNoAxesCombined,
  ClipboardCheck,
  FlaskConical,
  LayoutDashboard,
  Library,
  NotebookPen,
  Presentation,
  Settings,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  /** Shown as a small "Soon" tag when the section is not yet functional. */
  planned?: boolean;
}

/** Main navigation, in the order defined by the product specification. */
export const NAV_ITEMS: NavItem[] = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/curriculum", label: "Curriculum", icon: Library },
  { href: "/word-problems", label: "Word Problems", icon: BookOpenText },
  { href: "/tutor", label: "AI Tutor", icon: Bot, planned: true },
  { href: "/lab", label: "Mathematics Lab", icon: FlaskConical, planned: true },
  { href: "/exams", label: "Examinations", icon: ClipboardCheck, planned: true },
  { href: "/notebook", label: "Notebook", icon: NotebookPen },
  { href: "/teacher-toolkit", label: "Teacher Toolkit", icon: Presentation, planned: true },
  { href: "/progress", label: "Progress", icon: ChartNoAxesCombined },
  { href: "/settings", label: "Settings", icon: Settings },
];

/** Items in the mobile bottom bar; the rest are reachable from the menu sheet. */
export const MOBILE_TAB_HREFS = ["/dashboard", "/curriculum", "/word-problems", "/progress"];

export function isActive(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(`${href}/`);
}
