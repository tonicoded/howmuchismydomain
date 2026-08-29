export const SITE_NAME = "howmuchismydomain";
export const SITE_ORIGIN = "https://howmuchismydomain.com";
export const SITE_DESCRIPTION =
  "Find out how much your domain is worth with a free domain value checker. Get an instant appraisal range, domain score, registration data and a transparent valuation breakdown.";

export function getSiteUrl(): URL {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (!configured) return new URL(SITE_ORIGIN);

  try {
    return new URL(configured.includes("://") ? configured : `https://${configured}`);
  } catch {
    return new URL(SITE_ORIGIN);
  }
}

export function absoluteUrl(path = "/"): string {
  return new URL(path, getSiteUrl()).toString();
}
