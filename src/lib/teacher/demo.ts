/**
 * Teaching-demonstration preparation: a checklist of good practice
 * (written by MathMentor; adapt it to your school's rating sheet) and
 * helpers for timing a rehearsal against a lesson plan.
 */

export interface ChecklistItem {
  id: string;
  text: string;
}

export const DEMO_CHECKLIST: { phase: string; items: ChecklistItem[] }[] = [
  {
    phase: "Before the demonstration",
    items: [
      { id: "plan-approved", text: "Lesson plan checked and approved by your cooperating teacher." },
      { id: "objectives-aligned", text: "Objectives are measurable and every objective is assessed." },
      { id: "worked-everything", text: "You have worked every example, activity, and assessment item yourself and made an answer key." },
      { id: "materials", text: "Materials are ready: visual aids, activity sheets, and enough copies for every learner." },
      { id: "board-plan", text: "Board work is planned: what goes where, and what stays up until the end." },
      { id: "rehearsed", text: "You rehearsed aloud at least once and the timing fits the period." },
      { id: "misconceptions", text: "You listed likely misconceptions and how you will respond to them." },
      { id: "backup", text: "You have a backup: an extra problem if time remains and a plan if the projector or TV fails." },
      { id: "room", text: "You checked the room: seating for group work, equipment, extension cords, and lighting." },
    ],
  },
  {
    phase: "During the demonstration",
    items: [
      { id: "purpose", text: "State the purpose of the lesson in learner-friendly words." },
      { id: "prior", text: "Check prior knowledge before new content." },
      { id: "directions", text: "Give clear directions and a time limit before every activity." },
      { id: "questions", text: "Ask questions at different levels and give wait time before calling on someone." },
      { id: "monitor", text: "Move around and monitor groups; do not stay at the front." },
      { id: "formative", text: "Check understanding before the evaluation part." },
      { id: "generalize", text: "Let learners state the generalization before you summarize." },
      { id: "time", text: "Watch the time and protect the evaluation part." },
    ],
  },
  {
    phase: "After the demonstration",
    items: [
      { id: "evidence", text: "Note which objectives were met and what evidence shows it." },
      { id: "feedback", text: "Write down your cooperating teacher's feedback right away." },
      { id: "change", text: "Decide on one thing to keep and one thing to change next time." },
    ],
  },
];

export const DEMO_ITEM_IDS = DEMO_CHECKLIST.flatMap((g) => g.items.map((i) => i.id));

export interface RehearsalRow {
  heading: string;
  plannedSeconds: number;
  actualSeconds: number;
  /** actual − planned; positive means over time. */
  differenceSeconds: number;
}

export function summarizeRehearsal(sections: { heading: string; minutes: number }[], actualSeconds: number[]): { rows: RehearsalRow[]; totalPlanned: number; totalActual: number } {
  const rows = sections.map((s, i) => {
    const plannedSeconds = Math.max(0, Math.round(s.minutes * 60));
    const actual = Math.max(0, Math.round(actualSeconds[i] ?? 0));
    return { heading: s.heading, plannedSeconds, actualSeconds: actual, differenceSeconds: actual - plannedSeconds };
  });
  return {
    rows,
    totalPlanned: rows.reduce((a, r) => a + r.plannedSeconds, 0),
    totalActual: rows.reduce((a, r) => a + r.actualSeconds, 0),
  };
}

/** m:ss, with a sign when asked (for differences). */
export function formatDuration(seconds: number, signed = false): string {
  const s = Math.round(Math.abs(seconds));
  const text = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
  if (!signed) return text;
  return seconds > 0 ? `+${text}` : seconds < 0 ? `−${text}` : text;
}
