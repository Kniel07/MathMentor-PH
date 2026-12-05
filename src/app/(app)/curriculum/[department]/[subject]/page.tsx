import { BookOpen, Clock } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { DifficultyBadge, ReviewBadge, StageBadge } from "@/components/shared/badges";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { Card } from "@/components/ui/card";
import { getDepartment, getDepartments, getLesson, getSubject, lessonHref } from "@/lib/data/curriculum";

export function generateStaticParams() {
  return getDepartments().flatMap((d) => d.subjects.map((s) => ({ department: d.slug, subject: s.slug })));
}

export async function generateMetadata({ params }: PageProps<"/curriculum/[department]/[subject]">): Promise<Metadata> {
  const { department, subject } = await params;
  return { title: getSubject(department, subject)?.name ?? "Curriculum" };
}

export default async function SubjectPage({ params }: PageProps<"/curriculum/[department]/[subject]">) {
  const { department: dSlug, subject: sSlug } = await params;
  const department = getDepartment(dSlug);
  const subject = getSubject(dSlug, sSlug);
  if (!department || !subject) notFound();

  return (
    <div>
      <Breadcrumbs
        items={[
          { label: "Curriculum", href: "/curriculum" },
          { label: department.name, href: `/curriculum/${department.slug}` },
          { label: subject.name },
        ]}
      />
      <div className="mt-4">
        <PageHeader
          eyebrow={<StageBadge stage={subject.stage} />}
          title={subject.name}
          description={subject.description}
        />
      </div>

      <h2 className="mb-3 text-lg font-semibold">Topics</h2>
      <ol className="space-y-3">
        {subject.modules.map((m, i) => {
          const lessons = (m.lessonSlugs ?? [])
            .map((l) => getLesson(department.slug, subject.slug, l))
            .filter((l) => l !== undefined);
          return (
            <li key={m.slug} id={m.slug} className="scroll-mt-20">
              <Card className="p-4">
                <div className="flex items-start gap-3">
                  <span className="grid size-7 shrink-0 place-items-center rounded-full bg-muted text-xs font-semibold text-muted-foreground">
                    {i + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="font-medium">{m.title}</p>
                    {lessons.length === 0 ? (
                      <p className="text-sm text-muted-foreground">Lesson content in development.</p>
                    ) : (
                      <ul className="mt-2 space-y-2">
                        {lessons.map((l) => (
                          <li key={l.slug}>
                            <Link
                              href={lessonHref(l)}
                              className="flex flex-col gap-2 rounded-lg border p-3 transition-colors hover:border-primary/50 sm:flex-row sm:items-center sm:justify-between"
                            >
                              <span className="flex items-center gap-2 font-medium text-primary">
                                <BookOpen className="size-4" aria-hidden /> {l.title}
                              </span>
                              <span className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                                <DifficultyBadge difficulty={l.difficulty} />
                                <ReviewBadge status={l.reviewStatus} />
                                <span className="flex items-center gap-1">
                                  <Clock className="size-3" aria-hidden /> {l.estimatedMinutes} min
                                </span>
                              </span>
                            </Link>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              </Card>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
