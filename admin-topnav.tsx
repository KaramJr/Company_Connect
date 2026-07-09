import type { Metadata } from "next";
import { getCurrentUser } from "@/lib/session";
import { Greeting } from "@/features/dashboard/components/greeting";
import { DashboardView } from "@/features/dashboard/components/dashboard-view";

export const metadata: Metadata = { title: "Overview · Company Connect" };

export default async function DashboardPage() {
  const user = await getCurrentUser();

  return (
    <div className="flex flex-col gap-8">
      <Greeting name={user?.name ?? "there"} />
      <DashboardView />
    </div>
  );
}
