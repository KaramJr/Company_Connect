import {
  LayoutDashboard,
  BarChart3,
  PencilRuler,
  Images,
  LayoutTemplate,
  Inbox,
  Bell,
  Sparkles,
  Users,
  Settings,
  ScrollText,
  type LucideIcon,
} from "lucide-react";
import type { Permission } from "@/config/rbac";

export interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  permission?: Permission; // omitted = visible to all admin roles
  badgeKey?: "submissions" | "notifications";
}

export interface NavGroup {
  label: string;
  items: NavItem[];
}

export const NAV_GROUPS: NavGroup[] = [
  {
    label: "Home",
    items: [
      { label: "Overview", href: "/admin/dashboard", icon: LayoutDashboard },
      { label: "Analytics", href: "/admin/analytics", icon: BarChart3, permission: "analytics.view" },
    ],
  },
  {
    label: "Create",
    items: [
      { label: "Newsletter Builder", href: "/admin/builder", icon: PencilRuler, permission: "content.create" },
      { label: "Media Library", href: "/admin/media", icon: Images, permission: "content.create" },
      { label: "Templates", href: "/admin/templates", icon: LayoutTemplate, permission: "content.create" },
    ],
  },
  {
    label: "Engage",
    items: [
      { label: "Submissions", href: "/admin/submissions", icon: Inbox, permission: "submissions.moderate", badgeKey: "submissions" },
      { label: "Notifications", href: "/admin/notifications", icon: Bell, badgeKey: "notifications" },
    ],
  },
  {
    label: "Assist",
    items: [{ label: "AI Assistant", href: "/admin/assistant", icon: Sparkles }],
  },
  {
    label: "Manage",
    items: [
      { label: "Users", href: "/admin/users", icon: Users, permission: "users.manage" },
      { label: "Settings", href: "/admin/settings", icon: Settings, permission: "branding.manage" },
      { label: "Activity Log", href: "/admin/activity", icon: ScrollText },
    ],
  },
];
