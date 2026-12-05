import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { ObjectiveBuilder } from "@/components/teacher/objective-builder";
import { BackToToolkit } from "@/components/teacher/toolkit-shared";

export const metadata: Metadata = { title: "Learning Objective Builder" };

export default function ObjectivesPage() {
  return (
    <div>
      <BackToToolkit />
      <div className="print:hidden">
        <PageHeader
          title="Learning Objective Builder"
          description="Choose a cognitive level and an observable verb, then add the content, condition, and criterion. Save objectives to reuse them in lesson plans."
        />
      </div>
      <ObjectiveBuilder />
    </div>
  );
}
