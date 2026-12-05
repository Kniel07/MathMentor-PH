import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { NotebookView } from "@/components/notebook/notebook-view";
import { getDepartments } from "@/lib/data/curriculum";

export const metadata: Metadata = { title: "Notebook" };

export default function NotebookPage() {
  const subjects = getDepartments().flatMap((d) =>
    d.subjects.map((s) => ({ key: `${d.slug}/${s.slug}`, label: s.name })),
  );
  return (
    <div>
      <PageHeader
        title="Digital Notebook"
        description="Your notes, formula collections, solved problems, observations, and bookmarks — stored on this device."
      />
      <NotebookView subjects={subjects} />
    </div>
  );
}
