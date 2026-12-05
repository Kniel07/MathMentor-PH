"use client";

import { Bookmark, NotebookPen, Pin, PinOff, Plus, Search, Trash2, X } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { EmptyState } from "@/components/shared/empty-state";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input, Label, Select, Textarea } from "@/components/ui/input";
import { updateLocalState, useHydrated, useLocalState } from "@/lib/data/local-store";
import { withBookmarkToggled, withNotebookEntry, withoutNotebookEntry } from "@/lib/data/local-state";
import { cn } from "@/lib/utils";
import type { NotebookEntry, NotebookKind } from "@/types/progress";

const KIND_LABEL: Record<NotebookKind, string> = {
  note: "Note",
  formula: "Formula",
  solved_problem: "Solved problem",
  observation: "Observation",
};

const TITLE_MAX = 120;
const BODY_MAX = 10_000;

interface Draft {
  id?: string;
  kind: NotebookKind;
  title: string;
  body: string;
  subjectKey: string;
}

const EMPTY_DRAFT: Draft = { kind: "note", title: "", body: "", subjectKey: "" };

export function NotebookView({ subjects }: { subjects: { key: string; label: string }[] }) {
  const state = useLocalState();
  const hydrated = useHydrated();
  const [tab, setTab] = useState<"entries" | "bookmarks">("entries");
  const [draft, setDraft] = useState<Draft | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [kindFilter, setKindFilter] = useState<NotebookKind | "all">("all");
  const [subjectFilter, setSubjectFilter] = useState("all");

  const subjectLabel = useMemo(() => new Map(subjects.map((s) => [s.key, s.label])), [subjects]);

  const entries = state.notebook
    .filter((e) => kindFilter === "all" || e.kind === kindFilter)
    .filter((e) => subjectFilter === "all" || e.subjectKey === subjectFilter)
    .filter((e) => {
      const q = query.trim().toLowerCase();
      return !q || e.title.toLowerCase().includes(q) || e.body.toLowerCase().includes(q);
    })
    .sort((a, b) => Number(b.pinned) - Number(a.pinned) || b.updatedAt.localeCompare(a.updatedAt));

  function save() {
    if (!draft) return;
    const title = draft.title.trim();
    if (!title) return setError("Give the entry a title.");
    if (title.length > TITLE_MAX) return setError(`Titles are limited to ${TITLE_MAX} characters.`);
    if (draft.body.length > BODY_MAX) return setError(`Entries are limited to ${BODY_MAX.toLocaleString()} characters.`);
    const now = new Date().toISOString();
    const existing = draft.id ? state.notebook.find((e) => e.id === draft.id) : undefined;
    const entry: NotebookEntry = {
      id: draft.id ?? crypto.randomUUID(),
      kind: draft.kind,
      title,
      body: draft.body,
      subjectKey: draft.subjectKey || undefined,
      pinned: existing?.pinned ?? false,
      createdAt: existing?.createdAt ?? now,
      updatedAt: now,
    };
    const result = updateLocalState((s) => withNotebookEntry(s, entry));
    if (!result.ok) return setError(result.error);
    setDraft(null);
    setError(null);
  }

  function remove(e: NotebookEntry) {
    if (window.confirm(`Delete “${e.title}”? This cannot be undone.`)) {
      updateLocalState((s) => withoutNotebookEntry(s, e.id));
    }
  }

  if (!hydrated) return <div className="h-64 animate-pulse rounded-xl bg-muted" aria-busy="true" />;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-lg border bg-card p-1" role="tablist">
          {(["entries", "bookmarks"] as const).map((t) => (
            <button
              key={t}
              role="tab"
              type="button"
              aria-selected={tab === t}
              onClick={() => setTab(t)}
              className={cn(
                "rounded-md px-3 py-1.5 text-sm font-medium",
                tab === t ? "bg-primary-soft text-primary" : "text-muted-foreground",
              )}
            >
              {t === "entries" ? `Entries (${state.notebook.length})` : `Bookmarks (${state.bookmarks.length})`}
            </button>
          ))}
        </div>
        {tab === "entries" && !draft && (
          <Button onClick={() => setDraft({ ...EMPTY_DRAFT })}>
            <Plus /> New entry
          </Button>
        )}
      </div>

      {tab === "entries" && draft && (
        <Card className="space-y-4 p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold">{draft.id ? "Edit entry" : "New entry"}</h2>
            <Button variant="ghost" size="icon" aria-label="Cancel" onClick={() => (setDraft(null), setError(null))}>
              <X />
            </Button>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-1.5 sm:col-span-3">
              <Label htmlFor="nb-title">Title</Label>
              <Input
                id="nb-title"
                value={draft.title}
                maxLength={TITLE_MAX}
                onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                aria-invalid={!!error && !draft.title.trim()}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="nb-kind">Type</Label>
              <Select id="nb-kind" value={draft.kind} onChange={(e) => setDraft({ ...draft, kind: e.target.value as NotebookKind })}>
                {Object.entries(KIND_LABEL).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </Select>
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="nb-subject">Subject (optional)</Label>
              <Select id="nb-subject" value={draft.subjectKey} onChange={(e) => setDraft({ ...draft, subjectKey: e.target.value })}>
                <option value="">No subject</option>
                {subjects.map((s) => (
                  <option key={s.key} value={s.key}>
                    {s.label}
                  </option>
                ))}
              </Select>
            </div>
            <div className="space-y-1.5 sm:col-span-3">
              <Label htmlFor="nb-body">Content</Label>
              <Textarea
                id="nb-body"
                rows={8}
                value={draft.body}
                maxLength={BODY_MAX}
                onChange={(e) => setDraft({ ...draft, body: e.target.value })}
                placeholder="Write in plain text. LaTeX such as x^2 + y^2 = r^2 can be typed between $ signs."
                className="font-mono"
              />
              <p className="text-xs text-muted-foreground">
                Saved on this device. Formatted math preview arrives with the backend phase.
              </p>
            </div>
          </div>
          {error && (
            <p role="alert" className="text-sm text-danger">
              {error}
            </p>
          )}
          <div className="flex gap-2">
            <Button onClick={save}>Save entry</Button>
            <Button variant="outline" onClick={() => (setDraft(null), setError(null))}>
              Cancel
            </Button>
          </div>
        </Card>
      )}

      {tab === "entries" && (
        <>
          {state.notebook.length > 0 && (
            <div className="grid gap-3 sm:grid-cols-[1fr_auto_auto]">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
                <Input aria-label="Search notebook" placeholder="Search entries" className="pl-9" value={query} onChange={(e) => setQuery(e.target.value)} />
              </div>
              <Select aria-label="Filter by type" value={kindFilter} onChange={(e) => setKindFilter(e.target.value as NotebookKind | "all")}>
                <option value="all">All types</option>
                {Object.entries(KIND_LABEL).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </Select>
              <Select aria-label="Filter by subject" value={subjectFilter} onChange={(e) => setSubjectFilter(e.target.value)}>
                <option value="all">All subjects</option>
                {subjects.map((s) => (
                  <option key={s.key} value={s.key}>
                    {s.label}
                  </option>
                ))}
              </Select>
            </div>
          )}

          {state.notebook.length === 0 && !draft ? (
            <EmptyState
              icon={NotebookPen}
              title="Your notebook is empty"
              description="Save notes, formula collections, solved problems, and personal observations, organized by subject."
              action={
                <Button size="sm" onClick={() => setDraft({ ...EMPTY_DRAFT })}>
                  <Plus /> Create your first entry
                </Button>
              }
            />
          ) : entries.length === 0 && state.notebook.length > 0 ? (
            <p className="text-sm text-muted-foreground">No entries match your filters.</p>
          ) : (
            <ul className="grid gap-3 md:grid-cols-2">
              {entries.map((e) => (
                <li key={e.id}>
                  <Card className="flex h-full flex-col p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div className="space-y-1">
                        <div className="flex flex-wrap gap-1.5">
                          <Badge variant="outline">{KIND_LABEL[e.kind]}</Badge>
                          {e.subjectKey && <Badge>{subjectLabel.get(e.subjectKey) ?? e.subjectKey}</Badge>}
                        </div>
                        <h3 className="font-semibold">{e.title}</h3>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label={e.pinned ? "Unpin entry" : "Pin entry"}
                        onClick={() => updateLocalState((s) => withNotebookEntry(s, { ...e, pinned: !e.pinned }))}
                      >
                        {e.pinned ? <PinOff /> : <Pin />}
                      </Button>
                    </div>
                    {e.body && <p className="mt-2 line-clamp-5 whitespace-pre-wrap text-sm text-muted-foreground">{e.body}</p>}
                    <div className="mt-auto flex items-center justify-between pt-3 text-xs text-muted-foreground">
                      <span>Updated {new Date(e.updatedAt).toLocaleDateString("en-PH")}</span>
                      <span className="flex gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setDraft({ id: e.id, kind: e.kind, title: e.title, body: e.body, subjectKey: e.subjectKey ?? "" })}
                        >
                          Edit
                        </Button>
                        <Button variant="ghost" size="sm" aria-label={`Delete ${e.title}`} onClick={() => remove(e)}>
                          <Trash2 />
                        </Button>
                      </span>
                    </div>
                  </Card>
                </li>
              ))}
            </ul>
          )}
        </>
      )}

      {tab === "bookmarks" &&
        (state.bookmarks.length === 0 ? (
          <EmptyState
            icon={Bookmark}
            title="No bookmarks yet"
            description="Use the Bookmark button on any lesson or word problem to save it here."
          />
        ) : (
          <ul className="space-y-2">
            {state.bookmarks.map((b) => (
              <li key={b.key}>
                <Card className="flex items-center justify-between gap-3 p-3">
                  <Link href={b.href} className="min-w-0 hover:text-primary">
                    <p className="truncate font-medium">{b.title}</p>
                    <p className="text-xs text-muted-foreground">{b.type === "lesson" ? "Lesson" : "Word problem"}</p>
                  </Link>
                  <Button variant="ghost" size="sm" onClick={() => updateLocalState((s) => withBookmarkToggled(s, b))}>
                    Remove
                  </Button>
                </Card>
              </li>
            ))}
          </ul>
        ))}
    </div>
  );
}
