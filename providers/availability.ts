import type {
  AvailabilityResult,
  DomainAvailabilityProvider,
  ParsedDomain,
  RegistrationLookup,
} from "@/types/domain";

/**
 * Availability resolution.
 *
 * The app deliberately runs on sources that need no credentials and impose no
 * meaningful quota: the registry's own RDAP service, backed by a DNS screen for
 * bulk work. Registrar APIs were removed because the useful ones are gated
 * behind accounts with domains under management, and the free tiers are too
 * small to build a product on.
 *
 * The provider interface is kept so a paid quote source can be dropped in
 * later. Any implementation must return normalized results only — credentials
 * never leave this module, and never reach the browser.
 */

const EXTERNAL_PROVIDERS: DomainAvailabilityProvider[] = [];

export function configuredAvailabilityProviders(): DomainAvailabilityProvider[] {
  return EXTERNAL_PROVIDERS.filter((provider) => provider.isConfigured());
}

/**
 * Resolves availability with the best evidence we have:
 *
 *  1. A configured registrar API, when one exists (the only source of a quote
 *     for a specific name).
 *  2. The registry's own RDAP answer — a 404 from the authoritative registry
 *     means the name is not registered. Real data, just without pricing.
 *  3. Otherwise "unknown". We never guess.
 */
export async function resolveAvailability(
  parsed: ParsedDomain,
  registration: RegistrationLookup,
): Promise<AvailabilityResult | null> {
  for (const provider of configuredAvailabilityProviders()) {
    const result = await provider.check(parsed);
    if (result) return result;
  }
  return availabilityFromRegistration(registration);
}

export function availabilityFromRegistration(registration: RegistrationLookup): AvailabilityResult | null {
  if (registration.state === "registered") {
    return {
      state: "registered",
      definitive: true,
      providerId: "rdap",
      providerLabel: "Registry RDAP",
      pricing: null,
      checkedAt: new Date().toISOString(),
    };
  }
  if (registration.state === "not-registered") {
    return {
      state: "available",
      definitive: true,
      providerId: "rdap",
      providerLabel: "Registry RDAP",
      pricing: null,
      checkedAt: new Date().toISOString(),
    };
  }
  return null;
}
