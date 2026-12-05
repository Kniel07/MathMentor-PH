"use client";

import { Smartphone, X } from "lucide-react";
import { useState, useSyncExternalStore } from "react";
import { Button } from "@/components/ui/button";
import { InstallInstructions } from "./install-instructions";
import { useInstallMode } from "./install-state";

const DISMISS_KEY = "mathmentor-ph:install-banner-dismissed";
const noop = () => () => {};

/** Dismissible install prompt shown on phones until the app is installed. */
export function InstallBanner() {
  const mode = useInstallMode();
  const storedDismissed = useSyncExternalStore(
    noop,
    () => localStorage.getItem(DISMISS_KEY) === "1",
    () => true,
  );
  const [dismissed, setDismissed] = useState(false);

  if (!mode || mode === "installed" || mode === "unsupported" || storedDismissed || dismissed) return null;

  return (
    <div className="relative rounded-xl border border-primary/30 bg-primary-soft/60 p-4 lg:hidden" role="region" aria-label="Install the app">
      <Button
        variant="ghost"
        size="icon"
        className="absolute right-1 top-1"
        aria-label="Dismiss"
        onClick={() => {
          localStorage.setItem(DISMISS_KEY, "1");
          setDismissed(true);
        }}
      >
        <X />
      </Button>
      <p className="mb-2 flex items-center gap-2 pr-8 font-medium">
        <Smartphone className="size-4 text-primary" aria-hidden /> Get the MathMentor app
      </p>
      <InstallInstructions mode={mode} />
    </div>
  );
}
