import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { RubricBuilder } from "@/components/teacher/rubric-builder";
import { BackToToolkit } from "@/components/teacher/toolkit-shared";

export const metadata: Metadata = { title: "Rubric Builder" };

export default function RubricsPage() {
  return (
    <div>
      <BackToToolkit />
      <div className="print:hidden">
        <PageHeader
          title="Rubric Builder"
          description="Create analytic rubrics, score a learner's work with weighted criteria, and print the rubric for class."
        />
      </div>
      <RubricBuilder />
    </div>
  );
}
