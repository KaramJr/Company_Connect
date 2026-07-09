import type { NextRequest } from "next/server";
import { requireApi } from "@/lib/api/guard";
import { ok, created, handleError } from "@/lib/api/response";
import { serialize } from "@/lib/api/serialize";
import { ApiError } from "@/lib/api/errors";
import { withTenant } from "@/lib/tenant";
import { slugify } from "@/lib/slug";
import { createIssueSchema, listIssuesQuerySchema } from "@/features/issues/schema";

/**
 * GET /api/issues
 * Cursor-paginated list of the caller's organization's issues.
 * Runs inside withTenant(), so RLS enforces the tenant boundary at the database
 * even if an application-level `where` clause were ever omitted.
 */
export async function GET(req: NextRequest) {
  try {
    const ctx = await requireApi(req);
    const { status, cursor, limit } = listIssuesQuerySchema.parse(
      Object.fromEntries(req.nextUrl.searchParams),
    );

    const issues = await withTenant(ctx.orgId, (tx) =>
      tx.issue.findMany({
        where: { organizationId: ctx.orgId, deletedAt: null, ...(status ? { status } : {}) },
        orderBy: [{ updatedAt: "desc" }, { id: "desc" }],
        // Fetch one extra row to know whether another page exists.
        take: limit + 1,
        ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
        select: {
          id: true,
          title: true,
          subtitle: true,
          slug: true,
          status: true,
          version: true,
          scheduledAt: true,
          publishedAt: true,
          updatedAt: true,
          _count: { select: { articles: true } },
        },
      }),
    );

    const hasMore = issues.length > limit;
    const page = hasMore ? issues.slice(0, limit) : issues;

    const data = page.map(({ _count, ...i }) => ({ ...i, articleCount: _count.articles }));

    return ok(serialize(data), {
      nextCursor: hasMore ? page[page.length - 1]!.id : null,
      hasMore,
    });
  } catch (err) {
    return handleError(err);
  }
}

/**
 * POST /api/issues
 * Creates a draft issue. Requires `content.create`, so Analysts are rejected.
 * Issue + audit entry are written in one transaction (with RLS active).
 */
export async function POST(req: NextRequest) {
  try {
    const ctx = await requireApi(req, { permission: "content.create" });
    const body = createIssueSchema.parse(await req.json());
    const slug = body.slug ?? slugify(body.title);

    const issue = await withTenant(ctx.orgId, async (tx) => {
      const clash = await tx.issue.findFirst({
        where: { organizationId: ctx.orgId, slug },
        select: { id: true },
      });
      if (clash) throw new ApiError(409, "An issue with this slug already exists.", "slug_taken");

      const row = await tx.issue.create({
        data: {
          organizationId: ctx.orgId,
          title: body.title,
          subtitle: body.subtitle,
          slug,
          status: "draft",
          createdById: ctx.userId,
        },
        select: { id: true, title: true, slug: true, status: true, version: true, createdAt: true },
      });

      await tx.auditLog.create({
        data: {
          organizationId: ctx.orgId,
          actorId: ctx.userId,
          action: "issue.created",
          entityType: "issue",
          entityId: row.id,
          metadata: { title: row.title, requestId: ctx.requestId },
        },
      });

      return row;
    });

    return created(serialize(issue));
  } catch (err) {
    return handleError(err);
  }
}
