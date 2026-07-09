import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/session";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { UserMenu } from "@/components/layout/user-menu";
import { isAdminRole } from "@/config/rbac";
import { Button } from "@/components/ui/button";

/**
 * Employee portal shell. Any signed-in user may read; admins get a shortcut
 * back to the dashboard. Consumption only — no authoring surface exists here.
 */
export default async function PortalLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  return (
    <div className="min-h-dvh bg-background">
      <header className="sticky top-0 z-30 border-b border-border bg-background/80 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-3xl items-center gap-3 px-4">
          <Link href="/home" className="font-semibold tracking-tight">
            Company Connect
          </Link>
          <div className="ml-auto flex items-center gap-1">
            {isAdminRole(user.role) && (
              <Button asChild variant="ghost" size="sm">
                <Link href="/admin/dashboard">Admin</Link>
              </Button>
            )}
            <ThemeToggle />
            <UserMenu name={user.name ?? "You"} email={user.email ?? ""} role={user.role} />
          </div>
        </div>
      </header>
      <main id="main" className="mx-auto max-w-3xl px-4 py-10">
        {children}
      </main>
    </div>
  );
}
