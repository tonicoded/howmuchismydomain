import type { RegistrationLookup } from "@/types/domain";

/**
 * Where a registered domain sits in the expiry lifecycle.
 *
 * Derived entirely from RDAP status codes and the published expiry date — no
 * extra request, no paid drop feed. This is what makes a registered domain
 * interesting to someone waiting for it: a name in redemption or pending
 * delete is on a clock.
 *
 * The ICANN timeline for gTLDs is: expiry -> auto-renew grace (up to 45 days)
 * -> redemption (30 days) -> pending delete (5 days) -> the name drops.
 */

export type LifecycleStage =
  | "active"
  | "expired-grace"
  | "redemption"
  | "pending-delete"
  | "on-hold"
  | "unknown";

export interface DomainLifecycle {
  stage: LifecycleStage;
  label: string;
  detail: string;
  /** True when the name is on a clock and could become registrable. */
  dropping: boolean;
  /** Rough calendar estimate, only when the stage implies a known window. */
  estimatedDropWindow: string | null;
  expiresAt: string | null;
  daysToExpiry: number | null;
}

const DAY_MS = 24 * 60 * 60 * 1000;

export function assessLifecycle(registration: RegistrationLookup, now = Date.now()): DomainLifecycle | null {
  if (registration.state !== "registered") return null;

  const statuses = registration.record.statuses.map((status) => status.toLowerCase().replace(/[\s_]/g, ""));
  const expiresAt = registration.record.expiresAt;
  const expiry = expiresAt ? new Date(expiresAt).getTime() : Number.NaN;
  const daysToExpiry = Number.isFinite(expiry) ? Math.round((expiry - now) / DAY_MS) : null;

  const has = (needle: string) => statuses.some((status) => status.includes(needle));

  if (has("pendingdelete")) {
    return {
      stage: "pending-delete",
      label: "Pending delete",
      detail:
        "The registry has flagged this name for deletion. For gTLDs this phase runs about five days, after which the name is released and can be registered again.",
      dropping: true,
      estimatedDropWindow: "within about 5 days",
      expiresAt,
      daysToExpiry,
    };
  }

  if (has("redemptionperiod")) {
    return {
      stage: "redemption",
      label: "Redemption period",
      detail:
        "The registration has lapsed and is in the 30-day window where the previous owner can still restore it. If they don't, it moves to pending delete and then drops.",
      dropping: true,
      estimatedDropWindow: "roughly 30–35 days",
      expiresAt,
      daysToExpiry,
    };
  }

  if (has("clienthold") || has("serverhold")) {
    return {
      stage: "on-hold",
      label: "On hold",
      detail:
        "The registry or registrar has suspended resolution for this name. That often precedes a lapse, but it can also be a dispute or an abuse action.",
      dropping: false,
      estimatedDropWindow: null,
      expiresAt,
      daysToExpiry,
    };
  }

  if (has("autorenewperiod") || (daysToExpiry !== null && daysToExpiry < 0)) {
    return {
      stage: "expired-grace",
      label: "Past expiry",
      detail:
        "The registration date has passed and the name is in the grace window. Most are renewed at this point; the ones that aren't move into redemption.",
      dropping: true,
      estimatedDropWindow: "roughly 45–80 days if it is not renewed",
      expiresAt,
      daysToExpiry,
    };
  }

  if (daysToExpiry === null) {
    return {
      stage: "unknown",
      label: "Expiry not published",
      detail: "This registry does not publish an expiry date, so the renewal clock can't be read.",
      dropping: false,
      estimatedDropWindow: null,
      expiresAt,
      daysToExpiry,
    };
  }

  return {
    stage: "active",
    label: "Active",
    detail:
      daysToExpiry <= 90
        ? `The registration runs out in ${daysToExpiry} days. Most owners renew, but a name this close to expiry is worth watching.`
        : "The registration is current and not near its renewal date.",
    dropping: false,
    estimatedDropWindow: null,
    expiresAt,
    daysToExpiry,
  };
}
