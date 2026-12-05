"use client";

import { Button } from "@/components/ui/button";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="grid min-h-[60dvh] place-items-center p-6 text-center">
      <div className="space-y-3">
        <h1 className="text-2xl font-semibold">Something went wrong</h1>
        <p className="max-w-md text-muted-foreground">
          This page failed to load. Your saved progress is not affected. {error.digest && `(Reference: ${error.digest})`}
        </p>
        <Button onClick={reset}>Try again</Button>
      </div>
    </div>
  );
}
