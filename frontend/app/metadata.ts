import type { Metadata } from "next";

function ensureAbsoluteUrl(url: string): URL {
  if (!url) {
    // Default to your deployed URL in prod so scrapers (LinkedIn) get absolute OG URLs.
    if (process.env.NODE_ENV === "production") {
      return new URL("https://craftcover.vercel.app");
    }
    return new URL("http://localhost:3000");
  }
  if (url.startsWith("http://") || url.startsWith("https://")) return new URL(url);
  // Common on Vercel: VERCEL_URL="my-app.vercel.app"
  return new URL(`https://${url}`);
}

export function getSiteUrl(): URL {
  // Prefer explicit canonical URL if set.
  const explicit = process.env.NEXT_PUBLIC_SITE_URL || process.env.SITE_URL || "";
  if (explicit) return ensureAbsoluteUrl(explicit);

  // On Vercel, VERCEL_URL can be a preview deployment hostname. For LinkedIn previews
  // we want the canonical production domain when building production.
  if (process.env.VERCEL_ENV === "production" || process.env.NODE_ENV === "production") {
    return new URL("https://craftcover.vercel.app");
  }

  // Fall back to preview URL when not production.
  if (process.env.VERCEL_URL) return ensureAbsoluteUrl(process.env.VERCEL_URL);

  return ensureAbsoluteUrl("");
}

export const SITE_NAME = "CraftCover";
export const SITE_DESCRIPTION =
  "Generate tailored, professional cover letters with AI in seconds";

export function createBaseMetadata(): Metadata {
  const metadataBase = getSiteUrl();

  return {
    metadataBase,
    applicationName: SITE_NAME,
    manifest: "/manifest.webmanifest",
    authors: [{ name: "Aditya Agarwal" }],
    title: {
      default: SITE_NAME,
      template: `%s · ${SITE_NAME}`,
    },
    description: SITE_DESCRIPTION,
    alternates: {
      canonical: "/",
    },
    icons: {
      icon: [{ url: "/icon", type: "image/png" }],
      apple: [{ url: "/apple-icon", type: "image/png" }],
    },
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      title: SITE_NAME,
      description: SITE_DESCRIPTION,
      url: "/",
      images: [
        {
          url: "/social/og.jpg",
          type: "image/jpeg",
          secureUrl: "/social/og.jpg",
          width: 1200,
          height: 630,
          alt: `${SITE_NAME} preview`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: SITE_NAME,
      description: SITE_DESCRIPTION,
      images: ["/social/twitter.png"],
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-image-preview": "large",
        "max-snippet": -1,
        "max-video-preview": -1,
      },
    },
    category: "technology",
  };
}

