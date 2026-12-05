import { ArrowRight, BookOpenText, ChartNoAxesCombined, Library, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { Logo } from "@/components/layout/logo";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { Tex } from "@/components/math/tex";
import { DepartmentIcon } from "@/components/shared/department-icon";
import { Button } from "@/components/ui/button";
import { curriculumStats, getDepartments } from "@/lib/data/curriculum";

const PILLARS = [
  {
    icon: Library,
    title: "Structured curriculum",
    body: "Ten departments from number sense to abstract algebra, tagged by Junior High, Senior High, and College BSEd level.",
  },
  {
    icon: BookOpenText,
    title: "Reasoning, not just answers",
    body: "Every worked example states the operation, the rule that justifies it, and how the answer is verified.",
  },
  {
    icon: ChartNoAxesCombined,
    title: "Evidence-based mastery",
    body: "Mastery comes from how you answer questions — never from how many pages you opened.",
  },
  {
    icon: ShieldCheck,
    title: "Accuracy first",
    body: "Content is checked by automated mathematical tests and clearly labelled until an expert has reviewed it.",
  },
];

export default function LandingPage() {
  const stats = curriculumStats();
  const departments = getDepartments();

  return (
    <div className="min-h-dvh">
      <header className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Logo href="/" />
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Button asChild size="sm">
            <Link href="/dashboard">Open app</Link>
          </Button>
        </div>
      </header>

      <main>
        <section className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-2 lg:py-24">
          <div className="space-y-6">
            <p className="text-sm font-medium text-primary">For future mathematics teachers in the Philippines</p>
            <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
              Understand mathematics deeply. <span className="text-primary">Teach it confidently.</span>
            </h1>
            <p className="max-w-xl text-lg text-muted-foreground">
              MathMentor PH is a learning and teacher-preparation companion for BSEd Mathematics students and secondary
              learners — from foundations through calculus, with word-problem mastery and a teaching laboratory.
            </p>
            <div className="flex flex-wrap gap-3">
              <Button asChild size="lg">
                <Link href="/dashboard">
                  Start learning <ArrowRight />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link href="/curriculum">Browse the curriculum</Link>
              </Button>
            </div>
            <dl className="flex flex-wrap gap-8 pt-2">
              {[
                ["Departments", stats.departments],
                ["Subjects", stats.subjects],
                ["Topics mapped", stats.topics],
              ].map(([label, value]) => (
                <div key={label}>
                  <dt className="text-sm text-muted-foreground">{label}</dt>
                  <dd className="text-2xl font-semibold">{value}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="rounded-2xl border bg-card p-6 shadow-sm">
            <p className="text-sm font-medium text-muted-foreground">Worked example · Intermediate Algebra</p>
            <p className="mt-2 font-medium">
              Solve <Tex math="2x^2 - 7x + 3 = 0" />
            </p>
            <ol className="mt-4 space-y-4 text-sm">
              <li className="border-l-2 border-primary pl-3">
                <p className="text-muted-foreground">Compute the discriminant</p>
                <Tex display math="D = (-7)^2 - 4(2)(3) = 25" />
              </li>
              <li className="border-l-2 border-primary pl-3">
                <p className="text-muted-foreground">Apply the quadratic formula — note that −b = 7</p>
                <Tex display math="x = \dfrac{7 \pm 5}{4} \;\Rightarrow\; x = 3 \text{ or } x = \tfrac{1}{2}" />
              </li>
              <li className="border-l-2 border-success pl-3">
                <p className="text-muted-foreground">Verify by substitution</p>
                <Tex display math="2(3)^2 - 7(3) + 3 = 0 \;\checkmark" />
              </li>
            </ol>
          </div>
        </section>

        <section className="border-y bg-card/60">
          <div className="mx-auto grid max-w-6xl gap-6 px-4 py-14 sm:grid-cols-2 sm:px-6 lg:grid-cols-4">
            {PILLARS.map(({ icon: Icon, title, body }) => (
              <div key={title} className="space-y-2">
                <Icon className="size-6 text-primary" aria-hidden />
                <h2 className="font-semibold">{title}</h2>
                <p className="text-sm text-muted-foreground">{body}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
          <h2 className="text-2xl font-semibold tracking-tight">Ten departments, one coherent path</h2>
          <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {departments.map((d) => (
              <li key={d.slug}>
                <Link
                  href={`/curriculum/${d.slug}`}
                  className="flex h-full items-center gap-3 rounded-xl border bg-card p-3 text-sm font-medium transition-colors hover:border-primary/50"
                >
                  <DepartmentIcon name={d.icon} className="size-5 shrink-0 text-primary" />
                  <span>{d.name}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </main>

      <footer className="border-t">
        <div className="mx-auto max-w-6xl px-4 py-6 text-sm text-muted-foreground sm:px-6">
          MathMentor PH · Curriculum references: DepEd MATATAG and K to 12 Mathematics, CHED CMO No. 75, s. 2017. Not an
          official DepEd or CHED product.
        </div>
      </footer>
    </div>
  );
}
