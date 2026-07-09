import Link from "next/link";
import { redirect } from "next/navigation";
import { BookOpen } from "lucide-react";
import { getCurrentUser } from "@/lib/session";
import { getPublishedIssues } from "@/features/portal/queries";
import { Card } from "@/components/ui/card";

export const metadata = { title: "Home · Company Connect" };

export default async function PortalHome() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const issues = await getPublishedIssues(user.orgId);
  const [current, ...past] = issues;

  if (!current) {
    return (
      <div className="flex flex-col items-center gap-3 py-20 text-center">
        <div className="flex size-12 items-center justify-center rounded-full bg-accent">
          <BookOpen className="size-5 text-[--accent-foreground]" />
        </div>
        <h1 className="text-xl font-semibold">Your first issue is on the way</h1>
        <p className="max-w-sm text-sm text-muted-foreground">
          When your communications team publishes, it&apos;ll land right here.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-10">
      <section>
        <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          Current issue
        </p>
        <Link href={`/issues/${current.slug}`} className="group mt-3 block">
          <Card className="overflow-hidden p-8 transition-shadow group-hover:shadow-[0_4px_12px_rgba(16,18,27,0.10)]">
            <h1 className="font-serif text-3xl leading-tight">{current.title}</h1>
            {current.subtitle && (
              <p className="mt-2 text-muted-foreground">{current.subtitle}</p>
            )}
            <p className="mt-4 text-xs text-muted-foreground">
              {current._count.articles} article{current._count.articles === 1 ? "" : "s"}
              {current.publishedAt &&
                ` · ${new Date(current.publishedAt).toLocaleDateString(undefined, { month: "long", day: "numeric" })}`}
            </p>
          </Card>
        </Link>
      </section>

      {past.length > 0 && (
        <section>
          <h2 className="mb-3 text-sm font-semibold">Past issues</h2>
          <div className="flex flex-col gap-2">
            {past.map((issue) => (
              <Link key={issue.id} href={`/issues/${issue.slug}`}>
                <Card className="flex items-center gap-4 p-4 transition-colors hover:bg-muted">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{issue.title}</p>
                    <p className="text-xs text-muted-foreground">
                      {issue._count.articles} articles
                    </p>
                  </div>
                </Card>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
