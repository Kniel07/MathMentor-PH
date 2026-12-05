import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { StageBadge } from "@/components/shared/badges";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { countLessonsInSubject, getDepartment, getDepartments } from "@/lib/data/curriculum";

export function generateStaticParams() {
  return getDepartments().map((d) => ({ department: d.slug }));
}

export async function generateMetadata({ params }: PageProps<"/curriculum/[department]">): Promise<Metadata> {
  const { department } = await params;
  return { title: getDepartment(department)?.name ?? "Curriculum" };
}

export default async function DepartmentPage({ params }: PageProps<"/curriculum/[department]">) {
  const { department: slug } = await params;
  const department = getDepartment(slug);
  if (!department) notFound();

  return (
    <div>
      <Breadcrumbs items={[{ label: "Curriculum", href: "/curriculum" }, { label: department.name }]} />
      <div className="mt-4">
        <PageHeader
          eyebrow={`Department ${department.code}`}
          title={department.name}
          description={department.description}
        />
      </div>

      <ul className="grid gap-4 md:grid-cols-2">
        {department.subjects.map((s) => {
          const lessons = countLessonsInSubject(department.slug, s.slug);
          return (
            <li key={s.slug}>
              <Link href={`/curriculum/${department.slug}/${s.slug}`} className="group block h-full">
                <Card className="h-full transition-colors group-hover:border-primary/50">
                  <CardHeader>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <CardTitle>{s.name}</CardTitle>
                      <StageBadge stage={s.stage} />
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <p className="text-sm text-muted-foreground">{s.description}</p>
                    <p className="line-clamp-2 text-sm">
                      {s.modules.map((m) => m.title).join(" · ")}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {s.modules.length} topics · {lessons} {lessons === 1 ? "lesson" : "lessons"} available
                    </p>
                  </CardContent>
                </Card>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
