import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/session";
import { isAdminRole } from "@/config/rbac";

/**
 * Landing router. Previously this sent Readers to /login, which sent them back
 * here — an infinite loop that made employee sign-in impossible. Readers now
 * land in the employee portal.
 */
export default async function RootPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  redirect(isAdminRole(user.role) ? "/admin/dashboard" : "/home");
}
