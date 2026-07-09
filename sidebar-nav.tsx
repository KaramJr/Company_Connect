import { requireAdmin } from "@/lib/session";
import { AdminSidebar } from "@/components/layout/admin-sidebar";
import { AdminTopNav } from "@/components/layout/admin-topnav";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requireAdmin();

  // Org context + badge counts would come from the tenant/service layer.
  const orgName = "Acme Inc.";
  const planLabel = "Growth plan";
  const counts = { submissions: 4, notifications: 2 };

  const safeUser = {
    name: user.name ?? "Admin",
    email: user.email ?? "",
    role: user.role,
  };

  return (
    <div className="flex min-h-dvh bg-background">
      <AdminSidebar role={user.role} orgName={orgName} planLabel={planLabel} counts={counts} />
      <div className="flex min-w-0 flex-1 flex-col">
        <AdminTopNav user={safeUser} orgName={orgName} counts={counts} />
        <main id="main" className="mx-auto w-full max-w-[1200px] flex-1 px-4 py-6 md:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}
