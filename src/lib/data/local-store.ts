"use client";

import { useSyncExternalStore } from "react";
import { defaultState, parseState, STORAGE_KEY, type LocalState } from "./local-state";

/**
 * Browser-backed store for learner data (initial, backend-free phase).
 * Exposes a React hook via useSyncExternalStore so every component sees
 * the same snapshot, and syncs across tabs through the `storage` event.
 */

type Listener = () => void;

const listeners = new Set<Listener>();
let cache: LocalState | null = null;
const SERVER_SNAPSHOT = defaultState();

function read(): LocalState {
  if (cache) return cache;
  try {
    cache = parseState(window.localStorage.getItem(STORAGE_KEY));
  } catch {
    // Storage can be unavailable (privacy mode); fall back to memory only.
    cache = defaultState();
  }
  return cache;
}

function emit() {
  for (const l of listeners) l();
}

export type SaveResult = { ok: true } | { ok: false; error: string };

export function updateLocalState(fn: (s: LocalState) => LocalState): SaveResult {
  const next = fn(read());
  if (next === cache) return { ok: true };
  cache = next;
  emit();
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    return { ok: true };
  } catch {
    return {
      ok: false,
      error: "Your browser blocked saving to this device (storage full or private mode). Changes will be lost when you close the tab.",
    };
  }
}

export function replaceLocalState(raw: string): SaveResult {
  const parsed = parseState(raw);
  return updateLocalState(() => parsed);
}

export function resetLocalState(): SaveResult {
  return updateLocalState(() => defaultState());
}

export function exportLocalState(): string {
  return JSON.stringify(read(), null, 2);
}

function subscribe(listener: Listener) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) {
      cache = null;
      listener();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

/** Subscribe to learner data. Renders defaults on the server and during hydration. */
export function useLocalState(): LocalState {
  return useSyncExternalStore(subscribe, read, () => SERVER_SNAPSHOT);
}

const HYDRATED_SUBSCRIBE = () => () => {};
/** True once running in the browser; lets UI avoid flashing empty states during hydration. */
export function useHydrated(): boolean {
  return useSyncExternalStore(HYDRATED_SUBSCRIBE, () => true, () => false);
}
