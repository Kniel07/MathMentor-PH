import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { ProgressView } from "@/components/progress/progress-view";

export const metadata: Metadata = { title: "Progress" };

export default function ProgressPage() {
  return (
    <div>
      <PageHeader title="Progress & Mastery" description="Your learning analytics, computed from demonstrated competency." />
      <ProgressView />
    </div>
  );
}
