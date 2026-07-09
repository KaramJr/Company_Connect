"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { PanelLeftClose, PanelLeft } from "lucide-react";
import type { Role } from "@/config/rbac";
import { SidebarNav } from "./sidebar-nav";
import { cn } from "@/lib/utils";

interface Props {
  role: Role;
  orgName: string;
  planLabel: string;
  counts?: Partial<Record<"submissions" | "notifications", number>>;
}

const STORAGE_KEY = "cc:sidebar-collapsed";

export function AdminSidebar({ role, orgName, planLabel, counts }: Props) {
  const [collapsed, setCollapsed] = useState(false);

  // Persist collapse state across reloads (UX gap).
  useEffect(() => {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored) setCollapsed(stored === "true");
  }, []);

  function toggle() {
    setCollapsed((v) => {
      window.localStorage.setItem(STORAGE_KEY, String(!v));
      return !v;
    });
  }

  return (
    <motion.aside
      initial={false}
      animate={{ width: collapsed ? 72 : 260 }}
      transition={{ duration: 0.22, ease: [0.2, 0, 0, 1] }}
      className="sticky top-0 hidden h-dvh shrink-0 flex-col border-r border-border bg-card md:flex"
    >
      {/* Workspace header */}
      <div className={cn("flex h-14 items-center gap-2 px-4", collapsed && "justify-center px-0")}>
        <div className="flex size-7 shrink-0 items-center justify-center rounded-md bg-primary text-xs font-bold text-primary-foreground">
          {orgName.charAt(0)}
        </div>
        {!collapsed && (
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold leading-tight">{orgName}</p>
            <p className="truncate text-[11px] text-muted-foreground">{planLabel}</p>
          </div>
        )}
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-2">
        <SidebarNav role={role} collapsed={collapsed} counts={counts} />
      </div>

      {/* Collapse toggle */}
      <div className="border-t border-border p-2">
        <button
          type="button"
          onClick={toggle}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          className={cn(
            "flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground",
            collapsed && "justify-center px-0",
          )}
        >
          {collapsed ? <PanelLeft className="size-4" /> : <PanelLeftClose className="size-4" />}
          {!collapsed && <span>Collapse</span>}
        </button>
      </div>
    </motion.aside>
  );
}
