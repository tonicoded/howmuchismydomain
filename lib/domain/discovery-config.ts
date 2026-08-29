export const DISCOVERY_TLDS = [
  "com", "nl", "ai", "io", "co", "app", "dev", "net", "org",
  "de", "fr", "eu", "co.uk", "me", "xyz", "tech", "store", "cloud",
] as const;

export type DiscoveryTld = (typeof DISCOVERY_TLDS)[number];
