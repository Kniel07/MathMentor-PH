import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { ActivityPlanner } from "@/components/teacher/activity-planner";
import { BackToToolkit } from "@/components/teacher/toolkit-shared";

export const metadata: Metadata = { title: "Classroom Activity Planner" };

export default function ActivitiesPage() {
  return (
    <div>
      <BackToToolkit />
      <PageHeader
        title="Classroom Activity Planner"
        description="Well-known classroom strategies with step-by-step directions and a mathematics example. Add one to any part of a lesson plan."
      />
      <ActivityPlanner />
    </div>
  );
}
