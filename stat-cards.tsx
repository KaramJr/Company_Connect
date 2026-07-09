"use client";

import { usePathname } from "next/navigation";
import { Search, Plus, Sparkles } from "lucide-react";
import type { Role } from "@/config/rbac";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "./theme-toggle";
import { UserMenu } from "./user-menu";
import { MobileSidebar } from "./mobile-sidebar";
import { NAV_GROUPS } from "@/config/nav";

function useBreadcrumb() {
  const pathname = usePathname();
  for (const g of NAV_GROUPS) {
    const match = g.items.find((i) => pathname.startsWith(i.href));
    if (match) return match.label;
  }
  return "Overview";
}

interface Props {
  user: { name: string; email: string; role: Role };
  orgName: string;
  counts?: Partial<Record<"submissions" | "notifications", number>>;
}

export function AdminTopNav({ user, orgName, counts }: Props) {
  const crumb = useBreadcrumb();

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center gap-2 border-b border-border bg-background/80 px-4 backdrop-blur">
      <MobileSidebar role={user.role} orgName={orgName} counts={counts} />

      <span className="text-sm font-medium">{crumb}</span>

      <div className="mx-auto hidden w-full max-w-md md:block">
        <button
          type="button"
          className="flex w-full items-center gap-2 rounded-md border border-input bg-card px-3 py-1.5 text-sm text-muted-foreground transition-colors hover:bg-muted"
        >
          <Search className="size-4" />
          <span className="flex-1 text-left">Search or run a command</span>
          <kbd className="rounded border border-border px-1.5 text-[10px] text-muted-foreground">
            ⌘K
          </kbd>
        </button>
      </div>

      <div className="ml-auto flex items-center gap-1">
        <Button variant="ghost" size="icon" aria-label="AI Assistant">
          <Sparkles className="size-4" />
        </Button>
        <Button size="sm" className="hidden sm:inline-flex">
          <Plus className="size-4" /> New issue
        </Button>
        <ThemeToggle />
        <div className="ml-1">
          <UserMenu name={user.name} email={user.email} role={user.role} />
        </div>
      </div>
    </header>
  );
}
