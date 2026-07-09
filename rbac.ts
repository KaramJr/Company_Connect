"use client";

import { useEffect } from "react";
import { RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";

/**
 * Global error boundary (UX gap): a thrown error previously showed Next.js's raw
 * crash screen. Errors explain what happened and how to recover — they don't
 * apologize and they're never vague.
 */
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[boundary]", error);
  }, [error]);

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-4 px-6 text-center">
      <h1 className="text-xl font-semibold">This page didn&apos;t load</h1>
      <p className="max-w-sm text-sm text-muted-foreground">
        Something failed while loading. Try again — if it keeps happening, the reference below will
        help support find it.
      </p>
      {error.digest && (
        <code className="rounded bg-muted px-2 py-1 text-xs text-muted-foreground">
          {error.digest}
        </code>
      )}
      <Button onClick={reset} variant="secondary">
        <RefreshCw className="size-4" /> Try again
      </Button>
    </div>
  );
}
