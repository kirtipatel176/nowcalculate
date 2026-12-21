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

// Only record known content changes. Rebuilding alone does not change a page's date.
const PAGE_UPDATES: Partial<Record<string, string>> = {
  "/": "2026-12-21",
  "/sitemap": "2026-12-21",
  "/formulas": "2026-12-21",
  "/calculators/basic-calculator": "2026-12-21",
  "/formulas/emi-formula": "2026-12-21",
  "/formulas/bmi-formula": "2026-12-21",
  "/formulas/compound-interest-formula": "2026-12-21",
  "/formulas/simple-interest-formula": "2026-12-21",
  "/formulas/speed-distance-time-formula": "2026-12-21",
};

function sitemapEntry(path: string, lastModified = PAGE_UPDATES[path]) {
  return { url: buildCanonicalUrl(path), lastModified };
}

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

  const entries: MetadataRoute.Sitemap = STATIC_PUBLIC_PATHS.map((path) => sitemapEntry(path));

  for (const category of publishedCategories) {
    if (category.routePrefix === "/calculators" && (categoryCounts[category.slug] ?? 0) > 0) {
      entries.push(sitemapEntry(getCategoryHref(category)));
    }
  }

  for (const calculator of publishedCalculators) {
    entries.push(sitemapEntry(getCalculatorHref(calculator), calculator.lastReviewedAt));
  }

  for (const formula of publishedFormulas) {
    entries.push(sitemapEntry(`/formulas/${formula.slug}`));
  }

  if (entries.length > MAX_URLS_PER_SITEMAP) {
    throw new Error("Split the sitemap before publishing more than 50,000 URLs.");
  }
  return entries;
}
