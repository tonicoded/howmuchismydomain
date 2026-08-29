import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/site";

const LAST_MEANINGFUL_UPDATE = new Date("2026-08-29T00:00:00.000Z");

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: absoluteUrl("/"),
      lastModified: LAST_MEANINGFUL_UPDATE,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: absoluteUrl("/discover"),
      lastModified: LAST_MEANINGFUL_UPDATE,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: absoluteUrl("/about"),
      lastModified: LAST_MEANINGFUL_UPDATE,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: absoluteUrl("/privacy"),
      lastModified: LAST_MEANINGFUL_UPDATE,
      changeFrequency: "yearly",
      priority: 0.3,
    },
  ];
}
