"use client";

import { CheckCircle2, Download, Share, SquarePlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { promptInstall, type InstallMode } from "./install-state";

/** Platform-specific install guidance. */
export function InstallInstructions({ mode }: { mode: InstallMode }) {
  if (mode === "installed") {
    return (
      <p className="flex items-center gap-2 text-sm text-success">
        <CheckCircle2 className="size-4" aria-hidden /> Installed — you’re using the MathMentor app.
      </p>
    );
  }
  if (mode === "prompt") {
    return (
      <Button onClick={() => void promptInstall()}>
        <Download /> Install MathMentor
      </Button>
    );
  }
  if (mode === "ios") {
    return (
      <ol className="space-y-2 text-sm">
        <li className="flex items-start gap-2">
          <span className="grid size-6 shrink-0 place-items-center rounded-full bg-primary-soft text-xs font-semibold text-primary">1</span>
          <span className="pt-0.5">
            Tap <Share className="inline size-4 align-text-bottom text-primary" aria-label="Share" /> <strong>Share</strong> in
            Safari’s toolbar.
          </span>
        </li>
        <li className="flex items-start gap-2">
          <span className="grid size-6 shrink-0 place-items-center rounded-full bg-primary-soft text-xs font-semibold text-primary">2</span>
          <span className="pt-0.5">
            Choose <SquarePlus className="inline size-4 align-text-bottom text-primary" aria-hidden />{" "}
            <strong>Add to Home Screen</strong>.
          </span>
        </li>
        <li className="flex items-start gap-2">
          <span className="grid size-6 shrink-0 place-items-center rounded-full bg-primary-soft text-xs font-semibold text-primary">3</span>
          <span className="pt-0.5">
            Tap <strong>Add</strong>, then open MathMentor from the home screen.
          </span>
        </li>
      </ol>
    );
  }
  if (mode === "ios-other-browser") {
    return (
      <p className="text-sm text-muted-foreground">
        Open this page in <strong>Safari</strong> to install it (in-app browsers like Messenger can’t add apps to the
        home screen).
      </p>
    );
  }
  return (
    <p className="text-sm text-muted-foreground">
      On Android, open this page in <strong>Chrome</strong> and choose <strong>Install app</strong> (or{" "}
      <strong>Add to Home screen</strong>) from the ⋮ menu. On iPhone, use <strong>Safari → Share → Add to Home
      Screen</strong>.
    </p>
  );
}
