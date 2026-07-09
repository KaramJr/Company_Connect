import type { NextRequest } from "next/server";
import { drainOutbox } from "@/lib/outbox";
import { ok, fail, handleError } from "@/lib/api/response";
import { env } from "@/lib/env";

/**
 * POST /api/jobs/drain
 * Invoked by a scheduler (Vercel Cron, Cloud Scheduler, or a long-running
 * worker). Protected by a bearer secret — this is machine-to-machine, not a
 * user session. Idempotent: processed jobs are marked and skipped.
 */
async function handle(req: NextRequest) {
  try {
    const authHeader = req.headers.get("authorization");
    const secret = env.CRON_SECRET ?? env.AUTH_SECRET;
    if (authHeader !== `Bearer ${secret}`) {
      return fail(401, "Unauthorized.", "unauthorized");
    }
    const result = await drainOutbox();
    return ok(result);
  } catch (err) {
    return handleError(err);
  }
}


/** Vercel Cron issues GET requests; manual/queue triggers use POST. */
export const GET = handle;
export const POST = handle;
