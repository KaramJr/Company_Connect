"use client";

import { useState } from "react";
import { Menu } from "lucide-react";
import type { Role } from "@/config/rbac";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { SidebarNav } from "./sidebar-nav";

interface Props {
  role: Role;
  orgName: string;
  counts?: Partial<Record<"submissions" | "notifications", number>>;
}

export function MobileSidebar({ role, orgName, counts }: Props) {
  const [open, setOpen] = useState(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="md:hidden" aria-label="Open menu">
          <Menu className="size-5" />
        </Button>
      </SheetTrigger>
      <SheetContent side="left">
        <SheetTitle className="flex items-center gap-2 px-2 pb-2 pt-1 text-sm font-semibold">
          <span className="flex size-6 items-center justify-center rounded-md bg-primary text-[11px] font-bold text-primary-foreground">
            {orgName.charAt(0)}
          </span>
          {orgName}
        </SheetTitle>
        <div className="overflow-y-auto px-1">
          <SidebarNav role={role} counts={counts} onNavigate={() => setOpen(false)} />
        </div>
      </SheetContent>
    </Sheet>
  );
}
