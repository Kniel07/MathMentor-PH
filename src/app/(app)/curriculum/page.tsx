import type { Metadata } from "next";
import Link from "next/link";
import { CurriculumSearch } from "@/components/curriculum/curriculum-search";
import { PageHeader } from "@/components/layout/page-header";
import { DepartmentIcon } from "@/components/shared/department-icon";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  countLessonsInDepartment,
  getDepartments,
  getFrameworks,
  getSearchIndex,
  STAGE_LABEL,
} from "@/lib/data/curriculum";
import type { EducationStage } from "@/types/curriculum";

export const metadata: Metadata = { title: "Curriculum" };

export default function CurriculumPage() {
  const departments = getDepartments();
  const frameworks = getFrameworks();

  return (
    <div>
      <PageHeader
        title="Curriculum"
        description="Ten departments covering foundational, Junior High, Senior High, and College BSEd Mathematics. Each subject is tagged by the level where it is primarily studied."
      />

      <CurriculumSearch index={getSearchIndex()} stageLabels={STAGE_LABEL}>
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {departments.map((d) => {
            const lessonCount = countLessonsInDepartment(d.slug);
            const topicCount = d.subjects.reduce((n, s) => n + s.modules.length, 0);
            const stages = [...new Set(d.subjects.map((s) => s.stage))] as EducationStage[];
            return (
              <li key={d.slug}>
                <Link href={`/curriculum/${d.slug}`} className="group block h-full">
                  <Card className="h-full transition-colors group-hover:border-primary/50">
                    <CardHeader>
                      <div className="flex items-center gap-3">
                        <span className="grid size-10 place-items-center rounded-lg bg-primary-soft text-primary">
                          <DepartmentIcon name={d.icon} className="size-5" />
                        </span>
                        <div>
                          <p className="text-xs font-medium text-muted-foreground">Department {d.code}</p>
                          <CardTitle>{d.name}</CardTitle>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <p className="text-sm text-muted-foreground">{d.description}</p>
                      <div className="flex flex-wrap gap-1.5">
                        {stages.map((s) => (
                          <Badge key={s} variant="outline">
                            {STAGE_LABEL[s]}
                          </Badge>
                        ))}
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {d.subjects.length} {d.subjects.length === 1 ? "subject" : "subjects"} · {topicCount} topics ·{" "}
                        {lessonCount} {lessonCount === 1 ? "lesson" : "lessons"} available
                      </p>
                    </CardContent>
                  </Card>
                </Link>
              </li>
            );
          })}
        </ul>
      </CurriculumSearch>

      <section className="mt-10">
        <h2 className="mb-1 text-lg font-semibold">Curriculum references</h2>
        <p className="mb-4 max-w-3xl text-sm text-muted-foreground">
          Level tags describe where a subject is primarily studied; they are not competency codes. Official DepEd and
          CHED codes are attached to individual lessons only after they have been verified against the issuance.
        </p>
        <div className="grid gap-4 md:grid-cols-3">
          {frameworks.map((f) => (
            <Card key={f.code}>
              <CardHeader>
                <CardTitle className="text-sm">{f.name}</CardTitle>
                <CardDescription>{f.issuer}</CardDescription>
              </CardHeader>
              <CardContent className="text-sm text-muted-foreground">{f.note}</CardContent>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
