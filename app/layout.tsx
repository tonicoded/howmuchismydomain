import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

const FALLBACK_SITE_URL = "https://howmuchismydomain.com";

function getMetadataBase(): URL {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (!configured) return new URL(FALLBACK_SITE_URL);

  try {
    return new URL(configured.includes("://") ? configured : `https://${configured}`);
  } catch {
    return new URL(FALLBACK_SITE_URL);
  }
}

export const metadata: Metadata = {
  metadataBase: getMetadataBase(),
  title: {
    default: "howmuchismydomain — domain intelligence and valuation",
    template: "%s · howmuchismydomain",
  },
  description:
    "Search any domain for an estimated valuation, registration data and market intelligence. Free, fast and transparent about what is measured and what is estimated.",
  openGraph: {
    type: "website",
    siteName: "howmuchismydomain",
    title: "howmuchismydomain — domain intelligence and valuation",
    description:
      "Search any domain for an estimated valuation, registration data and market intelligence.",
  },
  twitter: { card: "summary" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} h-full`}>
      <body className="flex min-h-full flex-col antialiased">
        <SiteHeader />
        <div className="flex-1">{children}</div>
        <SiteFooter />
        <Analytics />
      </body>
    </html>
  );
}
