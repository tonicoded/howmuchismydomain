import { WhyPanel } from "./why-panel";
import { explainDomain } from "@/lib/domain/explanation";
import type { DomainFeatures, DomainScore, ParsedDomain } from "@/types/domain";

/**
 * Instant version of "Why this domain?", rendered from name-derived features
 * only. It is replaced by the full explanation once registration data arrives,
 * which adds age to the reasoning. Showing real prose immediately beats showing
 * a skeleton for text we can already write.
 */
export function WhyPanelStatic({
  parsed,
  features,
  score,
}: {
  parsed: ParsedDomain;
  features: DomainFeatures;
  score: DomainScore;
}) {
  const explanation = explainDomain({
    parsed,
    features,
    score,
    registration: { state: "unavailable", source: "rdap", reason: "network-error" },
  });
  return <WhyPanel explanation={explanation} />;
}
