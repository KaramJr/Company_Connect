import { ApiError } from "@/lib/api/errors";

/**
 * ENTITLEMENTS — plan-based feature gating.
 * Enables tiered pricing and enterprise upsell. Checked server-side (never trust
 * a client-side flag) and surfaced in the UI to drive upgrade prompts.
 */
export const PLANS = ["trial", "growth", "enterprise"] as const;
export type Plan = (typeof PLANS)[number];

export type Feature =
  | "analytics.advanced"
  | "analytics.export"
  | "sso.enforce"
  | "scim"
  | "audit.export"
  | "api.access"
  | "webhooks"
  | "custom_domain"
  | "multi_brand"
  | "ai.assistant"
  | "data_residency";

const ENTITLEMENTS: Record<Plan, Feature[]> = {
  trial: ["ai.assistant"],
  growth: ["ai.assistant", "analytics.advanced", "analytics.export", "sso.enforce"],
  enterprise: [
    "ai.assistant",
    "analytics.advanced",
    "analytics.export",
    "sso.enforce",
    "scim",
    "audit.export",
    "api.access",
    "webhooks",
    "custom_domain",
    "multi_brand",
    "data_residency",
  ],
};

export function hasFeature(plan: Plan, feature: Feature): boolean {
  return ENTITLEMENTS[plan]?.includes(feature) ?? false;
}

/** Throws 402 (Payment Required) so the client can render an upgrade prompt. */
export function requireFeature(plan: Plan, feature: Feature) {
  if (!hasFeature(plan, feature)) {
    throw new ApiError(402, "This feature isn't included in your plan.", "upgrade_required");
  }
}
