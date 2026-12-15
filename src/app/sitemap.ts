import type { MetadataRoute } from "next";
import { CALCULATORS } from "@/data/calculators";
import { CATEGORIES } from "@/data/categories";
import { getPublishedFormulas } from "@/data/formulas";
import { LEGAL_PUBLIC_PATHS } from "@/config/legal-navigation";
import { SITE_CONFIG } from "@/config/site";
import { buildCanonicalUrl } from "@/lib/seo/metadata";
import {
  getCalculatorHref,
  getCategoryCalculatorCounts,
  getCategoryHref,
  getPublishedCalculators,
  getPublishedCategories,
} from "@/lib/validation/registry";

export const dynamic = "force-static";
export const MAX_URLS_PER_SITEMAP = 50_000;

const STATIC_PUBLIC_PATHS = [
  "/",
  "/calculators",
  "/categories",
  "/converters",
  "/popular",
  "/formulas",
  ...LEGAL_PUBLIC_PATHS,
] as const;

export default function sitemap(): MetadataRoute.Sitemap {
  if (!SITE_CONFIG.isProductionUrlConfigured) {
    return [];
  }

  const publishedCalculators = getPublishedCalculators(CALCULATORS);
  const publishedCategories = getPublishedCategories(CATEGORIES);
  const categoryCounts = getCategoryCalculatorCounts(publishedCalculators);
  const publishedFormulas = getPublishedFormulas();

  const entries: MetadataRoute.Sitemap = STATIC_PUBLIC_PATHS.map((path) => ({
    url: buildCanonicalUrl(path),
  }));

  for (const category of publishedCategories) {
    if (category.routePrefix === "/calculators" && (categoryCounts[category.slug] ?? 0) > 0) {
      entries.push({
        url: buildCanonicalUrl(getCategoryHref(category)),
      });
    }
  }

  for (const calculator of publishedCalculators) {
    entries.push({
      url: buildCanonicalUrl(getCalculatorHref(calculator)),
      lastModified: calculator.lastReviewedAt,
    });
  }

  for (const formula of publishedFormulas) {
    entries.push({
      url: buildCanonicalUrl(`/formulas/${formula.slug}`),
    });
  }

  return entries.slice(0, MAX_URLS_PER_SITEMAP);
}
