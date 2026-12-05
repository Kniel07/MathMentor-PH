"use client";

import { BookOpen, Hash, Layers, Search, X } from "lucide-react";
import Link from "next/link";
import { type ReactNode, useDeferredValue, useId, useMemo, useState } from "react";
import { EmptyState } from "@/components/shared/empty-state";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { type SearchEntry, type SearchEntryKind, searchCurriculum } from "@/lib/search/curriculum-search";

const KIND_META: Record<SearchEntryKind, { label: string; icon: typeof BookOpen }> = {
  lesson: { label: "Lesson", icon: BookOpen },
  topic: { label: "Topic", icon: Hash },
  subject: { label: "Subject", icon: Layers },
};

/**
 * Search box for the curriculum. While a query is typed, results replace
 * `children` (the department grid); clearing the query restores it.
 */
export function CurriculumSearch({
  index,
  stageLabels,
  children,
}: {
  index: SearchEntry[];
  stageLabels: Record<string, string>;
  children: ReactNode;
}) {
  const [query, setQuery] = useState("");
  const deferred = useDeferredValue(query);
  const results = useMemo(() => searchCurriculum(index, deferred), [index, deferred]);
  const inputId = useId();
  const statusId = useId();
  const active = deferred.trim().length > 0;

  return (
    <div>
      <div role="search" className="relative mb-6 max-w-xl">
        <label htmlFor={inputId} className="sr-only">
          Search topics, subjects, and lessons
        </label>
        <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
        <Input
          id={inputId}
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Escape") setQuery("");
          }}
          placeholder="Search topics, subjects, and lessons…"
          autoComplete="off"
          aria-describedby={statusId}
          className="pr-10 pl-9 [&::-webkit-search-cancel-button]:hidden"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery("")}
            className="absolute top-1/2 right-1 grid size-8 -translate-y-1/2 place-items-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground"
            aria-label="Clear search"
          >
            <X className="size-4" aria-hidden />
          </button>
        )}
      </div>

      <p id={statusId} className="sr-only" aria-live="polite">
        {active ? `${results.length} ${results.length === 1 ? "result" : "results"}` : ""}
      </p>

      {!active ? (
        children
      ) : results.length === 0 ? (
        <EmptyState
          icon={Search}
          title="No matches"
          description={`Nothing in the curriculum matches "${deferred.trim()}". Try a shorter or more general word.`}
        />
      ) : (
        <section aria-label="Search results">
          <p className="mb-3 text-sm text-muted-foreground" aria-hidden>
            {results.length === 30 ? "Top 30 results" : `${results.length} ${results.length === 1 ? "result" : "results"}`}
          </p>
          <ul className="divide-y rounded-xl border bg-card">
            {results.map((r) => {
              const meta = KIND_META[r.kind];
              const Icon = meta.icon;
              return (
                <li key={r.id}>
                  <Link
                    href={r.href}
                    className="flex items-start gap-3 p-3 transition-colors hover:bg-muted/60 focus-visible:bg-muted/60"
                  >
                    <span
                      className={
                        r.kind === "lesson"
                          ? "mt-0.5 grid size-8 shrink-0 place-items-center rounded-lg bg-primary-soft text-primary"
                          : "mt-0.5 grid size-8 shrink-0 place-items-center rounded-lg bg-muted text-muted-foreground"
                      }
                    >
                      <Icon className="size-4" aria-hidden />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-medium">{r.title}</span>
                      <span className="block truncate text-xs text-muted-foreground">
                        {meta.label} · {r.context}
                      </span>
                    </span>
                    <span className="hidden shrink-0 flex-col items-end gap-1 sm:flex">
                      <Badge variant="outline">{stageLabels[r.stage]}</Badge>
                      {r.kind !== "lesson" && !r.hasLesson && (
                        <span className="text-xs text-muted-foreground">Lesson in development</span>
                      )}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </div>
  );
}
