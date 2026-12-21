import type { Metadata } from "next";
import { SITE_CONFIG } from "@/config/site";

export interface BuildMetadataOptions {
  title: string;
  description: string;
  path?: string;
  keywords?: readonly string[];
  noIndex?: boolean;
  openGraphType?: "website" | "article";
}

export function buildCanonicalUrl(path = "/"): string {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const url = new URL(normalizedPath, SITE_CONFIG.baseUrl);
  const isAssetOrFile = /\.[a-z0-9]+$/i.test(url.pathname);
  if (!isAssetOrFile && !url.pathname.endsWith("/")) {
    url.pathname = `${url.pathname}/`;
  }
  return url.toString();
}

export function buildPageMetadata({
  title,
  description,
  path = "/",
  keywords,
  noIndex = false,
  openGraphType = "website",
}: BuildMetadataOptions): Metadata {
  const canonical = buildCanonicalUrl(path);
  const shouldIndex = SITE_CONFIG.isProductionUrlConfigured && !noIndex;

  const phrases = keywords ?? [title.split(/ [|–—] /)[0]];
  const unique = new Map<string, string>();
  for (const phrase of phrases) {
    const text = phrase.trim();
    if (text && !unique.has(text.toLowerCase())) unique.set(text.toLowerCase(), text);
  }

  return {
    title,
    keywords: shouldIndex ? [...unique.values()].slice(0, 4) : null,
    description,
    metadataBase: new URL(SITE_CONFIG.baseUrl),
    alternates: {
      canonical,
    },
    robots: {
      index: shouldIndex,
      follow: shouldIndex,
      googleBot: {
        index: shouldIndex,
        follow: shouldIndex,
        ...(shouldIndex ? { "max-image-preview": "large" as const } : {}),
      },
    },
    openGraph: {
      type: openGraphType,
      locale: SITE_CONFIG.ogLocale,
      siteName: SITE_CONFIG.name,
      title,
      description,
      url: canonical,
      images: [
        {
          url: buildCanonicalUrl("/og-image.png"),
          width: 1200,
          height: 630,
          alt: `${SITE_CONFIG.name} — ${SITE_CONFIG.tagline}`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [buildCanonicalUrl("/og-image.png")],
    },
  };
}
