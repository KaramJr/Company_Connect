import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getCurrentUser } from "@/lib/session";
import { getArticleBySlug, estimateReadMinutes } from "@/features/portal/queries";
import { BlockRenderer } from "@/features/portal/components/block-renderer";
import { ReadingProgress } from "@/features/portal/components/reading-progress";

export default async function ReadPage({ params }: { params: Promise<{ slug: string }> }) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const { slug } = await params;
  const article = await getArticleBySlug(user.orgId, slug);
  if (!article) notFound();

  const minutes = estimateReadMinutes(article.blocks);

  return (
    <>
      <ReadingProgress />
      <article className="flex flex-col gap-8">
        {article.issue && (
          <Link
            href={`/issues/${article.issue.slug}`}
            className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="size-4" /> {article.issue.title}
          </Link>
        )}

        <header>
          <h1 className="font-serif text-4xl leading-tight">{article.title}</h1>
          <p className="mt-3 text-sm text-muted-foreground">
            {article.author?.name && <>{article.author.name} · </>}
            {minutes} min read
          </p>
        </header>

        <BlockRenderer blocks={article.blocks} />
      </article>
    </>
  );
}
