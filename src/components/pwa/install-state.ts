"use client";

import { useSyncExternalStore } from "react";

/**
 * Tracks whether the app can be installed and how.
 *  - "installed":  already running as a home-screen app
 *  - "prompt":     Android/desktop Chromium offered an install prompt
 *  - "ios":        iPhone/iPad Safari: install via Share → Add to Home Screen
 *  - "unsupported": anything else (e.g. in-app browsers, desktop Firefox)
 */
export type InstallMode = "installed" | "prompt" | "ios" | "ios-other-browser" | "unsupported";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

let deferred: BeforeInstallPromptEvent | null = null;
let installedNow = false;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

// Listen as soon as this module loads: the event can fire before React mounts.
if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    deferred = e as BeforeInstallPromptEvent;
    emit();
  });
  window.addEventListener("appinstalled", () => {
    deferred = null;
    installedNow = true;
    emit();
  });
}

function computeMode(): InstallMode {
  const standalone =
    window.matchMedia("(display-mode: standalone)").matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true;
  if (standalone || installedNow) return "installed";
  if (deferred) return "prompt";
  const ua = navigator.userAgent;
  const isIOS = /iPhone|iPad|iPod/.test(ua) || (ua.includes("Macintosh") && navigator.maxTouchPoints > 1);
  if (isIOS) {
    // Chrome/Firefox/Edge on iOS 16.4+ also offer Add to Home Screen in the share menu, but
    // in-app browsers (Facebook, Messenger, Instagram) do not.
    return /FBAN|FBAV|Instagram|Line\//.test(ua) ? "ios-other-browser" : "ios";
  }
  return "unsupported";
}

function subscribe(l: () => void) {
  listeners.add(l);
  const mq = window.matchMedia("(display-mode: standalone)");
  mq.addEventListener("change", l);
  return () => {
    listeners.delete(l);
    mq.removeEventListener("change", l);
  };
}

let cachedMode: InstallMode | null = null;
function snapshot(): InstallMode {
  const m = computeMode();
  if (m !== cachedMode) cachedMode = m;
  return cachedMode;
}

export function useInstallMode(): InstallMode | null {
  return useSyncExternalStore(subscribe, snapshot, () => null);
}

export async function promptInstall(): Promise<boolean> {
  if (!deferred) return false;
  await deferred.prompt();
  const { outcome } = await deferred.userChoice;
  deferred = null;
  emit();
  return outcome === "accepted";
}
