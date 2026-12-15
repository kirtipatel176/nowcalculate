import { performance } from "node:perf_hooks";
import { describe, expect, it } from "vitest";
import { getAvailablePopularSearches } from "@/config/search";
import { SAMPLE_CALCULATORS } from "@/data/calculators";
import { normalizeQuery } from "@/lib/search/normalize-query";
import { createSearchEngine } from "@/lib/search/search-engine";
import type { CalculatorDefinition } from "@/types/calculator";

const PUBLISHED_TEST_CALCULATORS: readonly CalculatorDefinition[] = [
  ...SAMPLE_CALCULATORS.map((calc) => ({ ...calc, status: "published" as const })),
  {
    id: "age-calculator",
    slug: "age-calculator",
    name: "Age Calculator",
    shortDescription: "Calculate exact age in years, months, and days from date of birth.",
    category: "date-and-time",
    subcategory: "age",
    icon: "calendar-days",
    iconColor: "#DB2777",
    keywords: ["age", "birthday", "dob", "years old"],
    alternativeNames: ["Birthday Calculator"],
    seoTitle: "Age Calculator — Exact Age from Date of Birth",
    seoDescription: "Calculate exact age in years, months, weeks, and days from your birthday.",
    countries: ["global"],
    status: "published",
    popular: true,
    publishedAt: "2026-12-14",
    lastReviewedAt: "2026-12-14",
    formulaIds: [],
    relatedIds: [],
  },
  {
    id: "mortgage-calculator",
    slug: "mortgage-calculator",
    name: "Mortgage Calculator",
    shortDescription: "Estimate monthly home loan payments, interest, and amortization.",
    category: "finance",
    subcategory: "loans",
    icon: "wallet",
    iconColor: "#2563EB",
    keywords: ["mortgage", "home loan", "house payment"],
    alternativeNames: ["Home Loan Calculator"],
    seoTitle: "Mortgage Calculator — Home Loan Payment",
    seoDescription: "Estimate monthly mortgage payments and total interest for your home loan.",
    countries: ["global"],
    status: "published",
    popular: true,
    publishedAt: "2026-12-14",
    lastReviewedAt: "2026-12-14",
    formulaIds: [],
    relatedIds: [],
  },
  {
    id: "date-calculator",
    slug: "date-calculator",
    name: "Date Calculator",
    shortDescription: "Count days between dates and add or subtract calendar intervals.",
    category: "date-and-time",
    subcategory: "dates",
    icon: "calendar-days",
    iconColor: "#DB2777",
    keywords: ["date", "days between dates", "date difference"],
    alternativeNames: ["Days Between Dates Calculator"],
    seoTitle: "Date Calculator — Days Between Dates",
    seoDescription: "Find the exact number of days, weeks, and months between any two dates.",
    countries: ["global"],
    status: "published",
    popular: false,
    publishedAt: "2026-12-14",
    lastReviewedAt: "2026-12-14",
    formulaIds: [],
    relatedIds: [],
  },
  {
    id: "scientific-calculator",
    slug: "scientific-calculator",
    name: "Scientific Calculator",
    shortDescription: "Evaluate trigonometric, logarithmic, and exponential expressions.",
    category: "mathematics",
    subcategory: "scientific",
    icon: "calculator",
    iconColor: "#7C3AED",
    keywords: ["scientific", "trigonometry", "logarithm", "sin", "cos"],
    alternativeNames: ["Sci Calculator"],
    seoTitle: "Scientific Calculator — Advanced Math",
    seoDescription: "Perform scientific, trigonometric, and logarithmic calculations locally.",
    countries: ["global"],
    status: "published",
    popular: true,
    publishedAt: "2026-12-14",
    lastReviewedAt: "2026-12-14",
    formulaIds: [],
    relatedIds: [],
  },
];

describe("Query normalization", () => {
  it("normalizes case, whitespace, and unit conversion separators", () => {
    expect(normalizeQuery("  KG-to-LBS  ")).toBe("kg to lbs");
    expect(normalizeQuery("KG TO LBS")).toBe("kg to lbs");
    expect(normalizeQuery("kg->lbs")).toBe("kg to lbs");
  });
});

