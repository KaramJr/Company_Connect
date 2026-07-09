import Link from "next/link";
import { MailCheck } from "lucide-react";
import { Button } from "@/components/ui/button";

export default async function CheckEmailPage({
  searchParams,
}: {
  searchParams: Promise<{ email?: string }>;
}) {
  const { email } = await searchParams;

  return (
    <div className="flex flex-col items-center gap-4 text-center">
      <div className="flex size-12 items-center justify-center rounded-full bg-accent">
        <MailCheck className="size-5 text-[--accent-foreground]" />
      </div>
      <h1 className="text-2xl font-semibold tracking-tight">Check your inbox</h1>
      <p className="max-w-xs text-sm text-muted-foreground">
        We sent a sign-in link{email ? ` to ${email}` : ""}. It works once and expires in 15 minutes.
      </p>
      <Button asChild variant="ghost" size="sm">
        <Link href="/login">Use a different email</Link>
      </Button>
    </div>
  );
}
