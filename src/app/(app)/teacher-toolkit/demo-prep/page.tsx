import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { DemoPrep } from "@/components/teacher/demo-prep";
import { BackToToolkit } from "@/components/teacher/toolkit-shared";

export const metadata: Metadata = { title: "Demonstration Preparation" };

export default function DemoPrepPage() {
  return (
    <div>
      <BackToToolkit />
      <PageHeader
        title="Demonstration Preparation"
        description="Work through a preparation checklist, then rehearse your lesson plan part by part with a timer."
      />
      <DemoPrep />
    </div>
  );
}