describe("Universal search engine", () => {
  it("excludes unpublished draft calculators from the search index and popular links", async () => {
    const engine = createSearchEngine(SAMPLE_CALCULATORS);
    expect(engine.getCount()).toBe(0);
    expect(engine.getSuggestions()).toEqual([]);
    expect(await engine.search("EMI")).toEqual([]);
    expect(getAvailablePopularSearches(SAMPLE_CALCULATORS)).toEqual([]);
  });

  it("handles an empty calculator registry gracefully", async () => {
    const engine = createSearchEngine([]);
    expect(engine.getCount()).toBe(0);
    expect(engine.getSuggestions()).toEqual([]);
    expect(await engine.search("percentage")).toEqual([]);
    expect(await engine.search("")).toEqual([]);
  });

  it("matches synonyms, abbreviations, unit expressions, and typos accurately", async () => {
    const engine = createSearchEngine(PUBLISHED_TEST_CALCULATORS);

    expect((await engine.search("EMI"))[0]?.id).toBe("emi-calculator");
    expect((await engine.search("monthly loan payment"))[0]?.id).toBe("emi-calculator");
    expect((await engine.search("body mass index"))[0]?.id).toBe("bmi-calculator");
    expect((await engine.search("birthday"))[0]?.id).toBe("age-calculator");
    expect((await engine.search("home loan"))[0]?.id).toBe("mortgage-calculator");
    expect((await engine.search("percent"))[0]?.id).toBe("percentage-calculator");
    expect((await engine.search("investment growth"))[0]?.id).toBe("compound-interest-calculator");
    expect((await engine.search("days between dates"))[0]?.id).toBe("date-calculator");
    expect((await engine.search("kg to lbs"))[0]?.id).toBe("kg-to-lbs");
    expect((await engine.search("kg-to-lbs"))[0]?.id).toBe("kg-to-lbs");
    expect((await engine.search("KG TO LBS"))[0]?.id).toBe("kg-to-lbs");
    expect((await engine.search("Scintific calculator"))[0]?.id).toBe("scientific-calculator");
  });

  it("prioritizes exact title matches over popular or fuzzy matches", async () => {
    const customSet: CalculatorDefinition[] = [
      {
        ...PUBLISHED_TEST_CALCULATORS[0],
        id: "popular-loan",
        slug: "popular-loan",
        name: "Popular Loan Helper",
        popular: true,
        keywords: ["discount"],
      },
      {
        ...PUBLISHED_TEST_CALCULATORS[5],
        popular: false,
      },
    ];
    const engine = createSearchEngine(customSet);
    const results = await engine.search("Discount Calculator");
    expect(results[0]?.id).toBe("discount-calculator");
  });

  it("returns only published popular searches that exist in the registry", () => {
    const popular = getAvailablePopularSearches(PUBLISHED_TEST_CALCULATORS);
    expect(popular.map((item) => item.label)).toEqual([
      "Age",
      "Percentage",
      "BMI",
      "EMI",
      "Scientific",
    ]);
  });

  it("returns empty array when no calculators match", async () => {
    const engine = createSearchEngine(PUBLISHED_TEST_CALCULATORS);
    const results = await engine.search("zzzznonexistentcalculator");
    expect(results).toEqual([]);
  });

  it("searches 5,000+ synthetic calculators within 100ms after index initialization", async () => {
    const syntheticCalculators: CalculatorDefinition[] = Array.from({ length: 5000 }, (_, i) => ({
      id: `synthetic-calc-${i}`,
      slug: `synthetic-calc-${i}`,
      name: `Synthetic Calculator ${i}`,
      shortDescription: `Synthetic test calculator number ${i} for search benchmark.`,
      category: "mathematics",
      subcategory: "arithmetic",
      icon: "calculator",
      iconColor: "#7C3AED",
      keywords: ["synthetic", `term-${i}`],
      alternativeNames: [],
      seoTitle: `Synthetic Calculator ${i}`,
      seoDescription: `Synthetic benchmark calculator number ${i} for search latency testing.`,
      countries: ["global"],
      status: "published",
      popular: i < 10,
      publishedAt: "2026-12-14",
      lastReviewedAt: "2026-12-14",
      formulaIds: [],
      relatedIds: [],
    }));
    syntheticCalculators.push(...PUBLISHED_TEST_CALCULATORS);

    const engine = createSearchEngine(syntheticCalculators);
    expect(engine.getCount()).toBe(5000 + PUBLISHED_TEST_CALCULATORS.length);

    // Warm up Fuse.js index
    await engine.search("EMI");

    const start = performance.now();
    const results = await engine.search("Synthetic Calculator 4250");
    const elapsedMs = performance.now() - start;

    expect(results[0]?.id).toBe("synthetic-calc-4250");
    expect(elapsedMs).toBeLessThan(100);
  });
});
