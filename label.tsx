import type { NextRequest } from "next/server";
import { requireApi } from "@/lib/api/guard";
import { ok, handleError } from "@/lib/api/response";
import { serialize } from "@/lib/api/serialize";
import { ApiError } from "@/lib/api/errors";
import { LIMITS } from "@/lib/api/rate-limit";
import { withTenant } from "@/lib/tenant";
import { enqueue } from "@/lib/outbox";
import { env } from "@/lib/env";
import { publishIssueSchema } from "@/features/issues/schema";

/**
 * POST /api/issues/[id]/publish
 *
 * Demonstrates the three patterns every mutating endpoint now follows:
 *
 *  1. OPTIMISTIC CONCURRENCY (S2-12) — the client sends `If-Match: <version>`.
 *     If another admin published or edited in the meantime, we return 409 rather
 *     than silently overwriting their work.
 *
 *  2. TENANT ISOLATION — all reads/writes run inside withTenant(), so RLS is
 *     active for the whole transaction.
 *
 *  3. TRANSACTIONAL OUTBOX (S2-11) — the notification job is written in the SAME
 *     transaction as the status change. Either the issue publishes and the job
 *     exists, or neither happens. The worker then emails/Teams-notifies N
 *     employees with retries, outside the request lifecycle. Publishing to
 *     30,000 people no longer risks a timeout.
 */
export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const ctx = await requireApi(req, {
      permission: "content.publish",
      limits: LIMITS.expensive,
    });

    const { id } = await params;
    const body = publishIssueSchema.parse(await req.json().catch(() => ({})));

    const ifMatch = req.headers.get("if-match");
    if (!ifMatch) {
      throw new ApiError(428, "Include an If-Match header with the issue version.", "precondition_required");
    }
    const expectedVersion = Number(ifMatch);

    const result = await withTenant(ctx.orgId, async (tx) => {
      const issue = await tx.issue.findFirst({
        where: { id, organizationId: ctx.orgId, deletedAt: null },
        select: { id: true, title: true, slug: true, status: true, version: true },
      });
      if (!issue) throw new ApiError(404, "That issue no longer exists.", "not_found");

      if (issue.version !== expectedVersion) {
        throw new ApiError(
          409,
          "This issue changed since you loaded it. Review the latest version before publishing.",
          "version_conflict",
        );
      }
      if (issue.status === "published") {
        throw new ApiError(409, "This issue is already published.", "already_published");
      }

      const scheduling = Boolean(body.scheduledAt && body.scheduledAt > new Date());

      const updated = await tx.issue.update({
        where: { id: issue.id },
        data: {
          status: scheduling ? "scheduled" : "published",
          scheduledAt: scheduling ? body.scheduledAt : null,
          publishedAt: scheduling ? null : new Date(),
          version: { increment: 1 },
        },
        select: { id: true, title: true, slug: true, status: true, version: true, publishedAt: true },
      });

      await tx.auditLog.create({
        data: {
          organizationId: ctx.orgId,
          actorId: ctx.userId,
          action: scheduling ? "issue.scheduled" : "issue.published",
          entityType: "issue",
          entityId: updated.id,
          metadata: { title: updated.title, requestId: ctx.requestId },
        },
      });

      // Notify only on immediate publish; scheduled issues are picked up later.
      if (body.notify && !scheduling) {
        await enqueue(tx, ctx.orgId, "issue.notify", {
          issueId: updated.id,
          orgId: ctx.orgId,
          title: updated.title,
          url: `${env.APP_URL}/issues/${updated.slug}`,
        });
      }

      return updated;
    });

    return ok(serialize(result));
  } catch (err) {
    return handleError(err);
  }
}
