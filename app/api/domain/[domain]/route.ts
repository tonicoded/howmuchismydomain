import { NextResponse } from "next/server";
import { normalizeDomain } from "@/lib/domain/normalize";
import { getDomainIntelligence } from "@/lib/domain/intelligence";
import { explainDomain } from "@/lib/domain/explanation";

/**
 * Normalized domain intelligence as JSON.
 *
 * This route exists so that credentialed providers (registrar APIs) are only
 * ever called from the server: API keys stay in the server environment and are
 * never part of a response. The response shape is our internal model, not any
 * upstream payload.
 */
export async function GET(_request: Request, context: { params: Promise<{ domain: string }> }) {
  const { domain } = await context.params;

  let input = domain;
  try {
    input = decodeURIComponent(domain);
  } catch {
    // Keep the raw value; normalization will reject it if it is unusable.
  }

  const result = normalizeDomain(input);
  if (!result.ok) {
    return NextResponse.json(
      { error: result.error, message: result.message, suggestion: result.suggestion },
      { status: 400 },
    );
  }

  const intelligence = await getDomainIntelligence(result.parsed);
  const explanation = explainDomain({
    parsed: intelligence.parsed,
    features: intelligence.features,
    score: intelligence.score,
    registration: intelligence.registration,
  });

  return NextResponse.json(
    {
      domain: intelligence.parsed.domain,
      state: intelligence.state,
      score: intelligence.score,
      valuation: intelligence.valuation,
      registration: intelligence.registration,
      availability: intelligence.availability,
      market: intelligence.market,
      features: intelligence.features,
      ageYears: intelligence.ageYears,
      explanation,
      disclaimer:
        "Valuations are experimental model estimates, not appraisals, offers or financial advice.",
    },
    { headers: { "cache-control": "public, s-maxage=3600, stale-while-revalidate=86400" } },
  );
}
