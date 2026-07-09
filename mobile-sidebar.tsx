"use client";

import { RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function AdminError({ error, reset }: { error: Error; reset: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-lg border border-dashed border-border py-20 text-center">
      <h2 className="text-base font-semibold">This section didn&apos;t load</h2>
      <p className="max-w-sm text-sm text-muted-foreground">
        The rest of the dashboard is still available. Retry to reload just this view.
      </p>
      <Button onClick={reset} variant="secondary" size="sm">
        <RefreshCw className="size-4" /> Try again
      </Button>
    </div>
  );
}
