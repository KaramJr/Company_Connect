/**
 * Publishes content/issue.ts to your organization.
 *
 *   npm run issue:preview   → creates it as a DRAFT (nobody is notified)
 *   npm run issue:publish   → publishes it and notifies every active employee
 *
 * Re-running is safe: an existing issue with the same slug is updated in place,
 * and its articles are replaced.
 */
import { PrismaClient } from "@prisma/client";
import { issue } from "../content/issue";
import { drainOutbox } from "../src/lib/outbox";

const prisma = new PrismaClient();

const PUBLISH = process.argv.includes("--publish");
const APP_URL = process.env.APP_URL ?? "http://localhost:3000";

async function main() {
  const org = await prisma.organization.findFirst({
    where: { slug: "acme" },
    select: { id: true, name: true },
  });
  if (!org) throw new Error("No organization found. Run `npx prisma db seed` first.");

  const author = await prisma.user.findFirst({
    where: { organizationId: org.id, role: "owner" },
    select: { id: true },
  });

  const status = PUBLISH ? "published" : "draft";

  // Upsert the issue.
  const existing = await prisma.issue.findFirst({
    where: { organizationId: org.id, slug: issue.slug },
    select: { id: true },
  });

  const record = existing
    ? await prisma.issue.update({
        where: { id: existing.id },
        data: {
          title: issue.title,
          subtitle: issue.subtitle,
          status,
          publishedAt: PUBLISH ? new Date() : null,
          version: { increment: 1 },
        },
      })
    : await prisma.issue.create({
        data: {
          organizationId: org.id,
          title: issue.title,
          subtitle: issue.subtitle,
          slug: issue.slug,
          status,
          publishedAt: PUBLISH ? new Date() : null,
          createdById: author?.id,
        },
      });

  // Replace the articles wholesale — simplest correct behaviour for a file-driven flow.
  await prisma.article.deleteMany({ where: { issueId: record.id } });

  for (const [index, article] of issue.articles.entries()) {
    const created = await prisma.article.create({
      data: {
        organizationId: org.id,
        issueId: record.id,
        title: article.title,
        slug: article.slug,
        excerpt: article.excerpt,
        status,
        position: index + 1,
        publishedAt: PUBLISH ? new Date() : null,
        authorId: author?.id,
      },
    });

    await prisma.block.createMany({
      data: article.blocks.map((block, i) => ({
        organizationId: org.id,
        articleId: created.id,
        position: i + 1,
        type: block.type,
        data: block as object,
      })),
    });
  }

  const readers = await prisma.user.count({
    where: { organizationId: org.id, status: "active" },
  });

  if (!PUBLISH) {
    console.log(`\n📝 Draft saved: "${issue.title}"`);
    console.log(`   ${issue.articles.length} articles. Nobody was notified.`);
    console.log(`   Preview: ${APP_URL}/issues/${issue.slug}  (sign in as an admin)\n`);
    return;
  }

  // Queue the notification in the outbox, then drain it immediately.
  await prisma.outboxJob.create({
    data: {
      organizationId: org.id,
      type: "issue.notify",
      payload: {
        issueId: record.id,
        orgId: org.id,
        title: issue.title,
        url: `${APP_URL}/issues/${issue.slug}`,
      },
    },
  });

  console.log(`\n🚀 Published: "${issue.title}"`);
  console.log(`   ${issue.articles.length} articles → ${readers} employees`);
  console.log(`   Sending notifications…`);

  const result = await drainOutbox();
  console.log(`   ${result.processed} notification job(s) processed.`);
  console.log(`   Live at: ${APP_URL}/issues/${issue.slug}\n`);
}

main()
  .catch((e) => {
    console.error("\n❌ Publish failed:", e.message, "\n");
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
