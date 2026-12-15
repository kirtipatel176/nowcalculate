import { SITE_CONFIG } from "@/config/site";
import { buildCanonicalUrl } from "@/lib/seo/metadata";

export interface BreadcrumbItem {
  name: string;
  path: string;
}

export function buildOrganizationJsonLd(): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: SITE_CONFIG.name,
    alternateName: SITE_CONFIG.domain,
    url: buildCanonicalUrl("/"),
    logo: {
      "@type": "ImageObject",
      url: buildCanonicalUrl("/icon-512.png"),
      width: 512,
      height: 512,
    },
  };
}

export function buildWebsiteJsonLd(): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_CONFIG.name,
    alternateName: SITE_CONFIG.domain,
    url: buildCanonicalUrl("/"),
    description: SITE_CONFIG.description,
    inLanguage: SITE_CONFIG.language,
    publisher: {
      "@type": "Organization",
      name: SITE_CONFIG.name,
      url: buildCanonicalUrl("/"),
      logo: {
        "@type": "ImageObject",
        url: buildCanonicalUrl("/icon-512.png"),
      },
    },
  };
}

export function buildWebPageJsonLd(input: {
  name: string;
  description: string;
  path: string;
  type?: "WebPage" | "AboutPage" | "ContactPage" | "CollectionPage";
  dateModified?: string;
}): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": input.type ?? "WebPage",
    name: input.name,
    description: input.description,
    url: buildCanonicalUrl(input.path),
    inLanguage: SITE_CONFIG.language,
    isPartOf: {
      "@type": "WebSite",
      name: SITE_CONFIG.name,
      url: buildCanonicalUrl("/"),
    },
    ...(input.dateModified ? { dateModified: input.dateModified } : {}),
  };
}

export function buildItemListJsonLd(input: {
  name: string;
  items: readonly { name: string; path: string }[];
}): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: input.name,
    numberOfItems: input.items.length,
    itemListElement: input.items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      url: buildCanonicalUrl(item.path),
    })),
  };
}

export function buildCalculatorJsonLd(input: {
  name: string;
  description: string;
  path: string;
}): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: input.name,
    description: input.description,
    url: buildCanonicalUrl(input.path),
    applicationCategory: "UtilitiesApplication",
    operatingSystem: "Any",
    browserRequirements: "Requires JavaScript",
    isAccessibleForFree: true,
    inLanguage: SITE_CONFIG.language,
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
  };
}

export function buildBreadcrumbJsonLd(items: readonly BreadcrumbItem[]): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: buildCanonicalUrl(item.path),
    })),
  };
}

/**
 * Serializes JSON-LD safely for inline <script type="application/ld+json">
 * by escaping `<` characters to prevent script tag breakout.
 */
export function serializeJsonLd(data: Record<string, unknown>): string {
  return JSON.stringify(data).replaceAll("<", "\\u003c");
}
