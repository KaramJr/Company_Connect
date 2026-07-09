"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { NAV_GROUPS } from "@/config/nav";
import { can, type Role } from "@/config/rbac";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

interface Props {
  role: Role;
  collapsed?: boolean;
  counts?: Partial<Record<"submissions" | "notifications", number>>;
  onNavigate?: () => void;
}

export function SidebarNav({ role, collapsed = false, counts, onNavigate }: Props) {
  const pathname = usePathname();

  return (
    <nav className="flex flex-col gap-5" aria-label="Primary">
      {NAV_GROUPS.map((group) => {
        const items = group.items.filter((i) => !i.permission || can(role, i.permission));
        if (items.length === 0) return null;

        return (
          <div key={group.label} className="flex flex-col gap-1">
            {!collapsed && (
              <span className="px-3 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground/70">
                {group.label}
              </span>
            )}
            {items.map((item) => {
              const active = pathname === item.href || pathname.startsWith(item.href + "/");
              const count = item.badgeKey ? counts?.[item.badgeKey] : undefined;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onNavigate}
                  aria-current={active ? "page" : undefined}
                  title={collapsed ? item.label : undefined}
                  className={cn(
                    "group relative flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors",
                    active
                      ? "text-foreground"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground",
                    collapsed && "justify-center px-0",
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="nav-active"
                      className="absolute inset-0 -z-10 rounded-md bg-accent"
                      transition={{ type: "spring", stiffness: 400, damping: 32 }}
                    />
                  )}
                  {active && (
                    <span className="absolute left-0 top-1/2 h-4 -translate-y-1/2 rounded-r-full border-l-2 border-primary" />
                  )}
                  <item.icon
                    className={cn("size-4 shrink-0", active && "text-[--accent-foreground]")}
                  />
                  {!collapsed && <span className="flex-1 truncate">{item.label}</span>}
                  {!collapsed && count ? (
                    <Badge variant="accent">{count}</Badge>
                  ) : null}
                </Link>
              );
            })}
          </div>
        );
      })}
    </nav>
  );
}
