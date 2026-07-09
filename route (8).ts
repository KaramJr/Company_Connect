import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/session";
import { isAdminRole } from "@/config/rbac";
import { LoginForm } from "@/features/auth/components/login-form";

export default async function LoginPage() {
  const user = await getCurrentUser();
  if (user) redirect(isAdminRole(user.role) ? "/admin/dashboard" : "/");

  return (
    <Suspense fallback={null}>
      <LoginForm />
    </Suspense>
  );
}
