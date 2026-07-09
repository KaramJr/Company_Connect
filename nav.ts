import type { NextRequest } from "next/server";
import { requireApi } from "@/lib/api/guard";
import { ok, handleError } from "@/lib/api/response";
import { LIMITS } from "@/lib/api/rate-limit";
import { signUpload } from "@/lib/cloudinary";

/**
 * POST /api/media/sign
 * Returns a short-lived Cloudinary signature so the browser can upload directly.
 *
 * SECURITY (S1-2): the destination folder is derived from the authenticated
 * tenant (`orgs/{orgId}/media`) and is NEVER taken from the request body.
 * Previously a caller could sign an upload into another tenant's folder.
 * Rate-limited as an expensive operation to prevent signature farming.
 */
export async function POST(req: NextRequest) {
  try {
    const ctx = await requireApi(req, {
      permission: "content.create",
      limits: LIMITS.expensive,
    });

    return ok(signUpload(ctx.orgId));
  } catch (err) {
    return handleError(err);
  }
}
