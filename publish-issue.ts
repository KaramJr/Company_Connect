import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

/**
 * Seeds one organization so the app is usable immediately.
 *
 * IMPORTANT: `domain` controls who can sign in. Any employee whose work email
 * ends in @acme.com can request a magic link and is auto-provisioned as a
 * reader. Change this to your real company domain.
 */
const DOMAIN = process.env.SEED_DOMAIN ?? "acme.com";
const ADMIN_EMAIL = process.env.SEED_ADMIN_EMAIL ?? `admin@${DOMAIN}`;

async function main() {
  const org = await prisma.organization.upsert({
    where: { slug: "acme" },
    update: { domain: DOMAIN },
    create: {
      name: "Acme Inc.",
      slug: "acme",
      domain: DOMAIN,
      plan: "enterprise",
      status: "active",
      timezone: "Asia/Dubai",
    },
  });

  const admin = await prisma.user.upsert({
    where: { email: ADMIN_EMAIL },
    update: { role: "owner", organizationId: org.id },
    create: {
      email: ADMIN_EMAIL,
      name: "Priya Nair",
      role: "owner",
      status: "active",
      organizationId: org.id,
      emailVerified: new Date(),
    },
  });

  // A published issue, so employees see real content on their first sign-in.
  const issue = await prisma.issue.upsert({
    where: { organizationId_slug: { organizationId: org.id, slug: "welcome-issue" } },
    update: {},
    create: {
      organizationId: org.id,
      title: "Welcome to Company Connect",
      subtitle: "The newsletter you might actually want to open.",
      slug: "welcome-issue",
      status: "published",
      publishedAt: new Date(),
      createdById: admin.id,
    },
  });

  const existing = await prisma.article.findFirst({
    where: { organizationId: org.id, slug: "a-note-from-the-team" },
  });

  if (!existing) {
    const article = await prisma.article.create({
      data: {
        organizationId: org.id,
        issueId: issue.id,
        title: "A note from the team",
        slug: "a-note-from-the-team",
        excerpt: "Why we replaced the PDF newsletter, and what changes for you.",
        status: "published",
        position: 1,
        publishedAt: new Date(),
        authorId: admin.id,
      },
    });

    await prisma.block.createMany({
      data: [
        {
          organizationId: org.id,
          articleId: article.id,
          position: 1,
          type: "text",
          data: {
            text: "For years our internal updates arrived as a PDF attachment. They were dutifully written, dutifully sent, and almost never read. That is not a people problem. It is a format problem.",
          },
        },
        {
          organizationId: org.id,
          articleId: article.id,
          position: 2,
          type: "quote",
          data: { text: "A story nobody opens is not a story. It is a file." },
        },
        {
          organizationId: org.id,
          articleId: article.id,
          position: 3,
          type: "heading",
          data: { text: "What changes" },
        },
        {
          organizationId: org.id,
          articleId: article.id,
          position: 4,
          type: "text",
          data: {
            text: "Issues now live here, in a space built for reading. You can react to what moves you, answer a poll in one tap, and save anything worth returning to. Nothing to download, nothing to lose in your inbox.",
          },
        },
        {
          organizationId: org.id,
          articleId: article.id,
          position: 5,
          type: "callout",
          data: { text: "Your individual reading activity is never shown to administrators. They see totals, never names." },
        },
      ],
    });
  }

  console.log(`\n✅ Seeded.\n   Organization: ${org.name} (@${DOMAIN})\n   Admin:        ${ADMIN_EMAIL}\n   Any @${DOMAIN} email can sign in as an employee.\n`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
