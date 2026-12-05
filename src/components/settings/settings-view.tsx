"use client";

import { Download, RotateCcw, Upload } from "lucide-react";
import { useTheme } from "next-themes";
import { useRef, useState, type FormEvent } from "react";
import { InstallCard } from "@/components/pwa/install-card";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Label, Select } from "@/components/ui/input";
import { exportLocalState, replaceLocalState, resetLocalState, updateLocalState, useHydrated, useLocalState } from "@/lib/data/local-store";
import { DEFAULT_THRESHOLDS, validateThresholds } from "@/lib/mastery/mastery";
import type { Language, MasteryThresholds } from "@/types/progress";

type Notice = { kind: "ok" | "error"; text: string } | null;

function NoticeLine({ notice }: { notice: Notice }) {
  if (!notice) return null;
  return (
    <p role={notice.kind === "error" ? "alert" : "status"} className={notice.kind === "error" ? "text-sm text-danger" : "text-sm text-success"}>
      {notice.text}
    </p>
  );
}

export function SettingsView() {
  const state = useLocalState();
  const hydrated = useHydrated();
  if (!hydrated) return <div className="h-96 animate-pulse rounded-xl bg-muted" aria-busy="true" />;
  // Keyed by the stored profile so forms reset after import/reset.
  return <SettingsForms key={JSON.stringify(state.profile)} />;
}

function SettingsForms() {
  const state = useLocalState();
  const { theme, setTheme } = useTheme();
  const [name, setName] = useState(state.profile.displayName);
  const [language, setLanguage] = useState<Language>(state.profile.preferredLanguage);
  const [thresholds, setThresholds] = useState<MasteryThresholds>(state.profile.masteryThresholds);
  const [profileNotice, setProfileNotice] = useState<Notice>(null);
  const [thresholdNotice, setThresholdNotice] = useState<Notice>(null);
  const [dataNotice, setDataNotice] = useState<Notice>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  function saveProfile(e: FormEvent) {
    e.preventDefault();
    const displayName = name.trim();
    if (displayName.length > 60) return setProfileNotice({ kind: "error", text: "Names are limited to 60 characters." });
    const r = updateLocalState((s) => ({ ...s, profile: { ...s.profile, displayName, preferredLanguage: language } }));
    setProfileNotice(r.ok ? { kind: "ok", text: "Profile saved." } : { kind: "error", text: r.error });
  }

  function saveThresholds(e: FormEvent) {
    e.preventDefault();
    const problem = validateThresholds(thresholds);
    if (problem) return setThresholdNotice({ kind: "error", text: problem });
    const r = updateLocalState((s) => ({ ...s, profile: { ...s.profile, masteryThresholds: thresholds } }));
    setThresholdNotice(r.ok ? { kind: "ok", text: "Mastery thresholds saved." } : { kind: "error", text: r.error });
  }

  function download() {
    const blob = new Blob([exportLocalState()], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `mathmentor-ph-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function importFile(file: File) {
    if (file.size > 5_000_000) return setDataNotice({ kind: "error", text: "That file is too large to be a MathMentor backup." });
    const text = await file.text();
    try {
      const parsed = JSON.parse(text) as { version?: unknown };
      if (parsed.version !== 1) throw new Error("version");
    } catch {
      return setDataNotice({ kind: "error", text: "This file is not a valid MathMentor PH backup." });
    }
    if (!window.confirm("Importing replaces all progress, notes, and Teacher Toolkit work on this device. Continue?")) return;
    const r = replaceLocalState(text);
    setDataNotice(r.ok ? { kind: "ok", text: "Backup imported." } : { kind: "error", text: r.error });
  }

  function reset() {
    if (!window.confirm("Delete all progress, notes, bookmarks, and Teacher Toolkit work (objectives, lesson plans, rubrics) stored on this device? This cannot be undone.")) return;
    const r = resetLocalState();
    setDataNotice(r.ok ? { kind: "ok", text: "All local data deleted." } : { kind: "error", text: r.error });
  }

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <div className="lg:col-span-2">
        <InstallCard />
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Profile</CardTitle>
          <CardDescription>Accounts and cloud sync arrive with the backend phase.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={saveProfile} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="name">Display name</Label>
              <Input id="name" value={name} maxLength={60} onChange={(e) => setName(e.target.value)} placeholder="e.g. Maria" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="lang">Preferred explanation language</Label>
              <Select id="lang" value={language} onChange={(e) => setLanguage(e.target.value as Language)}>
                <option value="en">English</option>
                <option value="fil">Filipino (when available)</option>
              </Select>
              <p className="text-xs text-muted-foreground">
                Lessons are currently in English. Filipino explanations will be shown where a translation exists.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <Button type="submit">Save profile</Button>
              <NoticeLine notice={profileNotice} />
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Appearance</CardTitle>
        </CardHeader>
        <CardContent className="space-y-1.5">
          <Label htmlFor="theme">Theme</Label>
          <Select id="theme" value={theme ?? "system"} onChange={(e) => setTheme(e.target.value)}>
            <option value="system">Match my device</option>
            <option value="light">Light</option>
            <option value="dark">Dark</option>
          </Select>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Mastery thresholds</CardTitle>
          <CardDescription>The minimum percentage for each level. Below “Developing” is “Needs Improvement”.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={saveThresholds} className="space-y-4">
            <div className="grid grid-cols-3 gap-3">
              {(["developing", "proficient", "advanced"] as const).map((k) => (
                <div key={k} className="space-y-1.5">
                  <Label htmlFor={`t-${k}`} className="capitalize">
                    {k}
                  </Label>
                  <Input
                    id={`t-${k}`}
                    type="number"
                    min={1}
                    max={100}
                    step={1}
                    inputMode="numeric"
                    value={Number.isNaN(thresholds[k]) ? "" : thresholds[k]}
                    onChange={(e) => setThresholds({ ...thresholds, [k]: e.target.valueAsNumber })}
                  />
                </div>
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Button type="submit">Save thresholds</Button>
              <Button type="button" variant="ghost" onClick={() => setThresholds({ ...DEFAULT_THRESHOLDS })}>
                Restore defaults (50 / 70 / 85)
              </Button>
              <NoticeLine notice={thresholdNotice} />
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Your data</CardTitle>
          <CardDescription>
            Progress, notes, bookmarks, and Teacher Toolkit work are stored only in this browser. Export a backup to move them to another device.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" onClick={download}>
              <Download /> Export backup
            </Button>
            <Button variant="outline" onClick={() => fileRef.current?.click()}>
              <Upload /> Import backup
            </Button>
            <input
              ref={fileRef}
              type="file"
              accept="application/json,.json"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) void importFile(f);
                e.target.value = "";
              }}
            />
            <Button variant="danger" onClick={reset}>
              <RotateCcw /> Delete local data
            </Button>
          </div>
          <NoticeLine notice={dataNotice} />
        </CardContent>
      </Card>
    </div>
  );
}
