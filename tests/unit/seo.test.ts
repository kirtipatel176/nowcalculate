import { describe, expect, it } from "vitest";
import { CALCULATORS } from "@/data/calculators";
import { CATEGORIES } from "@/data/categories";
import { buildCanonicalUrl, buildPageMetadata } from "@/lib/seo/metadata";
import { buildWebsiteJsonLd, serializeJsonLd } from "@/lib/seo/structured-data";
import {
  getCategoryCalculatorCounts,
  getPublishedCalculators,
  getPublishedCategories,
} from "@/lib/validation/registry";

describe("SEO utilities", () => {
  it("builds normalized canonical URLs with trailing slash on routes and not on assets", () => {
    expect(buildCanonicalUrl("/")).toMatch(/^http:\/\/localhost:3000\/$/);
    expect(buildCanonicalUrl("calculators/finance")).toMatch(/\/calculators\/finance\/$/);
    expect(buildCanonicalUrl("/og-image.png")).toMatch(/\/og-image\.png$/);
  });

  it("marks metadata as noindex in local/dev or when noIndex is true", () => {
    const meta = buildPageMetadata({
      title: "Test Page",
      description: "Test description for metadata validation.",
      path: "/design-system",
      noIndex: true,
    });
    expect(meta.robots).toEqual({
      index: false,
      follow: false,
      googleBot: { index: false, follow: false },
    });
  });

  it("escapes < in JSON-LD serialization to prevent script injection", () => {
    const websiteJsonLd = buildWebsiteJsonLd();
    expect(websiteJsonLd.name).toBe("500tools");
    expect(websiteJsonLd.alternateName).toBe("500tools.online");
    const json = serializeJsonLd({
      ...websiteJsonLd,
      name: "500tools</script>",
    });
    expect(json).not.toContain("</script>");
    expect(json).toContain("\\u003c/script>");
  });

  it("ensures all 54 published tools and active categories have unique SEO titles and descriptions", () => {
    const published = getPublishedCalculators(CALCULATORS);
    expect(published).toHaveLength(54);

    const titles = new Set<string>();
    const descriptions = new Set<string>();
    for (const calc of published) {
      expect(calc.seoTitle.length).toBeGreaterThanOrEqual(20);
      expect(calc.seoDescription.length).toBeGreaterThanOrEqual(70);
      expect(calc.primaryKeyword).toBeTruthy();
      expect(titles.has(calc.seoTitle)).toBe(false);
      expect(descriptions.has(calc.seoDescription)).toBe(false);
      titles.add(calc.seoTitle);
      descriptions.add(calc.seoDescription);
    }

    const counts = getCategoryCalculatorCounts(published);
    const publishedCategories = getPublishedCategories(CATEGORIES);
    for (const category of publishedCategories) {
      expect(counts[category.slug] ?? 0).toBeGreaterThan(0);
      expect(category.seoTitle).toBeTruthy();
    }
  });
});
